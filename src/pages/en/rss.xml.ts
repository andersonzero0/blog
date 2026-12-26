import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getDictionary } from "@/i18n/utils";
import { getPostUrl, getPosts } from "@/lib/posts";
import { SITE } from "@/lib/site";

export async function GET(context: APIContext) {
  const t = getDictionary("en");
  const posts = await getPosts("en");

  return rss({
    title: t.siteTitle,
    description: t.siteDescription,
    site: context.site ?? SITE.url,
    customData: "<language>en-us</language>",
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: getPostUrl(post, "en"),
      categories: post.data.tags,
    })),
  });
}
