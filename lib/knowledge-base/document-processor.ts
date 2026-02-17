/**
 * Knowledge Base Document Processor
 *
 * Orchestrates the full document processing pipeline:
 * 1. Parse file to extract text
 * 2. Chunk text into smaller pieces
 * 3. Generate embeddings for each chunk
 * 4. Store document and chunks in database
 */

import {
  ProcessingResult,
  CreateChunkInput,
  FileType,
} from './types';
import { parseFile, validateFile } from './file-parser';
import { chunkDocument, extractSectionTitle } from './chunking';
import {
  generateEmbeddings,
  getEmbeddingModelName,
} from './embeddings';
import {
  createDocument,
  updateDocument,
  createChunks,
  deleteChunksByDocument,
} from './parse-client';

export interface ProcessUploadOptions {
  schoolId: string;
  file: Buffer;
  filename: string;
  mimeType?: string;
  title?: string;
  description?: string;
  category?: string;
  tags?: string[];
}

/**
 * Process an uploaded file: parse, chunk, embed, and store.
 */
export async function processUploadedFile(
  options: ProcessUploadOptions
): Promise<ProcessingResult> {
  const startTime = Date.now();
  const errors: string[] = [];

  // Validate file
  const validation = validateFile(
    options.filename,
    options.file.length,
    options.mimeType
  );

  if (!validation.valid || !validation.fileType) {
    throw new Error(validation.error || 'Invalid file');
  }

  const fileType = validation.fileType;

  // Create document record with pending status
  const document = await createDocument({
    schoolId: options.schoolId,
    title: options.title || options.filename.replace(/\.[^.]+$/, ''),
    description: options.description,
    filename: options.filename,
    fileType,
    fileSize: options.file.length,
    category: options.category,
    tags: options.tags,
  });

  try {
    // Update status to processing
    await updateDocument(document.id, options.schoolId, {
      status: 'processing',
    });

    // 1. Parse file to extract text
    console.log(`[KB] Parsing ${fileType} file: ${options.filename}`);
    const parsed = await parseFile(options.file, fileType, options.filename);

    if (!parsed.content || parsed.content.trim().length === 0) {
      throw new Error('No text content extracted from file');
    }

    // 2. Chunk the text
    console.log(`[KB] Chunking document...`);
    const chunks = chunkDocument(parsed.content, {}, parsed.pages);
    console.log(`[KB] Created ${chunks.length} chunks`);

    if (chunks.length === 0) {
      throw new Error('No chunks created from document');
    }

    // 3. Generate embeddings for all chunks
    console.log(`[KB] Generating embeddings for ${chunks.length} chunks...`);
    const chunkTexts = chunks.map((c) => c.content);
    const embeddings = await generateEmbeddings(chunkTexts);
    console.log(`[KB] Generated ${embeddings.length} embeddings`);

    // 4. Prepare chunks for storage
    const embeddingModel = getEmbeddingModelName();
    const chunkInputs: CreateChunkInput[] = chunks.map((chunk, idx) => ({
      documentId: document.id,
      schoolId: options.schoolId,
      chunkIndex: chunk.index,
      content: chunk.content,
      contentHash: chunk.contentHash,
      embedding: embeddings[idx],
      embeddingModel,
      tokenCount: chunk.tokenCount,
      startOffset: chunk.startOffset,
      endOffset: chunk.endOffset,
      pageNumber: chunk.pageNumber,
      sectionTitle: extractSectionTitle(chunk.content),
    }));

    // 5. Store chunks in database
    console.log(`[KB] Storing ${chunkInputs.length} chunks...`);
    await createChunks(chunkInputs);

    // 6. Update document with success status
    await updateDocument(document.id, options.schoolId, {
      status: 'ready',
      totalChunks: chunks.length,
      totalCharacters: parsed.content.length,
      processedAt: new Date(),
    });

    const processingTime = Date.now() - startTime;
    console.log(`[KB] Processing complete in ${processingTime}ms`);

    // Return updated document
    const updatedDocument = {
      ...document,
      status: 'ready' as const,
      totalChunks: chunks.length,
      totalCharacters: parsed.content.length,
      processedAt: new Date(),
    };

    return {
      document: updatedDocument,
      chunksCreated: chunks.length,
      embeddingsGenerated: embeddings.length,
      processingTime,
      status: 'completed',
      errors: errors.length > 0 ? errors : undefined,
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    console.error(`[KB] Processing failed:`, errorMessage);

    // Update document with error status
    await updateDocument(document.id, options.schoolId, {
      status: 'error',
      errorMessage,
    });

    return {
      document: { ...document, status: 'error', errorMessage },
      chunksCreated: 0,
      embeddingsGenerated: 0,
      processingTime: Date.now() - startTime,
      status: 'error',
      errors: [errorMessage],
    };
  }
}

/**
 * Reprocess an existing document (delete chunks and regenerate).
 */
export async function reprocessDocument(
  documentId: string,
  schoolId: string,
  file: Buffer,
  fileType: FileType
): Promise<ProcessingResult> {
  const startTime = Date.now();

  // Delete existing chunks
  await deleteChunksByDocument(documentId);

  // Update status
  await updateDocument(documentId, schoolId, {
    status: 'processing',
    totalChunks: 0,
    errorMessage: undefined,
  });

  try {
    // Parse file
    const parsed = await parseFile(file, fileType, 'reprocess');

    if (!parsed.content || parsed.content.trim().length === 0) {
      throw new Error('No text content extracted from file');
    }

    // Chunk
    const chunks = chunkDocument(parsed.content, {}, parsed.pages);

    if (chunks.length === 0) {
      throw new Error('No chunks created from document');
    }

    // Generate embeddings
    const chunkTexts = chunks.map((c) => c.content);
    const embeddings = await generateEmbeddings(chunkTexts);

    // Store chunks
    const embeddingModel = getEmbeddingModelName();
    const chunkInputs: CreateChunkInput[] = chunks.map((chunk, idx) => ({
      documentId,
      schoolId,
      chunkIndex: chunk.index,
      content: chunk.content,
      contentHash: chunk.contentHash,
      embedding: embeddings[idx],
      embeddingModel,
      tokenCount: chunk.tokenCount,
      startOffset: chunk.startOffset,
      endOffset: chunk.endOffset,
      pageNumber: chunk.pageNumber,
      sectionTitle: extractSectionTitle(chunk.content),
    }));

    await createChunks(chunkInputs);

    // Update document
    await updateDocument(documentId, schoolId, {
      status: 'ready',
      totalChunks: chunks.length,
      totalCharacters: parsed.content.length,
      processedAt: new Date(),
    });

    return {
      document: {
        id: documentId,
        schoolId,
        status: 'ready',
        totalChunks: chunks.length,
        totalCharacters: parsed.content.length,
      } as ProcessingResult['document'],
      chunksCreated: chunks.length,
      embeddingsGenerated: embeddings.length,
      processingTime: Date.now() - startTime,
      status: 'completed',
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';

    await updateDocument(documentId, schoolId, {
      status: 'error',
      errorMessage,
    });

    return {
      document: { id: documentId, schoolId, status: 'error', errorMessage } as ProcessingResult['document'],
      chunksCreated: 0,
      embeddingsGenerated: 0,
      processingTime: Date.now() - startTime,
      status: 'error',
      errors: [errorMessage],
    };
  }
}
