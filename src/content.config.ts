import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.string(),
    cat: z.enum(['ai', 'systems', 'web']),
    tag: z.string(),
    author: z.string().default('Justin Cook'),
    readingTime: z.string(),
    archived: z.boolean().default(false),
    canonicalUrl: z.string().optional(),
    heroImage: z.string().optional(),
  }),
});

export const collections = { notes };
