---
title: Contributor guide
description: Create, edit, preview, validate, and publish MONOZUKURI documents from a local checkout, including templates, frontmatter, links, images, code blocks, diagrams, drafts, and Git collaboration.
type: page
sidebar:
  label: Contributor guide
  order: 2
---

This guide walks through the full authoring workflow: from a local checkout to a merged pull request. Read the [Contributing overview](/contributing/) for the content model and frontmatter reference first.

MONOZUKURI has no online editor, database, or CMS. Markdown and MDX files in this repository are the source of truth. Contributors write documents locally, preview them, validate them, and submit changes through Git.

## 1. Repository prerequisites

Install these tools before you start:

- **Node.js 22.23.4 or newer** — declared in the `engines` field of `package.json`.
- **npm** — the package manager used by the repository and its lock file.
- **Git** — for branches, commits, and pull requests.
- A text editor that can edit Markdown and YAML.

Check your versions:

```bash
node --version
npm --version
git --version
```

If you do not have write access to the repository, fork it on GitHub and work from your fork.

## 2. Install dependencies

Clone the repository and install the locked dependencies once:

```bash
git clone https://github.com/seifmthabet/monozukuri.git
cd monozukuri
npm install
```

Use `npm ci` instead of `npm install` when you want a clean install that matches `package-lock.json` exactly. The CI workflow uses `npm ci`.

## 3. Run the local development server

Start the local site:

```bash
npm run dev
```

Open the local URL printed by Astro. The site uses the `/monozukuri` base path, so the local address is usually <http://localhost:4321/monozukuri/>. The dev server rebuilds when you save a document. Stop it with `Ctrl+C`.

If the port is already in use, choose another one:

```bash
npm run dev -- --port 4322
```

Use the dev server while writing. It shows draft documents with a draft notice, so you can preview unfinished work.

## 4. Find the right content directory

Every public document lives under `src/content/docs/`. The directory and file name become the public URL.

| Content type | `type` value | Directory | Template |
| --- | --- | --- | --- |
| Knowledge Base article | `knowledge-base` | `src/content/docs/knowledge-base/<discipline>/` | `templates/knowledge-base-article.md` |
| Technical note | `note` | `src/content/docs/notes/` | `templates/note.md` |
| Session | `session` | `src/content/docs/sessions/` | `templates/session.mdx` |
| Practical exercise | `exercise` | `src/content/docs/exercises/` | `templates/practical-exercise.mdx` |
| Learning track | `learning-track` | `src/content/docs/learning-tracks/` | `templates/learning-track.md` |
| Site or contributor page | `page` | `src/content/docs/contributing/` or an existing page folder | Copy a nearby page |

Use lowercase kebab-case file names. Drop `src/content/docs/`, the file extension, and add a trailing slash to get the public URL. For example, `src/content/docs/notes/why-http-is-stateless.md` is published at `/notes/why-http-is-stateless/`.

Use `.md` for ordinary Markdown. Use `.mdx` only when the page imports an Astro component from `src/components/`.

A new Knowledge Base discipline also needs:

1. A labeled nested sidebar group in `astro.config.mjs` under **Knowledge Base** that autogenerates from `knowledge-base/<discipline>/`.
2. An overview page at `src/content/docs/knowledge-base/<discipline>/index.md` with `type: page` and `sidebar.hidden: true`.
3. An entry in `CATEGORY_OVERVIEWS` in `src/utils/content.ts` so breadcrumbs and category links resolve.

## 5. Create a document from a template

Copy the matching template into the correct directory and rename it with your slug. Examples:

```bash
# Knowledge Base article
cp templates/knowledge-base-article.md src/content/docs/knowledge-base/backend-engineering/my-article.md

# Technical note
cp templates/note.md src/content/docs/notes/my-note.md

# Session
cp templates/session.mdx src/content/docs/sessions/02-my-session.mdx

# Practical exercise
cp templates/practical-exercise.mdx src/content/docs/exercises/my-exercise.mdx

# Learning track
cp templates/learning-track.md src/content/docs/learning-tracks/my-track.md
```

Replace every placeholder, including `"Your Name"`, `"YYYY-MM-DD"`, `<discipline>`, and `<article-slug>`. Keep the section headings that fit the content type. Remove optional sections only when they add no value.

## 6. Write valid frontmatter

Every document starts with YAML between `---` fences. The content schema in `src/content.config.ts` validates fields at build time and rejects unknown keys.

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

- **All documents:** `title`, `description`, and `type` are required. `title` and `description` must be non-empty.
- **Content documents:** all types except `page` also need `author` and `publishedAt`.
- **Dates:** use quoted ISO `YYYY-MM-DD`. `updatedAt` requires `publishedAt` and cannot be earlier. Invalid calendar dates fail validation.
- **Sessions:** `sessionNumber` is required and must be a positive whole number. Do not use it on other types.
- **Track references:** `track` is optional for Knowledge Base, session, note, and exercise documents. It must reference a published learning-track slug.
- **Learning Track metadata:** `audience` and `startHere` are optional and valid only on learning-track documents. The homepage uses them to explain who the track serves and where to begin.
- **Featured content:** set `featured: true` on a small number of content documents. The homepage shows up to three and hides the section when none are marked. `featured` is not valid on `page` documents.
- **Related links:** `related` is an array of unique docs slugs with no leading slash and no file extension.
- **`type: page`:** use this for site and contributor pages. `author` and `publishedAt` are optional. `sessionNumber`, `track`, `difficulty`, `featured`, `audience`, and `startHere` are not allowed.
- **Draft:** set `draft: true` to keep an unfinished document out of production builds. See [Draft handling](#draft-handling) below.

If a build or validation run reports a schema error, fix the named file and field. Do not weaken the schema to accept a typo or a malformed date.

## 7. Add links between documents

There are two complementary ways to link content without copying it:

1. **Related cards:** list docs slugs in `related` frontmatter. The page footer renders a Related content section with the title, type, and description of each target. Missing, self-referencing, or draft targets in a published document fail validation and the production build.
2. **Inline links:** write ordinary Markdown links to absolute site paths, such as `[The HTTP Request Lifecycle](/knowledge-base/backend-engineering/http-request-lifecycle/)`. Do not add the `/monozukuri` deployment base path; the build adds it automatically. Use inline links when the reader needs the reference at a specific point in the explanation.

Use `track` when an article, note, session, or exercise should show its Learning Track relationship in the page metadata. A Learning Track should link to reusable articles in its sequence. A session or exercise should link back to the article it applies.

Do not copy an explanation from another document. Link to it instead.

## 8. Add code blocks and diagrams

Use fenced code blocks with a language identifier so syntax highlighting, the language label, and the copy button work:

````md
```ts title="server/handler.ts" showLineNumbers
export function handle(raw: string) {
  return JSON.parse(raw);
}
```
````

- `title="..."` labels the block's filename or purpose.
- `showLineNumbers` opts a block into line numbers. They are off by default.
- `wrap` wraps long lines instead of horizontal scrolling. Omit it when alignment matters, such as commands or aligned output.
- Keep examples small. Never paste credentials or real tokens.

Render diagrams from a fenced `mermaid` block. Diagrams become static inline SVG at build time, so no Mermaid script ships to the browser. Both `.md` and `.mdx` support this. Include `title`, `caption`, and `description`:

````md
```mermaid title="Cache lookup path" caption="Figure 1. A read checks each layer in order." description="A left-to-right flowchart: Browser to CDN edge to Reverse proxy to Application cache to Database."
flowchart LR
  B[Browser] --> C[CDN edge] --> P[Reverse proxy] --> A[Application cache] --> D[(Database)]
```
````

In `.mdx`, the `<Mermaid>` component accepts the same diagram as a `code` prop plus `title`, `caption`, and `description` props. Keep node labels short, do not rely on color alone, and repeat the essential message in the caption or nearby prose. Invalid Mermaid syntax fails the build with the document path. Wide diagrams scroll inside their own panel.

## 9. Add local images

- Put content images in `src/assets/` so Astro can optimize them.
- Reference them from Markdown with a path relative to the document. For a file in `knowledge-base/backend-engineering/`, that is `../../../../assets/request-path.webp`. Adjust the number of `../` segments for the document's depth.
- Use `public/` only for shared static assets that do not need optimization, such as a favicon. Reference those with a root path such as `/favicon.svg`.
- Write alt text that communicates the point of the image. Do not start alt text with "Image of" or "Picture of".
- Use the `Figure` component in `.mdx` when an image needs a caption, credit, or explicit sizing:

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

If a diagram contains essential text, repeat the information in prose or a table. Do not embed remote iframes, large client scripts, or external diagram hosts. Keep secrets, private infrastructure names, and personal data out of all images.

## 10. Preview the document

Keep `npm run dev` running and open your page at its local URL. Check each item:

- **Rendering:** headings, paragraphs, lists, and callouts render correctly.
- **Navigation:** the page appears in the expected sidebar group or has the intended `sidebar` settings. Drafts appear in development with a draft notice.
- **Internal links:** click each inline link and each Related content card. They should reach the intended page.
- **Frontmatter:** the page title, description, metadata row, and type label are correct.
- **Images:** every image loads, has useful alt text, and does not overflow the column.
- **Code blocks:** the language label, title, optional line numbers, and copy button work.
- **Mermaid diagrams:** each diagram renders, is readable in light and dark themes, and scrolls on narrow screens.
- **Responsive layout:** check a narrow window for horizontal overflow.

## 11. Run validation

Run the fast checks before committing:

```bash
npm run validate
```

`npm run validate` runs two steps:

1. `npm run check` runs Astro and TypeScript checks.
2. `node scripts/validate-content.mjs` checks the content files.

The content validator checks:

- required frontmatter fields, date formats, and type-specific rules;
- broken internal links and relative links;
- missing local images and empty image alt text;
- missing local MDX imports;
- published documents that link to drafts or reference draft `related`, `track`, or `startHere` slugs;
- formatting consistency: LF line endings, spaces instead of tabs, no trailing whitespace, and a final newline.

Then run the production build and preview it:

```bash
npm run build
npm run preview
```

`npm run build` performs the full authoritative validation: the complete frontmatter schema, structured cross-references, Mermaid syntax, component rendering, and Pagefind search index generation. It also excludes drafts. `npm run preview` serves the production output so you can check the built page. Both commands must pass before you open a pull request.

## 12. Commit changes

Create a branch, review your changes, and commit only the files for your change:

```bash
git switch -c docs/your-change
git status
git diff
git add src/content/docs/path/to/your-document.md
git commit -m "docs: add your document"
```

Use a clear commit message, such as `docs: add caching article` or `docs: fix broken retry example`. Include template, component, or config changes in the same commit only when they are part of the change.

## 13. Open a pull request

Push the branch and open a pull request on GitHub:

```bash
git push -u origin docs/your-change
```

In the pull request description, explain what the document teaches and which pages it links to. Keep the change focused on one topic. The repository CI workflow runs on pushes and pull requests:

1. `npm ci`
2. `npm run validate`
3. `npm run build`

After merge to `main`, the Deploy to GitHub Pages workflow repeats these checks and publishes `dist/`. Fix any failure before requesting review. A reviewer checks accuracy, structure, links, and tone. After approval, merge the pull request and delete the branch. Do not use an in-app editor or backend service; all collaboration happens in Git and pull requests.

## 14. Understand the publishing process

When a change is merged into the `main` branch, the **Deploy to GitHub Pages** workflow runs. It installs locked dependencies, runs `npm run validate` and `npm run build`, uploads `dist/`, and deploys the static site to GitHub Pages at <https://seifmthabet.github.io/monozukuri/>. Every published document becomes HTML, appears in its sidebar group and navigation, and is indexed by Pagefind search. Its text, metadata, and links are public.

### Draft handling

Set `draft: true` in frontmatter to keep an unfinished document out of production:

```yaml
draft: true
```

Draft behavior:

- **Local development:** the draft page renders at its URL with a draft notice. You can preview it and link to other drafts while working.
- **Production build:** Starlight removes the draft route, its sidebar and navigation entry, and its Pagefind search entry. It does not produce an HTML file for the draft.
- **Validation:** `npm run validate` rejects links from published documents to draft documents. A draft may reference another draft while previewing locally.
- **Verification:** run `npm run build` and `npm run preview`, then confirm that the draft URL is absent and the draft does not appear in search.
- **Publishing a draft:** remove `draft: true` (or set it to `false`), then run `npm run validate` and `npm run build` again.

Do not rely on a hidden navigation entry, `sidebar.hidden`, or an unlisted URL to protect content. Those are navigation controls, not access control. Anything committed to a public repository can be read in the repository or its history even if it is not on the website.

:::caution[Never commit private material]
Never commit secrets, API keys, access tokens, private member information, or internal-only instructions in content files, drafts, images, or examples. Draft is not a permission system.
:::

## Recipes for each content type

### Knowledge Base article

1. Copy `templates/knowledge-base-article.md` to `src/content/docs/knowledge-base/<discipline>/<topic-slug>.md` and use `type: knowledge-base`.
2. Follow the structure: **Introduction**, **Problem**, **Motivation**, **Conceptual explanation**, **Internal mechanics**, **Implementation examples**, **Trade-offs and limitations**, **Related topics**, and **Further reading**. Every section does not need equal length, but the article should explain why the idea exists, how it works, how to apply it, and what it costs.
3. Keep the article reusable outside a training season or session. Link to a session or exercise when relevant, but do not make the explanation depend on them.
4. Link related notes, exercises, or sessions in `related` instead of copying their material.

### Technical note

1. Copy `templates/note.md` to `src/content/docs/notes/<slug>.md` and use `type: note`.
2. Keep it short and focused: **Context**, **Core observation**, an **Example** where useful, and **Related references**.
3. A note does not need the full article structure. Link to a reusable article when the full explanation exists.
4. Add `related` links so readers can move between the note and longer material.

### Learning track

1. Copy `templates/learning-track.md` to `src/content/docs/learning-tracks/<slug>.md` and use `type: learning-track`.
2. Fill in **Description**, **Intended audience**, **Prerequisites**, **Learning sequence**, **Suggested practical work**, and **How to use this track**. Set `audience` and `startHere` frontmatter for the homepage.
3. Link to existing Knowledge Base articles, sessions, and exercises instead of duplicating their contents. If a needed document does not exist yet, write it first.
4. Use `related` for the main entry points to the track.

### Session

1. Copy `templates/session.mdx` to `src/content/docs/sessions/<nn>-<slug>.mdx`, where `<nn>` is a zero-padded sequence such as `02`.
2. Set `type: session` and `sessionNumber` to the matching positive whole number, for example `sessionNumber: 2`. It is displayed as `Session 02`.
3. Optionally set `track` to the slug of the Learning Track.
4. Include a session overview, learning objectives, prerequisites, agenda, topics covered, reusable Knowledge Base links, practical work, references, and public session notes.
5. The session template imports existing educational panels. From `sessions/`, the path to `src/components/` is `../../../components/`. Adjust it when the file is nested deeper.

### Practical exercise

1. Copy `templates/practical-exercise.mdx` to `src/content/docs/exercises/<slug>.mdx` and use `type: exercise`.
2. Set `difficulty` to `beginner`, `intermediate`, or `advanced`, and optionally set `track`.
3. State the **Problem statement**, **Requirements**, **Constraints**, **Expected outcome**, **Hints**, and **Related concepts**. Make the constraints specific enough that a learner can tell whether they met them.
4. Link related Knowledge Base articles and sessions in `related` and in the body where useful.
5. Do not include credentials, private endpoints, or personal data.

## Callouts, tables, and educational components

- In `.md`, use Starlight asides such as `:::note[Title]`, `:::caution[Title]`, and `:::danger[Title]`. Keep them brief.
- In `.mdx`, reuse `Alert` instead of creating a one-off callout. It supports `info`, `important`, `warning`, and `danger` variants, and the variant label is the default title:

```mdx
import Alert from "../../../../components/ui/Alert.astro";

<Alert variant="warning" title="A timeout is ambiguous">
  The server may still finish the work after the client stops waiting.
</Alert>
```

- Write comparison tables with a header row. Tables scroll horizontally inside a focusable region on narrow screens. Keep cells concise.
- Use definition lists for terms and compact glossaries:

```md
Idempotency
: A contract that repeating an operation has the same intended effect as performing it once.

Revalidation
: Asking the origin whether a stale cached copy is still usable.
```

Session and exercise pages compose existing Astro components in `.mdx`. Each component wraps the shared `LearningPanel` and accepts `title`, `id`, `eyebrow`, `headingLevel`, and `class`. Import only what the page needs:

- `LearningObjectives` — what the reader will be able to do.
- `KeyTakeaways` — the few points worth remembering.
- `ImportantConcepts` — terms and distinctions that need precision.
- `Prerequisites` — knowledge, tools, or reading required first.
- `WorkedExample` — a reasoning walkthrough that shows evidence or decisions.
- `PracticalExercise` — a hands-on task linked to an exercise page.
- `FurtherReading` — curated public references.

From a file directly under `sessions/` or `exercises/`, imports use `../../../components/teaching/<Component>.astro`. Use `.mdx` when importing components. Keep panels focused.

## Homepage discovery

The homepage is generated from the content collection, so there is no list of titles or URLs to maintain:

- **Knowledge Base categories** come from published `knowledge-base` articles grouped by discipline folder. A category appears only when it has a published article and a discipline overview page with a title and description.
- **Learning Tracks** come from published `learning-track` documents, using `audience`, `startHere`, and `related` frontmatter.
- **Recently updated** comes from published content documents ordered by `updatedAt`, then `publishedAt`. Drafts are always excluded.
- **Featured content** comes from documents with `featured: true`.
- **Start exploring** counts come from published documents and section overview pages.

Add a new discipline by creating its folder, its overview page, and at least one published article. No homepage edit is needed.
