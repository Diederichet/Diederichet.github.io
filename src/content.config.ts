import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

export const collections = {
  projects: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
    schema: z.object({
      title: z.string(),
      summary: z.string(),
      status: z.enum(['draft', 'in development', 'published']),
      source: z.url().optional(),
    }),
  }),
};
