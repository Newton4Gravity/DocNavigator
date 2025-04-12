declare module './pdf-parse-wrapper.mjs' {
  interface PDFInfo {
    Title?: string;
    Author?: string;
    Subject?: string;
    Creator?: string;
    Producer?: string;
    CreationDate?: string;
    ModDate?: string;
    [key: string]: any;
  }

  interface PDFData {
    text: string;
    numpages: number;
    numrender: number;
    info: PDFInfo;
    metadata: any;
    version: string;
  }

  export default function pdfParse(dataBuffer: Buffer, options?: object): Promise<PDFData>;
}