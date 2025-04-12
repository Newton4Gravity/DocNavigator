import { epubs, type Epub, type InsertEpub, type UpdateEpubMetadata } from "@shared/schema";

export interface IStorage {
  getAllEpubs(): Promise<Epub[]>;
  getEpub(id: number): Promise<Epub | undefined>;
  createEpub(epub: InsertEpub): Promise<Epub>;
  updateEpubContent(id: number, content: Record<string, string>): Promise<Epub | undefined>;
  updateEpubMetadata(id: number, metadata: UpdateEpubMetadata): Promise<Epub | undefined>;
  deleteEpub(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private epubs: Map<number, Epub>;
  currentId: number;

  constructor() {
    this.epubs = new Map();
    this.currentId = 1;
  }

  async getAllEpubs(): Promise<Epub[]> {
    return Array.from(this.epubs.values());
  }

  async getEpub(id: number): Promise<Epub | undefined> {
    return this.epubs.get(id);
  }

  async createEpub(insertEpub: InsertEpub): Promise<Epub> {
    const id = this.currentId++;
    const epub: Epub = { ...insertEpub, id };
    this.epubs.set(id, epub);
    return epub;
  }

  async updateEpubContent(id: number, content: Record<string, string>): Promise<Epub | undefined> {
    const epub = this.epubs.get(id);
    if (!epub) return undefined;

    const updatedEpub = { 
      ...epub, 
      content: {
        ...epub.content,
        ...content
      }
    };
    
    this.epubs.set(id, updatedEpub);
    return updatedEpub;
  }

  async updateEpubMetadata(id: number, metadata: UpdateEpubMetadata): Promise<Epub | undefined> {
    const epub = this.epubs.get(id);
    if (!epub) return undefined;

    const updatedEpub = { 
      ...epub, 
      ...metadata 
    };
    
    this.epubs.set(id, updatedEpub);
    return updatedEpub;
  }

  async deleteEpub(id: number): Promise<boolean> {
    return this.epubs.delete(id);
  }
}

export const storage = new MemStorage();
