import { z } from 'zod';

export const ReviewSourceSchema = z.enum([
  'Google',
  'Clutch',
  'LinkedIn',
  'Direct',
  'Webhook',
]);

export const ReviewItemSchema = z.object({
  id: z.string().min(1),
  author: z.string().min(1),
  role: z.string().min(1),
  company: z.string().min(1),
  rating: z.number().min(1).max(5),
  source: ReviewSourceSchema,
  sourceUrl: z.url().optional(),
  verified: z.boolean().default(true),
  publishedAt: z.string().min(4),
  quote: z.string().min(10),
});

export const ReviewsFileSchema = z.object({
  lastSyncedAt: z.string(),
  syncSource: z.string(),
  reviews: z.array(ReviewItemSchema),
});

export type ReviewSource = z.infer<typeof ReviewSourceSchema>;
export type ReviewItem = z.infer<typeof ReviewItemSchema>;
export type ReviewsFile = z.infer<typeof ReviewsFileSchema>;
