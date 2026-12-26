import { getCollection, type CollectionEntry } from "astro:content";
import { localePath, slugify, type Locale } from "@/i18n/utils";

export type PostEntry = CollectionEntry<"postsPt"> | CollectionEntry<"postsEn">;

export interface SeriesSummary {
  slug: string;
  title: string;
  posts: PostEntry[];
}

export interface TagSummary {
  name: string;
  slug: string;
  count: number;
}

const isDev = import.meta.env.DEV;

export function getPostSlug(post: PostEntry): string {
  return post.id.replace(/\.(md|mdx)$/, "");
}

export function getPostUrl(post: PostEntry, locale: Locale): string {
  return localePath(locale, `/posts/${getPostSlug(post)}/`);
}

export async function getPosts(locale: Locale): Promise<PostEntry[]> {
  const collectionName = locale === "en" ? "postsEn" : "postsPt";
  const entries = (await getCollection(collectionName)) as PostEntry[];

  return entries
    .filter((entry) => isDev || !entry.data.draft)
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export async function getFeaturedPost(locale: Locale): Promise<PostEntry | undefined> {
  const posts = await getPosts(locale);
  return posts.find((p) => p.data.featured) ?? posts[0];
}

export async function findTranslation(
  post: PostEntry,
  currentLocale: Locale
): Promise<PostEntry | undefined> {
  if (!post.data.translationKey) return undefined;
  const otherLocale: Locale = currentLocale === "pt" ? "en" : "pt";
  const otherPosts = await getPosts(otherLocale);
  return otherPosts.find((p) => p.data.translationKey === post.data.translationKey);
}

export async function getSeriesList(locale: Locale): Promise<SeriesSummary[]> {
  const posts = await getPosts(locale);
  const map = new Map<string, SeriesSummary>();

  for (const post of posts) {
    if (!post.data.series) continue;
    const slug = slugify(post.data.series);
    const existing = map.get(slug);
    if (existing) {
      existing.posts.push(post);
      if (!existing.title && post.data.seriesTitle) {
        existing.title = post.data.seriesTitle;
      }
    } else {
      map.set(slug, {
        slug,
        title: post.data.seriesTitle ?? post.data.series,
        posts: [post],
      });
    }
  }

  for (const series of map.values()) {
    series.posts.sort((a, b) => {
      const orderA = a.data.seriesOrder ?? Number.MAX_SAFE_INTEGER;
      const orderB = b.data.seriesOrder ?? Number.MAX_SAFE_INTEGER;
      if (orderA !== orderB) return orderA - orderB;
      return a.data.pubDate.valueOf() - b.data.pubDate.valueOf();
    });
  }

  return Array.from(map.values()).sort((a, b) => {
    const latestA = a.posts[a.posts.length - 1]?.data.pubDate.valueOf() ?? 0;
    const latestB = b.posts[b.posts.length - 1]?.data.pubDate.valueOf() ?? 0;
    return latestB - latestA;
  });
}

export async function getTagsList(locale: Locale): Promise<TagSummary[]> {
  const posts = await getPosts(locale);
  const map = new Map<string, TagSummary>();

  for (const post of posts) {
    for (const tag of post.data.tags) {
      const slug = slugify(tag);
      const existing = map.get(slug);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(slug, { name: tag, slug, count: 1 });
      }
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name)
  );
}
