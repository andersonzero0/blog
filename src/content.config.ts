import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const postSchema = z.object({
  title: z.string(),
  description: z.string(),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date().optional(),
  tags: z.array(z.string()).default([]),
  series: z.string().optional(),
  seriesTitle: z.string().optional(),
  seriesOrder: z.number().int().positive().optional(),
  draft: z.boolean().default(false),
  featured: z.boolean().default(false),
  translationKey: z.string().optional(),
  heroImage: z.string().optional(),
  model3d: z.string().optional(),
  model3dCaption: z.string().optional(),
});

const postsPt = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/posts/pt" }),
  schema: postSchema,
});

const postsEn = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/posts/en" }),
  schema: postSchema,
});

export const collections = {
  postsPt,
  postsEn,
};
