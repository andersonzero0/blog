import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getDictionary } from "@/i18n/utils";
import { getPostUrl, getPosts } from "@/lib/posts";
import { SITE } from "@/lib/site";

export async function GET(context: APIContext) {
  const t = getDictionary("pt");
  const posts = await getPosts("pt");

  return rss({
    title: t.siteTitle,
    description: t.siteDescription,
    site: context.site ?? SITE.url,
    customData: "<language>pt-br</language>",
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: getPostUrl(post, "pt"),
      categories: post.data.tags,
    })),
  });
}
