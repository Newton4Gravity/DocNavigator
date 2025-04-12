declare module 'multer' {
  import { Request } from 'express';
  
  namespace multer {
    interface File {
      /** Name of the form field */
      fieldname: string;
      /** Name of the file on the user's computer */
      originalname: string;
      /** Encoding type of the file */
      encoding: string;
      /** Mime type of the file */
      mimetype: string;
      /** Size of the file in bytes */
      size: number;
      /** The folder to which the file has been saved */
      destination: string;
      /** The name of the file within the destination */
      filename: string;
      /** Location of the uploaded file */
      path: string;
      /** A Buffer of the entire file */
      buffer: Buffer;
    }
    
    interface Options {
      /** The destination directory for uploaded files */
      dest?: string;
      /** The storage engine to use for uploaded files */
      storage?: any;
      /** An object specifying the size limits */
      limits?: {
        /** Max field name size (Default: 100 bytes) */
        fieldNameSize?: number;
        /** Max field value size (Default: 1MB) */
        fieldSize?: number;
        /** Max number of non-file fields (Default: Infinity) */
        fields?: number;
        /** For multipart forms, the max file size (in bytes)(Default: Infinity) */
        fileSize?: number;
        /** For multipart forms, the max number of file fields (Default: Infinity) */
        files?: number;
        /** For multipart forms, the max number of parts (fields + files)(Default: Infinity) */
        parts?: number;
        /** For multipart forms, the max number of header key=>value pairs to parse Default: 2000(same as node's http). */
        headerPairs?: number;
      };
      /** A function to control which files to upload and which to skip */
      fileFilter?: (req: Request, file: Express.Multer.File, callback: (error: Error | null, acceptFile: boolean) => void) => void;
    }
  }
  
  interface MulterStatic {
    (options?: multer.Options): any;
    memoryStorage(): any;
    diskStorage(options: { destination?: string | ((req: Request, file: Express.Multer.File, callback: (error: Error | null, destination: string) => void) => void), filename?: (req: Request, file: Express.Multer.File, callback: (error: Error | null, filename: string) => void) => void }): any;
  }
  
  const multer: MulterStatic;
  export = multer;
}