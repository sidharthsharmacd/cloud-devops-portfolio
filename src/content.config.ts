import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const CASE_STUDY_TAGS = [
  'AWS',
  'GCP',
  'Kubernetes',
  'Terraform',
  'CI/CD',
  'FinOps',
] as const;

const metricSchema = z.object({
  label: z.string(),
  value: z.string(),
  note: z.string().optional(),
});

const caseStudies = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/case-studies' }),
  schema: z.object({
    title: z.string(),
    clientType: z.string(),
    role: z.string(),
    timeline: z.string(),
    stack: z.array(z.string()).min(1),
    tags: z.array(z.string()).min(1),
    summary: z.string(),
    metrics: z.array(metricSchema).min(1),
    featured: z.boolean().default(false),
    publishedAt: z.coerce.date(),
    diagramId: z
      .enum(['eks-finops', 'ecs-to-eks', 'ci-pipeline', 'gke-observability'])
      .optional(),
    placeholderNote: z.boolean().default(true),
  }),
});

const writing = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    publishedAt: z.coerce.date(),
    tags: z.array(z.string()).min(1),
    readingTime: z.string(),
    draft: z.boolean().default(false),
  }),
});

export const collections = {
  'case-studies': caseStudies,
  writing,
};
