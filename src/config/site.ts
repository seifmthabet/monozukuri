/**
 * Public site identity, primary navigation, and source repository settings.
 *
 * Keep primary navigation destinations limited to routes that exist in the
 * content collection. `section` is the route prefix used for active states.
 */
export const siteConfig = {
  name: "MONOZUKURI",
  /** Public production origin and subpath for GitHub Pages. */
  siteUrl: "https://seifmthabet.github.io",
  basePath: "/monozukuri",
  /** Root-relative navigation paths before the base path is applied. */
  descriptor: "Engineering & Technology Academy",
  tagline: "Understand deeply. Build deliberately.",
  description:
    "An Engineering & Technology Academy for learning engineering through understanding and deliberate practice.",
  statement:
    "A public knowledge environment for carefully written engineering documentation, learning materials, and technical notes.",
  /**
   * Public repository URL. The footer source link is only rendered when this
   * is configured with a non-empty public URL.
   */
  sourceUrl: "https://github.com/seifmthabet/monozukuri",
  navigation: [
    { label: "Home", href: "/", section: "" },
    {
      label: "Knowledge Base",
      href: "/knowledge-base/backend-engineering/http-request-lifecycle/",
      section: "knowledge-base",
    },
    {
      label: "Learning Tracks",
      href: "/learning-tracks/backend-engineering/",
      section: "learning-tracks",
    },
    {
      label: "Sessions",
      href: "/sessions/01-the-request-path/",
      section: "sessions",
    },
    {
      label: "Contributing",
      href: "/contributing/",
      section: "contributing",
    },
  ],
} as const;

export type PrimaryNavItem = (typeof siteConfig.navigation)[number];
