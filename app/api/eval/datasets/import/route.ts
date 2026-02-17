/**
 * API: Import Advisor Prompts
 *
 * POST /api/eval/datasets/import - Import prompts from advisor-prompts.ts
 */

import { NextRequest, NextResponse } from 'next/server';
import { importAdvisorPrompts, getPromptLibraryStats, getAvailableCategories } from '@/lib/eval';

export async function GET() {
  try {
    // Return stats about available prompts
    const stats = getPromptLibraryStats();
    const categories = getAvailableCategories();

    return NextResponse.json({
      success: true,
      data: {
        stats,
        categories,
      },
    });
  } catch (error) {
    console.error('[API] Error getting prompt stats:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get prompt stats',
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const result = await importAdvisorPrompts({
      schoolId: body.schoolId || 'default-school',
      name: body.name,
      description: body.description,
      version: body.version,
      categories: body.categories,
      limit: body.limit,
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('[API] Error importing prompts:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to import prompts',
      },
      { status: 500 }
    );
  }
}
