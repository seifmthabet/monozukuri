# MONOZUKURI

**Understand deeply. Build deliberately.**

MONOZUKURI is an Engineering & Technology Academy: a public knowledge environment for carefully written engineering documentation, learning materials, and technical notes.

## v1.0 scope

- Public Markdown/MDX documentation built with Astro + Starlight.
- Static generation with Pagefind search, responsive navigation, table of contents, static Mermaid diagrams, and light and dark themes.
- A content-driven homepage, five educational content types, templates, and a contributor validation workflow.
- Static GitHub Pages deployment at <https://seifmthabet.github.io/monozukuri/>.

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
| `npm run validate` | Run type checks and content validation (frontmatter basics, internal links, images, imports, drafts) |
| `npm run validate:content` | Run only the content validation script |
| `npm run build` | Build the static site into `dist/` (full schema and rendering validation; excludes drafts) |
| `npm run preview` | Preview the production build locally at `/monozukuri/` |

## Deployment

The production site is a static GitHub Pages project site:

- **URL:** <https://seifmthabet.github.io/monozukuri/>
- **Site origin and base path:** `siteUrl` and `basePath` in `src/config/site.ts` (`https://seifmthabet.github.io` and `/monozukuri`).
- **Deploy workflow:** `.github/workflows/deploy.yml` runs on pushes to `main` and on manual dispatch. It runs `npm ci`, `npm run validate`, `npm run build`, then uploads and deploys `dist/` with GitHub Pages actions.
- **One-time repository setting:** In GitHub, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. The workflow needs `pages: write` and `id-token: write`, which are declared in the workflow file.

Detailed setup, verification, limitations, and release notes are in [`RELEASE.md`](RELEASE.md).

## Project structure

```
.
├── astro.config.mjs        # Starlight config, sidebar, components, custom CSS, fonts
├── ec.config.mjs           # Expressive Code charcoal theme configuration
├── DESIGN.md               # MONOZUKURI design system and tokens
├── ARCHITECTURE.md         # v1.0 architecture, content model, and extension points
├── RELEASE.md              # v1.0 release notes, setup, deployment, and limitations
├── public/                 # Static assets (currently the placeholder favicon)
├── scripts/                # Content validation script used by `npm run validate`
├── templates/              # Copyable Markdown/MDX templates for each content type
├── src/
│   ├── assets/             # Source images optimized by Astro
│   ├── components/
│   │   ├── docs/           # Breadcrumbs, content metadata, related content
│   │   ├── starlight/      # Starlight shell overrides
│   │   ├── teaching/       # Educational content components
│   │   └── ui/             # Alert, Badge, Button, Card, Searchbar
│   ├── content/
│   │   └── docs/           # Markdown/MDX documentation routes
│   │       ├── contributing/      # Content model and authoring guide
│   │       ├── exercises/         # Practical exercises
│   │       ├── knowledge-base/    # Reusable articles by discipline/topic
│   │       ├── learning-tracks/   # Ordered learning paths
│   │       ├── notes/             # Short technical notes
│   │       └── sessions/          # Academy session materials
│   ├── content.config.ts   # Extended Starlight docs collection schema
│   ├── styles/             # Tokens, typography, global, layout, components, content CSS
│   └── utils/content.ts    # Content type labels, dates, links, reading time
└── tsconfig.json
```

## Authoring docs

- Read the contributor overview at [`src/content/docs/contributing/index.md`](src/content/docs/contributing/index.md) for the content model, frontmatter rules, related links, and public publishing rules.
- Follow the [Contributor guide](src/content/docs/contributing/authoring-guide.md) (`/contributing/authoring-guide/`) for the step-by-step workflow: prerequisites, local preview, templates, valid frontmatter, links, code, diagrams, images, validation, drafts, Git commits, pull requests, and publishing.
- Copy the matching starting file from [`templates/`](templates/) into `src/content/docs/` and replace the placeholders.
- Run `npm run validate` before committing, and `npm run build` before opening a pull request. Drafts preview locally and are excluded from production builds and search.
- Use `src/assets/` for content images optimized by Astro, and `public/` for shared static assets such as favicons.
- Use `DESIGN.md` and the existing components in `src/components/` rather than introducing parallel styles or UI libraries.

## Status

MONOZUKURI v1.0 is ready for static deployment. It includes the public homepage, five educational content types, reusable reading components, static search, the contributor workflow, and GitHub Pages deployment configuration. See [`RELEASE.md`](RELEASE.md) for release notes and known limitations, and `ARCHITECTURE.md` for architecture decisions.
