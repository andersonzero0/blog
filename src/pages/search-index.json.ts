import type { APIRoute } from "astro";
import { getPostUrl, getPosts } from "@/lib/posts";

export const GET: APIRoute = async () => {
  const [ptPosts, enPosts] = await Promise.all([getPosts("pt"), getPosts("en")]);

  const items = [
    ...ptPosts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      url: getPostUrl(post, "pt"),
      locale: "pt" as const,
      tags: post.data.tags,
      series: post.data.seriesTitle ?? post.data.series,
      date: post.data.pubDate.toISOString(),
    })),
    ...enPosts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      url: getPostUrl(post, "en"),
      locale: "en" as const,
      tags: post.data.tags,
      series: post.data.seriesTitle ?? post.data.series,
      date: post.data.pubDate.toISOString(),
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
};
