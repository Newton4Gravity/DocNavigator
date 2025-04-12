export interface EpubMetadata {
  id?: number;
  filename: string;
  title: string;
  author: string;
  publisher?: string;
  publicationDate?: string;
  language?: string;
  isbn?: string;
  description?: string;
  coverImage?: string;
  toc?: EpubChapter[];
}

export interface EpubChapter {
  id: string;
  href: string;
  title: string;
  level: number;
  parent?: string;
  children?: EpubChapter[];
}

export interface EpubContent {
  [href: string]: string;
}

export interface Epub extends EpubMetadata {
  toc: EpubChapter[];
  content: EpubContent;
  file: string;
  createdAt: string;
}
