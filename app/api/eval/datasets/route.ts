/**
 * API: Eval Datasets
 *
 * GET /api/eval/datasets - List datasets
 * POST /api/eval/datasets - Create dataset
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  listDatasets,
  createDataset,
  listDatasetsSchema,
  createDatasetSchema,
} from '@/lib/eval';

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;

    const query = listDatasetsSchema.parse({
      schoolId: searchParams.get('schoolId') || 'default-school',
      status: searchParams.get('status') || undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined,
      skip: searchParams.get('skip') ? parseInt(searchParams.get('skip')!) : undefined,
    });

    const { datasets, total } = await listDatasets(query);

    return NextResponse.json({
      success: true,
      data: datasets,
      total,
      hasMore: query.skip! + datasets.length < total,
    });
  } catch (error) {
    console.error('[API] Error listing datasets:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to list datasets',
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const input = createDatasetSchema.parse({
      schoolId: body.schoolId || 'default-school',
      name: body.name,
      description: body.description,
      version: body.version,
    });

    const dataset = await createDataset(input);

    return NextResponse.json({
      success: true,
      data: dataset,
    });
  } catch (error) {
    console.error('[API] Error creating dataset:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create dataset',
      },
      { status: 500 }
    );
  }
}
