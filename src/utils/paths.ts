/**
 * Prefix a root-relative site path with Astro's configured base URL.
 *
 * External URLs, protocol-relative URLs, hashes, and relative paths are
 * returned unchanged. The base comes from `astro.config.mjs`, so links keep
 * working when the site is hosted under a subpath such as GitHub Pages.
 */
export function withBase(path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;

  const base = import.meta.env.BASE_URL;
  if (!base || base === "/") return path;

  const normalizedBase = base.endsWith("/") ? base.slice(0, -1) : base;
  return `${normalizedBase}${path}`;
}
