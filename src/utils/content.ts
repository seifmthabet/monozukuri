import { withBase } from "./paths";

export const CONTENT_TYPES = [
  "knowledge-base",
  "learning-track",
  "session",
  "note",
  "exercise",
  "page",
] as const;

export type ContentType = (typeof CONTENT_TYPES)[number];

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  "knowledge-base": "Knowledge Base",
  "learning-track": "Learning Track",
  session: "Session",
  note: "Note",
  exercise: "Practical Exercise",
  page: "Documentation",
};

export function getContentTypeLabel(
  type: ContentType,
  sessionNumber?: number,
): string {
  if (type === "session" && sessionNumber !== undefined) {
    return `Session ${String(sessionNumber).padStart(2, "0")}`;
  }

  return CONTENT_TYPE_LABELS[type];
}

export function contentEntryHref(id: string): string {
  return id === "" ? withBase("/") : withBase(`/${id}/`);
}

export interface CategoryOverview {
  label: string;
  href: string;
}

/**
 * Public category landing routes. Paths match Starlight docs slugs, so
 * breadcrumbs and "back to parent category" links resolve to real pages.
 */
export const CATEGORY_OVERVIEWS: Record<string, CategoryOverview> = {
  "knowledge-base": {
    label: "Knowledge Base",
    href: "/knowledge-base/",
  },
  "knowledge-base/backend-engineering": {
    label: "Backend Engineering",
    href: "/knowledge-base/backend-engineering/",
  },
  "learning-tracks": {
    label: "Learning Tracks",
    href: "/learning-tracks/",
  },
  sessions: {
    label: "Sessions",
    href: "/sessions/",
  },
  notes: {
    label: "Notes",
    href: "/notes/",
  },
  exercises: {
    label: "Practical Exercises",
    href: "/exercises/",
  },
  contributing: {
    label: "Contributing",
    href: "/contributing/",
  },
};

function normalizeEntryId(id: string): string {
  if (id === "index") return "";
  return id.replace(/\/index$/, "");
}

/** Ancestor category overviews for a docs entry, outermost first. */
export function getCategoryAncestors(entryId: string): CategoryOverview[] {
  const normalizedId = normalizeEntryId(entryId);
  if (!normalizedId) return [];

  const segments = normalizedId.split("/");
  const ancestors: CategoryOverview[] = [];

  for (let index = 1; index < segments.length; index += 1) {
    const prefix = segments.slice(0, index).join("/");
    const category = CATEGORY_OVERVIEWS[prefix];
    if (category) ancestors.push({ ...category, href: withBase(category.href) });
  }

  return ancestors;
}

/** Nearest parent category for article-style back navigation. */
export function getParentCategory(entryId: string): CategoryOverview | undefined {
  const ancestors = getCategoryAncestors(entryId);
  return ancestors.at(-1);
}

export function formatContentDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00.000Z`));
}

export function estimateReadingMinutes(body?: string): number | undefined {
  if (!body) return undefined;

  const text = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`~\-[\]()!|]/g, " ");
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  if (wordCount === 0) return undefined;

  return Math.max(1, Math.ceil(wordCount / 200));
}
