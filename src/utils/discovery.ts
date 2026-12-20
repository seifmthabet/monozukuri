import { getCollection, type CollectionEntry } from "astro:content";
import {
  contentEntryHref,
  formatContentDate,
  getContentTypeLabel,
  type ContentType,
} from "./content";

export type DocEntry = CollectionEntry<"docs">;

export interface KnowledgeCategory {
  id: string;
  title: string;
  description?: string;
  href: string;
  count: number;
}

export interface DiscoverySection {
  key: string;
  label: string;
  description?: string;
  href: string;
  count: number;
  unit: string;
}

export interface LinkedDoc {
  title: string;
  href: string;
}

export interface LearningTrackSummary {
  id: string;
  title: string;
  description: string;
  href: string;
  difficulty?: string;
  audience?: string;
  connects: LinkedDoc[];
  start?: LinkedDoc;
}

export interface DocSummary {
  id: string;
  title: string;
  description: string;
  href: string;
  typeLabel: string;
  date: string;
  dateLabel: string;
  dateKind: "Updated" | "Published";
  difficulty?: string;
}

interface DiscoverySectionConfig {
  key: string;
  type: Exclude<ContentType, "page">;
  unit: string;
}

const DISCOVERY_SECTIONS: DiscoverySectionConfig[] = [
  { key: "knowledge-base", type: "knowledge-base", unit: "articles" },
  { key: "learning-tracks", type: "learning-track", unit: "tracks" },
  { key: "sessions", type: "session", unit: "sessions" },
  { key: "notes", type: "note", unit: "notes" },
  { key: "exercises", type: "exercise", unit: "exercises" },
];

function docDate(doc: DocEntry): string | undefined {
  return doc.data.updatedAt ?? doc.data.publishedAt;
}

function sortByNewest(docs: DocEntry[]): DocEntry[] {
  return [...docs].sort((a, b) => {
    const dateA = docDate(a) ?? "";
    const dateB = docDate(b) ?? "";
    if (dateA !== dateB) return dateB.localeCompare(dateA);
    return a.data.title.localeCompare(b.data.title);
  });
}

/** Published docs only. Drafts never appear in homepage discovery. */
export async function getPublishedDocs(): Promise<DocEntry[]> {
  const docs = await getCollection("docs");
  return docs.filter((doc) => !doc.data.draft);
}

function isContentType(type: ContentType): type is Exclude<ContentType, "page"> {
  return type !== "page";
}

/** Knowledge Base categories are derived from published articles and their overview pages. */
export function getKnowledgeCategories(docs: DocEntry[]): KnowledgeCategory[] {
  const overviews = new Map(
    docs
      .filter((doc) => doc.data.type === "page")
      .map((doc) => [doc.id, doc]),
  );
  const counts = new Map<string, number>();

  for (const doc of docs) {
    if (doc.data.type !== "knowledge-base") continue;
    const match = doc.id.match(/^knowledge-base\/([^/]+)\//);
    const categoryId = match ? `knowledge-base/${match[1]}` : "knowledge-base";
    counts.set(categoryId, (counts.get(categoryId) ?? 0) + 1);
  }

  const categories: KnowledgeCategory[] = [];

  for (const [id, count] of counts) {
    const overview = overviews.get(id);
    // Skip categories without a landing page so every homepage link resolves.
    if (!overview || count === 0) continue;

    categories.push({
      id,
      title: overview.data.title,
      description: overview.data.description,
      href: contentEntryHref(id),
      count,
    });
  }

  return categories.sort((a, b) => b.count - a.count || a.title.localeCompare(b.title));
}

/** Entry points for browsing each populated section of the academy. */
export function getDiscoverySections(docs: DocEntry[]): DiscoverySection[] {
  const overviews = new Map(
    docs
      .filter((doc) => doc.data.type === "page")
      .map((doc) => [doc.id, doc]),
  );

  const sections: DiscoverySection[] = [];

  for (const config of DISCOVERY_SECTIONS) {
    const overview = overviews.get(config.key);
    const count = docs.filter((doc) => doc.data.type === config.type).length;
    if (!overview || count === 0) continue;

    sections.push({
      key: config.key,
      label: overview.data.title,
      description: overview.data.description,
      href: contentEntryHref(config.key),
      count,
      unit: config.unit,
    });
  }

  return sections;
}

export function getLearningTracks(docs: DocEntry[]): LearningTrackSummary[] {
  const docsById = new Map(docs.map((doc) => [doc.id, doc]));

  return sortByNewest(
    docs.filter((doc) => doc.data.type === "learning-track"),
  ).map((track) => {
    const relatedSlugs = Array.isArray(track.data.related)
      ? track.data.related
      : [];

    const connects: LinkedDoc[] = relatedSlugs
      .map((slug) => docsById.get(slug))
      .filter((doc): doc is DocEntry => Boolean(doc))
      .map((doc) => ({
        title: doc.data.title,
        href: contentEntryHref(doc.id),
      }));

    let start: LinkedDoc | undefined;
    if (track.data.startHere) {
      const startDoc = docsById.get(track.data.startHere);
      if (!startDoc) {
        throw new Error(
          `Learning track "${track.id}" points \`startHere\` at "${track.data.startHere}", which was not found or is not published.`,
        );
      }
      start = {
        title: startDoc.data.title,
        href: contentEntryHref(startDoc.id),
      };
    }

    return {
      id: track.id,
      title: track.data.title,
      description: track.data.description,
      href: contentEntryHref(track.id),
      difficulty: track.data.difficulty,
      audience: track.data.audience,
      connects,
      start,
    };
  });
}

function toDocSummary(doc: DocEntry): DocSummary {
  const date = docDate(doc) ?? "";
  return {
    id: doc.id,
    title: doc.data.title,
    description: doc.data.description,
    href: contentEntryHref(doc.id),
    typeLabel: isContentType(doc.data.type)
      ? getContentTypeLabel(doc.data.type, doc.data.sessionNumber)
      : "Documentation",
    date,
    dateLabel: date ? formatContentDate(date) : "",
    dateKind: doc.data.updatedAt ? "Updated" : "Published",
    difficulty: doc.data.difficulty,
  };
}

export function getRecentlyUpdated(
  docs: DocEntry[],
  limit = 5,
): DocSummary[] {
  const content = docs.filter(
    (doc) => isContentType(doc.data.type) && docDate(doc),
  );
  return sortByNewest(content)
    .slice(0, limit)
    .map(toDocSummary);
}

export function getFeaturedDocs(docs: DocEntry[], limit = 3): DocSummary[] {
  const featured = docs.filter(
    (doc) =>
      doc.data.type !== "page" && doc.data.featured === true,
  );
  return sortByNewest(featured)
    .slice(0, limit)
    .map(toDocSummary);
}
