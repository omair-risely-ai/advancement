/**
 * Knowledge Base Chunking
 *
 * Text chunking utilities for splitting documents into smaller pieces
 * suitable for embedding and semantic search.
 */

import { createHash } from 'crypto';
import {
  DocumentChunk,
  ChunkingOptions,
  DEFAULT_CHUNK_SIZE,
  DEFAULT_CHUNK_OVERLAP,
  MIN_CHUNK_SIZE,
} from './types';

const DEFAULT_OPTIONS: Required<ChunkingOptions> = {
  maxChunkSize: DEFAULT_CHUNK_SIZE,
  minChunkSize: MIN_CHUNK_SIZE,
  overlapSize: DEFAULT_CHUNK_OVERLAP,
  preserveSentences: true,
  preserveParagraphs: true,
};

/**
 * Split text into chunks with overlap.
 * Uses semantic splitting (paragraphs > sentences > words).
 */
export function chunkDocument(
  content: string,
  options: ChunkingOptions = {},
  pages?: Array<{ pageNumber: number; content: string }>
): DocumentChunk[] {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const chunks: DocumentChunk[] = [];

  // If pages are provided, chunk per page to maintain page numbers
  if (pages && pages.length > 0) {
    let globalOffset = 0;

    for (const page of pages) {
      const pageChunks = splitTextIntoChunks(page.content, opts, globalOffset);
      for (const chunk of pageChunks) {
        chunks.push({
          ...chunk,
          index: chunks.length,
          pageNumber: page.pageNumber,
        });
      }
      globalOffset += page.content.length;
    }
  } else {
    // Chunk the entire content
    const textChunks = splitTextIntoChunks(content, opts, 0);
    for (let i = 0; i < textChunks.length; i++) {
      chunks.push({
        ...textChunks[i],
        index: i,
      });
    }
  }

  return chunks;
}

/**
 * Split text into chunks respecting semantic boundaries.
 */
function splitTextIntoChunks(
  text: string,
  options: Required<ChunkingOptions>,
  startOffset: number
): Omit<DocumentChunk, 'index' | 'pageNumber'>[] {
  const chunks: Omit<DocumentChunk, 'index' | 'pageNumber'>[] = [];
  const { maxChunkSize, overlapSize, preserveParagraphs, preserveSentences } =
    options;

  // Normalize whitespace
  const normalizedText = text.replace(/\r\n/g, '\n').trim();

  if (normalizedText.length === 0) {
    return [];
  }

  // If text is small enough, return as single chunk
  if (normalizedText.length <= maxChunkSize) {
    return [
      {
        content: normalizedText,
        contentHash: generateContentHash(normalizedText),
        startOffset,
        endOffset: startOffset + normalizedText.length,
        tokenCount: estimateTokenCount(normalizedText),
      },
    ];
  }

  // Split into paragraphs first
  const paragraphs = preserveParagraphs
    ? normalizedText.split(/\n\n+/)
    : [normalizedText];

  let currentChunk = '';
  let chunkStart = startOffset;
  let currentOffset = startOffset;

  for (let i = 0; i < paragraphs.length; i++) {
    const paragraph = paragraphs[i].trim();
    if (!paragraph) continue;

    // Check if adding this paragraph would exceed max size
    if (currentChunk.length + paragraph.length + 2 <= maxChunkSize) {
      // Add paragraph to current chunk
      if (currentChunk) {
        currentChunk += '\n\n' + paragraph;
      } else {
        currentChunk = paragraph;
      }
      currentOffset += paragraph.length + 2;
    } else {
      // Save current chunk if not empty
      if (currentChunk.length >= options.minChunkSize) {
        chunks.push({
          content: currentChunk,
          contentHash: generateContentHash(currentChunk),
          startOffset: chunkStart,
          endOffset: chunkStart + currentChunk.length,
          tokenCount: estimateTokenCount(currentChunk),
        });
      }

      // Handle paragraph that's too large
      if (paragraph.length > maxChunkSize) {
        // Split large paragraph by sentences
        const sentenceChunks = splitBySentences(
          paragraph,
          maxChunkSize,
          overlapSize,
          preserveSentences,
          currentOffset
        );
        chunks.push(...sentenceChunks);
        currentOffset += paragraph.length;
        currentChunk = '';
        chunkStart = currentOffset;
      } else {
        // Start new chunk with overlap from previous
        const overlap = getOverlapText(currentChunk, overlapSize);
        currentChunk = overlap ? overlap + '\n\n' + paragraph : paragraph;
        chunkStart = currentOffset - overlap.length;
        currentOffset += paragraph.length + 2;
      }
    }
  }

  // Don't forget the last chunk
  if (currentChunk.length >= options.minChunkSize) {
    chunks.push({
      content: currentChunk,
      contentHash: generateContentHash(currentChunk),
      startOffset: chunkStart,
      endOffset: chunkStart + currentChunk.length,
      tokenCount: estimateTokenCount(currentChunk),
    });
  }

  return chunks;
}

/**
 * Split text by sentences when paragraphs are too large.
 */
function splitBySentences(
  text: string,
  maxSize: number,
  overlapSize: number,
  preserveSentences: boolean,
  startOffset: number
): Omit<DocumentChunk, 'index' | 'pageNumber'>[] {
  const chunks: Omit<DocumentChunk, 'index' | 'pageNumber'>[] = [];

  // Split by sentence boundaries
  const sentencePattern = preserveSentences
    ? /(?<=[.!?])\s+(?=[A-Z])/g
    : /\s+/g;

  const sentences = text.split(sentencePattern);
  let currentChunk = '';
  let chunkStart = startOffset;
  let currentOffset = startOffset;

  for (const sentence of sentences) {
    const trimmedSentence = sentence.trim();
    if (!trimmedSentence) continue;

    if (currentChunk.length + trimmedSentence.length + 1 <= maxSize) {
      currentChunk += (currentChunk ? ' ' : '') + trimmedSentence;
      currentOffset += trimmedSentence.length + 1;
    } else {
      // Save current chunk
      if (currentChunk) {
        chunks.push({
          content: currentChunk,
          contentHash: generateContentHash(currentChunk),
          startOffset: chunkStart,
          endOffset: chunkStart + currentChunk.length,
          tokenCount: estimateTokenCount(currentChunk),
        });
      }

      // Start new chunk with overlap
      const overlap = getOverlapText(currentChunk, overlapSize);
      currentChunk = overlap ? overlap + ' ' + trimmedSentence : trimmedSentence;
      chunkStart = currentOffset - overlap.length;
      currentOffset += trimmedSentence.length + 1;
    }
  }

  // Last chunk
  if (currentChunk) {
    chunks.push({
      content: currentChunk,
      contentHash: generateContentHash(currentChunk),
      startOffset: chunkStart,
      endOffset: chunkStart + currentChunk.length,
      tokenCount: estimateTokenCount(currentChunk),
    });
  }

  return chunks;
}

/**
 * Get overlap text from the end of a chunk.
 */
function getOverlapText(text: string, overlapSize: number): string {
  if (!text || overlapSize <= 0) return '';

  // Try to break at word boundary
  const end = text.slice(-overlapSize);
  const firstSpace = end.indexOf(' ');

  if (firstSpace > 0 && firstSpace < overlapSize / 2) {
    return end.slice(firstSpace + 1);
  }

  return end;
}

/**
 * Generate MD5 hash of content for deduplication.
 */
export function generateContentHash(content: string): string {
  return createHash('md5').update(content).digest('hex');
}

/**
 * Estimate token count using simple heuristic.
 * Roughly 4 characters per token for English text.
 */
export function estimateTokenCount(text: string): number {
  return Math.ceil(text.length / 4);
}

/**
 * Extract section titles from text (headings, etc.).
 */
export function extractSectionTitle(text: string): string | undefined {
  // Look for common heading patterns at the start
  const headingPatterns = [
    /^#{1,6}\s+(.+)$/m, // Markdown headings
    /^([A-Z][A-Z\s]+)$/m, // ALL CAPS lines
    /^(\d+\.?\s+[A-Z].+)$/m, // Numbered sections
  ];

  for (const pattern of headingPatterns) {
    const match = text.match(pattern);
    if (match && match[1] && match[1].length < 100) {
      return match[1].trim();
    }
  }

  return undefined;
}
