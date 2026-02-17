/**
 * Knowledge Base Module
 *
 * Exports all knowledge base functionality for use throughout the application.
 */

// Types
export * from './types';

// Parse Client (database operations)
export {
  initializeParse,
  createDocument,
  getDocumentById,
  listDocuments,
  updateDocument,
  deleteDocument,
  createChunks,
  getChunksByDocument,
  deleteChunksByDocument,
} from './parse-client';

// File Parsing
export {
  parseFile,
  parsePDF,
  parseDOCX,
  parseTXT,
  getFileTypeFromName,
  getFileTypeFromMime,
  isValidFileType,
  isValidFileSize,
  validateFile,
} from './file-parser';

// Chunking
export {
  chunkDocument,
  generateContentHash,
  estimateTokenCount,
  extractSectionTitle,
} from './chunking';

// Embeddings
export {
  generateEmbedding,
  generateEmbeddings,
  generateEmbeddingWithRetry,
  generateEmbeddingsWithRetry,
  validateEmbedding,
  getEmbeddingModelName,
} from './embeddings';

// Vector Search
export {
  semanticSearch,
  keywordSearch,
  checkVectorIndexExists,
  closeConnection,
} from './vector-search';

// Query Expansion
export {
  expandQuery,
  getAllSearchQueries,
  type QueryExpansionResult,
  type QueryExpansionOptions,
} from './query-expansion';

// Document Processor
export {
  processUploadedFile,
  reprocessDocument,
  type ProcessUploadOptions,
} from './document-processor';
