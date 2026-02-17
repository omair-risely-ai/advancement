/**
 * Metrics Tracking
 *
 * Utilities for tracking duration, tokens, and cost during evaluation runs.
 */

import { TokenUsage, RunMetrics, GEMINI_PRICING } from './types';

// ============================================================================
// Token Counting
// ============================================================================

/**
 * Estimate token count for a string (rough approximation)
 * Uses ~4 characters per token as a heuristic
 */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

/**
 * Calculate token usage from messages and response
 */
export function calculateTokenUsage(
  messages: Array<{ content: string }>,
  response: string
): { promptTokens: number; completionTokens: number; totalTokens: number } {
  const promptText = messages.map(m => m.content).join(' ');
  const promptTokens = estimateTokens(promptText);
  const completionTokens = estimateTokens(response);

  return {
    promptTokens,
    completionTokens,
    totalTokens: promptTokens + completionTokens,
  };
}

// ============================================================================
// Cost Calculation
// ============================================================================

export type GeminiModel = keyof typeof GEMINI_PRICING;

/**
 * Calculate cost for a given token usage
 */
export function calculateCost(
  tokenUsage: { promptTokens: number; completionTokens: number },
  model: GeminiModel = 'gemini-2.5-flash'
): number {
  const pricing = GEMINI_PRICING[model];
  if (!pricing) {
    console.warn(`[Metrics] Unknown model: ${model}, using flash pricing`);
    return calculateCost(tokenUsage, 'gemini-2.5-flash');
  }

  const promptCost = (tokenUsage.promptTokens / 1_000_000) * pricing.promptPerMillion;
  const completionCost = (tokenUsage.completionTokens / 1_000_000) * pricing.completionPerMillion;

  return promptCost + completionCost;
}

/**
 * Format cost as USD string
 */
export function formatCost(cost: number): string {
  if (cost < 0.01) {
    return `$${cost.toFixed(4)}`;
  }
  return `$${cost.toFixed(2)}`;
}

// ============================================================================
// Metrics Aggregation
// ============================================================================

export interface ResultMetrics {
  latencyMs: number;
  promptTokens: number;
  completionTokens: number;
  score: number;
  success: boolean;
  /** Whether rubric passed (tool selection, student context, no hallucination) */
  passed?: boolean;
  /** Whether correct tool was selected */
  correctTool?: boolean;
  /** Whether correct student was detected */
  correctStudent?: boolean;
}

/**
 * Aggregate metrics from multiple results
 */
export function aggregateMetrics(
  results: ResultMetrics[],
  model: GeminiModel = 'gemini-2.5-flash'
): RunMetrics {
  if (results.length === 0) {
    return {
      totalTestCases: 0,
      completedTestCases: 0,
      failedTestCases: 0,
      passedTestCases: 0,
      averageScore: 0,
      averageLatencyMs: 0,
      toolSelectionAccuracy: 0,
      studentContextAccuracy: 0,
      tokenUsage: { prompt: 0, completion: 0, total: 0 },
      estimatedCostUsd: 0,
    };
  }

  const successfulResults = results.filter(r => r.success);
  const failedResults = results.filter(r => !r.success);
  const passedResults = results.filter(r => r.passed === true);

  const totalPromptTokens = results.reduce((sum, r) => sum + r.promptTokens, 0);
  const totalCompletionTokens = results.reduce((sum, r) => sum + r.completionTokens, 0);
  const totalLatency = successfulResults.reduce((sum, r) => sum + r.latencyMs, 0);
  const totalScore = successfulResults.reduce((sum, r) => sum + r.score, 0);

  // Calculate rubric-based accuracies
  const correctToolCount = results.filter(r => r.correctTool === true).length;
  const correctStudentCount = results.filter(r => r.correctStudent === true).length;

  const cost = calculateCost(
    { promptTokens: totalPromptTokens, completionTokens: totalCompletionTokens },
    model
  );

  return {
    totalTestCases: results.length,
    completedTestCases: successfulResults.length,
    failedTestCases: failedResults.length,
    passedTestCases: passedResults.length,
    averageScore: successfulResults.length > 0 ? totalScore / successfulResults.length : 0,
    averageLatencyMs: successfulResults.length > 0 ? totalLatency / successfulResults.length : 0,
    toolSelectionAccuracy: results.length > 0 ? correctToolCount / results.length : 0,
    studentContextAccuracy: results.length > 0 ? correctStudentCount / results.length : 0,
    tokenUsage: {
      prompt: totalPromptTokens,
      completion: totalCompletionTokens,
      total: totalPromptTokens + totalCompletionTokens,
    },
    estimatedCostUsd: cost,
  };
}

// ============================================================================
// Progress Tracking
// ============================================================================

export interface RunProgress {
  total: number;
  completed: number;
  failed: number;
  inProgress: number;
  percentage: number;
  estimatedRemainingMs?: number;
}

/**
 * Create a progress tracker for a run
 */
export function createProgressTracker(total: number): {
  update: (completed: number, failed: number, avgLatencyMs?: number) => RunProgress;
  getProgress: () => RunProgress;
} {
  let currentProgress: RunProgress = {
    total,
    completed: 0,
    failed: 0,
    inProgress: total,
    percentage: 0,
  };

  return {
    update(completed: number, failed: number, avgLatencyMs?: number): RunProgress {
      const done = completed + failed;
      const remaining = total - done;

      currentProgress = {
        total,
        completed,
        failed,
        inProgress: remaining,
        percentage: total > 0 ? Math.round((done / total) * 100) : 0,
        estimatedRemainingMs: avgLatencyMs && remaining > 0
          ? remaining * avgLatencyMs
          : undefined,
      };

      return currentProgress;
    },
    getProgress(): RunProgress {
      return currentProgress;
    },
  };
}

// ============================================================================
// Formatting Utilities
// ============================================================================

/**
 * Format duration in human-readable form
 */
export function formatDuration(ms: number): string {
  if (ms < 1000) {
    return `${Math.round(ms)}ms`;
  }
  if (ms < 60000) {
    return `${(ms / 1000).toFixed(1)}s`;
  }
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.round((ms % 60000) / 1000);
  return `${minutes}m ${seconds}s`;
}

/**
 * Format token count with K/M suffixes
 */
export function formatTokens(count: number): string {
  if (count < 1000) {
    return count.toString();
  }
  if (count < 1_000_000) {
    return `${(count / 1000).toFixed(1)}K`;
  }
  return `${(count / 1_000_000).toFixed(2)}M`;
}

/**
 * Format metrics as a summary string
 */
export function formatMetricsSummary(metrics: RunMetrics): string {
  const lines = [
    `Test Cases: ${metrics.completedTestCases}/${metrics.totalTestCases} completed`,
    `Average Score: ${(metrics.averageScore * 100).toFixed(1)}%`,
    `Average Latency: ${formatDuration(metrics.averageLatencyMs)}`,
    `Total Tokens: ${formatTokens(metrics.tokenUsage.total)}`,
    `Estimated Cost: ${formatCost(metrics.estimatedCostUsd)}`,
  ];

  if (metrics.failedTestCases > 0) {
    lines.splice(1, 0, `Failed: ${metrics.failedTestCases}`);
  }

  return lines.join('\n');
}
