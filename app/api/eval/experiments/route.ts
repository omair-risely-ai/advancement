/**
 * API: Eval Experiments
 *
 * GET /api/eval/experiments - List experiments
 * POST /api/eval/experiments - Create experiment
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  listExperiments,
  createExperiment,
  listExperimentsSchema,
  createExperimentSchema,
  experimentConfigSchema,
} from '@/lib/eval';

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;

    const query = listExperimentsSchema.parse({
      schoolId: searchParams.get('schoolId') || 'default-school',
      datasetId: searchParams.get('datasetId') || undefined,
      status: searchParams.get('status') || undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined,
      skip: searchParams.get('skip') ? parseInt(searchParams.get('skip')!) : undefined,
    });

    const { experiments, total } = await listExperiments(query);

    return NextResponse.json({
      success: true,
      data: experiments,
      total,
      hasMore: query.skip! + experiments.length < total,
    });
  } catch (error) {
    console.error('[API] Error listing experiments:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to list experiments',
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Parse and validate config
    const config = experimentConfigSchema.parse({
      targetEndpoint: '/api/chat/advisor',
      model: body.config?.model || 'gemini-2.5-flash',
      thinkingLevel: body.config?.thinkingLevel || 'balanced',
      webSearchEnabled: body.config?.webSearchEnabled ?? true,
      advisorId: body.config?.advisorId,
      maxConcurrency: body.config?.maxConcurrency || 3,
      timeout: body.config?.timeout || 60000,
    });

    const input = createExperimentSchema.parse({
      schoolId: body.schoolId || 'default-school',
      name: body.name,
      description: body.description,
      datasetId: body.datasetId,
      config,
    });

    const experiment = await createExperiment(input);

    return NextResponse.json({
      success: true,
      data: experiment,
    });
  } catch (error) {
    console.error('[API] Error creating experiment:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create experiment',
      },
      { status: 500 }
    );
  }
}
