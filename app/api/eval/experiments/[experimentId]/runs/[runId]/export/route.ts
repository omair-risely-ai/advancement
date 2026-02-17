/**
 * Eval Run Export API
 *
 * GET /api/eval/experiments/[experimentId]/runs/[runId]/export
 * Export run results in JSON or CSV format
 */

import { NextRequest, NextResponse } from 'next/server';
import { getExperimentById, getRunById, listResults, getTestCasesByDataset, getDatasetById } from '@/lib/eval/parse-client';

interface RouteParams {
  params: Promise<{
    experimentId: string;
    runId: string;
  }>;
}

export async function GET(
  req: NextRequest,
  { params }: RouteParams
) {
  try {
    const { experimentId, runId } = await params;
    const searchParams = req.nextUrl.searchParams;
    const format = searchParams.get('format') || 'json';
    const schoolId = searchParams.get('schoolId') || 'school_risely';

    // Fetch experiment
    const experiment = await getExperimentById(experimentId, schoolId);
    if (!experiment) {
      return NextResponse.json(
        { success: false, error: 'Experiment not found' },
        { status: 404 }
      );
    }

    // Fetch run
    const run = await getRunById(runId, schoolId);
    if (!run || run.experimentId !== experimentId) {
      return NextResponse.json(
        { success: false, error: 'Run not found' },
        { status: 404 }
      );
    }

    // Fetch dataset
    const dataset = await getDatasetById(experiment.datasetId, schoolId);

    // Fetch all results (with pagination to get all)
    const allResults = [];
    let skip = 0;
    const limit = 100;
    let hasMore = true;

    while (hasMore) {
      const { results, total } = await listResults({
        runId,
        schoolId,
        limit,
        skip,
      });
      allResults.push(...results);
      skip += limit;
      hasMore = allResults.length < total;
    }

    // Fetch all test cases for the dataset to get prompts
    const testCaseMap = new Map();
    if (dataset) {
      const testCases = await getTestCasesByDataset(dataset.id, schoolId);
      for (const testCase of testCases) {
        testCaseMap.set(testCase.id, testCase);
      }
    }

    // Build export data
    const exportData = {
      exportedAt: new Date().toISOString(),
      experiment: {
        id: experiment.id,
        name: experiment.name,
        description: experiment.description,
        config: experiment.config,
        createdAt: experiment.createdAt,
      },
      dataset: dataset ? {
        id: dataset.id,
        name: dataset.name,
        testCaseCount: dataset.testCaseCount,
      } : null,
      run: {
        id: run.id,
        status: run.status,
        metrics: run.metrics,
        createdAt: run.createdAt,
        completedAt: run.metrics.completedAt,
      },
      results: allResults.map(result => {
        const testCase = testCaseMap.get(result.testCaseId);
        return {
          id: result.id,
          testCaseId: result.testCaseId,
          category: testCase?.category || 'unknown',
          tags: testCase?.tags || [],
          input: {
            prompt: testCase?.input.prompt || result.input.messages[0]?.content || '',
          },
          output: {
            response: result.output?.response || '',
            toolCalls: result.output?.toolCalls || [],
            reasoning: result.output?.reasoning,
          },
          execution: result.execution,
          scores: result.scores,
          tokenUsage: result.tokenUsage,
        };
      }),
      summary: {
        totalResults: allResults.length,
        passedCount: allResults.filter(r => r.scores.composite >= 0.7).length,
        warningCount: allResults.filter(r => r.scores.composite >= 0.5 && r.scores.composite < 0.7).length,
        failedCount: allResults.filter(r => r.scores.composite < 0.5).length,
        averageScore: run.metrics.averageScore,
        averageLatencyMs: run.metrics.averageLatencyMs,
        totalTokens: run.metrics.tokenUsage.total,
        estimatedCostUsd: run.metrics.estimatedCostUsd,
      },
    };

    if (format === 'csv') {
      // Generate CSV
      const headers = [
        'Result ID',
        'Test Case ID',
        'Category',
        'Tags',
        'Prompt',
        'Response',
        'Composite Score',
        'Score Percentage',
        'Execution Status',
        'Latency (ms)',
        'Prompt Tokens',
        'Completion Tokens',
        'Total Tokens',
        'Tool Calls',
        'Scorer Details',
      ];

      const rows = exportData.results.map(result => [
        result.id,
        result.testCaseId,
        result.category,
        result.tags.join('; '),
        `"${(result.input.prompt || '').replace(/"/g, '""')}"`,
        `"${(result.output.response || '').replace(/"/g, '""').substring(0, 1000)}..."`,
        result.scores.composite.toFixed(3),
        `${Math.round(result.scores.composite * 100)}%`,
        result.execution.status,
        result.execution.latencyMs,
        result.tokenUsage?.promptTokens || 0,
        result.tokenUsage?.completionTokens || 0,
        result.tokenUsage?.totalTokens || 0,
        result.output.toolCalls?.map(tc => tc.name).join('; ') || '',
        Object.entries(result.scores.byScorer || {})
          .map(([name, score]) => `${name}: ${(score as { value: number }).value.toFixed(2)}`)
          .join('; '),
      ]);

      const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');

      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="eval-${experiment.name}-${run.id}.csv"`,
        },
      });
    }

    // Return JSON
    return new NextResponse(JSON.stringify(exportData, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="eval-${experiment.name}-${run.id}.json"`,
      },
    });
  } catch (error) {
    console.error('[Eval Export] Error:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Export failed' },
      { status: 500 }
    );
  }
}
