# Anderson Viana — Blog (`andersonzero0.github.io/blog`)

Blog pessoal de engenharia construído com **Astro 5**, **Tailwind CSS** e **Markdown / MDX**, esteticamente inspirado no portfólio [andersonzero0.github.io](https://andersonzero0.github.io) e hospedado estaticamente no GitHub Pages.

## Comandos principais

```bash
# Desenvolvimento local (http://localhost:4321/)
npm run dev

# Checagem de tipos + build estático de produção (base /blog)
npm run check && npm run build

# Preview do build de produção
npm run preview
```

## Publicando novos artigos

Crie um arquivo `.md` ou `.mdx` em:
- `src/content/posts/pt/` para artigos em **Português (`pt-BR`)**
- `src/content/posts/en/` para artigos em **Inglês (`en`)**

Exemplo de frontmatter:

```yaml
---
title: "Título do artigo"
description: "Resumo curto do artigo."
pubDate: 2026-12-26
tags: ["NestJS", "Backend"]
featured: false
draft: false
# Opcionais:
# updatedDate: 2026-12-27
# series: "slug-da-serie"
# seriesTitle: "Nome da Série"
# seriesOrder: 1
# translationKey: "chave-para-vincular-pt-e-en"
---
```

### Recursos disponíveis em Markdown / MDX
- **Blocos de código:** Shiki com tema dual Light/Dark + botão de copiar automático.
- **Diagramas Mermaid:** use blocos ` ```mermaid ` normalmente (renderização sob demanda adaptada ao tema).
- **Vídeos do YouTube:** em arquivos `.mdx`, importe `<YouTube id="VIDEO_ID" title="Título" />` de `@/components/mdx/YouTube.astro` (padrão *facade* com `youtube-nocookie.com`).
- **Objetos 3D por artigo (Sculta):** crie um script `.sculta` em `src/content/models/<slug>.sculta`, rode `npm run models` para gerar `public/models/<slug>.glb` e adicione `model3d: "<slug>"` (e opcionalmente `model3dCaption`) no frontmatter do artigo.
- **Callouts:** importe `<Callout type="note|tip|warning" title="...">` de `@/components/mdx/Callout.astro`.
- **Rascunhos:** defina `draft: true` para visualizar no `dev` e ocultar automaticamente da produção, RSS e busca `⌘K`.

## Ativando comentários (Giscus)

1. Habilite **GitHub Discussions** no repositório `andersonzero0/blog`.
2. Gere os IDs em [giscus.app](https://giscus.app).
3. Preencha `repoId` e `categoryId` em `src/lib/site.ts`.

## Deploy no GitHub Pages

O workflow `.github/workflows/deploy.yml` faz build e deploy automático a cada push na branch `main`. No GitHub, selecione **Settings → Pages → Source: GitHub Actions**.
