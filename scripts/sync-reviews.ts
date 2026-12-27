import fs from 'node:fs';
import path from 'node:path';
import {
  ReviewItemSchema,
  ReviewsFileSchema,
  type ReviewItem,
  type ReviewSource,
} from '../src/lib/reviews.js';

const ROOT_DIR = process.cwd();
const REVIEWS_FILE_PATH = path.resolve(ROOT_DIR, 'src/data/reviews.json');
const IS_DRY_RUN = process.argv.includes('--dry-run');

function loadLocalEnv(): void {
  const envPath = path.resolve(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function readExistingReviews(): { exists: boolean; count: number } {
  if (!fs.existsSync(REVIEWS_FILE_PATH)) {
    return { exists: false, count: 0 };
  }
  try {
    const raw = JSON.parse(fs.readFileSync(REVIEWS_FILE_PATH, 'utf8'));
    const parsed = ReviewsFileSchema.safeParse(raw);
    return {
      exists: true,
      count: parsed.success ? parsed.data.reviews.length : 0,
    };
  } catch {
    return { exists: true, count: 0 };
  }
}

function normalizeReview(
  raw: Record<string, unknown>,
  fallbackSource: ReviewSource,
  index: number
): ReviewItem | null {
  const id = String(
    raw.id ?? raw.reviewId ?? `rev-${fallbackSource.toLowerCase()}-${index + 1}`
  );
  const author = String(
    raw.author ??
      raw.authorName ??
      (raw.authorAttribution as { displayName?: string } | undefined)?.displayName ??
      raw.reviewer ??
      ''
  ).trim();
  const role = String(raw.role ?? raw.authorRole ?? raw.title ?? 'Engineering Leader').trim();
  const company = String(raw.company ?? raw.organization ?? 'Verified Client').trim();
  const ratingRaw = Number(raw.rating ?? raw.score ?? 5);
  const rating = Number.isFinite(ratingRaw) ? Math.min(5, Math.max(1, ratingRaw)) : 5;
  const quote = String(
    raw.quote ??
      raw.text ??
      (raw.originalText as { text?: string } | undefined)?.text ??
      raw.comment ??
      ''
  ).trim();

  const publishedAtRaw =
    raw.publishedAt ?? raw.publishTime ?? raw.date ?? new Date().toISOString().slice(0, 10);
  const publishedAt = String(publishedAtRaw).slice(0, 10);

  const sourceUrl =
    typeof raw.sourceUrl === 'string' && raw.sourceUrl.startsWith('http')
      ? raw.sourceUrl
      : undefined;

  const candidate = {
    id,
    author,
    role,
    company,
    rating,
    source: fallbackSource,
    sourceUrl,
    verified: raw.verified !== undefined ? Boolean(raw.verified) : true,
    publishedAt,
    quote,
  };

  const validated = ReviewItemSchema.safeParse(candidate);
  if (!validated.success) {
    console.warn(
      `[sync-reviews] Skipping malformed review #${index + 1}:`,
      validated.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')
    );
    return null;
  }
  return validated.data;
}

async function fetchJsonWithTimeout(
  url: string,
  headers: Record<string, string> = {}
): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json', ...headers },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchFromGooglePlaces(): Promise<ReviewItem[] | null> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  const placeId = process.env.GOOGLE_PLACE_ID?.trim();
  if (!apiKey || !placeId) {
    console.warn(
      '[sync-reviews] WARNING: GOOGLE_PLACES_API_KEY or GOOGLE_PLACE_ID is missing. Keeping existing reviews.json intact.'
    );
    return null;
  }

  const endpoint = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`;
  const data = (await fetchJsonWithTimeout(endpoint, {
    'X-Goog-Api-Key': apiKey,
    'X-Goog-FieldMask': 'reviews',
  })) as { reviews?: Array<Record<string, unknown>> };

  const items = Array.isArray(data?.reviews) ? data.reviews : [];
  return items
    .map((r, idx) => normalizeReview(r, 'Google', idx))
    .filter((r): r is ReviewItem => r !== null);
}

async function fetchFromClutch(): Promise<ReviewItem[] | null> {
  const profileUrl = process.env.CLUTCH_PROFILE_URL?.trim();
  if (!profileUrl) {
    console.warn(
      '[sync-reviews] WARNING: CLUTCH_PROFILE_URL is not configured. Keeping existing reviews.json intact.'
    );
    return null;
  }

  const headers: Record<string, string> = {};
  if (process.env.CLUTCH_API_TOKEN?.trim()) {
    headers.Authorization = `Bearer ${process.env.CLUTCH_API_TOKEN.trim()}`;
  }

  const payload = await fetchJsonWithTimeout(profileUrl, headers);
  const items = Array.isArray(payload)
    ? payload
    : Array.isArray((payload as { reviews?: unknown[] })?.reviews)
      ? (payload as { reviews: unknown[] }).reviews
      : [];

  return items
    .map((r, idx) => normalizeReview((r ?? {}) as Record<string, unknown>, 'Clutch', idx))
    .filter((r): r is ReviewItem => r !== null);
}

async function fetchFromLinkedInExport(): Promise<ReviewItem[] | null> {
  const relPath =
    process.env.LINKEDIN_EXPORT_PATH?.trim() || 'data/linkedin-recommendations.json';
  const fullPath = path.resolve(ROOT_DIR, relPath);
  if (!fs.existsSync(fullPath)) {
    console.warn(
      `[sync-reviews] WARNING: LinkedIn export file not found at "${relPath}". Keeping existing reviews.json intact.`
    );
    return null;
  }

  const raw = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  const items = Array.isArray(raw)
    ? raw
    : Array.isArray((raw as { recommendations?: unknown[] })?.recommendations)
      ? (raw as { recommendations: unknown[] }).recommendations
      : [];

  return items
    .map((r, idx) => normalizeReview((r ?? {}) as Record<string, unknown>, 'LinkedIn', idx))
    .filter((r): r is ReviewItem => r !== null);
}

async function fetchFromWebhook(): Promise<ReviewItem[] | null> {
  const webhookUrl = process.env.REVIEW_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    console.warn(
      '[sync-reviews] WARNING: REVIEW_WEBHOOK_URL is not set. Keeping existing reviews.json intact.'
    );
    return null;
  }

  const headers: Record<string, string> = {};
  if (process.env.REVIEW_WEBHOOK_TOKEN?.trim()) {
    headers.Authorization = `Bearer ${process.env.REVIEW_WEBHOOK_TOKEN.trim()}`;
  }

  const payload = await fetchJsonWithTimeout(webhookUrl, headers);
  const items = Array.isArray(payload)
    ? payload
    : Array.isArray((payload as { reviews?: unknown[] })?.reviews)
      ? (payload as { reviews: unknown[] }).reviews
      : [];

  return items
    .map((r, idx) => normalizeReview((r ?? {}) as Record<string, unknown>, 'Webhook', idx))
    .filter((r): r is ReviewItem => r !== null);
}

async function main(): Promise<void> {
  loadLocalEnv();
  const source = (process.env.REVIEW_SOURCE || 'webhook').trim().toLowerCase();
  const existing = readExistingReviews();

  console.log(
    `[sync-reviews] Starting sync (source="${source}", existingCount=${existing.count}, dryRun=${IS_DRY_RUN})`
  );

  let fetched: ReviewItem[] | null = null;
  try {
    switch (source) {
      case 'google':
        fetched = await fetchFromGooglePlaces();
        break;
      case 'clutch':
        fetched = await fetchFromClutch();
        break;
      case 'linkedin':
        fetched = await fetchFromLinkedInExport();
        break;
      case 'webhook':
        fetched = await fetchFromWebhook();
        break;
      default:
        console.warn(
          `[sync-reviews] WARNING: Unknown REVIEW_SOURCE "${source}". Expected google | clutch | linkedin | webhook. Keeping existing reviews.json intact.`
        );
        return;
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(
      `[sync-reviews] WARNING: Upstream fetch failed (${message}). Keeping existing reviews.json intact.`
    );
    return;
  }

  if (!fetched || fetched.length === 0) {
    if (fetched !== null && fetched.length === 0) {
      console.warn(
        '[sync-reviews] WARNING: Upstream returned 0 valid reviews. Keeping existing reviews.json intact.'
      );
    }
    return;
  }

  const normalizedPayload = ReviewsFileSchema.parse({
    lastSyncedAt: new Date().toISOString(),
    syncSource: source,
    reviews: fetched,
  });

  if (IS_DRY_RUN) {
    console.log(
      `[sync-reviews] Dry run validated ${normalizedPayload.reviews.length} reviews. No files written.`
    );
    return;
  }

  fs.mkdirSync(path.dirname(REVIEWS_FILE_PATH), { recursive: true });
  fs.writeFileSync(
    REVIEWS_FILE_PATH,
    JSON.stringify(normalizedPayload, null, 2) + '\n',
    'utf8'
  );
  console.log(
    `[sync-reviews] Updated src/data/reviews.json with ${normalizedPayload.reviews.length} validated reviews.`
  );
}

main().catch((err) => {
  console.warn(
    '[sync-reviews] WARNING: Unexpected error during sync:',
    err instanceof Error ? err.message : err
  );
  // Graceful fallback: never fail the build
  process.exit(0);
});
