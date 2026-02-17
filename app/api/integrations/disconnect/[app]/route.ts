/**
 * Integration Disconnect API
 *
 * DELETE /api/integrations/disconnect/[app] - Disconnect an integration
 */

import { NextResponse } from 'next/server';
import { disconnectIntegration, IntegrationApp, INTEGRATION_CONFIGS } from '@/lib/composio';

interface RouteParams {
  params: Promise<{ app: string }>;
}

export async function DELETE(req: Request, { params }: RouteParams) {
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

    // Get user ID from query param or body
    const url = new URL(req.url);
    const userId = url.searchParams.get('userId') || 'default-user';

    // Disconnect the integration
    const result = await disconnectIntegration(
      userId,
      app.toLowerCase() as IntegrationApp
    );

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[API] Error disconnecting integration:', error);
    return NextResponse.json(
      { error: 'Failed to disconnect integration' },
      { status: 500 }
    );
  }
}
