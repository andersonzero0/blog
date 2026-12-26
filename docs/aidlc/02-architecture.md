# AI-DLC Inception — 02. Arquitetura

**Projeto:** Blog Pessoal — Anderson Viana  
**Fase AI-DLC:** Inception (Gate 1 — Aguardando aprovação)

---

## 1. Stack Tecnológica

| Camada | Tecnologia | Motivo |
| :--- | :--- | :--- |
| **Framework** | **Astro 5** (SSG) | Zero-JS por padrão, Content Collections com Zod, MDX nativo e SEO/performance excelentes para blogs técnicos. |
| **Estilização** | **Tailwind CSS** + CSS Tokens (`index.css`) | Reaproveitamento fiel dos tokens de `andersonzero0.github.io/DESIGN.md` e tipografia editorial customizada. |
| **Ilhas Interativas** | **React 18** (`@astrojs/react`) + `cmdk` + `lucide-react` | Usado exclusivamente para a paleta `⌘K` (mesma biblioteca do portfólio) e suporte local ao Keystatic. |
| **CMS Local** | **Keystatic** (`@keystatic/core`, `@keystatic/astro`) | Ativado **somente** via flag de ambiente (`ENABLE_CMS=true`) em desenvolvimento local; completamente ausente no build de produção. |
| **Markdown / MDX** | `@astrojs/mdx`, `shiki`, `rehype-mermaid` (ou renderização Mermaid build-time), `reading-time` | Código com dual-theme, diagramas em SVG estático, tempo de leitura automático e componentes como `<YouTube>`. |
| **SEO / Feeds** | `@astrojs/rss`, `@astrojs/sitemap` | Feeds separados `pt-BR` e `en` + sitemap automático. |
| **Comentários** | **Giscus** | Baseado em GitHub Discussions, sem banco de dados, sincronizado com tema e idioma. |
| **Deploy** | **GitHub Actions → GitHub Pages** | Deploy automatizado na branch `main` para `https://andersonzero0.github.io/blog`. |

---

## 2. Arquitetura de Segurança do CMS (Local-Only)

Para garantir **100% de segurança em produção**, o `astro.config.mjs` opera em dois modos claros:

1. **Modo Produção / Dev Padrão (`npm run build` / `npm run dev`):**
   - `output: 'static'`
   - `ENABLE_CMS` não definido → integração `@keystatic/astro` **não é carregada**.
   - O artefato final em `dist/` contém **apenas HTML, CSS, SVG/imagens e JS estático** (zero rotas `/keystatic`, zero endpoints de API).
2. **Modo CMS Local (`npm run dev:cms`):**
   - Executa `ENABLE_CMS=true astro dev` (com `@keystatic/astro` montado apenas em `localhost`).
   - Lê e grava diretamente em `src/content/posts/{pt,en}/` no disco local.
   - O fluxo de publicação continua 100% auditável via `git diff` → `git commit` → `git push`.

---

## 3. Estrutura de Diretórios

```text
blog/
├── .github/
│   └── workflows/
│       └── deploy.yml              # Build + Deploy para GitHub Pages
├── docs/
│   └── aidlc/                      # Artefatos leves AI-DLC (Inception/Construction)
├── public/
│   └── art/                        # Pegasus halftone (crimson-light/dark, ivory) + bust/editorial art
├── src/
│   ├── components/
│   │   ├── Header.astro            # Sticky h-14, wordmark, nav, PT/EN, ⌘K, theme toggle, Portfolio ↗
│   │   ├── Footer.astro            # Full-bleed crimson band + Pegasus split-seam
│   │   ├── Hero.astro              # Full-bleed obsidian poster + Featured Dispatch bridge card
│   │   ├── PostRow.astro           # Linha editorial de artigo (data mono, série, leitura, tags)
│   │   ├── TableOfContents.astro   # ToC sticky + highlight da seção ativa
│   │   ├── SeriesNav.astro         # Navegação de série (Parte X de Y, anterior/próximo)
│   │   ├── ReadingProgress.astro   # Barra hairline em ocre no topo do artigo
│   │   ├── Giscus.astro            # Comentários sincronizados com tema e idioma
│   │   ├── CommandPalette.tsx      # Ilha React (cmdk) para busca ⌘K
│   │   └── mdx/
│   │       ├── YouTube.astro       # Facade leve com youtube-nocookie.com
│   │       └── Callout.astro       # Note / Tip / Warning no estilo editorial
│   ├── content/
│   │   └── posts/
│   │       ├── pt/                 # Artigos em pt-BR (.md / .mdx)
│   │       └── en/                 # Artigos em en (.md / .mdx)
│   ├── content.config.ts           # Schema Zod das Content Collections
│   ├── i18n/
│   │   ├── pt.ts                   # Strings de UI em Português
│   │   ├── en.ts                   # Strings de UI em Inglês
│   │   └── utils.ts                # Helpers de rota com base '/blog' + translationKey
│   ├── layouts/
│   │   ├── BaseLayout.astro        # HTML shell, fontes, script anti-FOUC (portfolio-theme), SEO/OG
│   │   └── PostLayout.astro        # Layout de leitura editorial + ToC + série + Giscus
│   ├── lib/
│   │   ├── posts.ts                # Queries tipadas (filtro draft, ordenação, séries, tags, traduções)
│   │   └── remark-reading-time.mjs # Plugin remark para minutos de leitura
│   ├── pages/
│   │   ├── index.astro             # Home pt-BR (/blog/)
│   │   ├── posts/[...slug].astro   # Artigo pt-BR (/blog/posts/...)
│   │   ├── tags/index.astro        # Todas as tags pt-BR
│   │   ├── tags/[tag].astro        # Posts por tag pt-BR
│   │   ├── series/index.astro      # Séries pt-BR
│   │   ├── series/[slug].astro     # Posts de uma série pt-BR
│   │   ├── rss.xml.ts              # RSS pt-BR (/blog/rss.xml)
│   │   ├── search-index.json.ts    # Índice estático para o ⌘K
│   │   └── en/                     # Espelho completo das rotas em inglês (/blog/en/...)
│   │       ├── index.astro
│   │       ├── posts/[...slug].astro
│   │       ├── tags/index.astro
│   │       ├── tags/[tag].astro
│   │       ├── series/index.astro
│   │       ├── series/[slug].astro
│   │       └── rss.xml.ts
│   └── styles/
│       └── global.css              # Tokens Direction A + estilos de prosa técnica e Shiki
├── astro.config.mjs                # site + base:'/blog' + Shiki + Mermaid + Keystatic condicional
├── keystatic.config.ts             # Schema do CMS local para coleções pt e en
├── tailwind.config.mjs             # Tokens semânticos sincronizados com DESIGN.md
└── package.json
```

---

## 4. Fluxo de Dados & Build

```mermaid
flowchart LR
  A["Markdown / MDX<br/>src/content/posts/{pt,en}"] --> B["Astro Content Collections<br/>Zod Validation + Draft Filter"]
  K["Keystatic Local UI<br/>(somente dev:cms)"] -. "edita arquivos locais" .-> A
  B --> C["Remark / Rehype Pipeline<br/>Reading Time + Shiki + Mermaid SVG"]
  C --> D["Static Site Output (dist/)<br/>HTML + CSS + RSS + search-index.json"]
  D --> E["GitHub Actions<br/>GitHub Pages (/blog)"]
```

---

## 5. Decisões Arquiteturais Chave (ADRs)
1. **Chave de tema compartilhada (`portfolio-theme`):** Como `/blog` compartilha a origem `https://andersonzero0.github.io`, usar a mesma chave do portfólio elimina dissonância de tema ao navegar entre portfólio e blog.
2. **Mermaid no build time (ou SVG pré-renderizado):** Evita enviar ~500 KB+ de JS do Mermaid para o navegador do leitor e garante carregamento instantâneo. *(Caso `rehype-mermaid` exija Playwright/Chromium no CI, avaliaremos durante a Construction entre `rehype-mermaid` com `strategy: 'inline-svg'` ou `mermaid` sob demanda leve apenas em páginas que contenham blocos mermaid — mantendo zero custo em páginas sem diagramas).*
3. **Helper único de rotas (`url()`):** Todas as URLs internas passam por um helper ciente de `import.meta.env.BASE_URL` (`/blog`), eliminando links quebrados entre dev e GitHub Pages.
4. **Giscus configurável:** Os IDs de repositório/categoria do Giscus ficam centralizados em `src/lib/site.ts` com fallback discreto enquanto as GitHub Discussions não forem ativadas no repo do blog.
