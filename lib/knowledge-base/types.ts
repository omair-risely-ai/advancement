/**
 * Knowledge Base Types
 *
 * Type definitions for the Knowledge Base feature including documents,
 * chunks, embeddings, and search results.
 */

import { z } from 'zod';

// ============================================================================
// Document Types
// ============================================================================

export type FileType = 'pdf' | 'docx' | 'txt';
export type DocumentStatus = 'pending' | 'processing' | 'ready' | 'error';

export interface KBDocument {
  id: string;
  schoolId: string;
  title: string;
  description?: string;
  filename: string;
  fileType: FileType;
  fileSize: number;
  status: DocumentStatus;
  totalChunks: number;
  totalCharacters: number;
  category?: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  processedAt?: Date;
  errorMessage?: string;
}

export interface CreateDocumentInput {
  schoolId: string;
  title: string;
  description?: string;
  filename: string;
  fileType: FileType;
  fileSize: number;
  category?: string;
  tags?: string[];
}

export interface UpdateDocumentInput {
  title?: string;
  description?: string;
  category?: string;
  tags?: string[];
  status?: DocumentStatus;
  totalChunks?: number;
  totalCharacters?: number;
  processedAt?: Date;
  errorMessage?: string;
}

// ============================================================================
// Chunk Types
// ============================================================================

export interface KBChunk {
  id: string;
  documentId: string;
  schoolId: string;
  chunkIndex: number;
  content: string;
  contentHash: string;
  embedding: number[];
  embeddingModel: string;
  tokenCount: number;
  startOffset: number;
  endOffset: number;
  pageNumber?: number;
  sectionTitle?: string;
  createdAt: Date;
}

export interface CreateChunkInput {
  documentId: string;
  schoolId: string;
  chunkIndex: number;
  content: string;
  contentHash: string;
  embedding: number[];
  embeddingModel: string;
  tokenCount: number;
  startOffset: number;
  endOffset: number;
  pageNumber?: number;
  sectionTitle?: string;
}

// ============================================================================
// Search Types
// ============================================================================

export interface SearchOptions {
  schoolId: string;
  query: string;
  limit?: number;
  threshold?: number;
  documentIds?: string[];
  categories?: string[];
  /** Enable query expansion for improved recall (opt-in, adds latency) */
  enableQueryExpansion?: boolean;
}

export interface SearchResult {
  chunkId: string;
  documentId: string;
  content: string;
  score: number;
  pageNumber?: number;
  sectionTitle?: string;
  document: {
    id: string;
    title: string;
    filename: string;
    category?: string;
  };
}

export interface SearchResponse {
  results: SearchResult[];
  query: string;
  totalResults: number;
  processingTime: number;
}

// ============================================================================
// Processing Types
// ============================================================================

export interface ParsedDocument {
  content: string;
  pageCount?: number;
  metadata?: {
    title?: string;
    author?: string;
    createdDate?: Date;
  };
  pages?: Array<{
    pageNumber: number;
    content: string;
  }>;
}

export interface DocumentChunk {
  index: number;
  content: string;
  contentHash: string;
  startOffset: number;
  endOffset: number;
  tokenCount: number;
  pageNumber?: number;
  sectionTitle?: string;
}

export interface ChunkingOptions {
  maxChunkSize?: number;
  minChunkSize?: number;
  overlapSize?: number;
  preserveSentences?: boolean;
  preserveParagraphs?: boolean;
}

export interface ProcessingResult {
  document: KBDocument;
  chunksCreated: number;
  embeddingsGenerated: number;
  processingTime: number;
  status: 'completed' | 'partial' | 'error';
  errors?: string[];
}

// ============================================================================
// API Types
// ============================================================================

export interface ListDocumentsQuery {
  schoolId: string;
  status?: DocumentStatus | null;
  category?: string | null;
  search?: string | null;
  limit?: number;
  skip?: number;
}

export interface ListDocumentsResponse {
  documents: KBDocument[];
  total: number;
  hasMore: boolean;
}

export interface UploadResponse {
  document: KBDocument;
  chunksCreated: number;
  processingTime: number;
  status: 'completed' | 'error';
  error?: string;
}

// ============================================================================
// Zod Schemas for Validation
// ============================================================================

export const fileTypeSchema = z.enum(['pdf', 'docx', 'txt']);

export const uploadSchema = z.object({
  schoolId: z.string().min(1, 'School ID is required'),
  title: z.string().nullish(),
  description: z.string().nullish(),
  category: z.string().nullish(),
  tags: z.array(z.string()).nullish(),
});

export const searchSchema = z.object({
  schoolId: z.string().min(1, 'School ID is required'),
  query: z.string().min(1, 'Query is required'),
  limit: z.number().min(1).max(20).default(5),
  threshold: z.number().min(0).max(1).default(0.7),
  documentIds: z.array(z.string()).optional(),
  categories: z.array(z.string()).optional(),
});

export const listDocumentsSchema = z.object({
  schoolId: z.string().min(1, 'School ID is required'),
  status: z.enum(['pending', 'processing', 'ready', 'error']).nullish(),
  category: z.string().nullish(),
  search: z.string().nullish(),
  limit: z.number().min(1).max(100).default(20),
  skip: z.number().min(0).default(0),
});

// ============================================================================
// Constants
// ============================================================================

export const EMBEDDING_MODEL = 'text-embedding-004';
export const EMBEDDING_DIMENSIONS = 768;
export const MAX_FILE_SIZE_MB = 50;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
export const ALLOWED_FILE_TYPES: FileType[] = ['pdf', 'docx', 'txt'];
export const ALLOWED_MIME_TYPES: Record<FileType, string[]> = {
  pdf: ['application/pdf'],
  docx: [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
  txt: ['text/plain'],
};

export const DEFAULT_CHUNK_SIZE = 1000;
export const DEFAULT_CHUNK_OVERLAP = 200;
export const MIN_CHUNK_SIZE = 100;
