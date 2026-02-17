/**
 * Knowledge Base Query Expansion
 *
 * Uses LLM to generate semantically similar queries for improved RAG recall.
 * When a user's phrasing doesn't exactly match document content, query expansion
 * helps bridge the vocabulary gap by generating alternative formulations.
 */

import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';

// ============================================================================
// Types
// ============================================================================

export interface QueryExpansionResult {
  originalQuery: string;
  expandedQueries: string[];
  hypotheticalAnswer?: string;
}

export interface QueryExpansionOptions {
  /** Maximum number of alternative queries to generate (default: 3) */
  maxExpansions?: number;
  /** Include a hypothetical answer snippet for HyDE-style search (default: true) */
  includeHypothetical?: boolean;
  /** Domain context for query expansion (default: academic advising) */
  context?: string;
}

// ============================================================================
// Schema
// ============================================================================

const QueryExpansionSchema = z.object({
  queries: z
    .array(z.string())
    .min(1)
    .max(5)
    .describe('Alternative formulations of the query'),
  hypotheticalAnswer: z
    .string()
    .optional()
    .describe('A brief hypothetical answer that might appear in relevant documents'),
});

// ============================================================================
// Implementation
// ============================================================================

const DEFAULT_CONTEXT = `university academic advising context including:
- Course catalogs and descriptions
- Degree requirements and academic policies
- Student handbooks and conduct policies
- Financial aid policies and deadlines
- Academic procedures and guidelines`;

/**
 * Expand a user query into multiple semantically similar queries.
 *
 * Uses Google Gemini to generate alternative phrasings that capture
 * the same intent but may match different document phrasings.
 */
export async function expandQuery(
  query: string,
  options: QueryExpansionOptions = {}
): Promise<QueryExpansionResult> {
  const {
    maxExpansions = 3,
    includeHypothetical = true,
    context = DEFAULT_CONTEXT,
  } = options;

  console.log(`[Query Expansion] Expanding query: "${query}"`);

  try {
    const { object } = await generateObject({
      model: google('gemini-2.0-flash'),
      schema: QueryExpansionSchema,
      prompt: [
        'You are a search query expansion expert.',
        '',
        `Context: ${context}`,
        '',
        `Original user query: "${query}"`,
        '',
        `Generate ${maxExpansions} alternative queries that:`,
        '1. Capture the same information need with different wording',
        '2. Use synonyms and related terminology',
        '3. Include more specific and more general variations',
        '4. Consider how the information might be phrased in official documents',
        '',
        includeHypothetical
          ? 'Also generate a brief hypothetical answer (1-2 sentences) that might appear in relevant documents.'
          : 'Do not include a hypothetical answer.',
      ].join('\n'),
    });

    const result: QueryExpansionResult = {
      originalQuery: query,
      expandedQueries: object.queries.slice(0, maxExpansions),
      hypotheticalAnswer: includeHypothetical ? object.hypotheticalAnswer : undefined,
    };

    console.log(
      `[Query Expansion] Generated ${result.expandedQueries.length} alternative queries`
    );

    return result;
  } catch (error) {
    console.error('[Query Expansion] Error:', error);
    // Graceful fallback - return original query only
    return {
      originalQuery: query,
      expandedQueries: [],
      hypotheticalAnswer: undefined,
    };
  }
}

/**
 * Get all queries to search (original + expanded + hypothetical).
 *
 * Combines the original query with expanded variations for multi-query search.
 */
export function getAllSearchQueries(expansion: QueryExpansionResult): string[] {
  const queries = [expansion.originalQuery, ...expansion.expandedQueries];

  // Optionally include hypothetical answer as a query (HyDE approach)
  if (expansion.hypotheticalAnswer) {
    queries.push(expansion.hypotheticalAnswer);
  }

  return queries;
}
