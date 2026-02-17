/**
 * Custom Scorer
 *
 * Framework for user-defined scoring functions.
 * Supports tool usage verification, keyword detection, and custom logic.
 */

import { ScorerResult, ToolCall } from '../types';
import { BaseScorer } from './base-scorer';

export type CustomScorerFn = (
  input: string,
  output: string,
  context?: CustomScorerContext
) => Promise<{ score: number; explanation?: string }>;

export interface CustomScorerContext {
  expected?: string;
  toolCalls?: ToolCall[];
  category?: string;
  tags?: string[];
}

export interface CustomScorerOptions {
  name: string;
  description: string;
  scoreFn: CustomScorerFn;
}

/**
 * Custom Scorer
 *
 * Wraps a user-defined scoring function.
 */
export class CustomScorer extends BaseScorer {
  private scoreFn: CustomScorerFn;

  constructor(options: CustomScorerOptions) {
    super({
      name: options.name,
      type: 'custom',
      description: options.description,
    });
    this.scoreFn = options.scoreFn;
  }

  async score(
    input: string,
    output: string,
    expected?: string
  ): Promise<ScorerResult> {
    const { result, durationMs } = await this.timed(async () => {
      return this.scoreFn(input, output, { expected });
    });

    return this.createResult(
      result.score,
      result.explanation,
      durationMs
    );
  }

  /**
   * Score with additional context (tool calls, category, etc.)
   */
  async scoreWithContext(
    input: string,
    output: string,
    context: CustomScorerContext
  ): Promise<ScorerResult> {
    const { result, durationMs } = await this.timed(async () => {
      return this.scoreFn(input, output, context);
    });

    return this.createResult(
      result.score,
      result.explanation,
      durationMs
    );
  }
}

// ============================================================================
// Pre-built Custom Scorers
// ============================================================================

/**
 * Tool Usage Scorer
 *
 * Checks if the response used appropriate tools based on category.
 */
export const toolUsageScorer = new CustomScorer({
  name: 'tool_usage',
  description: 'Verifies that appropriate tools were called for the query category',
  scoreFn: async (_input, _output, context) => {
    const toolCalls = context?.toolCalls || [];
    const category = context?.category || '';

    // Expected tools by category
    const expectedTools: Record<string, string[]> = {
      'caseload': ['getAdvisorCaseload', 'calculateRiskScores'],
      'student-lookup': ['searchStudentByName', 'getStudentAcademicRecord'],
      'graduation': ['runDegreeAudit', 'checkGraduationEligibility'],
      'course-planning': ['generateDegreePlan', 'checkCourseAvailability'],
      'major-change': ['analyzeMajorFit', 'compareMajorRequirements'],
      'risk-alerts': ['getPendingAlerts', 'categorizeAlertsBySeverity'],
      'meetings': ['createMeetingNote', 'getAdvisingHistory'],
      'interventions': ['recommendInterventions', 'createInterventionCase'],
      'financial': ['getStudentFinancialAid', 'checkAccountHolds'],
    };

    const expected = expectedTools[category];
    if (!expected || expected.length === 0) {
      // No specific tools expected for this category
      return {
        score: toolCalls.length > 0 ? 1 : 0.5,
        explanation: toolCalls.length > 0
          ? `Used ${toolCalls.length} tool(s)`
          : 'No tools used (may be appropriate for this query)',
      };
    }

    // Check how many expected tools were used
    const usedToolNames = toolCalls.map(t => t.name);
    const matchedTools = expected.filter(t => usedToolNames.includes(t));
    const score = matchedTools.length / expected.length;

    return {
      score,
      explanation: matchedTools.length > 0
        ? `Used ${matchedTools.length}/${expected.length} expected tools: ${matchedTools.join(', ')}`
        : `Expected tools not used. Expected: ${expected.join(', ')}, Got: ${usedToolNames.join(', ') || 'none'}`,
    };
  },
});

/**
 * Keyword Presence Scorer
 *
 * Checks if the response contains required keywords.
 */
export function createKeywordScorer(
  name: string,
  keywords: string[],
  options: { requireAll?: boolean; caseInsensitive?: boolean } = {}
): CustomScorer {
  const { requireAll = false, caseInsensitive = true } = options;

  return new CustomScorer({
    name,
    description: `Checks for presence of keywords: ${keywords.join(', ')}`,
    scoreFn: async (_input, output) => {
      const normalizedOutput = caseInsensitive ? output.toLowerCase() : output;
      const normalizedKeywords = caseInsensitive
        ? keywords.map(k => k.toLowerCase())
        : keywords;

      const found = normalizedKeywords.filter(k => normalizedOutput.includes(k));
      const score = requireAll
        ? found.length === keywords.length ? 1 : 0
        : found.length / keywords.length;

      return {
        score,
        explanation: `Found ${found.length}/${keywords.length} keywords: ${found.join(', ')}`,
      };
    },
  });
}

/**
 * Response Length Scorer
 *
 * Checks if response length is within expected range.
 */
export function createLengthScorer(
  minLength: number,
  maxLength: number,
  options: { countWords?: boolean } = {}
): CustomScorer {
  const { countWords = false } = options;

  return new CustomScorer({
    name: 'response_length',
    description: `Checks response length is between ${minLength}-${maxLength} ${countWords ? 'words' : 'characters'}`,
    scoreFn: async (_input, output) => {
      const length = countWords
        ? output.split(/\s+/).filter(w => w.length > 0).length
        : output.length;

      if (length < minLength) {
        return {
          score: length / minLength,
          explanation: `Response too short: ${length} ${countWords ? 'words' : 'chars'} (minimum: ${minLength})`,
        };
      }

      if (length > maxLength) {
        return {
          score: maxLength / length,
          explanation: `Response too long: ${length} ${countWords ? 'words' : 'chars'} (maximum: ${maxLength})`,
        };
      }

      return {
        score: 1,
        explanation: `Response length OK: ${length} ${countWords ? 'words' : 'chars'}`,
      };
    },
  });
}

/**
 * JSON Validity Scorer
 *
 * Checks if response contains valid JSON.
 */
export const jsonValidityScorer = new CustomScorer({
  name: 'json_validity',
  description: 'Checks if response contains valid JSON',
  scoreFn: async (_input, output) => {
    // Try to find JSON in the response
    const jsonMatch = output.match(/```json\s*([\s\S]*?)\s*```/) ||
                      output.match(/\{[\s\S]*\}/) ||
                      output.match(/\[[\s\S]*\]/);

    if (!jsonMatch) {
      return {
        score: 0,
        explanation: 'No JSON found in response',
      };
    }

    try {
      JSON.parse(jsonMatch[1] || jsonMatch[0]);
      return {
        score: 1,
        explanation: 'Valid JSON found',
      };
    } catch (e) {
      return {
        score: 0,
        explanation: `Invalid JSON: ${e instanceof Error ? e.message : 'Parse error'}`,
      };
    }
  },
});

/**
 * No Hallucination Scorer
 *
 * Checks for common hallucination patterns.
 */
export const noHallucinationScorer = new CustomScorer({
  name: 'no_hallucination',
  description: 'Checks for common hallucination patterns in responses',
  scoreFn: async (_input, output) => {
    const hallucinationPatterns = [
      /I don't have access to.*but/i,
      /I cannot.*but.*here's/i,
      /As an AI.*I can't.*but/i,
      /I'm making up/i,
      /this is hypothetical/i,
      /I'm guessing/i,
      /I'm not sure but.*probably/i,
    ];

    const matches = hallucinationPatterns.filter(p => p.test(output));

    if (matches.length === 0) {
      return {
        score: 1,
        explanation: 'No hallucination patterns detected',
      };
    }

    return {
      score: 1 - (matches.length * 0.25),
      explanation: `Detected ${matches.length} potential hallucination pattern(s)`,
    };
  },
});

/**
 * Create a custom scorer from a function
 */
export function createCustomScorer(
  name: string,
  description: string,
  scoreFn: CustomScorerFn
): CustomScorer {
  return new CustomScorer({ name, description, scoreFn });
}
