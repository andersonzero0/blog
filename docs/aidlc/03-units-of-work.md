# AI-DLC Inception — 03. Units of Work (Plano de Construction)

**Projeto:** Blog Pessoal — Anderson Viana  
**Fase AI-DLC:** Inception (Gate 1 — Aguardando aprovação para iniciar Construction)

---

## Unidades de Trabalho (Bolts)

### Unit 1 — Fundação Astro, Design System & Layout Base
- Inicializar projeto Astro 5 + TypeScript + Tailwind CSS + React (`@astrojs/react`) configurado com `site: 'https://andersonzero0.github.io'` e `base: '/blog'`.
- Portar tokens exatos de `DESIGN.md` (`global.css`, `tailwind.config.mjs`, fontes `Oswald`, `Mona Sans`, `IBM Plex Mono`, script anti-FOUC usando `portfolio-theme`).
- Copiar os assets halftone (`pegasus-crimson-light.png`, `pegasus-crimson-dark.png`, `pegasus-ivory.png` e arte editorial) para `public/art/`.
- Criar `BaseLayout.astro`, `Header.astro` (com nav, `PT / EN`, botão `⌘K`, toggle de tema e link `Portfólio ↗`) e `Footer.astro` (faixa crimson + Pegasus bipartido).
- **Verificação:** `npm run build` passa limpo; renderização coerente em Light/Dark sob `/blog`.

### Unit 2 — Content Collections, i18n (`pt-BR` + `en`) & Pipeline Markdown/MDX
- Definir `src/content.config.ts` com schema Zod completo (`draft`, `series`, `seriesOrder`, `translationKey`, `featured`, `tags`, etc.).
- Implementar `src/lib/posts.ts` (filtro de drafts em prod, agrupamento de séries/tags, resolução de traduções) e `src/i18n/{pt,en,utils}.ts`.
- Configurar pipeline Markdown/MDX: plugin de tempo de leitura, Shiki dual-theme com barra de linguagem + botão copiar código, diagramas Mermaid e componentes MDX `<YouTube>` (facade `youtube-nocookie.com`) e `<Callout>`.
- Criar 2–3 artigos de exemplo reais/técnicos (em `pt-BR` e `en`, incluindo uma série de 2 partes, código, diagrama Mermaid, vídeo YouTube e um draft de teste).
- **Verificação:** `npm run build` valida schemas Zod, exclui o draft da saída estática e gera páginas sem erros.

### Unit 3 — Páginas Editoriais: Home, Artigo, Tags e Séries (`pt-BR` + `en`)
- Construir `Hero.astro` (faixa obsidiana monumental + card elevado de *Featured Dispatch* fazendo a ponte para o canvas branco) e listagem editorial (`PostRow.astro`) com filtro visual limpo.
- Construir `PostLayout.astro`: barra de progresso ocre, banner/link de tradução, `TableOfContents.astro` sticky, `SeriesNav.astro`, prosa tipográfica refinada e `Giscus.astro` sincronizado com tema e idioma.
- Criar páginas de Tags (`/tags`, `/tags/[tag]`), Séries (`/series`, `/series/[slug]`) e espelho completo em `/en/...`.
- **Verificação:** Navegação completa entre `pt-BR ↔ en`, séries, tags e artigos funcionando sob `/blog`.

### Unit 4 — Busca `⌘K`, RSS Feeds & Sitemap
- Gerar `search-index.json.ts` no build com todos os posts publicados (ambos os idiomas, sem drafts).
- Implementar `CommandPalette.tsx` (ilha React com `cmdk` no mesmo visual do portfólio) com busca por título, descrição, tag e série, além de comandos rápidos (tema, idioma, portfólio, RSS).
- Configurar `/blog/rss.xml`, `/blog/en/rss.xml` e `@astrojs/sitemap`.
- **Verificação:** `⌘K` abre, filtra instantaneamente e navega respeitando `/blog`; feeds RSS válidos gerados em `dist/`.

### Unit 5 — Keystatic Local-Only CMS & Pipeline GitHub Pages
- Configurar `keystatic.config.ts` com coleções para posts `pt-BR` e `en` (todos os campos do schema + upload de imagens locais).
- Ligar `@keystatic/astro` de forma **estritamente condicional** (`ENABLE_CMS=true`, script `npm run dev:cms`), garantindo que `npm run build` continue 100% estático e sem nenhuma rota `/keystatic` em `dist/`.
- Criar `.github/workflows/deploy.yml` para build e deploy automático no GitHub Pages.
- Documentar no `README.md` como escrever posts (via editor ou via `npm run dev:cms`), ativar o Giscus e publicar.
- **Verificação Final (Gate de Construction):**
  - `npm run build` bem-sucedido e auditoria confirmando **zero** arquivos/rotas de CMS em `dist/`.
  - `astro check` / TypeScript sem erros.
  - Teste visual local em Light e Dark Mode (desktop e mobile).
