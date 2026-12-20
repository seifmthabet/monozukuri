---
title: Authoring guide
description: Practical steps for creating articles, notes, sessions, tracks, and exercises, writing validated frontmatter, linking content, previewing, and submitting changes.
type: page
sidebar:
  label: Authoring guide
  order: 2
---

This guide walks through the authoring workflow from a blank file to a submitted change. Read the [Contributing overview](/contributing/) for the content model and publication rules first.

## Quick workflow

1. Choose the content type from the table below.
2. Copy its template from `templates/` into `src/content/docs/` at the destination path and rename it with a lowercase kebab-case slug.
3. Replace the frontmatter placeholders and write the document in the MONOZUKURI voice.
4. Run `npm run check`, then preview with `npm run dev`.
5. Run `npm run build` before submitting to validate the full production output.
6. Commit the change on a branch and open a pull request.

| To create | Copy this template | To this destination |
| --- | --- | --- |
| Knowledge Base article | `templates/knowledge-base-article.md` | `src/content/docs/knowledge-base/<discipline>/<slug>.md` |
| Learning Track | `templates/learning-track.md` | `src/content/docs/learning-tracks/<slug>.md` |
| Session | `templates/session.mdx` | `src/content/docs/sessions/<nn>-<slug>.mdx` |
| Note | `templates/note.md` | `src/content/docs/notes/<slug>.md` |
| Practical Exercise | `templates/practical-exercise.mdx` | `src/content/docs/exercises/<slug>.mdx` |

The destination path becomes the public URL: drop the `src/content/docs/` prefix, drop the file extension, and add a trailing slash. For example, `src/content/docs/notes/why-http-is-stateless.md` is published at `/notes/why-http-is-stateless/`.

Use `.mdx` when you need Astro components in the body; `.md` is sufficient for ordinary Markdown.

## 1. Create a Knowledge Base article

1. Choose a stable discipline folder such as `knowledge-base/programming-fundamentals/`, `knowledge-base/databases/`, or `knowledge-base/backend-engineering/`. Create it if needed. For a new discipline, add a labeled group to `astro.config.mjs` under **Knowledge Base** that autogenerates from that directory, for example label `Backend Engineering` with `autogenerate: { directory: "knowledge-base/backend-engineering" }`. If the discipline has a public overview page, add its route and label to `CATEGORY_OVERVIEWS` in `src/utils/content.ts` so breadcrumbs and article back-links resolve to it.
2. Copy `templates/knowledge-base-article.md` to `src/content/docs/knowledge-base/<discipline>/<topic-slug>.md` and use `type: knowledge-base`.
3. Follow the six MONOZUKURI lenses in the template: **Problem**, **Motivation**, **Theory**, **Mechanics**, **Implementation**, and **Engineering judgment**. Every lens does not need equal length, but the article should explain why the idea exists, how it works, how to apply it, and what it costs.
4. Keep the article reusable outside any training season or session. Link to a session or exercise if relevant, but do not make the explanation depend on them.
5. Link related notes, exercises, or sessions in `related` rather than copying their material.

## 2. Create a Note

1. Copy `templates/note.md` to `src/content/docs/notes/<slug>.md` and use `type: note`.
2. Keep it short and focused: an observation, a useful explanation, or a reference with enough context to be useful later.
3. Notes do not need the full six-lens structure. Use the sections that help the reader, and link to a reusable article when the full explanation already exists.
4. Add `related` links so readers can move between the note and the longer material.

## 3. Create a Learning Track

1. Copy `templates/learning-track.md` to `src/content/docs/learning-tracks/<slug>.md` and use `type: learning-track`.
2. Describe the audience, outcomes, and the deliberate order of study.
3. Link to existing Knowledge Base articles, sessions, and exercises instead of duplicating their contents. If a needed article does not exist yet, write that article first or link only to documents that exist.
4. Use `related` for the main entry points to the track.

## 4. Create a Session page

1. Copy `templates/session.mdx` to `src/content/docs/sessions/<nn>-<slug>.mdx`, where `<nn>` is a zero-padded sequence such as `02`.
2. Set `type: session` and `sessionNumber` to the matching positive whole number, for example `sessionNumber: 2`. `sessionNumber` is required for sessions and displayed as `Session 02`.
3. Optionally set `track` to the slug of the Learning Track the session belongs to.
4. Include a session overview, learning objectives, topics covered, reusable preparation links, practical work, references, and any public session-specific notes.
5. Link to the reusable Knowledge Base articles and exercises. Do not paste their explanations into the session page.
6. The session template imports existing educational panels (`.astro` files). Adjust the relative import path if you place the file in a nested folder; from `sessions/` the path to `src/components/` is `../../../components/`.

## 5. Create a Practical Exercise

1. Copy `templates/practical-exercise.mdx` to `src/content/docs/exercises/<slug>.mdx` and use `type: exercise`.
2. Set `difficulty` to `beginner`, `intermediate`, or `advanced`, and optionally set `track` to the related Learning Track slug.
3. State the problem, requirements, constraints, hints, expected outcome, and related documentation. Make the constraints specific enough that a learner can tell whether they met them.
4. Link related Knowledge Base articles and sessions in `related` as well as in the body where useful.
5. Do not include credentials, private endpoints, or personal data in instructions or examples.

## Write frontmatter

Every file starts with YAML between `---` fences. The schema validates fields at build time and rejects unknown keys. Here is a typical content document:

```yaml
---
title: Inspect a Request with curl
description: Send one HTTPS request and separate transport evidence from application behavior.
type: exercise
author: "Your Name"
contributors:
  - "Reviewer Name"
publishedAt: "2026-12-19"
updatedAt: "2026-12-20"
difficulty: beginner
track: learning-tracks/backend-engineering
related:
  - knowledge-base/backend-engineering/http-request-lifecycle
  - sessions/01-the-request-path
---
```

Field rules:

- **All documents:** `title`, `description`, and `type` are required. `type` must be `knowledge-base`, `learning-track`, `session`, `note`, `exercise`, or `page`.
- **Content documents (all types except `page`):** `author` and `publishedAt` are required.
- **Dates:** use quoted ISO `YYYY-MM-DD`; `updatedAt` needs `publishedAt` and cannot be earlier. Invalid calendar dates fail validation.
- **Sessions:** `sessionNumber` is required and must be a positive whole number. Do not use it on other types.
- **Tracks:** `track` is optional for Knowledge Base, session, note, and exercise documents and must reference a published learning-track slug.
- **Learning Track metadata:** `audience` (a short sentence about who the track is for) and `startHere` (a published docs slug) are optional and only valid on learning-track documents. The homepage uses them to explain who the track serves and where to begin.
- **Featured content:** set `featured: true` on a small number of content documents to show them in the homepage Featured content section. The section shows up to three featured documents and hides itself when none are marked. `featured` is not valid on `page` documents.
- **Related links:** `related` is an array of unique docs slugs without a leading slash or extension.
- **`type: page`:** use this for site pages such as contributor docs. `author` and `publishedAt` are optional, while `sessionNumber`, `track`, and `difficulty` are not allowed.
- **Draft:** set `draft: true` to hide an unfinished document from the production build. It still appears in local development.

If a build reports a schema error, fix the named file and field. Never weaken the schema to accept a typo or a malformed date.

## Homepage discovery

The homepage is generated from the content collection, so there is no list of titles or URLs to maintain:

- **Knowledge Base categories** come from published `knowledge-base` articles grouped by discipline folder. A category appears only when it has a published article and a discipline overview page (`knowledge-base/<discipline>/index.md`) with a title and description.
- **Learning Tracks** come from published `learning-track` documents, using `audience`, `startHere`, and `related` frontmatter.
- **Recently updated** comes from published content documents ordered by `updatedAt`, then `publishedAt`. Drafts are always excluded.
- **Featured content** comes from documents with `featured: true`.
- **Start exploring** counts come from published documents and section overview pages.

Add a new discipline by creating its folder, its overview page, and at least one published article. No homepage edit is needed.

## Link related documents

There are two complementary ways to link content without copying it:

1. **Related cards:** list docs slugs in `related` frontmatter. The page footer renders a Related content section with the title, type label, and description of each target. Missing, self-referencing, or draft targets in a published document fail the production build.
2. **Inline links:** write ordinary Markdown links to absolute site paths, such as `[The HTTP Request Lifecycle](/knowledge-base/backend-engineering/http-request-lifecycle/)`. Use inline links when the reader needs the reference at a specific point in the explanation.

Use `track` when an article, note, session, or exercise should expose its Learning Track relationship in the page metadata. A Learning Track itself should link to reusable articles in its sequence; a session or exercise should link back to the article it applies.

## Add images and diagrams

- Put content images in `src/assets/` so Astro can optimize them. Reference them from Markdown with a path relative to the document. For a file in `knowledge-base/backend-engineering/`, that looks like `../../../../assets/request-path.webp`; adjust the number of `../` segments for the document's depth.
- Use `public/` only for shared static assets that do not need optimization, such as a favicon. Reference those with a root path such as `/favicon.svg`.
- Write alt text that communicates the point of the image, for example: `![A request crossing DNS, TCP/TLS, HTTP, and application boundaries](../../../../assets/request-path.webp)`. If the diagram contains text the reader needs, repeat the essential information in prose or a table.
- Prefer the `Figure` component in `.mdx` when a responsive image needs a caption, credit, or explicit responsive sizing. `alt` is required:

```mdx
import Figure from "../../../../components/media/Figure.astro";
import requestPath from "../../../../assets/request-path.webp";

<Figure
  src={requestPath}
  alt="A request crosses browser, network, gateway, and service boundaries; each can fail independently."
  caption="Figure 1. Each boundary produces its own evidence."
  credit="MONOZUKURI Engineering"
/>
```

- Render diagrams from text with a fenced `mermaid` block. Diagrams are rendered to static inline SVG at build time — no Mermaid script ships to the browser. Both `.md` and `.mdx` support this. Give every diagram a `title`, `caption`, and `description` so the figure and its accessible alternative are complete:

````md
```mermaid title="Cache lookup path" caption="Figure 1. A read checks each layer in order." description="A left-to-right flowchart: Browser to CDN edge to Reverse proxy to Application cache to Database."
flowchart LR
  B[Browser] --> C[CDN edge] --> P[Reverse proxy] --> A[Application cache] --> D[(Database)]
```
````

- In `.mdx`, `<Mermaid>` accepts the same diagram as a `code` prop plus `title`, `caption`, and `description` props when the source needs to be computed or stored in a variable. Mermaid diagrams use the active theme's colors automatically, and wide diagrams scroll inside their own panel rather than overflowing the article. Keep node labels short, do not rely on color alone to carry meaning, and include the diagram's essential message in the caption or surrounding prose. Invalid Mermaid syntax fails the build with the document path.
- Do not embed remote iframes, large client scripts, or external diagram hosts in content. Keep secrets, private infrastructure names, and personal data out of all diagrams and screenshots.

## Use code blocks

Use fenced code blocks with a language identifier so syntax highlighting, the automatic language label, and the copy button work:

````md
```ts title="server/handler.ts" showLineNumbers
export function handle(raw: string) {
  return JSON.parse(raw);
}
```
````

- `title="..."` labels the block's filename or purpose.
- `showLineNumbers` opts a block into line numbers. They are off by default so short snippets stay uncluttered.
- `wrap` wraps long lines instead of horizontal scrolling; omit it when alignment matters, such as commands or aligned output. Long blocks scroll inside the code frame and remain focusable with the keyboard.
- Keep examples small enough to read in the article. Prefer one focused snippet over a full file, use comments to explain non-obvious intent, and never paste credentials or real tokens. Inline code such as `npm run check` uses single backticks.

## Callouts, tables, and terminology

- In `.md`, use Starlight asides such as `:::note[Title]`, `:::caution[Title]`, and `:::danger[Title]`. Keep them brief and reserve them for information the reader could miss.
- In `.mdx`, reuse `Alert` rather than creating a one-off callout. It supports four semantic variants — `info`, `important`, `warning`, and `danger` — and the variant label is used as the default title when `title` is omitted:

```mdx
import Alert from "../../../../components/ui/Alert.astro";

<Alert variant="warning" title="A timeout is ambiguous">
  The server may still finish the work after the client stops waiting.
</Alert>
```

- Write comparison tables with a header row. Tables scroll horizontally inside a focusable region on narrow screens, so keep cells concise and avoid using tables for page layout.
- Use definition lists for terms and compact glossaries:

```md
Idempotency
: A contract that repeating an operation has the same intended effect as performing it once.

Revalidation
: Asking the origin whether a stale cached copy is still usable.
```

## Use educational components

Session and exercise pages compose existing Astro components in `.mdx`. Import only what the page needs; each component wraps the shared `LearningPanel` and exposes an optional `title`, `id`, `eyebrow`, `headingLevel`, and `class`:

- `LearningObjectives` — what the reader will be able to do.
- `KeyTakeaways` — the few points worth remembering.
- `ImportantConcepts` — terms and distinctions that need precision.
- `Prerequisites` — knowledge, tools, or reading required first.
- `WorkedExample` — a reasoning walkthrough that shows the evidence or decision process.
- `PracticalExercise` — a hands-on task linked to an exercise page.
- `FurtherReading` — curated public references.

From a file directly under `sessions/` or `exercises/`, imports use `../../../components/teaching/<Component>.astro`. Use `.mdx` when importing components. Keep panels focused: do not hide ordinary explanations inside them or duplicate the same content in multiple panels.

## Preview and validate locally

Install dependencies once, then use the development server while writing:

```bash
npm install
npm run dev
```

Open the local URL printed by Astro. Draft documents are available in development with a draft notice. Before sharing or opening a pull request, run:

```bash
npm run check
npm run build
npm run preview
```

`npm run check` runs Astro and TypeScript checks. `npm run build` validates frontmatter and cross-references, excludes drafts, generates the static site, and builds the Pagefind search index. `npm run preview` serves the production build so you can verify that the draft is absent and the page appears in navigation and search. Use a temporary draft to verify exclusion if needed, then remove or publish it.

## Submit changes through Git

Work on a branch, review the diff, and open a pull request:

```bash
git switch -c docs/your-change
git status
git diff
git add src/content/docs/path/to/your-document.md
git commit -m "docs: add your document"
git push -u origin docs/your-change
```

Include templates or component changes in the same commit only when they are part of the change. In the pull request, explain what the document teaches and which pages it links to. The repository's CI workflow runs a clean install, `npm run check`, and `npm run build` on pushes and pull requests.

Remember that publishing is public: a merged document becomes part of the static site and search index. Drafts are not access control, and Git history or repository access is separate from website visibility. Never commit secrets or private information.
