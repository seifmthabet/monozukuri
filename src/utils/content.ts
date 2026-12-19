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
  return id === "" ? "/" : `/${id}/`;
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
