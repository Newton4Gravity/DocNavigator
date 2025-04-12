import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import fs from "fs";
import { insertEpubSchema, updateEpubContentSchema, updateEpubMetadataSchema } from "@shared/schema";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";

const storage_config = multer.memoryStorage();
const upload = multer({ 
  storage: storage_config,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max file size
  } 
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all epubs
  app.get("/api/epubs", async (req: Request, res: Response) => {
    try {
      const epubs = await storage.getAllEpubs();
      res.json(epubs);
    } catch (error) {
      console.error("Error fetching epubs:", error);
      res.status(500).json({ message: "Failed to fetch epubs" });
    }
  });

  // Get a specific epub
  app.get("/api/epubs/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid epub ID" });
      }

      const epub = await storage.getEpub(id);
      if (!epub) {
        return res.status(404).json({ message: "Epub not found" });
      }

      res.json(epub);
    } catch (error) {
      console.error("Error fetching epub:", error);
      res.status(500).json({ message: "Failed to fetch epub" });
    }
  });

  // Upload a new epub
  app.post("/api/epubs", upload.single("file"), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Check if uploaded file is an ePub
      if (req.file.mimetype !== "application/epub+zip" && !req.file.originalname.endsWith(".epub")) {
        return res.status(400).json({ message: "Uploaded file is not a valid ePub" });
      }

      // Get the file as base64 string
      const fileBuffer = req.file.buffer;
      const fileBase64 = fileBuffer.toString("base64");

      // Parse the JSON data from the request
      const epubData = JSON.parse(req.body.data || "{}");
      
      // Combine file data with epub metadata
      const epubToInsert = {
        ...epubData,
        filename: req.file.originalname,
        file: fileBase64,
        createdAt: new Date().toISOString()
      };

      // Validate the data against our schema
      const parsedData = insertEpubSchema.parse(epubToInsert);
      
      // Store the epub
      const epub = await storage.createEpub(parsedData);
      res.status(201).json(epub);
    } catch (error) {
      console.error("Error uploading epub:", error);
      
      if (error instanceof ZodError) {
        const validationError = fromZodError(error);
        return res.status(400).json({ message: validationError.message });
      }
      
      res.status(500).json({ message: "Failed to upload epub" });
    }
  });

  // Update epub content
  app.patch("/api/epubs/:id/content", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid epub ID" });
      }

      const epub = await storage.getEpub(id);
      if (!epub) {
        return res.status(404).json({ message: "Epub not found" });
      }

      // Validate the content update data
      const contentData = updateEpubContentSchema.parse(req.body);
      
      // Update the epub content
      const updatedEpub = await storage.updateEpubContent(id, contentData.content);
      res.json(updatedEpub);
    } catch (error) {
      console.error("Error updating epub content:", error);
      
      if (error instanceof ZodError) {
        const validationError = fromZodError(error);
        return res.status(400).json({ message: validationError.message });
      }
      
      res.status(500).json({ message: "Failed to update epub content" });
    }
  });

  // Update epub metadata
  app.patch("/api/epubs/:id/metadata", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid epub ID" });
      }

      const epub = await storage.getEpub(id);
      if (!epub) {
        return res.status(404).json({ message: "Epub not found" });
      }

      // Validate the metadata update data
      const metadataData = updateEpubMetadataSchema.parse(req.body);
      
      // Update the epub metadata
      const updatedEpub = await storage.updateEpubMetadata(id, metadataData);
      res.json(updatedEpub);
    } catch (error) {
      console.error("Error updating epub metadata:", error);
      
      if (error instanceof ZodError) {
        const validationError = fromZodError(error);
        return res.status(400).json({ message: validationError.message });
      }
      
      res.status(500).json({ message: "Failed to update epub metadata" });
    }
  });

  // Delete an epub
  app.delete("/api/epubs/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid epub ID" });
      }

      const success = await storage.deleteEpub(id);
      if (!success) {
        return res.status(404).json({ message: "Epub not found" });
      }

      res.status(204).send();
    } catch (error) {
      console.error("Error deleting epub:", error);
      res.status(500).json({ message: "Failed to delete epub" });
    }
  });

  // Download an epub
  app.get("/api/epubs/:id/download", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid epub ID" });
      }

      const epub = await storage.getEpub(id);
      if (!epub) {
        return res.status(404).json({ message: "Epub not found" });
      }

      // Convert base64 back to binary
      const fileBuffer = Buffer.from(epub.file, "base64");
      
      // Set response headers
      res.setHeader("Content-Type", "application/epub+zip");
      res.setHeader("Content-Disposition", `attachment; filename="${epub.filename}"`);
      res.setHeader("Content-Length", fileBuffer.length);
      
      // Send the file
      res.send(fileBuffer);
    } catch (error) {
      console.error("Error downloading epub:", error);
      res.status(500).json({ message: "Failed to download epub" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
