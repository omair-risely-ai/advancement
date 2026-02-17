/**
 * Score Aggregation
 *
 * Utilities for aggregating and analyzing evaluation results.
 */

import {
  EvalResult,
  ScoreDistribution,
  ScorerAggregation,
  RunAggregation,
  CategoryBreakdown,
  SCORE_THRESHOLDS,
} from './types';

// ============================================================================
// Score Distribution
// ============================================================================

/**
 * Create score distribution buckets
 */
export function createScoreDistribution(scores: number[]): ScoreDistribution[] {
  const buckets = [
    { bucket: '0-10%', min: 0, max: 0.1 },
    { bucket: '10-20%', min: 0.1, max: 0.2 },
    { bucket: '20-30%', min: 0.2, max: 0.3 },
    { bucket: '30-40%', min: 0.3, max: 0.4 },
    { bucket: '40-50%', min: 0.4, max: 0.5 },
    { bucket: '50-60%', min: 0.5, max: 0.6 },
    { bucket: '60-70%', min: 0.6, max: 0.7 },
    { bucket: '70-80%', min: 0.7, max: 0.8 },
    { bucket: '80-90%', min: 0.8, max: 0.9 },
    { bucket: '90-100%', min: 0.9, max: 1.01 }, // 1.01 to include exact 1.0
  ];

  const distribution: ScoreDistribution[] = buckets.map(b => ({
    bucket: b.bucket,
    count: 0,
    percentage: 0,
  }));

  for (const score of scores) {
    const bucketIndex = buckets.findIndex(b => score >= b.min && score < b.max);
    if (bucketIndex >= 0) {
      distribution[bucketIndex].count++;
    }
  }

  // Calculate percentages
  const total = scores.length;
  for (const d of distribution) {
    d.percentage = total > 0 ? Math.round((d.count / total) * 100) : 0;
  }

  return distribution;
}

// ============================================================================
// Scorer Aggregation
// ============================================================================

/**
 * Aggregate scores for a single scorer across all results
 */
export function aggregateScorer(
  results: EvalResult[],
  scorerName: string
): ScorerAggregation | null {
  const scores: number[] = [];

  for (const result of results) {
    const scorerScore = result.scores.byScorer[scorerName];
    if (scorerScore) {
      scores.push(scorerScore.value);
    }
  }

  if (scores.length === 0) {
    return null;
  }

  const sum = scores.reduce((a, b) => a + b, 0);
  const average = sum / scores.length;
  const min = Math.min(...scores);
  const max = Math.max(...scores);

  return {
    scorerName,
    averageScore: average,
    minScore: min,
    maxScore: max,
    distribution: createScoreDistribution(scores),
  };
}

// ============================================================================
// Run Aggregation
// ============================================================================

/**
 * Aggregate all results for a run
 */
export function aggregateRun(
  runId: string,
  results: EvalResult[],
  testCaseCategories?: Map<string, string>
): RunAggregation {
  if (results.length === 0) {
    return {
      runId,
      overallScore: 0,
      passRate: 0,
      totalResults: 0,
      byScorer: [],
      byCategory: {},
      categoryBreakdown: [],
    };
  }

  // Calculate overall score
  const compositeScores = results.map(r => r.scores.composite);
  const overallScore = compositeScores.reduce((a, b) => a + b, 0) / compositeScores.length;

  // Calculate pass rate (use rubric passed if available, otherwise composite score)
  const passedCount = results.filter(r =>
    r.passed !== undefined ? r.passed : r.scores.composite >= SCORE_THRESHOLDS.pass
  ).length;
  const passRate = (passedCount / results.length) * 100;

  // Aggregate by scorer
  const scorerNames = new Set<string>();
  for (const result of results) {
    for (const name of Object.keys(result.scores.byScorer)) {
      scorerNames.add(name);
    }
  }

  const byScorer: ScorerAggregation[] = [];
  for (const name of scorerNames) {
    const agg = aggregateScorer(results, name);
    if (agg) {
      byScorer.push(agg);
    }
  }

  // Aggregate by category
  const byCategory: Record<string, { averageScore: number; count: number }> = {};
  const categoryBreakdown: CategoryBreakdown[] = [];

  if (testCaseCategories) {
    const categoryData: Map<string, { scores: number[]; passed: number; failed: number; latencies: number[] }> = new Map();

    for (const result of results) {
      const category = testCaseCategories.get(result.testCaseId) || 'uncategorized';
      if (!categoryData.has(category)) {
        categoryData.set(category, { scores: [], passed: 0, failed: 0, latencies: [] });
      }
      const data = categoryData.get(category)!;
      data.scores.push(result.scores.composite);
      data.latencies.push(result.execution.latencyMs);

      const isPassed = result.passed !== undefined
        ? result.passed
        : result.scores.composite >= SCORE_THRESHOLDS.pass;
      if (isPassed) {
        data.passed++;
      } else {
        data.failed++;
      }
    }

    for (const [category, data] of categoryData) {
      const avg = data.scores.reduce((a, b) => a + b, 0) / data.scores.length;
      const avgLatency = data.latencies.reduce((a, b) => a + b, 0) / data.latencies.length;

      byCategory[category] = {
        averageScore: avg,
        count: data.scores.length,
      };

      categoryBreakdown.push({
        category,
        total: data.scores.length,
        passed: data.passed,
        failed: data.failed,
        accuracy: data.scores.length > 0 ? data.passed / data.scores.length : 0,
        averageLatencyMs: avgLatency,
      });
    }

    // Sort by category name
    categoryBreakdown.sort((a, b) => a.category.localeCompare(b.category));
  }

  return {
    runId,
    overallScore,
    passRate,
    totalResults: results.length,
    byScorer,
    byCategory,
    categoryBreakdown,
  };
}

// ============================================================================
// Comparison Utilities
// ============================================================================

export interface RunComparison {
  runId1: string;
  runId2: string;
  scoreDelta: number; // Positive = run2 is better
  passRateDelta: number;
  improvements: number; // Count of test cases that improved
  regressions: number; // Count of test cases that regressed
  unchanged: number;
}

/**
 * Compare two runs
 */
export function compareRuns(
  run1Results: EvalResult[],
  run2Results: EvalResult[],
  run1Id: string,
  run2Id: string
): RunComparison {
  // Create maps for quick lookup
  const run1Map = new Map(run1Results.map(r => [r.testCaseId, r]));
  const run2Map = new Map(run2Results.map(r => [r.testCaseId, r]));

  // Find common test cases
  const commonIds = [...run1Map.keys()].filter(id => run2Map.has(id));

  let improvements = 0;
  let regressions = 0;
  let unchanged = 0;

  for (const id of commonIds) {
    const score1 = run1Map.get(id)!.scores.composite;
    const score2 = run2Map.get(id)!.scores.composite;
    const delta = score2 - score1;

    if (delta > 0.05) {
      improvements++;
    } else if (delta < -0.05) {
      regressions++;
    } else {
      unchanged++;
    }
  }

  const agg1 = aggregateRun(run1Id, run1Results);
  const agg2 = aggregateRun(run2Id, run2Results);

  return {
    runId1: run1Id,
    runId2: run2Id,
    scoreDelta: agg2.overallScore - agg1.overallScore,
    passRateDelta: agg2.passRate - agg1.passRate,
    improvements,
    regressions,
    unchanged,
  };
}

// ============================================================================
// Status Classification
// ============================================================================

export type ScoreStatus = 'pass' | 'warning' | 'fail';

/**
 * Classify a score into status
 */
export function classifyScore(score: number): ScoreStatus {
  if (score >= SCORE_THRESHOLDS.pass) {
    return 'pass';
  }
  if (score >= SCORE_THRESHOLDS.warning) {
    return 'warning';
  }
  return 'fail';
}

/**
 * Get color for score status
 */
export function getScoreColor(status: ScoreStatus): string {
  switch (status) {
    case 'pass':
      return 'text-green-600 dark:text-green-400';
    case 'warning':
      return 'text-yellow-600 dark:text-yellow-400';
    case 'fail':
      return 'text-red-600 dark:text-red-400';
  }
}

/**
 * Get background color for score status
 */
export function getScoreBgColor(status: ScoreStatus): string {
  switch (status) {
    case 'pass':
      return 'bg-green-100 dark:bg-green-900/30';
    case 'warning':
      return 'bg-yellow-100 dark:bg-yellow-900/30';
    case 'fail':
      return 'bg-red-100 dark:bg-red-900/30';
  }
}

// ============================================================================
// Formatting
// ============================================================================

/**
 * Format score as percentage string
 */
export function formatScore(score: number): string {
  return `${Math.round(score * 100)}%`;
}

/**
 * Format aggregation summary
 */
export function formatAggregationSummary(agg: RunAggregation): string {
  const lines = [
    `Overall Score: ${formatScore(agg.overallScore)}`,
    `Pass Rate: ${agg.passRate.toFixed(1)}%`,
    `Total Results: ${agg.totalResults}`,
    '',
    'By Scorer:',
    ...agg.byScorer.map(s =>
      `  ${s.scorerName}: ${formatScore(s.averageScore)} (${formatScore(s.minScore)}-${formatScore(s.maxScore)})`
    ),
  ];

  if (Object.keys(agg.byCategory).length > 0) {
    lines.push('', 'By Category:');
    for (const [category, data] of Object.entries(agg.byCategory)) {
      lines.push(`  ${category}: ${formatScore(data.averageScore)} (n=${data.count})`);
    }
  }

  return lines.join('\n');
}
