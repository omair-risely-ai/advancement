/**
 * API: Eval Runs
 *
 * GET /api/eval/experiments/[experimentId]/runs - List runs
 * POST /api/eval/experiments/[experimentId]/runs - Start new run
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  listRuns,
  createRun,
  getExperimentById,
  updateExperiment,
  startExperimentRun,
  listRunsSchema,
  createRunSchema,
} from '@/lib/eval';

interface RouteParams {
  params: Promise<{ experimentId: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { experimentId } = await params;
    const searchParams = req.nextUrl.searchParams;

    const query = listRunsSchema.parse({
      experimentId,
      schoolId: searchParams.get('schoolId') || 'default-school',
      status: searchParams.get('status') || undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined,
      skip: searchParams.get('skip') ? parseInt(searchParams.get('skip')!) : undefined,
    });

    const { runs, total } = await listRuns(query);

    return NextResponse.json({
      success: true,
      data: runs,
      total,
      hasMore: query.skip! + runs.length < total,
    });
  } catch (error) {
    console.error('[API] Error listing runs:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to list runs',
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const { experimentId } = await params;
    const body = await req.json();
    const schoolId = body.schoolId || 'default-school';

    // Validate input
    const input = createRunSchema.parse({
      experimentId,
      schoolId,
    });

    // Get experiment to verify it exists and get config
    const experiment = await getExperimentById(experimentId, schoolId);
    if (!experiment) {
      return NextResponse.json(
        { success: false, error: 'Experiment not found' },
        { status: 404 }
      );
    }

    // Create run record
    const run = await createRun(input);

    // Update experiment run count
    await updateExperiment(experimentId, schoolId, {
      runCount: experiment.runCount + 1,
      status: 'running',
    });

    // Determine base URL for internal API calls
    const protocol = req.headers.get('x-forwarded-proto') || 'http';
    const host = req.headers.get('host') || 'localhost:3000';
    const baseUrl = `${protocol}://${host}`;

    // Start execution in background (don't await)
    // The client will poll for status updates
    startExperimentRun(experiment, run, { baseUrl }).catch((error) => {
      console.error('[API] Background run execution failed:', error);
    });

    return NextResponse.json({
      success: true,
      data: run,
      message: 'Run started',
    });
  } catch (error) {
    console.error('[API] Error creating run:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create run',
      },
      { status: 500 }
    );
  }
}
