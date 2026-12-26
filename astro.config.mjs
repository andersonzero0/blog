import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { remarkReadingTime } from "./src/lib/remark-reading-time.mjs";
import { remarkMermaid } from "./src/lib/remark-mermaid.mjs";

const isDev = process.argv.includes("dev");

export default defineConfig({
  site: "https://andersonzero0.github.io",
  base: isDev ? "/" : "/blog",
  output: "static",
  trailingSlash: "ignore",
  integrations: [
    mdx(),
    react(),
    sitemap({
      i18n: {
        defaultLocale: "pt-BR",
        locales: {
          "pt-BR": "pt-BR",
          en: "en",
        },
      },
    }),
  ],
  markdown: {
    remarkPlugins: [remarkReadingTime, remarkMermaid],
    shikiConfig: {
      themes: {
        light: "github-light",
        dark: "github-dark-dimmed",
      },
      defaultColor: false,
      wrap: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
