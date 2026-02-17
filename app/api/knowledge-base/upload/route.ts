/**
 * Knowledge Base API - Upload Document
 *
 * POST /api/knowledge-base/upload - Upload and process a document
 */

import { NextResponse } from 'next/server';
import { processUploadedFile, uploadSchema } from '@/lib/knowledge-base';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    // Get file
    const file = formData.get('file') as File | null;
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Get metadata
    const schoolId = formData.get('schoolId') as string | null;
    const title = formData.get('title') as string | null;
    const description = formData.get('description') as string | null;
    const category = formData.get('category') as string | null;
    const tagsRaw = formData.get('tags') as string | null;

    // Parse tags if provided as JSON string
    let tags: string[] | undefined;
    if (tagsRaw) {
      try {
        tags = JSON.parse(tagsRaw);
      } catch {
        tags = tagsRaw.split(',').map((t) => t.trim());
      }
    }

    // Validate required fields
    const validation = uploadSchema.safeParse({
      schoolId,
      title,
      description,
      category,
      tags,
    });

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid parameters', details: validation.error.issues },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Process the file
    const result = await processUploadedFile({
      schoolId: validation.data.schoolId,
      file: buffer,
      filename: file.name,
      mimeType: file.type,
      title: validation.data.title || undefined,
      description: validation.data.description || undefined,
      category: validation.data.category || undefined,
      tags: validation.data.tags || undefined,
    });

    if (result.status === 'error') {
      return NextResponse.json(
        {
          error: 'Failed to process document',
          message: result.errors?.[0] || 'Unknown error',
          document: result.document,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      document: result.document,
      chunksCreated: result.chunksCreated,
      processingTime: result.processingTime,
    });
  } catch (error) {
    console.error('[KB API] Upload error:', error);
    return NextResponse.json(
      {
        error: 'Failed to upload document',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

