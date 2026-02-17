/**
 * Exact Match Scorer
 *
 * Simple string comparison scorer with various matching modes.
 */

import { ScorerResult } from '../types';
import { BaseScorer } from './base-scorer';

export interface ExactMatchOptions {
  /** Case-insensitive comparison */
  caseInsensitive?: boolean;
  /** Trim whitespace before comparison */
  trim?: boolean;
  /** Check if output contains expected (not exact match) */
  containsMode?: boolean;
  /** Normalize whitespace (multiple spaces to single) */
  normalizeWhitespace?: boolean;
}

const DEFAULT_OPTIONS: ExactMatchOptions = {
  caseInsensitive: true,
  trim: true,
  containsMode: false,
  normalizeWhitespace: true,
};

/**
 * Exact Match Scorer
 *
 * Compares the output string to the expected value.
 * Returns 1.0 for match, 0.0 for no match.
 */
export class ExactMatchScorer extends BaseScorer {
  private options: ExactMatchOptions;

  constructor(options: ExactMatchOptions = {}) {
    super({
      name: 'exact_match',
      type: 'exact_match',
      description: 'Compares output to expected value using string matching',
    });
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  async score(
    _input: string,
    output: string,
    expected?: string
  ): Promise<ScorerResult> {
    const { result, durationMs } = await this.timed(async () => {
      if (!expected) {
        return {
          value: 0,
          explanation: 'No expected value provided for comparison',
        };
      }

      let normalizedOutput = output;
      let normalizedExpected = expected;

      // Apply normalization options
      if (this.options.trim) {
        normalizedOutput = normalizedOutput.trim();
        normalizedExpected = normalizedExpected.trim();
      }

      if (this.options.normalizeWhitespace) {
        normalizedOutput = normalizedOutput.replace(/\s+/g, ' ');
        normalizedExpected = normalizedExpected.replace(/\s+/g, ' ');
      }

      if (this.options.caseInsensitive) {
        normalizedOutput = normalizedOutput.toLowerCase();
        normalizedExpected = normalizedExpected.toLowerCase();
      }

      // Check match
      let matches: boolean;
      if (this.options.containsMode) {
        matches = normalizedOutput.includes(normalizedExpected);
      } else {
        matches = normalizedOutput === normalizedExpected;
      }

      return {
        value: matches ? 1 : 0,
        explanation: matches
          ? this.options.containsMode
            ? 'Output contains expected value'
            : 'Exact match'
          : this.options.containsMode
            ? 'Output does not contain expected value'
            : 'No match - output differs from expected',
      };
    });

    return this.createResult(result.value, result.explanation, durationMs);
  }
}

/**
 * Create an exact match scorer with default options
 */
export function createExactMatchScorer(options?: ExactMatchOptions): ExactMatchScorer {
  return new ExactMatchScorer(options);
}
