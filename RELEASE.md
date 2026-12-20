# MONOZUKURI v1.0 Release Notes

**Release date:** 2026-12-20  
**Version:** 1.0.0  
**Status:** Ready for public static deployment  
**Tagline:** Understand deeply. Build deliberately.

MONOZUKURI is a public Engineering & Technology Academy. Version 1.0 publishes carefully written Markdown and MDX documentation, learning tracks, sessions, notes, and practical exercises as a static website.

## What is included in v1.0

- Public homepage with academy identity and discovery sections generated from published content: Knowledge Base categories, Learning Tracks, recently updated documents, featured content, and academy principles.
- Five educational content types with validated frontmatter: Knowledge Base article, Learning Track, Session, Note, and Practical Exercise.
- Starlight documentation shell with responsive header navigation, sidebar groups, mobile drawer, breadcrumbs, table of contents, and previous/next links.
- Reading experience with syntax highlighting, code block labels, copy buttons, static Mermaid diagrams rendered to inline SVG, responsive tables in keyboard-focusable scroll regions, callouts, educational panels, and a figure component with optimized responsive images.
- Light and dark themes with saved preference and accessible focus states.
- Static Pagefind search across published content. Search shows content type labels, supports keyboard navigation, and provides empty and no-results states.
- Contributor workflow: copyable templates for all five content types, a 14-step contributor guide, content validation script, type checking, and CI verification.
- Draft support through Starlight's `draft: true`. Drafts appear in local development and are excluded from production routes, navigation, and search.
- GitHub Pages deployment configuration for the project URL `https://seifmthabet.github.io/monozukuri/`, including the `/monozukuri` base path, canonical metadata, sitemap generation, and automatic base-path prefixing for Markdown links and images.

Out of scope for v1.0 and not included: authentication, user accounts, database, backend API, online editing, comments, real-time collaboration, learning progress, certificates, and payments.

## Setup

### Prerequisites

- Node.js `22.23.4` or newer. The installed Astro version requires it.
- npm, using the repository lock file.
- Git.

### Install

```bash
git clone https://github.com/seifmthabet/monozukuri.git
cd monozukuri
npm ci
```

Use `npm ci` for a clean install that matches `package-lock.json`. Use `npm install` only when intentionally changing dependencies.

## Local development

```bash
npm run dev
```

The development server prints the local URL, usually `http://localhost:4321/monozukuri/`. The site uses the `/monozukuri` base path in both development and production. Stop the server with `Ctrl+C`.

Useful checks:

```bash
npm run check            # Astro and TypeScript checks
npm run validate         # astro check plus content validation
npm run validate:content # content validation only
npm run build            # static production build into dist/
npm run preview          # preview the production build locally
```

`npm run validate` checks required frontmatter fields, dates, content type rules, internal and relative links, local images and alt text, local MDX imports, links from published documents to drafts, and formatting consistency. `npm run build` performs the authoritative schema and rendering checks, excludes drafts, generates the sitemap, and builds the Pagefind index.

## Content contribution

Read the public contributor pages:

- `/contributing/` — content model, frontmatter contract, related links, and public publishing rules.
- `/contributing/authoring-guide/` — full workflow from local checkout to merged pull request, including templates, frontmatter, links, code blocks, Mermaid diagrams, images, validation, drafts, and Git workflow.

Starting files for each content type live in `templates/`:

- `templates/knowledge-base-article.md`
- `templates/learning-track.md`
- `templates/session.mdx`
- `templates/note.md`
- `templates/practical-exercise.mdx`

Copy the matching template into `src/content/docs/`, rename it with a lowercase kebab-case slug, and replace all placeholders. Write root-relative links without the `/monozukuri` base path; the build adds the base path automatically. Run `npm run validate` and `npm run build` before opening a pull request. Never commit secrets, tokens, private member information, or internal-only material in published files or drafts; drafts are not access control.

## Build and deployment

### Build output

```bash
npm run build
```

The static output is written to `dist/`. It contains 17 HTML files: the homepage, 15 other published content pages (16 published pages in total), and the `404.html` fallback. It also contains the sitemap, favicon, optimized images, CSS, client scripts, and the Pagefind search assets. The production Pagefind index contains 16 published pages.

### GitHub Pages configuration

The deployment target is a GitHub Pages project site:

| Setting | Value |
| --- | --- |
| Production URL | `https://seifmthabet.github.io/monozukuri/` |
| `site` | `https://seifmthabet.github.io` |
| `base` | `/monozukuri` |
| Source of these values | `siteConfig.siteUrl` and `siteConfig.basePath` in `src/config/site.ts` |
| Deploy workflow | `.github/workflows/deploy.yml` |
| Verify workflow | `.github/workflows/ci.yml` |

The deploy workflow runs on pushes to `main` and on manual dispatch. It has these steps:

1. Checkout the repository.
2. Set up Node.js 22 with npm caching.
3. Configure GitHub Pages.
4. Run `npm ci`.
5. Run `npm run validate`.
6. Run `npm run build`.
7. Upload `dist/` as the Pages artifact.
8. Deploy the artifact to the `github-pages` environment using `actions/deploy-pages`.

Workflow permissions are `contents: read`, `pages: write`, and `id-token: write`. No secrets are required.

One-time repository setup: in GitHub, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.

To use a custom domain or move to a user site at the domain root, update `siteUrl` and `basePath` in `src/config/site.ts`, add the custom domain in GitHub Pages, and rebuild. Root-relative links and images receive the new base path automatically.

## Release verification summary

Checks run on 2026-12-20 in the local environment:

| Check | Result |
| --- | --- |
| `npm run validate` | Passed: Astro check reported 0 errors, 0 warnings, 0 hints across 54 files; content validator passed 16 documents, 37 links, 1 image, 18 local imports. |
| `npm run build` | Passed: 17 static pages built; sitemap generated; Pagefind indexed 16 pages. |
| Static output link audit | Passed: 17 HTML files checked; every root-relative link and asset used `/monozukuri/`; no broken internal targets. |
| Draft exclusion test | Passed: a temporary `draft: true` page produced no route, no HTML, and no search token in `dist/`; Pagefind page count stayed at 16. |
| Browser journeys (Chromium headless) | Homepage sections, Knowledge Base hierarchy and related links, Learning Tracks, Session 01, exercise, note, previous/next links, TOC, code copy, Mermaid SVG diagrams, tables, callouts, images, 404 page, and search worked. |
| Responsive checks | No horizontal page overflow, header overlap, or missing alt text at 1440, 1280, 768, 390, and 320 px on 11 representative pages. Code blocks, tables, and wide diagrams scroll inside their own regions. Mobile sidebar and mobile navigation panel open, trap focus, close with Escape, and restore focus. |
| Search checks | `Ctrl+K` opens search; all five content types are searchable; results use `/monozukuri/` URLs; arrow keys move between results; Escape closes and returns focus; empty and no-results states display. |
| Theme checks | Light and dark themes switch through the theme selector and persist across reload; code blocks keep readable charcoal styling in both themes. |
| Accessibility audit (axe-core 4.10.2) | 0 violations on 7 representative pages, in light and dark themes, at desktop 1440 px and mobile 390 px (28 page/theme/viewport combinations). |
| Reduced motion | Transition durations reduce when `prefers-reduced-motion: reduce` is set. |

Not verified in this environment: the GitHub Actions deploy workflow was not executed on GitHub, and the live GitHub Pages URL was not deployed or loaded. Browser checks used headless Chromium only; Firefox, Safari, physical mobile devices, and screen readers were not tested.

## Known limitations

- **Search scope:** Pagefind provides static keyword and prefix search only. There is no fuzzy matching, semantic search, or custom ranking.
- **Fonts:** Manrope, Inter, and JetBrains Mono load from Google Fonts. If the network or font host is unavailable, text falls back to system fonts.
- **Brand assets:** The favicon is still the placeholder SVG; final brand assets are not included.
- **Content depth:** Each content type has representative published content. The site is ready to accept more curriculum without platform changes.
- **Language:** The site and validator messages are English only.
- **Search enhancement text:** The no-results hint depends on Pagefind's English message starting with `No results`.
- **Base path:** The site is configured for the GitHub Pages project path `/monozukuri`. A custom domain or root deployment requires a configuration change and rebuild.
- **Automated browser tests:** Browser, responsive, and accessibility checks were run manually for this release. No Playwright or similar browser test suite is committed to the repository.

## Future improvements

1. Add final brand assets and self-hosted fonts.
2. Add automated Playwright and axe-core browser checks to CI, covering desktop and mobile widths plus light and dark themes.
3. Add a post-build link checker to CI for the deployed base path.
4. Expand curriculum content and add more disciplines when real material is ready.
5. Add tags or richer taxonomy only when a browsing or filtering need exists.
6. Add a custom domain with updated `siteUrl` and `basePath` when one is available.
