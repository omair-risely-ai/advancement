/**
 * Base Scorer
 *
 * Abstract base class for all evaluation scorers.
 * Provides common functionality and interface for scoring.
 */

import { Scorer, ScorerResult, ScorerType } from '../types';

export interface ScorerOptions {
  name: string;
  type: ScorerType;
  description: string;
}

/**
 * Abstract base class for scorers
 */
export abstract class BaseScorer implements Scorer {
  public readonly name: string;
  public readonly type: ScorerType;
  public readonly description: string;

  constructor(options: ScorerOptions) {
    this.name = options.name;
    this.type = options.type;
    this.description = options.description;
  }

  /**
   * Score the output against expected value
   */
  abstract score(
    input: string,
    output: string,
    expected?: string
  ): Promise<ScorerResult>;

  /**
   * Format score as percentage string
   */
  protected formatPercentage(value: number): string {
    return `${Math.round(value * 100)}%`;
  }

  /**
   * Create a standard scorer result
   */
  protected createResult(
    value: number,
    explanation: string | undefined,
    durationMs: number
  ): ScorerResult {
    return {
      score: {
        value: Math.max(0, Math.min(1, value)), // Clamp to [0, 1]
        percentage: this.formatPercentage(value),
        explanation,
      },
      scorerDurationMs: durationMs,
    };
  }

  /**
   * Measure execution time of a function
   */
  protected async timed<T>(fn: () => Promise<T>): Promise<{ result: T; durationMs: number }> {
    const start = performance.now();
    const result = await fn();
    const durationMs = performance.now() - start;
    return { result, durationMs };
  }
}
