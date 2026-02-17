/**
 * Tool: searchKnowledgeBase
 *
 * Performs semantic search across the school's knowledge base documents.
 * Returns relevant document chunks that can be used to answer user questions
 * about policies, procedures, requirements, and other institutional knowledge.
 *
 * Used by: All agents that need to access institutional knowledge
 */

import { tool } from 'ai';
import { z } from 'zod';
import { semanticSearch, SearchResult } from '@/lib/knowledge-base';

/**
 * Search result type for tool response
 */
export interface KnowledgeBaseSearchResult {
  query: string;
  expandedQueries?: string[];
  totalResults: number;
  results: Array<{
    content: string;
    sourceFile: string;
    title: string;
    pageNumber?: number;
    sectionTitle?: string;
    score: number;
  }>;
}

/**
 * Implementation function (pure function for testing)
 */
export async function searchKnowledgeBaseImpl(
  query: string,
  schoolId: string,
  limit: number = 5,
  enableQueryExpansion: boolean = false
): Promise<KnowledgeBaseSearchResult> {
  const results = await semanticSearch({
    schoolId,
    query,
    limit,
    threshold: 0.5, // Lowered from 0.7 for better recall
    enableQueryExpansion,
  });

  return {
    query,
    totalResults: results.length,
    results: results.map((r: SearchResult) => ({
      content: r.content,
      sourceFile: r.document.filename,
      title: r.document.title,
      pageNumber: r.pageNumber,
      sectionTitle: r.sectionTitle,
      score: r.score,
    })),
  };
}

/**
 * AI SDK Tool Definition
 */
export const searchKnowledgeBaseTool = tool({
  description: [
    'Search the institutional knowledge base for relevant information.',
    '',
    'Use this tool when the user asks questions about:',
    '- University policies, procedures, or guidelines',
    '- Course catalog information, prerequisites, or descriptions',
    '- Degree requirements, program details, or academic policies',
    '- Financial aid policies, scholarships, or deadlines',
    '- Student handbook information or conduct policies',
    '- Admissions requirements or application procedures',
    '- Any institutional documentation or handbooks',
    '',
    'Returns relevant text passages from uploaded documents with source attribution.',
    '',
    'For best results, use understandQuery first to get similarQuestions, then pass them here.',
    'Alternatively, set expandQuery: true for automatic query expansion (adds latency).',
  ].join('\n'),
  inputSchema: z.object({
    query: z
      .string()
      .describe(
        'The search query - be specific about what information is needed'
      ),
    similarQuestions: z
      .array(z.string())
      .optional()
      .describe(
        'Similar questions from understandQuery to search (enables multi-query retrieval)'
      ),
    limit: z
      .number()
      .min(1)
      .max(10)
      .optional()
      .default(5)
      .describe('Number of relevant chunks to retrieve (default: 5)'),
    expandQuery: z
      .boolean()
      .optional()
      .default(false)
      .describe(
        'Enable automatic query expansion (ignored if similarQuestions provided)'
      ),
  }),
  execute: async (input) => {
    // Note: schoolId should be passed via context in production
    // For now, we'll use a default or expect it in the tool call
    const schoolId = 'default-school'; // TODO: Get from context

    // Determine if we should use multi-query search
    const hasSimilarQuestions = input.similarQuestions && input.similarQuestions.length > 0;
    const shouldExpand = !hasSimilarQuestions && input.expandQuery;

    console.log(
      `[KB Tool] Executing searchKnowledgeBase with query: "${input.query}", ` +
      `similarQuestions: ${hasSimilarQuestions ? input.similarQuestions?.length : 0}, ` +
      `expandQuery: ${shouldExpand}`
    );

    try {
      let allResults: Awaited<ReturnType<typeof searchKnowledgeBaseImpl>>['results'] = [];

      if (hasSimilarQuestions) {
        // Multi-query search with provided similar questions
        const allQueries = [input.query, ...input.similarQuestions!];

        // Search all queries in parallel
        const searchPromises = allQueries.map((q) =>
          searchKnowledgeBaseImpl(q, schoolId, input.limit, false)
        );
        const resultsPerQuery = await Promise.all(searchPromises);

        // Deduplicate by content, keeping highest score
        const resultMap = new Map<string, typeof allResults[0]>();
        for (const result of resultsPerQuery) {
          for (const r of result.results) {
            const key = r.content.slice(0, 100); // Use content prefix as key
            const existing = resultMap.get(key);
            if (!existing || r.score > existing.score) {
              resultMap.set(key, r);
            }
          }
        }

        allResults = Array.from(resultMap.values())
          .sort((a, b) => b.score - a.score)
          .slice(0, input.limit);
      } else {
        // Single query search (with optional expansion)
        const result = await searchKnowledgeBaseImpl(
          input.query,
          schoolId,
          input.limit,
          shouldExpand
        );
        allResults = result.results;
      }

      console.log(`[KB Tool] Search returned ${allResults.length} results`);

      if (allResults.length === 0) {
        return {
          success: false,
          message: `No relevant information found for: "${input.query}". Try rephrasing your question or using different keywords.`,
          results: [],
          hint: hasSimilarQuestions || input.expandQuery
            ? undefined
            : 'Tip: Use understandQuery first or set expandQuery: true for better recall.',
        };
      }

      return {
        success: true,
        message: `Found ${allResults.length} relevant passage(s)${hasSimilarQuestions ? ` from ${input.similarQuestions!.length + 1} queries` : ''}`,
        queriesSearched: hasSimilarQuestions ? [input.query, ...input.similarQuestions!] : [input.query],
        results: allResults,
      };
    } catch (error) {
      console.error('[KB Tool] Search error:', error);
      return {
        success: false,
        message:
          error instanceof Error ? error.message : 'Failed to search knowledge base',
        results: [],
      };
    }
  },
});
