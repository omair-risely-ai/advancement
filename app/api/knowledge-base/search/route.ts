/**
 * Knowledge Base API - Semantic Search
 *
 * POST /api/knowledge-base/search - Search documents using embeddings
 */

import { NextResponse } from 'next/server';
import { semanticSearch, searchSchema } from '@/lib/knowledge-base';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Validate input
    const validation = searchSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid parameters', details: validation.error.issues },
        { status: 400 }
      );
    }

    const startTime = Date.now();

    // Perform semantic search
    const results = await semanticSearch({
      schoolId: validation.data.schoolId,
      query: validation.data.query,
      limit: validation.data.limit,
      threshold: validation.data.threshold,
      documentIds: validation.data.documentIds,
      categories: validation.data.categories,
    });

    const processingTime = Date.now() - startTime;

    return NextResponse.json({
      results,
      query: validation.data.query,
      totalResults: results.length,
      processingTime,
    });
  } catch (error) {
    console.error('[KB API] Search error:', error);
    return NextResponse.json(
      {
        error: 'Search failed',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
