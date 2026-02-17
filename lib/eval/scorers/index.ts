/**
 * Scorer Registry
 *
 * Central registry for all available scorers.
 * Provides lookup, creation, and management of scorers.
 */

import { Scorer, ScorerResult, ScorerType, ToolCall } from '../types';
import { BaseScorer } from './base-scorer';
import { ExactMatchScorer, createExactMatchScorer } from './exact-match';
import {
  LLMJudgeScorer,
  createLLMJudgeScorer,
  relevanceJudge,
  helpfulnessJudge,
  accuracyJudge,
  academicAdvisingJudge,
} from './llm-judge';
import {
  CustomScorer,
  toolUsageScorer,
  jsonValidityScorer,
  noHallucinationScorer,
  createKeywordScorer,
  createLengthScorer,
  createCustomScorer,
  CustomScorerContext,
} from './custom-scorer';
import {
  scoreWithRubric,
  calculateRubricMetrics,
  RubricScoringInput,
  RubricScoringResult,
} from './rubric-scorer';

// Re-export all scorer types
export {
  BaseScorer,
  ExactMatchScorer,
  createExactMatchScorer,
  LLMJudgeScorer,
  createLLMJudgeScorer,
  relevanceJudge,
  helpfulnessJudge,
  accuracyJudge,
  academicAdvisingJudge,
  CustomScorer,
  toolUsageScorer,
  jsonValidityScorer,
  noHallucinationScorer,
  createKeywordScorer,
  createLengthScorer,
  createCustomScorer,
  // Rubric scorer exports
  scoreWithRubric,
  calculateRubricMetrics,
};

// Re-export rubric scorer types
export type { RubricScoringInput, RubricScoringResult };

// ============================================================================
// Scorer Registry
// ============================================================================

/**
 * Registry of all available scorers
 */
class ScorerRegistry {
  private scorers: Map<string, Scorer> = new Map();

  constructor() {
    // Register default scorers
    this.register(new ExactMatchScorer());
    this.register(new LLMJudgeScorer());
    this.register(toolUsageScorer);
    this.register(relevanceJudge);
    this.register(helpfulnessJudge);
    this.register(accuracyJudge);
    this.register(academicAdvisingJudge);
    this.register(jsonValidityScorer);
    this.register(noHallucinationScorer);
  }

  /**
   * Register a scorer
   */
  register(scorer: Scorer): void {
    this.scorers.set(scorer.name, scorer);
  }

  /**
   * Get a scorer by name
   */
  get(name: string): Scorer | undefined {
    return this.scorers.get(name);
  }

  /**
   * Check if a scorer exists
   */
  has(name: string): boolean {
    return this.scorers.has(name);
  }

  /**
   * Get all registered scorer names
   */
  getNames(): string[] {
    return Array.from(this.scorers.keys());
  }

  /**
   * Get all scorers of a specific type
   */
  getByType(type: ScorerType): Scorer[] {
    return Array.from(this.scorers.values()).filter(s => s.type === type);
  }

  /**
   * Get scorer metadata for UI
   */
  getMetadata(): Array<{ name: string; type: ScorerType; description: string }> {
    return Array.from(this.scorers.values()).map(s => ({
      name: s.name,
      type: s.type,
      description: s.description,
    }));
  }
}

// Global registry instance
export const scorerRegistry = new ScorerRegistry();

// ============================================================================
// Composite Scoring
// ============================================================================

export interface CompositeScoreOptions {
  scorerNames: string[];
  weights?: Record<string, number>;
  toolCalls?: ToolCall[];
  category?: string;
}

export interface CompositeScoreResult {
  composite: number;
  byScorer: Record<string, { score: number; percentage: string; explanation?: string }>;
  totalDurationMs: number;
}

/**
 * Run multiple scorers and compute a weighted composite score
 */
export async function computeCompositeScore(
  input: string,
  output: string,
  expected: string | undefined,
  options: CompositeScoreOptions
): Promise<CompositeScoreResult> {
  const { scorerNames, weights = {}, toolCalls, category } = options;
  const start = performance.now();

  const results: Record<string, ScorerResult> = {};
  const byScorer: CompositeScoreResult['byScorer'] = {};

  // Run all scorers in parallel
  await Promise.all(
    scorerNames.map(async (name) => {
      const scorer = scorerRegistry.get(name);
      if (!scorer) {
        console.warn(`[Scorer] Unknown scorer: ${name}`);
        return;
      }

      try {
        let result: ScorerResult;

        // Use context-aware scoring for custom scorers that support it
        if (scorer instanceof CustomScorer && (toolCalls || category)) {
          const context: CustomScorerContext = {
            expected,
            toolCalls,
            category,
          };
          result = await scorer.scoreWithContext(input, output, context);
        } else {
          result = await scorer.score(input, output, expected);
        }

        results[name] = result;
        byScorer[name] = {
          score: result.score.value,
          percentage: result.score.percentage,
          explanation: result.score.explanation,
        };
      } catch (error) {
        console.error(`[Scorer] Error running ${name}:`, error);
        byScorer[name] = {
          score: 0,
          percentage: '0%',
          explanation: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        };
      }
    })
  );

  // Compute weighted average
  let totalWeight = 0;
  let weightedSum = 0;

  for (const [name, result] of Object.entries(byScorer)) {
    const weight = weights[name] ?? 1;
    totalWeight += weight;
    weightedSum += result.score * weight;
  }

  const composite = totalWeight > 0 ? weightedSum / totalWeight : 0;
  const totalDurationMs = performance.now() - start;

  return {
    composite,
    byScorer,
    totalDurationMs,
  };
}

// ============================================================================
// Default Scorer Configurations
// ============================================================================

/**
 * Default scorer configuration for advisor prompts
 */
export const DEFAULT_ADVISOR_SCORERS: CompositeScoreOptions = {
  scorerNames: ['llm_judge', 'tool_usage'],
  weights: {
    llm_judge: 0.7,
    tool_usage: 0.3,
  },
};

/**
 * Scorer configuration for prompts with expected outputs
 */
export const EXACT_MATCH_SCORERS: CompositeScoreOptions = {
  scorerNames: ['exact_match', 'llm_judge'],
  weights: {
    exact_match: 0.5,
    llm_judge: 0.5,
  },
};

/**
 * Comprehensive scorer configuration
 */
export const COMPREHENSIVE_SCORERS: CompositeScoreOptions = {
  scorerNames: [
    'llm_judge',
    'tool_usage',
    'relevanceJudge',
    'helpfulnessJudge',
    'no_hallucination',
  ],
  weights: {
    llm_judge: 0.3,
    tool_usage: 0.2,
    relevanceJudge: 0.2,
    helpfulnessJudge: 0.2,
    no_hallucination: 0.1,
  },
};
