# AI-DLC Inception — 01. Requisitos

**Projeto:** Blog Pessoal — Anderson Viana  
**URL de Produção:** `https://andersonzero0.github.io/blog`  
**Fase AI-DLC:** Inception (Gate 1 — Aguardando aprovação)  
**Referência Visual:** `andersonzero0.github.io` (`DESIGN.md` — Direction A)

---

## 1. Visão do Produto
Um blog técnico pessoal de engenharia de software com forte personalidade editorial, mantendo continuidade visual absoluta com o portfólio [andersonzero0.github.io](https://andersonzero0.github.io). O foco é oferecer leitura prazerosa de artigos técnicos profundos (arquitetura, backend, sistemas distribuídos, estudos) com publicação em Markdown/MDX, CMS local 100% seguro e zero peso desnecessário no navegador.

---

## 2. Requisitos Funcionais (FR)

### FR-01: Conteúdo em Markdown e MDX
- Artigos escritos em `.md` ou `.mdx` versionados no próprio repositório Git.
- Frontmatter tipado e validado no build (Zod):
  - `title` (string, obrigatório)
  - `description` (string, obrigatório)
  - `pubDate` (date, obrigatório)
  - `updatedDate` (date, opcional)
  - `tags` (string[], obrigatório)
  - `series` (string, opcional — slug da série)
  - `seriesOrder` (number, opcional — ordem na série)
  - `draft` (boolean, default `false`)
  - `translationKey` (string, opcional — vincula a versão `pt-BR` com a `en`)
  - `heroImage` (string, opcional)
  - `featured` (boolean, default `false` — destaca no painel ponte do Hero)

### FR-02: Internacionalização (`pt-BR` + `en`)
- Idioma padrão: `pt-BR` servido na raiz `/blog/`.
- Inglês: servido em `/blog/en/`.
- Alternador de idioma no Header:
  - Em páginas estáticas (Home, Tags, Séries, Arquivo), alterna para a rota equivalente no outro idioma.
  - Em páginas de artigo, usa `translationKey` para navegar diretamente para a tradução correspondente; caso o artigo ainda não esteja traduzido, informa discretamente e direciona para o índice do idioma escolhido.

### FR-03: Git-based CMS 100% Seguro (Keystatic Local-Only)
- Interface visual (`/keystatic`) disponível **exclusivamente em ambiente local** (`npm run dev:cms`).
- No build de produção (`npm run build` / GitHub Pages), **nenhuma rota de CMS, endpoint ou bundle administrativo é gerado ou publicado**.
- Permite criar/editar posts em `pt-BR` e `en`, gerenciar frontmatter, rascunhos, tags, séries e imagens locais, salvando diretamente em arquivos no repositório para commit via Git.

### FR-04: Experiência de Leitura e Mídia Técnica
- **Blocos de código:** Syntax highlighting com Shiki (tema dual Light/Dark), barra superior com linguagem/nome do arquivo e botão de copiar com feedback visual.
- **Diagramas:** Suporte a blocos ` ```mermaid ` renderizados em SVG no **build time** (sem runtime pesado no cliente, adaptados aos tokens Light/Dark) + suporte nativo a SVG inline.
- **Vídeos do YouTube:** Componente MDX `<YouTube id="..." title="..." />` usando padrão *facade* com `youtube-nocookie.com` (exibe thumbnail + botão de play e só carrega o iframe ao clicar).
- **Tempo de leitura:** Calculado automaticamente no build e exibido no cabeçalho e na listagem.
- **Sumário (Table of Contents):** Sidebar sticky em telas grandes destacando a seção atual durante a leitura + barra hairline de progresso de leitura no topo em ocre.
- **Callouts editoriais:** Blocos semânticos (`note`, `tip`, `warning`) integrados à paleta ocre/crimson.

### FR-05: Descoberta e Organização
- **Paleta de Comandos (`⌘K`):** Modal acessível por tecla `⌘K`/`Ctrl+K` ou botão no Header para busca instantânea em posts (título, descrição, tags, série) e ações rápidas (trocar tema, trocar idioma, ir para Portfólio/RSS).
- **Tags e Séries:**
  - Página de índice e filtro por tag (`/blog/tags/[tag]` e `/blog/en/tags/[tag]`).
  - Página de séries (`/blog/series/[slug]`) e caixa de navegação sequencial ("Parte X de Y" + anterior/próximo) dentro dos artigos da série.
- **Rascunhos (`draft: true`):** Visíveis durante `npm run dev`, automaticamente ocultos do build de produção, do índice de busca `⌘K`, do Sitemap e dos feeds RSS.

### FR-06: Distribuição e Engajamento
- **RSS Feeds:** Feeds separados por idioma (`/blog/rss.xml` para `pt-BR` e `/blog/en/rss.xml` para `en`).
- **SEO & OpenGraph:** Meta tags canônicas, `hreflang` entre `pt-BR` e `en`, Sitemap automático e metadados OpenGraph/Twitter Card por artigo.
- **Comentários (Giscus):** Integração via GitHub Discussions no final de cada post, sincronizada dinamicamente com o tema Light/Dark e o idioma (`pt`/`en`).

---

## 3. Requisitos Não-Funcionais (NFR) e Design

### NFR-01: Identidade Visual e Personalidade (Direction A)
- **Mesmos tokens do portfólio:**
  - Obsidiana hero (`#0F0F0E` / dark `#080807`), papel puro (`#FFFFFF` / dark `#111110`), superfície (`#F7F7F5` / dark `#181816`), rodapé crimson (`#7A1F1B` / dark `#531614`).
  - Acentos: Ocre (`#8F600B` / `#DFB354`) e Crimson (`#8F2622` / `#DC6E68`).
  - Tipografia: `Oswald` (display), `Mona Sans` (corpo/UI), `IBM Plex Mono` (metadados, código, datas, tags).
- **Sincronia de Tema com o Portfólio:** Reutilizar a mesma chave `localStorage.getItem("portfolio-theme")` para que alternar Light/Dark no portfólio ou no blog mantenha a escolha em todo o domínio `andersonzero0.github.io`.
- **Personalidade Editorial (Anti-AI-Slop):**
  - Hero obsidiana com título monumental + **painel elevado de Artigo em Destaque** (*Featured Dispatch*) fazendo a ponte visual entre o fundo escuro e o canvas branco (mesmo gesto arquitetural do *Architecture Inspector* do portfólio).
  - Listagem editorial tipográfica com ritmo forte (em vez de grades genéricas de cards SaaS com thumbnails aleatórias).
  - Rodapé crimson com o **Pegasus bipartido** cruzando a costura exata papel → crimson, conectando o blog de volta ao portfólio.
  - Respeito estrito a `prefers-reduced-motion`, foco visível (`outline: 2px solid var(--ochre)`), e acessibilidade semântica.

### NFR-02: Segurança e Performance
- **Zero superfície administrativa em produção** (site 100% estático no GitHub Pages).
- **JavaScript mínimo no cliente:** apenas para a ilha do `⌘K`, toggle de tema, cópia de código, facade do YouTube e Giscus.
- **Compatibilidade total com `base: '/blog'`:** todos os links internos, imagens, fontes, RSS e assets devem resolver corretamente sob o subpath `/blog`.

---

## 4. Critérios de Aceite da v1
- [ ] `npm run build` gera site 100% estático em `dist/` sem erros de TypeScript/Zod e sem nenhuma rota `/keystatic`.
- [ ] `npm run dev:cms` abre o Keystatic localmente permitindo editar posts `pt-BR` e `en`.
- [ ] Todos os links, assets, RSS, busca `⌘K` e alternância `pt-BR ↔ en` funcionam sob `/blog`.
- [ ] Posts de exemplo demonstram: Markdown/MDX, Shiki + copiar código, diagrama Mermaid, componente `<YouTube>`, série multi-parte, tradução vinculada e rascunho filtrado no build.
- [ ] Workflow de GitHub Actions pronto para deploy automático no GitHub Pages.
