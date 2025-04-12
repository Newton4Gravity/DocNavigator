import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';
import pdfParse from './pdf-parse-wrapper.mjs';
import { Document } from 'docx';
import mammoth from 'mammoth';

// Temporary files directory
const TEMP_DIR = path.join(process.cwd(), 'temp');

// Ensure temp directory exists
if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}

interface ConversionResult {
  content: Record<string, string>;
  metadata: {
    title: string;
    author: string;
    filename: string;
    toc: Array<{
      id: string;
      href: string;
      title: string;
      level: number;
    }>;
  };
}

/**
 * Converts a PDF file to EPUB format
 */
export async function convertPdfToEpub(buffer: Buffer, filename: string): Promise<ConversionResult> {
  // Parse PDF content
  const pdf = await pdfParse(buffer);
  
  // Extract text content
  const text = pdf.text;
  
  // Basic chapter detection (looking for patterns like "Chapter X" or numbered sections)
  const chapters = extractChaptersFromText(text);
  
  // Create table of contents
  const toc = chapters.map((chapter, index) => ({
    id: `chapter-${index + 1}`,
    href: `chapter-${index + 1}.html`,
    title: chapter.title,
    level: 1
  }));
  
  // Create content object with HTML for each chapter
  const content: Record<string, string> = {};
  chapters.forEach((chapter, index) => {
    const chapterHtml = `
      <html>
        <head>
          <title>${chapter.title}</title>
        </head>
        <body>
          <h1>${chapter.title}</h1>
          ${formatParagraphs(chapter.content)}
        </body>
      </html>
    `;
    content[`chapter-${index + 1}.html`] = chapterHtml;
  });
  
  // Extract metadata from PDF
  const metadata = {
    title: pdf.info?.Title || path.basename(filename, '.pdf'),
    author: pdf.info?.Author || 'Unknown Author',
    filename: filename.replace('.pdf', '.epub'),
    toc
  };
  
  return {
    content,
    metadata
  };
}

/**
 * Converts a DOCX file to EPUB format
 */
export async function convertDocxToEpub(buffer: Buffer, filename: string): Promise<ConversionResult> {
  // Convert DOCX to HTML
  const result = await mammoth.convertToHtml({ buffer });
  const html = result.value;
  
  // Extract basic metadata
  const title = extractTitleFromHtml(html) || path.basename(filename, '.docx');
  
  // Split content into chapters (e.g., by headings)
  const chapters = extractChaptersFromHtml(html);
  
  // Create table of contents
  const toc = chapters.map((chapter, index) => ({
    id: `chapter-${index + 1}`,
    href: `chapter-${index + 1}.html`,
    title: chapter.title,
    level: 1
  }));
  
  // Create content object with HTML for each chapter
  const content: Record<string, string> = {};
  chapters.forEach((chapter, index) => {
    const chapterHtml = `
      <html>
        <head>
          <title>${chapter.title}</title>
        </head>
        <body>
          <h1>${chapter.title}</h1>
          ${chapter.content}
        </body>
      </html>
    `;
    content[`chapter-${index + 1}.html`] = chapterHtml;
  });
  
  return {
    content,
    metadata: {
      title,
      author: 'Unknown Author', // DOCX doesn't easily expose author metadata
      filename: filename.replace('.docx', '.epub'),
      toc
    }
  };
}

/**
 * Converts a TXT file to EPUB format
 */
export async function convertTxtToEpub(buffer: Buffer, filename: string): Promise<ConversionResult> {
  // Convert buffer to text
  const text = buffer.toString('utf-8');
  
  // Try to extract title from the first line or use filename
  const lines = text.split('\n');
  const potentialTitle = lines[0].trim();
  const title = potentialTitle.length > 0 ? potentialTitle : path.basename(filename, '.txt');
  
  // Basic chapter detection
  const chapters = extractChaptersFromText(text);
  
  // Create table of contents
  const toc = chapters.map((chapter, index) => ({
    id: `chapter-${index + 1}`,
    href: `chapter-${index + 1}.html`,
    title: chapter.title,
    level: 1
  }));
  
  // Create content object with HTML for each chapter
  const content: Record<string, string> = {};
  chapters.forEach((chapter, index) => {
    const chapterHtml = `
      <html>
        <head>
          <title>${chapter.title}</title>
        </head>
        <body>
          <h1>${chapter.title}</h1>
          ${formatParagraphs(chapter.content)}
        </body>
      </html>
    `;
    content[`chapter-${index + 1}.html`] = chapterHtml;
  });
  
  return {
    content,
    metadata: {
      title,
      author: 'Unknown Author',
      filename: filename.replace('.txt', '.epub'),
      toc
    }
  };
}

/**
 * Converts an HTML file to EPUB format
 */
export async function convertHtmlToEpub(buffer: Buffer, filename: string): Promise<ConversionResult> {
  // Convert buffer to text
  const html = buffer.toString('utf-8');
  
  // Extract title from HTML
  const title = extractTitleFromHtml(html) || path.basename(filename, '.html');
  
  // Split content into chapters
  const chapters = extractChaptersFromHtml(html);
  
  // Create table of contents
  const toc = chapters.map((chapter, index) => ({
    id: `chapter-${index + 1}`,
    href: `chapter-${index + 1}.html`,
    title: chapter.title,
    level: 1
  }));
  
  // Create content object with HTML for each chapter
  const content: Record<string, string> = {};
  chapters.forEach((chapter, index) => {
    content[`chapter-${index + 1}.html`] = `
      <html>
        <head>
          <title>${chapter.title}</title>
        </head>
        <body>
          <h1>${chapter.title}</h1>
          ${chapter.content}
        </body>
      </html>
    `;
  });
  
  return {
    content,
    metadata: {
      title,
      author: 'Unknown Author',
      filename: filename.replace('.html', '.epub'),
      toc
    }
  };
}

// Helper function to extract chapters from text
function extractChaptersFromText(text: string): Array<{ title: string; content: string }> {
  // Split text into lines
  const lines = text.split('\n');
  
  // Look for chapter patterns
  const chapterPatterns = [
    /chapter\s+(\d+|[IVXivx]+)/i,  // "Chapter 1" or "Chapter I"
    /^(\d+|[IVXivx]+)\.\s+/,       // "1. " or "I. "
    /^part\s+(\d+|[IVXivx]+)/i,    // "Part 1" or "Part I"
    /^section\s+(\d+|[IVXivx]+)/i  // "Section 1" or "Section I"
  ];
  
  const chapters: Array<{ title: string; content: string }> = [];
  let currentChapter: { title: string; content: string } | null = null;
  
  // If we can't find proper chapters, we'll use this as fallback
  let defaultChapterContent = '';
  
  lines.forEach(line => {
    const trimmedLine = line.trim();
    if (trimmedLine.length === 0) {
      // Skip empty lines
      if (currentChapter) {
        currentChapter.content += '\n\n';
      } else {
        defaultChapterContent += '\n\n';
      }
      return;
    }
    
    // Check if line is a chapter heading
    let isChapterHeading = false;
    for (const pattern of chapterPatterns) {
      if (pattern.test(trimmedLine)) {
        // Save the current chapter if it exists
        if (currentChapter) {
          chapters.push(currentChapter);
        }
        
        // Start a new chapter
        currentChapter = {
          title: trimmedLine,
          content: ''
        };
        
        isChapterHeading = true;
        break;
      }
    }
    
    if (!isChapterHeading) {
      // Add line to current chapter content
      if (currentChapter) {
        currentChapter.content += trimmedLine + '\n';
      } else {
        defaultChapterContent += trimmedLine + '\n';
      }
    }
  });
  
  // Add the last chapter
  if (currentChapter) {
    chapters.push(currentChapter);
  }
  
  // If no chapters were detected, create a single chapter with all content
  if (chapters.length === 0) {
    chapters.push({
      title: 'Chapter 1',
      content: defaultChapterContent
    });
  }
  
  return chapters;
}

// Helper function to extract chapters from HTML
function extractChaptersFromHtml(html: string): Array<{ title: string; content: string }> {
  // Simple implementation - splits on <h1> tags
  const chapters: Array<{ title: string; content: string }> = [];
  
  // Regular expression to match <h1> tags and their content
  const h1Regex = /<h1[^>]*>(.*?)<\/h1>/gi;
  const h1Matches = Array.from(html.matchAll(h1Regex));
  
  if (h1Matches.length === 0) {
    // No <h1> tags found, create a single chapter
    chapters.push({
      title: 'Chapter 1',
      content: html
    });
    return chapters;
  }
  
  // Split content by <h1> tags
  for (let i = 0; i < h1Matches.length; i++) {
    const match = h1Matches[i];
    const title = match[1].replace(/<[^>]*>/g, '').trim();
    const startIndex = match.index! + match[0].length;
    const endIndex = i < h1Matches.length - 1 ? h1Matches[i + 1].index! : html.length;
    
    let content = html.substring(startIndex, endIndex);
    
    chapters.push({
      title,
      content
    });
  }
  
  return chapters;
}

// Helper function to extract title from HTML
function extractTitleFromHtml(html: string): string | null {
  const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/i);
  if (titleMatch && titleMatch[1]) {
    return titleMatch[1].trim();
  }
  
  // Try to find the first <h1> as title
  const h1Match = html.match(/<h1[^>]*>(.*?)<\/h1>/i);
  if (h1Match && h1Match[1]) {
    return h1Match[1].replace(/<[^>]*>/g, '').trim();
  }
  
  return null;
}

// Helper function to format paragraphs
function formatParagraphs(text: string): string {
  return text
    .split('\n\n')
    .filter(paragraph => paragraph.trim().length > 0)
    .map(paragraph => `<p>${paragraph.trim()}</p>`)
    .join('\n');
}

// Function to create an EPUB file from content and metadata
export async function createEpubFile(
  content: Record<string, string>,
  metadata: {
    title: string;
    author: string;
    filename: string;
    toc: Array<{ id: string; href: string; title: string; level: number }>;
  }
): Promise<Buffer> {
  // Create a new ZIP archive
  const zip = new JSZip();
  
  // Add mimetype file (must be first and uncompressed)
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });
  
  // Add META-INF directory
  zip.file('META-INF/container.xml', `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`);
  
  // Add content files
  const contentFolder = zip.folder('OEBPS');
  
  // Add each chapter
  Object.entries(content).forEach(([filename, html]) => {
    contentFolder?.file(filename, html);
  });
  
  // Create OPF file (package document)
  const opfContent = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="BookId">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>${escapeXml(metadata.title)}</dc:title>
    <dc:creator>${escapeXml(metadata.author)}</dc:creator>
    <dc:identifier id="BookId">urn:uuid:${generateUUID()}</dc:identifier>
    <dc:language>en</dc:language>
    <meta property="dcterms:modified">${new Date().toISOString().split('.')[0]}Z</meta>
  </metadata>
  <manifest>
    <item id="toc" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
    ${Object.keys(content).map((filename, index) => 
      `<item id="chapter-${index + 1}" href="${filename}" media-type="application/xhtml+xml"/>`
    ).join('\n    ')}
  </manifest>
  <spine toc="toc">
    ${Object.keys(content).map((filename, index) => 
      `<itemref idref="chapter-${index + 1}"/>`
    ).join('\n    ')}
  </spine>
</package>`;
  
  contentFolder?.file('content.opf', opfContent);
  
  // Create NCX file (navigation)
  const ncxContent = `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head>
    <meta name="dtb:uid" content="urn:uuid:${generateUUID()}"/>
    <meta name="dtb:depth" content="1"/>
    <meta name="dtb:totalPageCount" content="0"/>
    <meta name="dtb:maxPageNumber" content="0"/>
  </head>
  <docTitle>
    <text>${escapeXml(metadata.title)}</text>
  </docTitle>
  <navMap>
    ${metadata.toc.map((chapter, index) => 
      `<navPoint id="${chapter.id}" playOrder="${index + 1}">
        <navLabel>
          <text>${escapeXml(chapter.title)}</text>
        </navLabel>
        <content src="${chapter.href}"/>
      </navPoint>`
    ).join('\n    ')}
  </navMap>
</ncx>`;
  
  contentFolder?.file('toc.ncx', ncxContent);
  
  // Generate the EPUB file
  const epubData = await zip.generateAsync({ type: 'nodebuffer' });
  return epubData;
}

// Helper function to escape XML entities
function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Helper function to generate UUID
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}