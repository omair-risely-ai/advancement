/**
 * Tool: addResource
 *
 * Dynamically adds text content to the knowledge base during conversation.
 * Processes the content through the full RAG pipeline: chunk → embed → store.
 *
 * Used by: Advisors who want to store policy updates, clarifications, or notes
 */

import { tool } from 'ai';
import { z } from 'zod';
import {
  chunkDocument,
  extractSectionTitle,
  generateEmbeddings,
  getEmbeddingModelName,
  createDocument,
  createChunks,
  updateDocument,
  type CreateChunkInput,
} from '@/lib/knowledge-base';

// ============================================================================
// Types
// ============================================================================

export interface AddResourceResult {
  success: boolean;
  documentId?: string;
  title: string;
  chunksCreated: number;
  message: string;
}

// ============================================================================
// Implementation
// ============================================================================

/**
 * Implementation function for adding resources to the knowledge base.
 * Processes text content through the full RAG pipeline.
 */
export async function addResourceImpl(
  content: string,
  schoolId: string,
  options: {
    title?: string;
    category?: string;
    tags?: string[];
  } = {}
): Promise<AddResourceResult> {
  const startTime = Date.now();

  // Validate content
  if (!content || content.trim().length < 50) {
    return {
      success: false,
      title: options.title || 'Untitled',
      chunksCreated: 0,
      message:
        'Content too short. Please provide at least 50 characters of meaningful text.',
    };
  }

  // Generate title from content if not provided
  const title =
    options.title || content.slice(0, 50).trim().replace(/\n/g, ' ') + '...';

  console.log(`[KB Tool] Adding resource: "${title}"`);

  try {
    // 1. Create document record
    const document = await createDocument({
      schoolId,
      title,
      description: 'Dynamically added resource from conversation',
      filename: `conversation-resource-${Date.now()}.txt`,
      fileType: 'txt',
      fileSize: content.length,
      category: options.category || 'conversation',
      tags: options.tags || ['dynamic', 'advisor-added'],
    });

    console.log(`[KB Tool] Created document: ${document.id}`);

    // 2. Update status to processing
    await updateDocument(document.id, schoolId, { status: 'processing' });

    // 3. Chunk the content
    const chunks = chunkDocument(content);

    if (chunks.length === 0) {
      await updateDocument(document.id, schoolId, {
        status: 'error',
        errorMessage: 'No chunks created from content',
      });
      return {
        success: false,
        documentId: document.id,
        title,
        chunksCreated: 0,
        message: 'Failed to process content into searchable chunks.',
      };
    }

    console.log(`[KB Tool] Created ${chunks.length} chunks`);

    // 4. Generate embeddings for all chunks
    const chunkTexts = chunks.map((c) => c.content);
    const embeddings = await generateEmbeddings(chunkTexts);

    console.log(`[KB Tool] Generated ${embeddings.length} embeddings`);

    // 5. Prepare and store chunks
    const embeddingModel = getEmbeddingModelName();
    const chunkInputs: CreateChunkInput[] = chunks.map((chunk, idx) => ({
      documentId: document.id,
      schoolId,
      chunkIndex: chunk.index,
      content: chunk.content,
      contentHash: chunk.contentHash,
      embedding: embeddings[idx],
      embeddingModel,
      tokenCount: chunk.tokenCount,
      startOffset: chunk.startOffset,
      endOffset: chunk.endOffset,
      pageNumber: undefined,
      sectionTitle: extractSectionTitle(chunk.content),
    }));

    await createChunks(chunkInputs);

    // 6. Update document with success status
    await updateDocument(document.id, schoolId, {
      status: 'ready',
      totalChunks: chunks.length,
      totalCharacters: content.length,
      processedAt: new Date(),
    });

    const processingTime = Date.now() - startTime;
    console.log(
      `[KB Tool] Added resource in ${processingTime}ms: ${chunks.length} chunks`
    );

    return {
      success: true,
      documentId: document.id,
      title,
      chunksCreated: chunks.length,
      message: `Successfully added "${title}" to knowledge base with ${chunks.length} searchable chunks.`,
    };
  } catch (error) {
    console.error('[KB Tool] Add resource error:', error);
    return {
      success: false,
      title,
      chunksCreated: 0,
      message:
        error instanceof Error
          ? error.message
          : 'Failed to add resource to knowledge base',
    };
  }
}

// ============================================================================
// Tool Definition
// ============================================================================

/**
 * AI SDK Tool Definition for adding resources to the knowledge base.
 */
export const addResourceTool = tool({
  description: [
    'Add new information to the knowledge base for future retrieval.',
    '',
    'Use this tool when:',
    '- The user shares useful information that should be remembered',
    '- You receive clarification about institutional policies',
    '- The user provides context that could help answer future questions',
    '- You want to store meeting notes or discussion summaries',
    '',
    'The content will be processed, chunked, and embedded for semantic search.',
    'Do NOT ask for confirmation - proactively add relevant knowledge.',
  ].join('\n'),
  inputSchema: z.object({
    content: z
      .string()
      .min(50)
      .describe('The text content to add to the knowledge base (min 50 chars)'),
    title: z
      .string()
      .optional()
      .describe('A short title for the resource (auto-generated if not provided)'),
    category: z
      .string()
      .optional()
      .describe('Category for the resource (e.g., "policy", "procedure", "faq", "notes")'),
    tags: z
      .array(z.string())
      .optional()
      .describe('Tags for organizing and filtering'),
  }),
  execute: async (input) => {
    // Note: schoolId should be passed via context in production
    const schoolId = 'default-school'; // TODO: Get from context

    console.log(
      `[KB Tool] Executing addResource with title: "${input.title || 'auto-titled'}"`
    );

    const result = await addResourceImpl(input.content, schoolId, {
      title: input.title,
      category: input.category,
      tags: input.tags,
    });

    return result;
  },
});
