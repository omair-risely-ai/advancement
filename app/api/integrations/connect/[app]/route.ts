/**
 * Integration Connect API
 *
 * POST /api/integrations/connect/[app] - Initiate OAuth connection
 */

import { NextResponse } from 'next/server';
import { initiateConnection, IntegrationApp, INTEGRATION_CONFIGS } from '@/lib/composio';

interface RouteParams {
  params: Promise<{ app: string }>;
}

export async function POST(req: Request, { params }: RouteParams) {
  try {
    const { app } = await params;

    // Validate app name
    const validApp = INTEGRATION_CONFIGS.find(
      (c) => c.app === app.toLowerCase()
    );

    if (!validApp) {
      return NextResponse.json(
        { error: `Invalid integration: ${app}` },
        { status: 400 }
      );
    }

    // Get user ID and redirect URL from request body
    const body = await req.json().catch(() => ({}));
    const userId = body.userId || 'default-user';

    // Build redirect URL for OAuth callback
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const redirectUrl = body.redirectUrl || `${baseUrl}/api/integrations/callback`;

    // Initiate the connection
    const result = await initiateConnection(
      userId,
      app.toLowerCase() as IntegrationApp,
      redirectUrl
    );

    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      redirectUrl: result.redirectUrl,
    });
  } catch (error) {
    console.error('[API] Error initiating connection:', error);
    return NextResponse.json(
      { error: 'Failed to initiate connection' },
      { status: 500 }
    );
  }
}
