// @ts-check
import { defineEcConfig } from "@astrojs/starlight/expressive-code";
import { pluginLineNumbers } from "@expressive-code/plugin-line-numbers";

// MONOZUKURI code surfaces use the charcoal palette in both site themes so
// syntax contrast stays stable. Values mirror src/styles/tokens.css.
export default defineEcConfig({
  themes: ["starlight-dark"],
  useStarlightUiThemeColors: false,
  defaultProps: {
    // Line numbers are opt-in per block with `showLineNumbers`.
    showLineNumbers: false,
  },
  plugins: [pluginLineNumbers(), pluginLanguageLabels()],
  styleOverrides: {
    borderRadius: "8px",
    borderWidth: "1px",
    borderColor: "#e4e7e5",
    codeBackground: "#202630",
    codeForeground: "#e7f2fd",
    codeFontFamily: "var(--font-code)",
    codeFontSize: "0.875rem",
    codeLineHeight: "1.6",
    uiFontFamily: "var(--font-body)",
    uiFontSize: "0.75rem",
    focusBorder: "#6ab8b4",
    gutterForeground: "#a2acb7",
    lineNumbers: {
      foreground: "#a2acb7",
    },
    frames: {
      editorBackground: "#202630",
      editorTabBarBackground: "#202630",
      editorActiveTabBackground: "#202630",
      editorActiveTabForeground: "#e7f2fd",
      editorTabBarBorderBottomColor: "#2e3942",
      terminalBackground: "#202630",
      terminalTitlebarBackground: "#202630",
      terminalTitlebarForeground: "#e7f2fd",
      terminalTitlebarBorderBottomColor: "#2e3942",
      inlineButtonBackground: "#28323a",
      inlineButtonForeground: "#e7f2fd",
      inlineButtonBorder: "#2e3942",
      tooltipSuccessBackground: "#202630",
      tooltipSuccessForeground: "#e7f2fd",
      shadowColor: "transparent",
    },
  },
});

/** @type {Record<string, string>} */
const LANGUAGE_LABELS = {
  astro: "Astro",
  bash: "Bash",
  css: "CSS",
  curl: "cURL",
  diff: "Diff",
  html: "HTML",
  http: "HTTP",
  js: "JavaScript",
  javascript: "JavaScript",
  json: "JSON",
  jsx: "JSX",
  md: "Markdown",
  markdown: "Markdown",
  mdx: "MDX",
  mermaid: "Mermaid",
  plaintext: "Text",
  py: "Python",
  python: "Python",
  sh: "Shell",
  shell: "Shell",
  sql: "SQL",
  text: "Text",
  toml: "TOML",
  ts: "TypeScript",
  tsx: "TSX",
  txt: "Text",
  typescript: "TypeScript",
  xml: "XML",
  yaml: "YAML",
  yml: "YAML",
  zsh: "Zsh",
};

/**
 * @typedef {object} HastNode
 * @property {string} [type]
 * @property {string} [tagName]
 * @property {Record<string, unknown>} [properties]
 * @property {HastNode[]} [children]
 * @property {string} [value]
 */

/** @param {string} language */
function languageLabel(language) {
  if (!language) return "";
  const normalized = language.toLowerCase();
  if (LANGUAGE_LABELS[normalized]) return LANGUAGE_LABELS[normalized];
  return normalized
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/**
 * @param {HastNode} node
 * @param {(element: HastNode) => void} visit
 */
function walkElements(node, visit) {
  if (!node || typeof node !== "object") return;
  if (node.type === "element") visit(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) walkElements(child, visit);
  }
}

/**
 * Adds a visible language label to the top bar of every framed code block and
 * an explicit accessible name to the copy button. Reuses Expressive Code's
 * frame header rather than introducing a parallel code-block wrapper.
 *
 * @returns {import("@expressive-code/core").ExpressiveCodePlugin}
 */
function pluginLanguageLabels() {
  return {
    name: "MONOZUKURI language labels",
    hooks: {
      postprocessRenderedBlock: ({ codeBlock, renderData }) => {
        const block = /** @type {HastNode} */ (renderData.blockAst);
        const language = codeBlock.language;
        if (!block || block.type !== "element" || !language) return;

        const label = languageLabel(language);
        const header = block.children?.find(
          (child) =>
            child.type === "element" &&
            child.tagName === "figcaption" &&
            Array.isArray(child.properties?.className) &&
            child.properties.className.includes("header"),
        );

        if (header) {
          const classes = Array.isArray(block.properties?.className)
            ? [...block.properties.className]
            : [];
          if (!classes.includes("has-title")) classes.push("has-title");
          block.properties = { ...block.properties, className: classes };

          header.children = [
            ...(header.children || []),
            {
              type: "element",
              tagName: "span",
              properties: {
                className: ["ec-language-label"],
                "data-language": language,
              },
              children: [{ type: "text", value: label }],
            },
          ];
        }

        walkElements(block, (element) => {
          if (element.tagName !== "button") return;
          const properties = element.properties || {};
          if (properties["aria-label"]) return;
          const fallbackName =
            typeof properties.title === "string" && properties.title
              ? properties.title
              : "Copy code to clipboard";
          element.properties = {
            ...properties,
            "aria-label": fallbackName,
          };
        });
      },
    },
  };
}
