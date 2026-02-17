/**
 * Debug endpoint to list available Composio auth configs
 *
 * GET /api/integrations/debug
 */

import { NextResponse } from 'next/server';
import { getComposioClient } from '@/lib/composio';

export async function GET() {
  try {
    const client = getComposioClient();

    // Explore what's available on the client
    const clientKeys = Object.keys(client);
    const clientMethods: Record<string, string[]> = {};

    for (const key of clientKeys) {
      const prop = (client as unknown as Record<string, unknown>)[key];
      if (prop && typeof prop === 'object') {
        clientMethods[key] = Object.keys(prop);
      }
    }

    // Try different approaches to get auth configs
    let authConfigs = null;
    let authConfigsError = null;

    // Try authConfigs if it exists
    if ('authConfigs' in client) {
      try {
        const ac = client as unknown as { authConfigs: { list: () => Promise<unknown> } };
        authConfigs = await ac.authConfigs.list();
      } catch (e) {
        authConfigsError = e instanceof Error ? e.message : 'Unknown error';
      }
    }

    // Try apps if it exists
    let apps = null;
    let appsError = null;
    if ('apps' in client) {
      try {
        const a = client as unknown as { apps: { list: () => Promise<unknown> } };
        apps = await a.apps.list();
      } catch (e) {
        appsError = e instanceof Error ? e.message : 'Unknown error';
      }
    }

    return NextResponse.json({
      success: true,
      clientStructure: clientMethods,
      authConfigs,
      authConfigsError,
      apps,
      appsError,
    });
  } catch (error) {
    console.error('[Debug] Error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}
