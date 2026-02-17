/**
 * API: Single Run Operations
 *
 * GET /api/eval/experiments/[experimentId]/runs/[runId] - Get run status
 */

import { NextRequest, NextResponse } from 'next/server';
import { getRunById } from '@/lib/eval';

interface RouteParams {
  params: Promise<{ experimentId: string; runId: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { runId } = await params;
    const schoolId = req.nextUrl.searchParams.get('schoolId') || 'default-school';

    const run = await getRunById(runId, schoolId);

    if (!run) {
      return NextResponse.json(
        { success: false, error: 'Run not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: run,
    });
  } catch (error) {
    console.error('[API] Error getting run:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get run',
      },
      { status: 500 }
    );
  }
}
