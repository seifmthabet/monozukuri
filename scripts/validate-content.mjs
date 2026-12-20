#!/usr/bin/env node
/**
 * Lightweight content validation for MONOZUKURI.
 *
 * The Astro content schema and production build remain the source of truth for
 * frontmatter and structured references. This script gives contributors a fast
 * standalone check for the rules that are easy to break while editing:
 *
 * - required frontmatter fields and date formats,
 * - broken internal links,
 * - invalid local image references,
 * - missing local MDX imports,
 * - published documents that link to drafts,
 * - basic formatting consistency.
 */
import { existsSync, statSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseDocument } from "yaml";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DOCS_DIR = path.join(ROOT, "src/content/docs");
const PUBLIC_DIR = path.join(ROOT, "public");
const CONTENT_TYPES = [
  "knowledge-base",
  "learning-track",
  "session",
  "note",
  "exercise",
  "page",
];
const TRACKABLE_TYPES = new Set(["knowledge-base", "session", "note", "exercise"]);
const DIFFICULTIES = new Set(["beginner", "intermediate", "advanced"]);
const DOC_SLUG_PATTERN =
  /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const EXTERNAL_PATTERN = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

const errors = [];
const stats = {
  documents: 0,
  drafts: 0,
  links: 0,
  images: 0,
  imports: 0,
};

function report(file, line, message) {
  const location = line ? `${file}:${line}` : file;
  errors.push(`${location} ${message}`);
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (/\.(md|mdx)$/.test(entry.name)) files.push(full);
  }
  return files.sort();
}

function relative(file) {
  return path.relative(ROOT, file).split(path.sep).join("/");
}

function lineAt(text, index) {
  return text.slice(0, index).split("\n").length;
}

function toIsoDate(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const iso = value.toISOString();
    return iso.endsWith("T00:00:00.000Z") ? iso.slice(0, 10) : iso;
  }
  return value;
}

function validDate(value) {
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function duplicateValues(values) {
  return new Set(values).size !== values.length;
}

function stripNonContent(text) {
  const lines = text.split("\n");
  let fenceChar = "";
  let fenceLength = 0;
  let inComment = false;

  const strippedLines = lines.map((line) => {
    if (inComment) {
      const end = line.indexOf("-->");
      if (end === -1) return " ".repeat(line.length);
      inComment = false;
      return " ".repeat(end + 3) + line.slice(end + 3);
    }

    const fence = line.match(/^\s*(`{3,}|~{3,})/);
    if (!fenceChar && fence) {
      fenceChar = fence[1][0];
      fenceLength = fence[1].length;
      return " ".repeat(line.length);
    }

    if (fenceChar) {
      const closing = line.match(/^\s*(`{3,}|~{3,})\s*$/);
      if (
        closing &&
        closing[1][0] === fenceChar &&
        closing[1].length >= fenceLength
      ) {
        fenceChar = "";
        fenceLength = 0;
      }
      return " ".repeat(line.length);
    }

    const commentStart = line.indexOf("<!--");
    if (commentStart !== -1) {
      const commentEnd = line.indexOf("-->", commentStart + 4);
      if (commentEnd === -1) {
        inComment = true;
        return line.slice(0, commentStart) + " ".repeat(line.length - commentStart);
      }
      return (
        line.slice(0, commentStart) +
        " ".repeat(commentEnd + 3 - commentStart) +
        line.slice(commentEnd + 3)
      );
    }

    return line;
  });

  // Inline code spans can contain example links and paths. Blank them out while
  // preserving newlines so reported line numbers stay accurate.
  return strippedLines.join("\n").replace(/`+[^`\n]*`+/g, (match) =>
    match.replace(/[^\n]/g, " "),
  );
}

function existsAsFile(target) {
  return existsSync(target) && statSync(target).isFile();
}

function routeCandidates(route) {
  const base = path.join(DOCS_DIR, route);
  return [
    `${base}.md`,
    `${base}.mdx`,
    path.join(base, "index.md"),
    path.join(base, "index.mdx"),
  ];
}

function findRouteDoc(route) {
  for (const candidate of routeCandidates(route)) {
    if (existsAsFile(candidate)) return candidate;
  }
  return undefined;
}

function normalizeIdFromFile(file) {
  const id = path
    .relative(DOCS_DIR, file)
    .split(path.sep)
    .join("/")
    .replace(/\.(md|mdx)$/, "");
  if (id === "index") return "";
  return id.replace(/\/index$/, "");
}

const files = await walk(DOCS_DIR);
const entries = new Map();

// Pass 1: parse frontmatter, check metadata, and collect entry ids.
for (const file of files) {
  const rel = relative(file);
  const text = await readFile(file, "utf8");
  stats.documents += 1;

  if (text.includes("\r")) {
    report(rel, undefined, "uses CRLF line endings. Use LF line endings.");
  }
  if (!text.endsWith("\n")) {
    report(rel, undefined, "must end with a single newline.");
  }
  const trailing = text.match(/[ \t]+$/m);
  if (trailing) {
    report(rel, lineAt(text, trailing.index ?? 0), "has trailing whitespace.");
  }
  const tab = text.indexOf("\t");
  if (tab !== -1) {
    report(rel, lineAt(text, tab), "uses tab indentation. Use spaces.");
  }

  const withoutBom = text.replace(/^\uFEFF/, "");
  const frontmatterMatch = withoutBom.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!frontmatterMatch) {
    report(rel, 1, "is missing valid YAML frontmatter between --- fences.");
    continue;
  }

  const frontmatterText = frontmatterMatch[1];
  const document = parseDocument(frontmatterText);
  if (document.errors.length > 0) {
    for (const error of document.errors) {
      report(rel, undefined, `has invalid frontmatter YAML: ${error.message}`);
    }
    continue;
  }

  const data = document.toJS();
  if (!isRecord(data)) {
    report(rel, 1, "frontmatter must be a YAML mapping.");
    continue;
  }

  const body = withoutBom.slice(frontmatterMatch[0].length);
  const bodyStartLine = frontmatterMatch[0].split("\n").length - 1;
  const id = normalizeIdFromFile(file);
  const draft = data.draft === true;
  if (draft) stats.drafts += 1;

  if (!nonEmptyString(data.title)) {
    report(rel, undefined, 'is missing a non-empty "title".');
  }
  if (!nonEmptyString(data.description)) {
    report(rel, undefined, 'is missing a non-empty "description".');
  }
  if (!CONTENT_TYPES.includes(data.type)) {
    report(
      rel,
      undefined,
      `has an invalid "type". Use one of: ${CONTENT_TYPES.join(", ")}.`,
    );
  }

  if (typeof data.draft !== "undefined" && typeof data.draft !== "boolean") {
    report(rel, undefined, '"draft" must be true or false.');
  }

  if (data.contributors !== undefined) {
    if (
      !Array.isArray(data.contributors) ||
      !data.contributors.every(nonEmptyString) ||
      duplicateValues(data.contributors)
    ) {
      report(rel, undefined, '"contributors" must be a list of unique non-empty names.');
    }
  }

  if (data.related !== undefined) {
    if (
      !Array.isArray(data.related) ||
      !data.related.every((slug) => typeof slug === "string") ||
      duplicateValues(data.related)
    ) {
      report(rel, undefined, '"related" must be a list of unique docs slugs.');
    } else {
      for (const slug of data.related) {
        if (!DOC_SLUG_PATTERN.test(slug)) {
          report(rel, undefined, `related slug "${slug}" is not a valid docs slug.`);
        }
      }
    }
  }

  if (data.track !== undefined) {
    if (!TRACKABLE_TYPES.has(data.type)) {
      report(rel, undefined, '"track" is only valid for knowledge-base, session, note, and exercise documents.');
    } else if (!nonEmptyString(data.track) || !DOC_SLUG_PATTERN.test(data.track)) {
      report(rel, undefined, '"track" must be a valid learning-track docs slug.');
    }
  }

  if (data.difficulty !== undefined) {
    if (data.type === "page") {
      report(rel, undefined, '"difficulty" is not valid on page documents.');
    } else if (!DIFFICULTIES.has(data.difficulty)) {
      report(rel, undefined, '"difficulty" must be beginner, intermediate, or advanced.');
    }
  }

  if (data.featured !== undefined) {
    if (typeof data.featured !== "boolean") {
      report(rel, undefined, '"featured" must be true or false.');
    } else if (data.type === "page") {
      report(rel, undefined, '"featured" is not valid on page documents.');
    }
  }

  if (data.audience !== undefined) {
    if (data.type !== "learning-track") {
      report(rel, undefined, '"audience" is only valid on learning-track documents.');
    } else if (!nonEmptyString(data.audience)) {
      report(rel, undefined, '"audience" must be a non-empty string.');
    }
  }

  if (data.startHere !== undefined) {
    if (data.type !== "learning-track") {
      report(rel, undefined, '"startHere" is only valid on learning-track documents.');
    } else if (!nonEmptyString(data.startHere) || !DOC_SLUG_PATTERN.test(data.startHere)) {
      report(rel, undefined, '"startHere" must be a valid docs slug.');
    }
  }

  if (data.sessionNumber !== undefined) {
    if (data.type !== "session") {
      report(rel, undefined, '"sessionNumber" is only valid on session documents.');
    } else if (
      typeof data.sessionNumber !== "number" ||
      !Number.isInteger(data.sessionNumber) ||
      data.sessionNumber < 1 ||
      data.sessionNumber > 999
    ) {
      report(rel, undefined, '"sessionNumber" must be a positive whole number.');
    }
  } else if (data.type === "session") {
    report(rel, undefined, 'session documents need a positive "sessionNumber".');
  }

  if (data.type !== "page") {
    if (!nonEmptyString(data.author)) {
      report(rel, undefined, 'is missing an "author" for a content document.');
    }
    if (data.publishedAt === undefined) {
      report(rel, undefined, 'is missing "publishedAt" for a content document.');
    }
  }

  const publishedAt = toIsoDate(data.publishedAt);
  const updatedAt = toIsoDate(data.updatedAt);
  if (data.publishedAt !== undefined && !validDate(publishedAt)) {
    report(rel, undefined, '"publishedAt" must be a valid YYYY-MM-DD date.');
  }
  if (data.updatedAt !== undefined && !validDate(updatedAt)) {
    report(rel, undefined, '"updatedAt" must be a valid YYYY-MM-DD date.');
  }
  if (data.updatedAt !== undefined && data.publishedAt === undefined) {
    report(rel, undefined, '"updatedAt" requires "publishedAt".');
  }
  if (validDate(publishedAt) && validDate(updatedAt) && updatedAt < publishedAt) {
    report(rel, undefined, '"updatedAt" cannot be earlier than "publishedAt".');
  }

  if (entries.has(id)) {
    report(rel, undefined, `duplicates another document at docs id "${id}".`);
  }
  entries.set(id, {
    file,
    rel,
    data,
    body,
    bodyStartLine,
    draft,
    publishedAt,
    updatedAt,
  });
}

// Pass 2: check structured references, inline links, images, and local imports.
for (const entry of entries.values()) {
  const { rel, data, body, draft } = entry;
  const selfFile = entry.file;

  for (const slug of Array.isArray(data.related) ? data.related : []) {
    const target = entries.get(slug);
    if (!target) {
      report(rel, undefined, `related slug "${slug}" does not match any document.`);
    } else if (slug === normalizeIdFromFile(selfFile)) {
      report(rel, undefined, '"related" cannot reference the page itself.');
    } else if (target.draft && !draft) {
      report(rel, undefined, `related slug "${slug}" is a draft. Publish it or remove the reference.`);
    }
  }

  if (typeof data.track === "string") {
    const target = entries.get(data.track);
    if (!target) {
      report(rel, undefined, `track "${data.track}" does not match any document.`);
    } else if (target.data.type !== "learning-track") {
      report(rel, undefined, `track "${data.track}" must reference a learning-track document.`);
    } else if (target.draft && !draft) {
      report(rel, undefined, `track "${data.track}" is a draft. Publish it or remove the reference.`);
    }
  }

  if (typeof data.startHere === "string") {
    const target = entries.get(data.startHere);
    if (!target) {
      report(rel, undefined, `startHere "${data.startHere}" does not match any document.`);
    } else if (target.draft && !draft) {
      report(rel, undefined, `startHere "${data.startHere}" is a draft. Publish it or remove the reference.`);
    }
  }

  const clean = stripNonContent(body);
  const { bodyStartLine } = entry;

  function checkTarget(rawTarget, kind, index, alt) {
    const target = rawTarget.trim().replace(/^<|>$/g, "");
    if (!target || target.startsWith("#") || EXTERNAL_PATTERN.test(target)) return;
    if (target.includes("<") || target.includes(">")) return; // template placeholder

    const line = bodyStartLine + lineAt(clean, index);
    const [beforeHash] = target.split("#");
    const targetPath = beforeHash.split("?")[0];
    if (!targetPath) return;

    if (kind === "image" && !alt?.trim()) {
      report(rel, line, `has an image without alt text: "${target}".`);
    }

    if (kind === "image") {
      stats.images += 1;
    } else {
      stats.links += 1;
    }

    if (targetPath.startsWith("/")) {
      const route = targetPath.replace(/^\/+|\/+$/g, "");
      const publicFile = path.join(PUBLIC_DIR, route);

      if (kind === "image") {
        if (!route || !existsAsFile(publicFile)) {
          report(rel, line, `references missing local image "${target}". Put shared static files in public/.`);
        }
        return;
      }

      const routeDoc = findRouteDoc(route);
      if (routeDoc) {
        const targetEntry = entries.get(normalizeIdFromFile(routeDoc));
        if (targetEntry?.draft && !draft) {
          report(rel, line, `links to draft document "${route}". Publish it or remove the link.`);
        }
        return;
      }

      if (route && existsAsFile(publicFile)) return;

      report(
        rel,
        line,
        `has a broken internal link "${target}". No document or public file matches that path.`,
      );
      return;
    }

    // Relative path from the current document's directory.
    let decoded = targetPath;
    try {
      decoded = decodeURIComponent(targetPath);
    } catch {
      // Keep the original target when it is not valid URL encoding.
    }
    const resolved = path.resolve(path.dirname(selfFile), decoded);
    if (!existsAsFile(resolved)) {
      report(
        rel,
        line,
        kind === "image"
          ? `references missing local image "${target}".`
          : `has a broken relative link "${target}".`,
      );
    }
  }

  // Markdown links and images, including optional titles.
  const markdownLink =
    /(!?)\[([^\]]*)\]\((?:<([^>]+)>|([^\s)]+))(?:\s+["'][^"']*["'])?\)/g;
  for (const match of clean.matchAll(markdownLink)) {
    const kind = match[1] ? "image" : "link";
    const target = match[3] ?? match[4];
    checkTarget(target, kind, match.index ?? 0, match[2]);
  }

  // Static HTML/MDX href and src attributes.
  const attributeLink = /\b(?:href|src)\s*=\s*["']([^"']+)["']/g;
  for (const match of clean.matchAll(attributeLink)) {
    const kind = /\bsrc\s*=/.test(match[0]) ? "image" : "link";
    checkTarget(match[1], kind, match.index ?? 0, "attribute");
  }

  // Local MDX imports and re-exports.
  const localImport =
    /^\s*(?:import|export)\s+(?:[^'"]*?\s+from\s+)?["'](\.[^"']+)["']/gm;
  for (const match of clean.matchAll(localImport)) {
    stats.imports += 1;
    const target = match[1];
    const resolved = path.resolve(path.dirname(selfFile), target);
    if (!existsAsFile(resolved)) {
      const line = bodyStartLine + lineAt(clean, match.index ?? 0);
      report(rel, line, `imports missing local file "${target}".`);
    }
  }
}

if (errors.length > 0) {
  console.error(`Content validation failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(
  `Content validation passed: ${stats.documents} documents (${stats.drafts} draft(s)), ` +
    `${stats.links} links, ${stats.images} images, ${stats.imports} local imports.`,
);
