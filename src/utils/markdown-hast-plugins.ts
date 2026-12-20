import { htmlToHast } from "satteri";
import type { HastPluginEntry } from "satteri";
import { renderMermaidFigure } from "./mermaid";

type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
  value?: string;
  data?: Record<string, unknown>;
};

function findCodeElement(pre: HastNode): HastNode | undefined {
  return pre.children?.find(
    (child) => child.type === "element" && child.tagName === "code",
  );
}

function getLanguage(code: HastNode): string | undefined {
  const dataLang = code.data?.lang;
  if (typeof dataLang === "string" && dataLang) return dataLang;

  const className = code.properties?.className;
  const classes = Array.isArray(className)
    ? className.map(String)
    : typeof className === "string"
      ? className.split(/\s+/)
      : [];

  const languageClass = classes.find((name) => name.startsWith("language-"));
  return languageClass?.slice("language-".length);
}

function getMeta(code: HastNode): string | undefined {
  const meta = code.data?.meta;
  return typeof meta === "string" ? meta : undefined;
}

function getText(node: HastNode): string {
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(getText).join("");
}

function formatError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Sätteri HAST plugin factory:
 * - Replaces ```mermaid fences with static, accessible inline SVG figures
 *   before Expressive Code can treat them as ordinary code blocks.
 * - Wraps Markdown tables in a keyboard-focusable horizontal scroll region.
 *
 * The returned factory runs once per document, so diagram ids stay unique
 * within each page.
 */
export function createContentHastPlugin(): HastPluginEntry {
  const pluginFactory = (context: { fileURL?: URL; sourceFormat?: string }) => {
    let diagramCount = 0;
    const fileLabel =
      context.fileURL?.pathname?.replace(/^.*\/src\/content\/docs\//, "") ??
      context.fileURL?.pathname ??
      "document";

    return {
      name: "monozukuri-mermaid-and-tables",
      element: [
        {
          filter: ["pre"],
          visit(node: HastNode, ctx: { replaceNode: (node: unknown, replacement: unknown) => void }) {
            const code = findCodeElement(node);
            if (!code) return;

            const language = getLanguage(code);
            if (language !== "mermaid") return;

            const source = getText(code).replace(/\n$/, "");
            const meta = getMeta(code);
            const diagramId = `mermaid-diagram-${diagramCount + 1}`;

            let html: string;
            try {
              html = renderMermaidFigure({
                source,
                id: diagramId,
                meta,
              }).html;
            } catch (error) {
              throw new Error(
                `Failed to render Mermaid diagram in ${fileLabel}: ${formatError(error)}`,
              );
            }

            diagramCount += 1;

            const fragment = htmlToHast(html, { fragment: true }) as unknown as HastNode;
            const nodes = (fragment.children ?? []).filter(
              (child) => child.type === "element",
            );
            if (nodes.length > 0) ctx.replaceNode(node, nodes);
          },
        },
        {
          filter: ["table"],
          visit(
            node: HastNode,
            ctx: { wrapNode: (node: unknown, wrapper: unknown) => void },
          ) {
            ctx.wrapNode(node, {
              raw: '<div class="table-scroll" role="region" aria-label="Table" tabindex="0"></div>',
            });
          },
        },
      ],
    };
  };

  return pluginFactory as unknown as HastPluginEntry;
}
