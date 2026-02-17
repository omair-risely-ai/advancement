/**
 * LLM-as-Judge Scorer
 *
 * Uses Gemini to evaluate response quality based on configurable criteria.
 * Returns a score between 0-1 with explanations.
 */

import { google } from '@ai-sdk/google';
import { generateText } from 'ai';
import { ScorerResult, LLMJudgeCriteria } from '../types';
import { BaseScorer } from './base-scorer';

export interface LLMJudgeOptions {
  /** Model to use for judging */
  model?: string;
  /** Custom criteria for evaluation */
  criteria?: LLMJudgeCriteria[];
  /** Custom system prompt */
  systemPrompt?: string;
  /** Temperature for generation */
  temperature?: number;
}

const DEFAULT_CRITERIA: LLMJudgeCriteria[] = [
  {
    name: 'relevance',
    description: 'Does the response directly address the question or request?',
    weight: 0.25,
  },
  {
    name: 'accuracy',
    description: 'Is the information provided factually correct and reliable?',
    weight: 0.25,
  },
  {
    name: 'completeness',
    description: 'Does the response cover all aspects of the question adequately?',
    weight: 0.25,
  },
  {
    name: 'helpfulness',
    description: 'Does the response provide actionable, useful information?',
    weight: 0.25,
  },
];

const DEFAULT_SYSTEM_PROMPT = `You are an expert evaluator for AI academic advisor responses.
Your task is to evaluate the quality of an AI advisor's response to a student/advisor query.

Evaluate the response based on the following criteria and provide:
1. A score from 0-10 for each criterion
2. A brief explanation for each score
3. An overall score from 0-10

Be objective and consistent in your scoring. Focus on how well the response serves
an academic advising context - helping students with course planning, degree requirements,
academic policies, and support resources.`;

/**
 * LLM-as-Judge Scorer
 *
 * Uses a language model to evaluate response quality.
 */
export class LLMJudgeScorer extends BaseScorer {
  private model: string;
  private criteria: LLMJudgeCriteria[];
  private systemPrompt: string;
  private temperature: number;

  constructor(options: LLMJudgeOptions = {}) {
    super({
      name: 'llm_judge',
      type: 'llm_judge',
      description: 'Uses AI to evaluate response quality based on multiple criteria',
    });
    this.model = options.model || 'gemini-2.5-flash';
    this.criteria = options.criteria || DEFAULT_CRITERIA;
    this.systemPrompt = options.systemPrompt || DEFAULT_SYSTEM_PROMPT;
    this.temperature = options.temperature ?? 0.1;
  }

  async score(
    input: string,
    output: string,
    _expected?: string
  ): Promise<ScorerResult> {
    const { result, durationMs } = await this.timed(async () => {
      try {
        const criteriaList = this.criteria
          .map((c, i) => `${i + 1}. ${c.name} (weight: ${c.weight}): ${c.description}`)
          .join('\n');

        const prompt = `
## Evaluation Criteria
${criteriaList}

## Original Query
${input}

## AI Advisor Response
${output}

## Your Task
Evaluate the response against each criterion. Provide your evaluation in the following JSON format:
\`\`\`json
{
  "criteria_scores": [
    { "name": "criterion_name", "score": 0-10, "explanation": "brief explanation" }
  ],
  "overall_score": 0-10,
  "overall_explanation": "summary of the evaluation"
}
\`\`\`

Be strict but fair. A score of 5 is average, 7+ is good, 9+ is excellent.
`;

        const response = await generateText({
          model: google(this.model),
          system: this.systemPrompt,
          prompt,
          temperature: this.temperature,
        });

        // Parse the JSON response
        const jsonMatch = response.text.match(/```json\s*([\s\S]*?)\s*```/);
        if (!jsonMatch) {
          console.warn('[LLM Judge] Could not parse JSON response, using fallback');
          return {
            value: 0.5,
            explanation: 'Could not parse evaluation response',
          };
        }

        const evaluation = JSON.parse(jsonMatch[1]);
        const overallScore = evaluation.overall_score / 10; // Normalize to 0-1

        // Build detailed explanation
        const criteriaExplanations = evaluation.criteria_scores
          ?.map((c: { name: string; score: number; explanation: string }) =>
            `${c.name}: ${c.score}/10 - ${c.explanation}`
          )
          .join('\n') || '';

        return {
          value: overallScore,
          explanation: `${evaluation.overall_explanation}\n\nCriteria breakdown:\n${criteriaExplanations}`,
        };
      } catch (error) {
        console.error('[LLM Judge] Error evaluating response:', error);
        return {
          value: 0,
          explanation: `Evaluation error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        };
      }
    });

    return this.createResult(result.value, result.explanation, durationMs);
  }
}

/**
 * Pre-built judge configurations
 */

export const relevanceJudge = new LLMJudgeScorer({
  criteria: [
    {
      name: 'relevance',
      description: 'Does the response directly address the specific question asked?',
      weight: 1.0,
    },
  ],
  systemPrompt: `You are evaluating if an AI advisor's response is relevant to the query.
Focus solely on whether the response addresses what was asked, not on other qualities.`,
});

export const helpfulnessJudge = new LLMJudgeScorer({
  criteria: [
    {
      name: 'helpfulness',
      description: 'Does the response provide actionable, practical information that helps the user?',
      weight: 1.0,
    },
  ],
  systemPrompt: `You are evaluating if an AI advisor's response is helpful and actionable.
Focus on whether the user can take concrete next steps based on the response.`,
});

export const accuracyJudge = new LLMJudgeScorer({
  criteria: [
    {
      name: 'accuracy',
      description: 'Is the information factually correct for an academic advising context?',
      weight: 1.0,
    },
  ],
  systemPrompt: `You are evaluating the factual accuracy of an AI advisor's response.
Flag any incorrect or misleading information about academic policies, requirements, or procedures.`,
});

export const academicAdvisingJudge = new LLMJudgeScorer({
  criteria: [
    {
      name: 'domain_expertise',
      description: 'Does the response demonstrate understanding of academic advising concepts?',
      weight: 0.3,
    },
    {
      name: 'student_focus',
      description: 'Is the response appropriately tailored to the student\'s situation?',
      weight: 0.3,
    },
    {
      name: 'actionability',
      description: 'Does the response provide clear next steps or recommendations?',
      weight: 0.2,
    },
    {
      name: 'professionalism',
      description: 'Is the tone appropriate for an academic advisor?',
      weight: 0.2,
    },
  ],
  systemPrompt: `You are an expert academic advisor evaluating an AI assistant's responses.
Evaluate how well the response would serve a student or advisor in a university setting.
Consider domain expertise, student-centeredness, actionability, and professional tone.`,
});

/**
 * Create an LLM judge scorer with custom options
 */
export function createLLMJudgeScorer(options?: LLMJudgeOptions): LLMJudgeScorer {
  return new LLMJudgeScorer(options);
}
