/**
 * Knowledge Base API - Single Document Operations
 *
 * GET /api/knowledge-base/[documentId] - Get document details
 * DELETE /api/knowledge-base/[documentId] - Delete document
 */

import { NextResponse } from 'next/server';
import {
  getDocumentById,
  deleteDocument,
  getChunksByDocument,
} from '@/lib/knowledge-base';

interface RouteParams {
  params: Promise<{ documentId: string }>;
}

export async function GET(req: Request, { params }: RouteParams) {
  try {
    const { documentId } = await params;
    const { searchParams } = new URL(req.url);
    const schoolId = searchParams.get('schoolId');

    if (!schoolId) {
      return NextResponse.json(
        { error: 'schoolId is required' },
        { status: 400 }
      );
    }

    const document = await getDocumentById(documentId, schoolId);

    if (!document) {
      return NextResponse.json(
        { error: 'Document not found' },
        { status: 404 }
      );
    }

    // Optionally include chunks
    const includeChunks = searchParams.get('includeChunks') === 'true';
    let chunks;
    if (includeChunks) {
      chunks = await getChunksByDocument(documentId);
    }

    return NextResponse.json({
      document,
      chunks: includeChunks ? chunks : undefined,
    });
  } catch (error) {
    console.error('[KB API] Get document error:', error);
    return NextResponse.json(
      {
        error: 'Failed to get document',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request, { params }: RouteParams) {
  try {
    const { documentId } = await params;
    const { searchParams } = new URL(req.url);
    const schoolId = searchParams.get('schoolId');

    if (!schoolId) {
      return NextResponse.json(
        { error: 'schoolId is required' },
        { status: 400 }
      );
    }

    // Verify document exists
    const document = await getDocumentById(documentId, schoolId);
    if (!document) {
      return NextResponse.json(
        { error: 'Document not found' },
        { status: 404 }
      );
    }

    // Delete document and its chunks
    await deleteDocument(documentId, schoolId);

    return NextResponse.json({
      success: true,
      message: 'Document deleted successfully',
    });
  } catch (error) {
    console.error('[KB API] Delete document error:', error);
    return NextResponse.json(
      {
        error: 'Failed to delete document',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
