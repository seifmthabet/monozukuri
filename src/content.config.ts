import { defineCollection } from "astro:content";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";
import { z } from "astro/zod";
import { CONTENT_TYPES } from "./utils/content";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DOC_SLUG_PATTERN =
  /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/;

const personName = z.string().trim().min(1, "Names cannot be empty.");

const isoDate = z.preprocess(
  (value) => {
    if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
      return value;
    }

    const iso = value.toISOString();
    return iso.endsWith("T00:00:00.000Z") ? iso.slice(0, 10) : iso;
  },
  z
    .string()
    .regex(ISO_DATE_PATTERN, "Dates must use ISO format YYYY-MM-DD.")
    .refine((value) => {
      const parsed = new Date(`${value}T00:00:00.000Z`);
      return (
        !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value)
      );
    }, "Use a valid calendar date in YYYY-MM-DD format."),
);

const docSlug = z
  .string()
  .regex(
    DOC_SLUG_PATTERN,
    'Use a lowercase docs slug such as "knowledge-base/backend-engineering/http-request-lifecycle", without a leading slash or file extension.',
  );

const uniqueStrings = (values: string[]) => new Set(values).size === values.length;

const relatedSchema = z
  .array(docSlug)
  .max(12)
  .refine(uniqueStrings, "Related slugs must not be duplicated.")
  .default([]);

const docsFrontmatterSchema = z
  .object({
    title: z.string().trim().min(1, "Add a title."),
    description: z.string().trim().min(1, "Add a description."),
    type: z.enum(CONTENT_TYPES),
    author: personName.optional(),
    contributors: z
      .array(personName)
      .max(12)
      .refine(uniqueStrings, "Contributors must not be duplicated.")
      .default([]),
    publishedAt: isoDate.optional(),
    updatedAt: isoDate.optional(),
    difficulty: z.enum(["beginner", "intermediate", "advanced"]).optional(),
    related: relatedSchema,
    track: docSlug.optional(),
    featured: z.boolean().optional(),
    audience: z.string().trim().min(1, "Describe who the track is for.").optional(),
    startHere: docSlug.optional(),
    sessionNumber: z
      .number()
      .int("Use a whole number.")
      .positive("Use a positive session number.")
      .max(999)
      .optional(),
  })
  .strict()
  .superRefine((data, context) => {
    const isContent = data.type !== "page";

    if (isContent) {
      if (!data.author) {
        context.addIssue({
          code: "custom",
          path: ["author"],
          message: "Add an `author` for content documents.",
        });
      }

      if (!data.publishedAt) {
        context.addIssue({
          code: "custom",
          path: ["publishedAt"],
          message: "Add `publishedAt` in YYYY-MM-DD format for content documents.",
        });
      }
    }

    if (data.updatedAt && !data.publishedAt) {
      context.addIssue({
        code: "custom",
        path: ["updatedAt"],
        message: "`updatedAt` requires `publishedAt`.",
      });
    }

    if (
      data.publishedAt &&
      data.updatedAt &&
      data.updatedAt < data.publishedAt
    ) {
      context.addIssue({
        code: "custom",
        path: ["updatedAt"],
        message: "`updatedAt` cannot be earlier than `publishedAt`.",
      });
    }

    if (data.type === "session") {
      if (data.sessionNumber === undefined) {
        context.addIssue({
          code: "custom",
          path: ["sessionNumber"],
          message: "Add a positive `sessionNumber` for session documents.",
        });
      }
    } else if (data.sessionNumber !== undefined) {
      context.addIssue({
        code: "custom",
        path: ["sessionNumber"],
        message: "`sessionNumber` is only valid for session documents.",
      });
    }

    const trackableTypes: readonly string[] = [
      "knowledge-base",
      "session",
      "note",
      "exercise",
    ];
    if (data.track !== undefined && !trackableTypes.includes(data.type)) {
      context.addIssue({
        code: "custom",
        path: ["track"],
        message:
          "`track` is only valid for knowledge-base, session, note, and exercise documents.",
      });
    }

    if (data.type === "page" && data.difficulty !== undefined) {
      context.addIssue({
        code: "custom",
        path: ["difficulty"],
        message: "`difficulty` is only valid for educational content documents.",
      });
    }

    if (data.featured !== undefined && data.type === "page") {
      context.addIssue({
        code: "custom",
        path: ["featured"],
        message: "`featured` is only valid for content documents.",
      });
    }

    if (data.audience !== undefined && data.type !== "learning-track") {
      context.addIssue({
        code: "custom",
        path: ["audience"],
        message: "`audience` is only valid for learning-track documents.",
      });
    }

    if (data.startHere !== undefined && data.type !== "learning-track") {
      context.addIssue({
        code: "custom",
        path: ["startHere"],
        message: "`startHere` is only valid for learning-track documents.",
      });
    }
  });

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({ extend: docsFrontmatterSchema }),
  }),
};
