import { pt, type Dictionary } from "./pt";
import { en } from "./en";

export type Locale = "pt" | "en";

export function getDictionary(locale: Locale): Dictionary {
  return locale === "en" ? en : pt;
}

export function getBasePath(): string {
  const base = import.meta.env.BASE_URL || "/";
  if (base === "/") return "";
  return base.endsWith("/") ? base.slice(0, -1) : base;
}

/**
 * Joins an internal path with the configured Astro base path (`/blog`).
 */
export function withBase(path: string): string {
  const base = getBasePath();
  if (!path || path === "/") {
    return `${base}/`;
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized}`;
}

export function localePath(locale: Locale, subPath = "/"): string {
  const clean = subPath.startsWith("/") ? subPath : `/${subPath}`;
  if (locale === "en") {
    return withBase(clean === "/" ? "/en/" : `/en${clean}`);
  }
  return withBase(clean);
}

export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "pt-BR", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  }).format(date);
}

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
