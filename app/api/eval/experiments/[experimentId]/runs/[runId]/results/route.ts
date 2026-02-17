/**
 * API: Run Results
 *
 * GET /api/eval/experiments/[experimentId]/runs/[runId]/results - Get results with aggregation
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  listResults,
  getRunById,
  getTestCasesByDataset,
  getExperimentById,
  aggregateRun,
  listResultsSchema,
} from '@/lib/eval';

interface RouteParams {
  params: Promise<{ experimentId: string; runId: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { experimentId, runId } = await params;
    const searchParams = req.nextUrl.searchParams;
    const schoolId = searchParams.get('schoolId') || 'default-school';

    const query = listResultsSchema.parse({
      runId,
      schoolId,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined,
      skip: searchParams.get('skip') ? parseInt(searchParams.get('skip')!) : undefined,
    });

    // Get run to verify it exists
    const run = await getRunById(runId, schoolId);
    if (!run) {
      return NextResponse.json(
        { success: false, error: 'Run not found' },
        { status: 404 }
      );
    }

    // Get results
    const { results, total } = await listResults(query);

    // Include aggregation if requested
    const includeAggregation = searchParams.get('aggregate') === 'true';
    let aggregation = null;

    if (includeAggregation && results.length > 0) {
      // Get experiment to find dataset
      const experiment = await getExperimentById(experimentId, schoolId);
      if (experiment) {
        // Get test cases to build category map
        const testCases = await getTestCasesByDataset(experiment.datasetId, schoolId);
        const categoryMap = new Map(testCases.map(tc => [tc.id, tc.category]));
        aggregation = aggregateRun(runId, results, categoryMap);
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        results,
        total,
        hasMore: query.skip! + results.length < total,
        run,
        aggregation,
      },
    });
  } catch (error) {
    console.error('[API] Error getting results:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get results',
      },
      { status: 500 }
    );
  }
}
