/**
 * API: Single Experiment Operations
 *
 * GET /api/eval/experiments/[experimentId] - Get experiment
 * PUT /api/eval/experiments/[experimentId] - Update experiment
 * DELETE /api/eval/experiments/[experimentId] - Delete experiment
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  getExperimentById,
  updateExperiment,
  deleteExperiment,
} from '@/lib/eval';

interface RouteParams {
  params: Promise<{ experimentId: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { experimentId } = await params;
    const schoolId = req.nextUrl.searchParams.get('schoolId') || 'default-school';

    const experiment = await getExperimentById(experimentId, schoolId);

    if (!experiment) {
      return NextResponse.json(
        { success: false, error: 'Experiment not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: experiment,
    });
  } catch (error) {
    console.error('[API] Error getting experiment:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get experiment',
      },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const { experimentId } = await params;
    const body = await req.json();
    const schoolId = body.schoolId || 'default-school';

    const updates: Parameters<typeof updateExperiment>[2] = {};

    if (body.name !== undefined) updates.name = body.name;
    if (body.description !== undefined) updates.description = body.description;
    if (body.status !== undefined) updates.status = body.status;
    if (body.config !== undefined) updates.config = body.config;

    const experiment = await updateExperiment(experimentId, schoolId, updates);

    return NextResponse.json({
      success: true,
      data: experiment,
    });
  } catch (error) {
    console.error('[API] Error updating experiment:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update experiment',
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const { experimentId } = await params;
    const schoolId = req.nextUrl.searchParams.get('schoolId') || 'default-school';

    await deleteExperiment(experimentId, schoolId);

    return NextResponse.json({
      success: true,
      message: 'Experiment deleted',
    });
  } catch (error) {
    console.error('[API] Error deleting experiment:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete experiment',
      },
      { status: 500 }
    );
  }
}
