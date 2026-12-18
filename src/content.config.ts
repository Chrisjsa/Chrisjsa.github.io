import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One Markdown file per case study and language: src/content/cases/<lang>/<slug>.md
const cases = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/cases' }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    order: z.number(),
    role: z.string(),
    status: z.string(),
    diagram: z.enum(['core', 'valet', 'trading']),
    diagramCaption: z.string(),
    metrics: z.array(z.object({ value: z.string(), label: z.string() })),
    stack: z.array(z.string()),
    decisions: z.array(
      z.object({ title: z.string(), choice: z.string(), tradeoff: z.string() }),
    ),
    results: z.array(z.string()),
    notVerified: z.array(z.string()),
  }),
});

export const collections = { cases };
