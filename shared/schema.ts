import { pgTable, text, serial, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const epubs = pgTable("epubs", {
  id: serial("id").primaryKey(),
  filename: text("filename").notNull(),
  title: text("title").notNull(),
  author: text("author").notNull(),
  publisher: text("publisher"),
  publicationDate: text("publication_date"),
  language: text("language"),
  isbn: text("isbn"),
  description: text("description"),
  coverImage: text("cover_image"),
  toc: jsonb("toc").notNull(),
  content: jsonb("content").notNull(),
  file: text("file").notNull(), // Base64 encoded ePub file
  createdAt: text("created_at").notNull(),
});

export const insertEpubSchema = createInsertSchema(epubs).omit({
  id: true
});

export type InsertEpub = z.infer<typeof insertEpubSchema>;
export type Epub = typeof epubs.$inferSelect;

// Schema for updating ePub content
export const updateEpubContentSchema = z.object({
  content: z.record(z.string(), z.string()),
});

// Schema for updating ePub metadata
export const updateEpubMetadataSchema = z.object({
  title: z.string().min(1),
  author: z.string().min(1),
  publisher: z.string().optional(),
  publicationDate: z.string().optional(),
  language: z.string().optional(),
  isbn: z.string().optional(),
  description: z.string().optional(),
  coverImage: z.string().optional(),
});

export type UpdateEpubMetadata = z.infer<typeof updateEpubMetadataSchema>;
