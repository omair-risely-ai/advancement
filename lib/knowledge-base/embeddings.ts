/**
 * Knowledge Base Embeddings
 *
 * Generate embeddings using Google Gemini text-embedding-004 model
 * via the Vercel AI SDK.
 */

import { google } from '@ai-sdk/google';
import { embed, embedMany } from 'ai';
import { EMBEDDING_MODEL, EMBEDDING_DIMENSIONS } from './types';

// Initialize the embedding model
const embeddingModel = google.textEmbeddingModel(EMBEDDING_MODEL);

export interface EmbeddingResult {
  embedding: number[];
  tokenCount: number;
  model: string;
}

/**
 * Generate embedding for a single text value.
 * Used for query embedding during semantic search.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const { embedding } = await embed({
    model: embeddingModel,
    value: text,
  });
  return embedding;
}

/**
 * Generate embeddings for multiple text values.
 * Used for batch embedding documents during ingestion.
 * AI SDK automatically handles batching if needed.
 */
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return [];

  const { embeddings } = await embedMany({
    model: embeddingModel,
    values: texts,
  });
  return embeddings;
}

/**
 * Generate embedding with retry logic for reliability.
 */
export async function generateEmbeddingWithRetry(
  text: string,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<number[]> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await generateEmbedding(text);
    } catch (error) {
      lastError = error as Error;
      console.warn(
        `[Embedding] Attempt ${attempt}/${maxRetries} failed:`,
        lastError.message
      );

      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
      }
    }
  }

  throw new Error(
    `Failed to generate embedding after ${maxRetries} attempts: ${lastError?.message}`
  );
}

/**
 * Generate embeddings with retry logic for batch processing.
 */
export async function generateEmbeddingsWithRetry(
  texts: string[],
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<number[][]> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await generateEmbeddings(texts);
    } catch (error) {
      lastError = error as Error;
      console.warn(
        `[Embedding] Batch attempt ${attempt}/${maxRetries} failed:`,
        lastError.message
      );

      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
      }
    }
  }

  throw new Error(
    `Failed to generate embeddings after ${maxRetries} attempts: ${lastError?.message}`
  );
}

/**
 * Validate embedding dimensions match expected size.
 */
export function validateEmbedding(embedding: number[]): boolean {
  return (
    Array.isArray(embedding) && embedding.length === EMBEDDING_DIMENSIONS
  );
}

/**
 * Get the embedding model name for storage.
 */
export function getEmbeddingModelName(): string {
  return EMBEDDING_MODEL;
}
