# MONOZUKURI

**Understand deeply. Build deliberately.**

MONOZUKURI is an Engineering & Technology Academy: a public knowledge environment for carefully written engineering documentation, learning materials, and technical notes.

## v1.0 scope

- Public Markdown/MDX documentation built with Astro + Starlight.
- Static generation with Pagefind search, sidebar navigation, table of contents, and responsive layouts.
- Owner and contributors author documents in the repository and publish through a static build.

Out of scope for v1.0: authentication, databases, backend APIs, online editing, collaboration, comments, payments, progress tracking, certificates, quizzes, admin dashboards.

## Stack

- **Astro** 7.5.x (`^7.3.6`) — static site framework.
- **Starlight** 0.43.x — documentation theme, sidebar, search, and accessibility foundations.
- **Sharp** — image optimization.
- **Type checking** — `@astrojs/check` + TypeScript.
- **Styles** — native CSS with tokens in `src/styles/tokens.css` and the MONOZUKURI system in `DESIGN.md`.

Node.js `>=22.23.4` is required by the installed Astro version.

## Commands

| Command | Purpose |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Start local docs development server |
| `npm run check` | Run Astro/TypeScript checks |
| `npm run build` | Build the static site into `dist/` |
| `npm run preview` | Preview the production build locally |

## Project structure

```
.
├── astro.config.mjs        # Starlight config, sidebar, components, custom CSS, fonts
├── ec.config.mjs           # Expressive Code charcoal theme configuration
├── DESIGN.md               # MONOZUKURI design system and tokens
├── ARCHITECTURE.md         # v1.0 architecture decisions and extension points
├── public/                 # Static assets (currently the placeholder favicon)
├── src/
│   ├── assets/             # Source images optimized by Astro
│   ├── components/
│   │   ├── starlight/      # Starlight shell overrides
│   │   ├── teaching/       # Educational content components
│   │   └── ui/             # Alert, Badge, Button, Card, Searchbar
│   ├── content/
│   │   └── docs/           # Markdown/MDX documentation routes
│   ├── content.config.ts   # Docs content collection
│   └── styles/             # Tokens, typography, global, layout, components, content CSS
└── tsconfig.json
```

## Authoring docs

- Place `.md` or `.mdx` files under `src/content/docs/`. File paths become routes.
- Every page needs Starlight frontmatter (`title`, optional `description`, `template`, etc.).
- Use `src/assets/` for images imported/optimized by Astro, and `public/` for shared static assets such as favicons.
- Use `DESIGN.md` and the existing components in `src/components/` rather than introducing parallel styles or UI libraries.
- Current pages under `src/content/docs/` are starter placeholders from the initial scaffold and should be replaced as the v1.0 information architecture is implemented.

## Status

This repository is at the product-foundation stage. See `ARCHITECTURE.md` for current capabilities, open release decisions, and the planned v1.0 implementation sequence.
