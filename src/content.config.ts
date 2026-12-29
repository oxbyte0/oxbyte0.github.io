import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { DIFFICULTIES, SYSTEMS } from './lib/taxonomy.ts';

/**
 * One folder per writeup: content/writeups/<Name>/index.md, images beside it.
 * The folder name is the URL, so content/writeups/Cat/ becomes /Cat/.
 * A missing or misspelled field stops the build with the file name and reason.
 */
const writeups = defineCollection({
  loader: glob({
    base: './content/writeups',
    pattern: '*/index.md',
    generateId: ({ entry }) => entry.split('/')[0] as string,
  }),
  schema: ({ image }) =>
    z.strictObject({
      title: z.string().min(1),
      /** One line for lists and link previews: what the writeup demonstrates. */
      summary: z.string().min(40).max(160, 'Keep the summary to 160 characters.'),
      /** The whole attack path, folded at the top of the page. */
      description: z.string().min(40, 'Write at least one full sentence (40 characters).'),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      released: z.coerce.date().optional(),
      os: z.enum(SYSTEMS).optional(),
      difficulty: z.enum(DIFFICULTIES).optional(),
      creators: z.array(z.string()).default([]),
      tags: z.array(z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase words joined by hyphens.')).default([]),
      avatar: image().optional(),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

export const collections = { writeups };
