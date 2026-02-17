/**
 * Knowledge Base Parse Client
 *
 * Parse Server integration using REST API for storing and retrieving
 * knowledge base documents and chunks.
 */

import {
  KBDocument,
  KBChunk,
  CreateDocumentInput,
  UpdateDocumentInput,
  CreateChunkInput,
  ListDocumentsQuery,
} from './types';

// ============================================================================
// Configuration
// ============================================================================

function getConfig(): { serverUrl: string; appId: string; masterKey?: string } | null {
  const serverUrl = process.env.PARSE_SERVER_URL;
  const appId = process.env.PARSE_APP_ID;
  const masterKey = process.env.PARSE_MASTER_KEY;

  if (!serverUrl || !appId) {
    // Return null instead of throwing - Parse is optional
    console.warn('[Parse] Parse Server configuration missing. Knowledge base features disabled.');
    return null;
  }

  if (!masterKey) {
    console.warn('[Parse] PARSE_MASTER_KEY not set - operations requiring master key will fail');
  }

  return { serverUrl, appId, masterKey };
}

// ============================================================================
// REST API Helpers
// ============================================================================

async function parseRequest<T>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  endpoint: string,
  body?: Record<string, unknown>
): Promise<T> {
  const config = getConfig();
  if (!config) {
    throw new Error('Parse Server not configured');
  }
  const { serverUrl, appId, masterKey } = config;

  const url = `${serverUrl}/classes/${endpoint}`;

  console.log(`[Parse] ${method} ${url}`);
  console.log(`[Parse] AppId: ${appId ? 'set' : 'NOT SET'}, MasterKey: ${masterKey ? 'set' : 'NOT SET'}`);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Parse-Application-Id': appId,
  };

  if (masterKey) {
    headers['X-Parse-Master-Key'] = masterKey;
  }

  const response = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error(`[Parse] Request failed: ${response.status} - ${errorBody}`);
    let error: { error?: string } = { error: errorBody };
    try {
      error = JSON.parse(errorBody);
    } catch {
      // Keep errorBody as the error message
    }
    throw new Error(error.error || `Parse request failed: ${response.status}`);
  }

  return response.json();
}

async function parseQuery<T>(
  className: string,
  where: Record<string, unknown>,
  options?: {
    limit?: number;
    skip?: number;
    order?: string;
    count?: boolean;
  }
): Promise<{ results: T[]; count?: number }> {
  const config = getConfig();
  if (!config) {
    throw new Error('Parse Server not configured');
  }
  const { serverUrl, appId, masterKey } = config;

  const params = new URLSearchParams();
  params.set('where', JSON.stringify(where));

  if (options?.limit) params.set('limit', String(options.limit));
  if (options?.skip) params.set('skip', String(options.skip));
  if (options?.order) params.set('order', options.order);
  if (options?.count) params.set('count', '1');

  const url = `${serverUrl}/classes/${className}?${params.toString()}`;

  console.log(`[Parse] GET ${url}`);
  console.log(`[Parse] AppId: ${appId ? 'set' : 'NOT SET'}, MasterKey: ${masterKey ? 'set' : 'NOT SET'}`);

  const headers: Record<string, string> = {
    'X-Parse-Application-Id': appId,
  };

  if (masterKey) {
    headers['X-Parse-Master-Key'] = masterKey;
  }

  const response = await fetch(url, { headers });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error(`[Parse] Query failed: ${response.status} - ${errorBody}`);
    let error: { error?: string } = { error: errorBody };
    try {
      error = JSON.parse(errorBody);
    } catch {
      // Keep errorBody as the error message
    }
    throw new Error(error.error || `Parse query failed: ${response.status}`);
  }

  return response.json();
}

// ============================================================================
// Document Operations
// ============================================================================

/**
 * Create a new document record.
 */
export async function createDocument(
  input: CreateDocumentInput
): Promise<KBDocument> {
  const result = await parseRequest<{ objectId: string; createdAt: string }>(
    'POST',
    'KBDocument',
    {
      schoolId: input.schoolId,
      title: input.title,
      description: input.description || '',
      filename: input.filename,
      fileType: input.fileType,
      fileSize: input.fileSize,
      category: input.category || '',
      tags: input.tags || [],
      status: 'pending',
      totalChunks: 0,
      totalCharacters: 0,
    }
  );

  return {
    id: result.objectId,
    schoolId: input.schoolId,
    title: input.title,
    description: input.description,
    filename: input.filename,
    fileType: input.fileType,
    fileSize: input.fileSize,
    status: 'pending',
    totalChunks: 0,
    totalCharacters: 0,
    category: input.category,
    tags: input.tags || [],
    createdAt: new Date(result.createdAt),
    updatedAt: new Date(result.createdAt),
  };
}

/**
 * Get a document by ID with school isolation.
 */
export async function getDocumentById(
  documentId: string,
  schoolId: string
): Promise<KBDocument | null> {
  const { results } = await parseQuery<ParseDocument>('KBDocument', {
    objectId: documentId,
    schoolId,
  });

  return results.length > 0 ? parseDocToKBDocument(results[0]) : null;
}

/**
 * List documents for a school.
 */
export async function listDocuments(
  options: ListDocumentsQuery
): Promise<{ documents: KBDocument[]; total: number }> {
  const where: Record<string, unknown> = { schoolId: options.schoolId };

  if (options.status) {
    where.status = options.status;
  }

  if (options.category) {
    where.category = options.category;
  }

  if (options.search) {
    where.title = { $regex: options.search, $options: 'i' };
  }

  const { results, count } = await parseQuery<ParseDocument>('KBDocument', where, {
    limit: options.limit || 20,
    skip: options.skip || 0,
    order: '-createdAt',
    count: true,
  });

  return {
    documents: results.map(parseDocToKBDocument),
    total: count || results.length,
  };
}

/**
 * Update a document.
 */
export async function updateDocument(
  documentId: string,
  schoolId: string,
  updates: UpdateDocumentInput
): Promise<KBDocument> {
  // First verify the document exists and belongs to this school
  const existing = await getDocumentById(documentId, schoolId);
  if (!existing) {
    throw new Error(`Document not found: ${documentId}`);
  }

  const updateData: Record<string, unknown> = {};
  if (updates.title !== undefined) updateData.title = updates.title;
  if (updates.description !== undefined) updateData.description = updates.description;
  if (updates.category !== undefined) updateData.category = updates.category;
  if (updates.tags !== undefined) updateData.tags = updates.tags;
  if (updates.status !== undefined) updateData.status = updates.status;
  if (updates.totalChunks !== undefined) updateData.totalChunks = updates.totalChunks;
  if (updates.totalCharacters !== undefined) updateData.totalCharacters = updates.totalCharacters;
  if (updates.processedAt !== undefined) updateData.processedAt = { __type: 'Date', iso: updates.processedAt.toISOString() };
  if (updates.errorMessage !== undefined) updateData.errorMessage = updates.errorMessage;

  await parseRequest('PUT', `KBDocument/${documentId}`, updateData);

  return {
    ...existing,
    ...updates,
    updatedAt: new Date(),
  } as KBDocument;
}

/**
 * Delete a document and its chunks.
 */
export async function deleteDocument(
  documentId: string,
  schoolId: string
): Promise<void> {
  // Delete chunks first
  await deleteChunksByDocument(documentId);

  // Verify ownership before deleting
  const existing = await getDocumentById(documentId, schoolId);
  if (existing) {
    await parseRequest('DELETE', `KBDocument/${documentId}`, {});
  }
}

// ============================================================================
// Chunk Operations
// ============================================================================

/**
 * Get the mount path from the server URL (e.g., '/parse' from 'https://example.com/parse')
 */
function getMountPath(serverUrl: string): string {
  try {
    const url = new URL(serverUrl);
    return url.pathname || '';
  } catch {
    // If URL parsing fails, try to extract path manually
    const match = serverUrl.match(/https?:\/\/[^/]+(\/.*)?$/);
    return match?.[1] || '';
  }
}

/**
 * Create multiple chunks in batch.
 */
export async function createChunks(chunks: CreateChunkInput[]): Promise<void> {
  const config = getConfig();
  if (!config) {
    throw new Error('Parse Server not configured');
  }
  const { serverUrl, appId, masterKey } = config;
  const mountPath = getMountPath(serverUrl);

  // Parse batch API - paths must include the mount path
  const requests = chunks.map((chunk) => ({
    method: 'POST',
    path: `${mountPath}/classes/KBChunk`,
    body: {
      documentId: chunk.documentId,
      schoolId: chunk.schoolId,
      chunkIndex: chunk.chunkIndex,
      content: chunk.content,
      contentHash: chunk.contentHash,
      embedding: chunk.embedding,
      embeddingModel: chunk.embeddingModel,
      tokenCount: chunk.tokenCount,
      startOffset: chunk.startOffset,
      endOffset: chunk.endOffset,
      pageNumber: chunk.pageNumber,
      sectionTitle: chunk.sectionTitle,
    },
  }));

  // Batch in groups of 50
  const batchSize = 50;
  for (let i = 0; i < requests.length; i += batchSize) {
    const batch = requests.slice(i, i + batchSize);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Parse-Application-Id': appId,
    };

    if (masterKey) {
      headers['X-Parse-Master-Key'] = masterKey;
    }

    console.log(`[Parse] Batch POST ${serverUrl}/batch with ${batch.length} requests`);

    const response = await fetch(`${serverUrl}/batch`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ requests: batch }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`[Parse] Batch failed: ${response.status} - ${errorBody}`);
      let error: { error?: string } = { error: errorBody };
      try {
        error = JSON.parse(errorBody);
      } catch {
        // Keep errorBody as the error message
      }
      throw new Error(error.error || `Batch create failed: ${response.status}`);
    }
  }
}

/**
 * Get chunks for a document.
 */
export async function getChunksByDocument(documentId: string): Promise<KBChunk[]> {
  const { results } = await parseQuery<ParseChunk>('KBChunk', { documentId }, {
    order: 'chunkIndex',
    limit: 1000,
  });

  return results.map(parseChunkToKBChunk);
}

/**
 * Delete all chunks for a document.
 */
export async function deleteChunksByDocument(documentId: string): Promise<void> {
  const config = getConfig();
  if (!config) {
    throw new Error('Parse Server not configured');
  }
  const { serverUrl, appId, masterKey } = config;
  const mountPath = getMountPath(serverUrl);

  // First get all chunk IDs
  const { results } = await parseQuery<{ objectId: string }>('KBChunk', { documentId }, {
    limit: 10000,
  });

  if (results.length === 0) return;

  // Batch delete - paths must include the mount path
  const requests = results.map((chunk) => ({
    method: 'DELETE',
    path: `${mountPath}/classes/KBChunk/${chunk.objectId}`,
  }));

  const batchSize = 50;
  for (let i = 0; i < requests.length; i += batchSize) {
    const batch = requests.slice(i, i + batchSize);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Parse-Application-Id': appId,
    };

    if (masterKey) {
      headers['X-Parse-Master-Key'] = masterKey;
    }

    await fetch(`${serverUrl}/batch`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ requests: batch }),
    });
  }
}

// ============================================================================
// Type Helpers
// ============================================================================

interface ParseDocument {
  objectId: string;
  schoolId: string;
  title: string;
  description?: string;
  filename: string;
  fileType: string;
  fileSize: number;
  status: string;
  totalChunks: number;
  totalCharacters: number;
  category?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  processedAt?: string;
  errorMessage?: string;
}

interface ParseChunk {
  objectId: string;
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
  createdAt: string;
}

function parseDocToKBDocument(doc: ParseDocument): KBDocument {
  return {
    id: doc.objectId,
    schoolId: doc.schoolId,
    title: doc.title,
    description: doc.description,
    filename: doc.filename,
    fileType: doc.fileType as KBDocument['fileType'],
    fileSize: doc.fileSize,
    status: doc.status as KBDocument['status'],
    totalChunks: doc.totalChunks || 0,
    totalCharacters: doc.totalCharacters || 0,
    category: doc.category,
    tags: doc.tags || [],
    createdAt: new Date(doc.createdAt),
    updatedAt: new Date(doc.updatedAt),
    processedAt: doc.processedAt ? new Date(doc.processedAt) : undefined,
    errorMessage: doc.errorMessage,
  };
}

function parseChunkToKBChunk(chunk: ParseChunk): KBChunk {
  return {
    id: chunk.objectId,
    documentId: chunk.documentId,
    schoolId: chunk.schoolId,
    chunkIndex: chunk.chunkIndex,
    content: chunk.content,
    contentHash: chunk.contentHash,
    embedding: chunk.embedding,
    embeddingModel: chunk.embeddingModel,
    tokenCount: chunk.tokenCount,
    startOffset: chunk.startOffset,
    endOffset: chunk.endOffset,
    pageNumber: chunk.pageNumber,
    sectionTitle: chunk.sectionTitle,
    createdAt: new Date(chunk.createdAt),
  };
}

// Re-export for backward compatibility
export function initializeParse(): boolean {
  // No-op - we use REST API now, no initialization needed
  const config = getConfig();
  return config !== null; // Returns true if Parse is configured
}

// Check if Parse is available without throwing
export function isParseConfigured(): boolean {
  return getConfig() !== null;
}
