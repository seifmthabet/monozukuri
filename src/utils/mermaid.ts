import { renderMermaidSVG } from "beautiful-mermaid";

export interface MermaidMeta {
  title?: string;
  caption?: string;
  description?: string;
  alt?: string;
}

export interface MermaidFigureOptions extends MermaidMeta {
  source: string;
  id?: string;
  /** Extra class for the outer figure. */
  class?: string;
  /** Raw fence metadata, e.g. `title="..." description="..."`. */
  meta?: string;
}

export interface RenderedMermaidFigure {
  html: string;
  width: number;
  height: number;
  isWide: boolean;
  id: string;
}

/** Diagrams wider than the reading column scroll inside their own canvas. */
const WIDE_DIAGRAM_THRESHOLD = 640;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeAttribute(value: string): string {
  return escapeHtml(value).replace(/"/g, "&quot;");
}

/**
 * Parse `key="value"`, `key='value'`, or `key=value` pairs from a Mermaid
 * fence's metadata string. Unknown keys are ignored.
 */
export function parseMermaidMeta(meta?: string): MermaidMeta {
  if (!meta) return {};

  const result: Record<string, string> = {};
  const pattern = /([a-zA-Z][\w-]*)=(?:"([^"]*)"|'([^']*)'|([^\s]+))/g;

  for (const match of meta.matchAll(pattern)) {
    const key = match[1].toLowerCase();
    const value = (match[2] ?? match[3] ?? match[4] ?? "").trim();
    if (value) result[key] = value;
  }

  return {
    title: result.title || result.caption || undefined,
    caption: result.caption || result.title || undefined,
    description: result.description || result.alt || undefined,
    alt: result.alt || result.description || undefined,
  };
}

function stripExternalFonts(svg: string): string {
  return svg
    .replace(/^\s*@import\s+url\([^)]*\);?\s*$/gm, "")
    .replace(
      /font-family:\s*'Inter',\s*system-ui,\s*sans-serif;/g,
      "font-family: var(--font-body);",
    )
    .replace(
      /font-family:\s*'JetBrains Mono',[^;]+;/g,
      "font-family: var(--font-code);",
    );
}

function namespaceSvgIds(svg: string, prefix: string): string {
  const namespaced = svg
    .replace(/\bid="([^"]+)"/g, (_match, id: string) => `id="${prefix}-${id}"`)
    .replace(
      /url\(#([^)]+)\)/g,
      (_match, id: string) => `url(#${prefix}-${id})`,
    );

  return namespaced.replace(
    /href="#([^"]+)"/g,
    (_match, id: string) => `href="#${prefix}-${id}"`,
  );
}

function injectSvgAccessibility(
  svg: string,
  prefix: string,
  title: string,
  description: string,
): string {
  const withRootAttributes = svg.replace(
    /^<svg\b/,
    `<svg role="img" aria-labelledby="${prefix}-title ${prefix}-desc"`,
  );

  const openingTagEnd = withRootAttributes.indexOf(">");
  if (openingTagEnd === -1) return withRootAttributes;

  const titleTag = `<title id="${prefix}-title">${escapeHtml(title)}</title>`;
  const descTag = `<desc id="${prefix}-desc">${escapeHtml(description)}</desc>`;

  return (
    withRootAttributes.slice(0, openingTagEnd + 1) +
    titleTag +
    descTag +
    withRootAttributes.slice(openingTagEnd + 1)
  );
}

/**
 * Render a Mermaid source string to a responsive, theme-aware inline SVG.
 * Callers provide the unique id used to namespace markers and node ids.
 */
export function renderMermaidSvg(
  source: string,
  options: {
    id: string;
    title: string;
    description: string;
  },
): { svg: string; width: number; height: number } {
  const rawSvg = renderMermaidSVG(source, {
    bg: "var(--surface)",
    fg: "var(--on-surface)",
    line: "var(--secondary-text)",
    accent: "var(--primary)",
    muted: "var(--secondary-text)",
    surface: "var(--surface-subtle)",
    border: "var(--secondary-text)",
    transparent: true,
    padding: 20,
    nodeSpacing: 20,
    layerSpacing: 32,
  });

  const viewBoxMatch = rawSvg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const width = viewBoxMatch ? Number(viewBoxMatch[1]) : 640;
  const height = viewBoxMatch ? Number(viewBoxMatch[2]) : 360;

  let svg = stripExternalFonts(rawSvg);
  svg = namespaceSvgIds(svg, options.id);
  svg = injectSvgAccessibility(svg, options.id, options.title, options.description);

  return { svg, width, height };
}

/**
 * Build the complete static figure markup shared by the Sätteri plugin
 * (Markdown/MDX fences) and the `<Mermaid>` Astro component.
 */
export function renderMermaidFigure(
  options: MermaidFigureOptions,
): RenderedMermaidFigure {
  const source = options.source.replace(/\r\n/g, "\n").trim();
  if (!source) {
    throw new Error("Mermaid diagram source is empty.");
  }

  const id = options.id ?? "mermaid-diagram";
  if (!/^[A-Za-z][\w-]*$/.test(id)) {
    throw new Error(
      `Invalid Mermaid diagram id "${id}". Use letters, digits, underscores, or hyphens, starting with a letter.`,
    );
  }

  const meta = parseMermaidMeta(options.meta);
  const title = (
    options.title ??
    meta.title ??
    "Mermaid diagram"
  ).trim();
  const caption = (
    options.caption ??
    meta.caption ??
    options.title ??
    meta.title ??
    ""
  ).trim();
  const description = (
    options.description ??
    meta.description ??
    options.alt ??
    meta.alt ??
    "Diagram definition. Expand “Mermaid source” to read the text alternative."
  ).trim();

  const { svg, width, height } = renderMermaidSvg(source, {
    id,
    title,
    description,
  });

  const isWide = width > WIDE_DIAGRAM_THRESHOLD;
  const figureClasses = [
    "mermaid-diagram",
    isWide ? "mermaid-diagram--wide" : undefined,
    options.class,
  ].filter(Boolean);

  const canvasAttributes = isWide
    ? ` class="mermaid-diagram__canvas mermaid-diagram__canvas--wide" tabindex="0" role="group" aria-label="Scrollable diagram: ${escapeAttribute(caption || title)}"`
    : ` class="mermaid-diagram__canvas"`;

  const hint = isWide
    ? `<p class="mermaid-diagram__hint">Wide diagram — scroll horizontally to view the full flow.</p>`
    : "";

  const html = `<figure class="${figureClasses.join(" ")}" id="${id}">
<div${canvasAttributes}>
${svg}
</div>
${hint}
${caption ? `<figcaption class="mermaid-diagram__caption">${escapeHtml(caption)}</figcaption>` : ""}
<details class="mermaid-diagram__source">
<summary>Mermaid source</summary>
<pre class="mermaid-diagram__code" tabindex="0" aria-label="Mermaid diagram source">${escapeHtml(source)}</pre>
</details>
</figure>`;

  return { html, width, height, isWide, id };
}
