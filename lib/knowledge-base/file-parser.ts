/**
 * Knowledge Base File Parser
 *
 * Parse PDF, DOCX, and TXT files to extract text content.
 */

import mammoth from 'mammoth';
import {
  ParsedDocument,
  FileType,
  ALLOWED_FILE_TYPES,
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
} from './types';

/**
 * Parse a file buffer to extract text content.
 */
export async function parseFile(
  buffer: Buffer,
  fileType: FileType,
  filename: string
): Promise<ParsedDocument> {
  switch (fileType) {
    case 'pdf':
      return parsePDF(buffer);
    case 'docx':
      return parseDOCX(buffer);
    case 'txt':
      return parseTXT(buffer, filename);
    default:
      throw new Error(`Unsupported file type: ${fileType}`);
  }
}

/**
 * Parse PDF file to extract text.
 * Uses dynamic import to avoid loading pdf-parse at module initialization,
 * which would fail in serverless environments due to DOMMatrix dependency.
 */
export async function parsePDF(buffer: Buffer): Promise<ParsedDocument> {
  // Dynamic import to avoid DOMMatrix error in serverless environments
  const { PDFParse } = await import('pdf-parse');

  // Disable PDF.js worker for server-side usage
  PDFParse.setWorker('');

  let pdfParser: InstanceType<typeof PDFParse> | null = null;

  try {
    pdfParser = new PDFParse({ data: buffer });
    const textResult = await pdfParser.getText();

    // Extract page-by-page content
    const pages: Array<{ pageNumber: number; content: string }> = textResult.pages.map(
      (page: { num: number; text: string }) => ({
        pageNumber: page.num,
        content: page.text,
      })
    );

    // Get metadata
    const infoResult = await pdfParser.getInfo();
    const dateNode = infoResult.getDateNode();

    return {
      content: textResult.text || '',
      pageCount: textResult.total,
      metadata: {
        title: infoResult.info?.Title,
        author: infoResult.info?.Author,
        createdDate: dateNode.CreationDate || undefined,
      },
      pages,
    };
  } catch (error) {
    throw new Error(
      `Failed to parse PDF: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  } finally {
    // Clean up resources
    if (pdfParser) {
      await pdfParser.destroy();
    }
  }
}

/**
 * Parse DOCX file to extract text.
 */
export async function parseDOCX(buffer: Buffer): Promise<ParsedDocument> {
  try {
    const result = await mammoth.extractRawText({ buffer });

    if (result.messages.length > 0) {
      console.warn('[DOCX Parser] Warnings:', result.messages);
    }

    return {
      content: result.value || '',
      metadata: {},
    };
  } catch (error) {
    throw new Error(
      `Failed to parse DOCX: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Parse TXT file to extract text.
 */
export async function parseTXT(
  buffer: Buffer,
  filename: string
): Promise<ParsedDocument> {
  try {
    // Decode as UTF-8
    const content = buffer.toString('utf-8');

    return {
      content,
      metadata: {
        title: filename.replace(/\.txt$/i, ''),
      },
    };
  } catch (error) {
    throw new Error(
      `Failed to parse TXT: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Determine file type from filename extension.
 */
export function getFileTypeFromName(filename: string): FileType | null {
  const extension = filename.split('.').pop()?.toLowerCase();

  switch (extension) {
    case 'pdf':
      return 'pdf';
    case 'docx':
      return 'docx';
    case 'txt':
      return 'txt';
    default:
      return null;
  }
}

/**
 * Determine file type from MIME type.
 */
export function getFileTypeFromMime(mimeType: string): FileType | null {
  for (const [type, mimes] of Object.entries(ALLOWED_MIME_TYPES)) {
    if (mimes.includes(mimeType)) {
      return type as FileType;
    }
  }
  return null;
}

/**
 * Validate file type is supported.
 */
export function isValidFileType(fileType: string): fileType is FileType {
  return ALLOWED_FILE_TYPES.includes(fileType as FileType);
}

/**
 * Validate file size is within limits.
 */
export function isValidFileSize(sizeBytes: number): boolean {
  return sizeBytes > 0 && sizeBytes <= MAX_FILE_SIZE_BYTES;
}

/**
 * Validate file for upload.
 */
export function validateFile(
  filename: string,
  sizeBytes: number,
  mimeType?: string
): { valid: boolean; fileType?: FileType; error?: string } {
  // Check size
  if (!isValidFileSize(sizeBytes)) {
    return {
      valid: false,
      error: `File size must be between 1 byte and ${MAX_FILE_SIZE_BYTES / 1024 / 1024}MB`,
    };
  }

  // Determine file type from name or MIME
  let fileType = getFileTypeFromName(filename);

  if (!fileType && mimeType) {
    fileType = getFileTypeFromMime(mimeType);
  }

  if (!fileType) {
    return {
      valid: false,
      error: `Unsupported file type. Allowed: ${ALLOWED_FILE_TYPES.join(', ')}`,
    };
  }

  return {
    valid: true,
    fileType,
  };
}
