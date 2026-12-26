import { useEffect, useState } from "react";
import { Command } from "cmdk";
import {
  ArrowUpRight,
  BookOpen,
  FileText,
  Globe,
  Hash,
  Layers,
  Moon,
  Rss,
  Search,
  Sun,
  X,
} from "lucide-react";
import { getDictionary, type Locale } from "@/i18n/utils";
import { SITE } from "@/lib/site";

interface SearchItem {
  title: string;
  description: string;
  url: string;
  locale: Locale;
  tags: string[];
  series?: string;
  date: string;
}

interface CommandPaletteProps {
  locale: Locale;
  searchIndexUrl: string;
  alternateUrl: string;
  rssUrl: string;
  homeUrl: string;
  seriesUrl: string;
  tagsUrl: string;
}

export function CommandPalette({
  locale,
  searchIndexUrl,
  alternateUrl,
  rssUrl,
  homeUrl,
  seriesUrl,
  tagsUrl,
}: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<SearchItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const t = getDictionary(locale);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };

    const onOpenEvent = () => setOpen(true);
    const onThemeEvent = () =>
      setIsDark(document.documentElement.classList.contains("dark"));

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-palette", onOpenEvent);
    window.addEventListener("theme-changed", onThemeEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-palette", onOpenEvent);
      window.removeEventListener("theme-changed", onThemeEvent);
    };
  }, []);

  useEffect(() => {
    if (!open || loaded) return;
    fetch(searchIndexUrl)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: SearchItem[]) => {
        setItems(data);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, [open, loaded, searchIndexUrl]);

  const navigate = (href: string, external = false) => {
    setOpen(false);
    if (external) {
      window.open(href, "_blank", "noopener,noreferrer");
    } else {
      window.location.href = href;
    }
  };

  const toggleTheme = () => {
    const root = document.documentElement;
    const nextDark = root.classList.toggle("dark");
    const nextTheme = nextDark ? "dark" : "light";
    setIsDark(nextDark);
    try {
      localStorage.setItem(SITE.themeStorageKey, nextTheme);
    } catch {}
    window.dispatchEvent(
      new CustomEvent("theme-changed", { detail: { theme: nextTheme } })
    );
    setOpen(false);
  };

  if (!open) return null;

  // Show current locale articles first, then other locale
  const sortedItems = [...items].sort((a, b) => {
    if (a.locale === locale && b.locale !== locale) return -1;
    if (a.locale !== locale && b.locale === locale) return 1;
    return 0;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-[12vh] backdrop-blur-[2px]"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label={t.command.title}
    >
      <div
        className="w-full max-w-[600px] overflow-hidden rounded-xl border border-hairline bg-paper shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <Command className="flex flex-col">
          <div className="flex items-center gap-2.5 border-b border-hairline px-4 py-3">
            <Search size={15} className="shrink-0 text-ink-soft" />
            <Command.Input
              autoFocus
              placeholder={t.command.placeholder}
              className="w-full bg-transparent text-[14px] text-ink placeholder:text-ink-soft focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="rounded-sm p-1 text-ink-soft transition-colors hover:bg-surface hover:text-ink"
            >
              <X size={15} />
            </button>
          </div>

          <Command.List className="max-h-[380px] overflow-y-auto p-2">
            <Command.Empty className="py-10 text-center font-mono text-[12px] text-ink-soft">
              {t.command.empty}
            </Command.Empty>

            {sortedItems.length > 0 && (
              <Command.Group
                heading={t.command.groupArticles}
                className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10.5px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.06em] [&_[cmdk-group-heading]]:text-ink-soft"
              >
                {sortedItems.map((item) => (
                  <Command.Item
                    key={item.url}
                    value={`${item.title} ${item.description} ${item.tags.join(" ")} ${item.series ?? ""}`}
                    onSelect={() => navigate(item.url)}
                    className="flex cursor-pointer items-start justify-between gap-3 rounded-md px-2.5 py-2 text-left text-[13.5px] text-ink aria-selected:bg-surface-subtle"
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      <FileText
                        size={15}
                        className="mt-0.5 shrink-0 text-ochre"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-ink">
                          {item.title}
                        </p>
                        <p className="truncate text-[12px] text-ink-muted">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-sm border border-hairline bg-surface px-1.5 py-0.5 font-mono text-[10px] uppercase text-ink-soft">
                      {item.locale}
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            <Command.Group
              heading={t.command.groupNavigation}
              className="mt-1 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10.5px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.06em] [&_[cmdk-group-heading]]:text-ink-soft"
            >
              <Command.Item
                value={t.nav.articles}
                onSelect={() => navigate(homeUrl)}
                className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] text-ink aria-selected:bg-surface-subtle"
              >
                <BookOpen size={14} className="text-ink-soft" />
                <span>{t.nav.articles}</span>
              </Command.Item>
              <Command.Item
                value={t.nav.series}
                onSelect={() => navigate(seriesUrl)}
                className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] text-ink aria-selected:bg-surface-subtle"
              >
                <Layers size={14} className="text-ink-soft" />
                <span>{t.nav.series}</span>
              </Command.Item>
              <Command.Item
                value={t.nav.tags}
                onSelect={() => navigate(tagsUrl)}
                className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] text-ink aria-selected:bg-surface-subtle"
              >
                <Hash size={14} className="text-ink-soft" />
                <span>{t.nav.tags}</span>
              </Command.Item>
            </Command.Group>

            <Command.Group
              heading={t.command.groupActions}
              className="mt-1 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10.5px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.06em] [&_[cmdk-group-heading]]:text-ink-soft"
            >
              <Command.Item
                value={`${t.command.actionTheme} theme dark light`}
                onSelect={toggleTheme}
                className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] text-ink aria-selected:bg-surface-subtle"
              >
                {isDark ? (
                  <Sun size={14} className="text-ochre" />
                ) : (
                  <Moon size={14} className="text-ochre" />
                )}
                <span>{t.command.actionTheme}</span>
              </Command.Item>
              <Command.Item
                value={`${t.command.actionSwitchLang} language pt en`}
                onSelect={() => navigate(alternateUrl)}
                className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] text-ink aria-selected:bg-surface-subtle"
              >
                <Globe size={14} className="text-ink-soft" />
                <span>{t.command.actionSwitchLang}</span>
              </Command.Item>
              <Command.Item
                value={`${t.command.actionRss} rss feed`}
                onSelect={() => navigate(rssUrl)}
                className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] text-ink aria-selected:bg-surface-subtle"
              >
                <Rss size={14} className="text-ink-soft" />
                <span>{t.command.actionRss}</span>
              </Command.Item>
              <Command.Item
                value={`${t.command.actionPortfolio} portfolio`}
                onSelect={() => navigate(SITE.portfolio, true)}
                className="flex cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-[13.5px] text-ink aria-selected:bg-surface-subtle"
              >
                <span className="flex items-center gap-2.5">
                  <ArrowUpRight size={14} className="text-ink-soft" />
                  <span>{t.command.actionPortfolio}</span>
                </span>
              </Command.Item>
            </Command.Group>
          </Command.List>

          <div className="flex items-center justify-between border-t border-hairline bg-surface px-4 py-2 font-mono text-[10.5px] text-ink-soft">
            <div className="flex items-center gap-3">
              <span>↑↓ {t.command.hintNavigate}</span>
              <span>↵ {t.command.hintOpen}</span>
            </div>
            <span>ESC {t.command.hintClose}</span>
          </div>
        </Command>
      </div>
    </div>
  );
}
