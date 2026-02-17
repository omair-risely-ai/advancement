/**
 * Tool: understandQuery
 *
 * Analyzes user queries to generate similar questions and plan tool sequences.
 * This tool should be called on every prompt to understand intent and improve
 * knowledge base retrieval by generating alternative phrasings.
 *
 * Used by: All agents before searching the knowledge base
 */

import { tool, generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';

// ============================================================================
// Types
// ============================================================================

export interface QueryUnderstanding {
  originalQuery: string;
  similarQuestions: string[];
  suggestedTools: string[];
  intent: 'factual' | 'procedural' | 'policy' | 'comparison' | 'exploratory';
}

// ============================================================================
// Schema
// ============================================================================

const QueryUnderstandingSchema = z.object({
  similarQuestions: z
    .array(z.string())
    .min(1)
    .max(3)
    .describe('Similar questions that could help retrieve relevant information'),
  intent: z
    .enum(['factual', 'procedural', 'policy', 'comparison', 'exploratory'])
    .describe('The type of information need'),
  suggestedTools: z
    .array(z.string())
    .describe('Tools to call in order to answer the query'),
});

// ============================================================================
// Implementation
// ============================================================================

/**
 * Implementation function for query understanding.
 * Uses Gemini to analyze the query and generate similar questions.
 */
export async function understandQueryImpl(
  query: string
): Promise<QueryUnderstanding> {
  console.log(`[KB Tool] Understanding query: "${query}"`);

  const { object } = await generateObject({
    model: google('gemini-2.0-flash'),
    schema: QueryUnderstandingSchema,
    prompt: [
      'You are a query understanding assistant for an academic advising knowledge base.',
      '',
      `Analyze this query: "${query}"`,
      '',
      'Generate:',
      '1. 2-3 similar questions that could help retrieve relevant information',
      '   - Use different phrasings, synonyms, and related terms',
      '   - Consider how the information might be phrased in official documents',
      '',
      '2. Identify the intent type:',
      '   - factual: Asking for specific facts (dates, numbers, names)',
      '   - procedural: Asking how to do something',
      '   - policy: Asking about rules, requirements, or guidelines',
      '   - comparison: Asking to compare options',
      '   - exploratory: General information seeking',
      '',
      '3. Suggest which tools to call in order:',
      '   - searchKnowledgeBase: For institutional policies, courses, requirements',
      '   - addResource: For storing new information',
      '   - Other domain tools as appropriate',
    ].join('\n'),
  });

  return {
    originalQuery: query,
    similarQuestions: object.similarQuestions,
    suggestedTools: object.suggestedTools,
    intent: object.intent,
  };
}

// ============================================================================
// Tool Definition
// ============================================================================

/**
 * AI SDK Tool Definition for query understanding.
 */
export const understandQueryTool = tool({
  description: [
    'Analyze a user query to understand intent and generate similar questions.',
    '',
    'Use this tool FIRST before searching the knowledge base to:',
    '1. Generate alternative phrasings for better retrieval',
    '2. Identify the type of information being requested',
    '3. Plan which tools to call in sequence',
    '',
    'Returns similar questions that should be passed to searchKnowledgeBase.',
  ].join('\n'),
  inputSchema: z.object({
    query: z
      .string()
      .describe('The user query to analyze'),
    toolsToCallInOrder: z
      .array(z.string())
      .optional()
      .describe('Initial guess of tools needed (will be refined)'),
  }),
  execute: async (input) => {
    console.log(`[KB Tool] Executing understandQuery for: "${input.query}"`);

    try {
      const understanding = await understandQueryImpl(input.query);

      console.log(
        `[KB Tool] Generated ${understanding.similarQuestions.length} similar questions, intent: ${understanding.intent}`
      );

      return {
        success: true,
        originalQuery: understanding.originalQuery,
        similarQuestions: understanding.similarQuestions,
        intent: understanding.intent,
        suggestedTools: understanding.suggestedTools,
        nextStep: `Use searchKnowledgeBase with these queries: ${understanding.similarQuestions.join(', ')}`,
      };
    } catch (error) {
      console.error('[KB Tool] Query understanding error:', error);
      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Failed to understand query',
        similarQuestions: [input.query], // Fallback to original query
      };
    }
  },
});
