/**
 * Integrations API
 *
 * GET /api/integrations - List all integrations with connection status
 */

import { NextResponse } from 'next/server';
import {
  getUserConnectedAccounts,
  INTEGRATION_CONFIGS,
  IntegrationsStatusResponse,
  IntegrationWithStatus,
  IntegrationConnection,
} from '@/lib/composio';

// Check if Composio is configured
const isComposioConfigured = () => !!process.env.COMPOSIO_API_KEY;

// Mock connections for development when Composio is not configured
const getMockConnections = (): IntegrationConnection[] => [
  {
    app: 'gmail',
    isConnected: true,
    connectedAccountId: 'mock-gmail-001',
    connectedAt: new Date('2024-01-15'),
    status: 'active',
    userEmail: 'advisor@university.edu',
  },
  {
    app: 'googledrive',
    isConnected: true,
    connectedAccountId: 'mock-drive-001',
    connectedAt: new Date('2024-01-15'),
    status: 'active',
    userEmail: 'advisor@university.edu',
  },
];

export async function GET(req: Request) {
  try {
    // Get user ID from header or query param
    // In production, this would come from authentication
    const url = new URL(req.url);
    const userId = url.searchParams.get('userId') || 'default-user';

    // Use mock data if Composio is not configured
    let connections: IntegrationConnection[];
    if (isComposioConfigured()) {
      connections = await getUserConnectedAccounts(userId);
    } else {
      console.log('[Integrations] Using mock data (COMPOSIO_API_KEY not set)');
      connections = getMockConnections();
    }

    // Build response with integration configs and connection status
    const integrations: IntegrationWithStatus[] = INTEGRATION_CONFIGS.map((config) => {
      const connection = connections.find((c) => c.app === config.app);
      return {
        ...config,
        connection: connection || null,
      };
    });

    const connectedCount = integrations.filter(
      (i) => i.connection?.isConnected
    ).length;

    const response: IntegrationsStatusResponse = {
      integrations,
      connectedCount,
      totalCount: INTEGRATION_CONFIGS.length,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('[API] Error fetching integrations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch integrations' },
      { status: 500 }
    );
  }
}
