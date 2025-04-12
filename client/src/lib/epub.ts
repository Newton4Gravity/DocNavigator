import ePub from 'epubjs';
import JSZip from 'jszip';
import { Epub, EpubChapter } from '@/types/epub';

// Function to extract text content from HTML
function extractTextFromHTML(html: string): string {
  return html;
}

// Function to parse an epub file
export async function parseEpub(file: File, onProgress?: (progress: number) => void): Promise<Omit<Epub, 'id' | 'file' | 'createdAt'>> {
  return new Promise((resolve, reject) => {
    const fileReader = new FileReader();
    
    fileReader.onload = async (event) => {
      try {
        if (!event.target?.result) {
          throw new Error('Failed to read file');
        }
        
        const arrayBuffer = event.target.result as ArrayBuffer;
        
        // Report initial progress
        if (onProgress) onProgress(10);
        
        // Create a blob from the array buffer
        const blob = new Blob([arrayBuffer], { type: 'application/epub+zip' });
        const url = URL.createObjectURL(blob);
        
        // Initialize the epub reader
        const book = new ePub(url);
        await book.ready;
        
        // Get metadata
        const metadata = await book.loaded.metadata;
        const title = metadata.title || 'Untitled';
        const author = metadata.creator || 'Unknown Author';
        const publisher = metadata.publisher;
        const language = metadata.language;
        const rights = metadata.rights;
        const identifier = metadata.identifier;
        
        // Report progress after metadata extraction
        if (onProgress) onProgress(30);
        
        // Get the cover image
        let coverImage = '';
        try {
          const cover = book.cover;
          if (cover) {
            const coverUrl = await book.coverUrl();
            if (coverUrl) {
              const response = await fetch(coverUrl);
              const blob = await response.blob();
              const reader = new FileReader();
              coverImage = await new Promise<string>((resolve) => {
                reader.onloadend = () => resolve(reader.result as string);
                reader.readAsDataURL(blob);
              });
            }
          }
        } catch (error) {
          console.warn('Error extracting cover image:', error);
        }
        
        // Report progress after cover extraction
        if (onProgress) onProgress(40);
        
        // Get the table of contents
        const toc = await book.loaded.navigation;
        const tocArray: EpubChapter[] = toc.toc.map((item: any) => ({
          id: item.id,
          href: item.href,
          title: item.label,
          level: 0,
        }));
        
        // Report progress after TOC extraction
        if (onProgress) onProgress(50);
        
        // Get the spine
        const spine = book.spine;
        
        // Extract content from each chapter
        const content: Record<string, string> = {};
        let processed = 0;
        const total = spine.length;
        
        for (const item of spine.items) {
          const href = item.href;
          try {
            const doc = await book.load(item.href);
            if (doc) {
              let html = '';
              if (typeof doc === 'string') {
                html = doc;
              } else if (doc.documentElement) {
                html = doc.documentElement.outerHTML;
              }
              content[href] = html;
            }
          } catch (error) {
            console.warn(`Error loading item ${href}:`, error);
            content[href] = `<p>Error loading content</p>`;
          }
          
          processed++;
          if (onProgress) onProgress(50 + Math.floor((processed / total) * 40));
        }
        
        // Clean up
        URL.revokeObjectURL(url);
        
        // Return the parsed epub
        const parsedEpub = {
          filename: file.name,
          title,
          author,
          publisher,
          language,
          isbn: identifier,
          description: rights,
          coverImage,
          toc: tocArray,
          content,
        };
        
        // Report complete
        if (onProgress) onProgress(100);
        
        resolve(parsedEpub);
      } catch (error) {
        console.error('Error parsing ePub:', error);
        reject(error);
      }
    };
    
    fileReader.onerror = (error) => {
      console.error('Error reading file:', error);
      reject(error);
    };
    
    fileReader.readAsArrayBuffer(file);
  });
}
