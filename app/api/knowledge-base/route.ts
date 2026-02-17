/**
 * Knowledge Base API - List Documents
 *
 * GET /api/knowledge-base - List documents for a school
 */

import { NextResponse } from 'next/server';
import { listDocuments, listDocumentsSchema } from '@/lib/knowledge-base';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    // Parse query parameters
    const params = {
      schoolId: searchParams.get('schoolId') || '',
      status: searchParams.get('status') || undefined,
      category: searchParams.get('category') || undefined,
      search: searchParams.get('search') || undefined,
      limit: searchParams.get('limit')
        ? parseInt(searchParams.get('limit')!, 10)
        : 20,
      skip: searchParams.get('skip')
        ? parseInt(searchParams.get('skip')!, 10)
        : 0,
    };

    // Validate input
    const validation = listDocumentsSchema.safeParse(params);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid parameters', details: validation.error.issues },
        { status: 400 }
      );
    }

    // Fetch documents
    const { documents, total } = await listDocuments(validation.data);

    return NextResponse.json({
      documents,
      total,
      hasMore: total > (validation.data.skip || 0) + documents.length,
    });
  } catch (error) {
    console.error('[KB API] List documents error:', error);
    return NextResponse.json(
      {
        error: 'Failed to list documents',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
