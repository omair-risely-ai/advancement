/**
 * Composio Client Setup
 *
 * Initializes and exports the Composio client for managing integrations
 */

import { Composio } from '@composio/core';
import { VercelProvider } from '@composio/vercel';
import {
  IntegrationApp,
  IntegrationConnection,
  INTEGRATION_CONFIGS,
  getIntegrationConfig,
} from './types';

// Singleton Composio client instance
let composioClient: Composio | null = null;
let vercelProvider: VercelProvider | null = null;

/**
 * Get or create the Composio client instance
 */
export function getComposioClient(): Composio {
  if (!composioClient) {
    const apiKey = process.env.COMPOSIO_API_KEY;
    if (!apiKey) {
      throw new Error('COMPOSIO_API_KEY environment variable is required');
    }
    composioClient = new Composio({ apiKey });
  }
  return composioClient;
}

/**
 * Get or create the Vercel AI SDK provider
 */
export function getVercelProvider(): VercelProvider {
  if (!vercelProvider) {
    vercelProvider = new VercelProvider({ strict: false });
  }
  return vercelProvider;
}

/**
 * Get connected accounts for a user
 */
export async function getUserConnectedAccounts(
  userId: string
): Promise<IntegrationConnection[]> {
  const client = getComposioClient();
  const connections: IntegrationConnection[] = [];

  try {
    // Get all connected accounts for this user
    const connectedAccounts = await client.connectedAccounts.list({
      userIds: [userId], // API expects array of userIds
    });

    // Map connected accounts to our integration types
    for (const config of INTEGRATION_CONFIGS) {
      const account = connectedAccounts.items?.find(
        (acc) => acc.toolkit?.slug?.toLowerCase() === config.app.toLowerCase()
      );

      if (account) {
        connections.push({
          app: config.app,
          isConnected: account.status === 'ACTIVE',
          connectedAccountId: account.id,
          connectedAt: account.createdAt ? new Date(account.createdAt) : undefined,
          status: account.status === 'ACTIVE' ? 'active' : 'error',
          // Note: userEmail may need different property path depending on account type
          userEmail: undefined,
        });
      } else {
        connections.push({
          app: config.app,
          isConnected: false,
          status: 'disconnected',
        });
      }
    }
  } catch (error) {
    console.error('[Composio] Error fetching connected accounts:', error);
    // Return all disconnected on error
    for (const config of INTEGRATION_CONFIGS) {
      connections.push({
        app: config.app,
        isConnected: false,
        status: 'disconnected',
      });
    }
  }

  return connections;
}

/**
 * Get a specific connected account for a user and app
 */
export async function getConnectedAccount(
  userId: string,
  app: IntegrationApp
): Promise<IntegrationConnection | null> {
  const connections = await getUserConnectedAccounts(userId);
  return connections.find((c) => c.app === app) || null;
}

/**
 * Initiate OAuth connection for an integration
 * Uses toolkits.authorize() which auto-creates auth config if needed
 */
export async function initiateConnection(
  userId: string,
  app: IntegrationApp,
  _redirectUrl: string
): Promise<{ redirectUrl: string } | { error: string }> {
  const client = getComposioClient();
  const config = getIntegrationConfig(app);

  if (!config) {
    return { error: `Unknown integration: ${app}` };
  }

  try {
    console.log('[Composio] Initiating connection via toolkits.authorize:', {
      userId,
      app,
      toolkitSlug: app,
    });

    // Use toolkits.authorize() which handles auth config creation automatically
    // The toolkit slug is the app name (gmail, slack, etc.)
    const connectionRequest = await client.toolkits.authorize(userId, app);

    console.log('[Composio] Connection request result:', connectionRequest);

    if (connectionRequest.redirectUrl) {
      return { redirectUrl: connectionRequest.redirectUrl };
    }

    return { error: 'Failed to get redirect URL from Composio' };
  } catch (error) {
    console.error('[Composio] Error initiating connection:', error);
    // Log the full error for debugging
    if (error && typeof error === 'object') {
      console.error('[Composio] Full error details:', JSON.stringify(error, null, 2));
    }
    return {
      error: error instanceof Error ? error.message : 'Failed to initiate connection',
    };
  }
}

/**
 * Disconnect an integration for a user
 */
export async function disconnectIntegration(
  userId: string,
  app: IntegrationApp
): Promise<{ success: boolean; error?: string }> {
  const client = getComposioClient();

  try {
    // Find the connected account
    const connection = await getConnectedAccount(userId, app);

    if (!connection || !connection.connectedAccountId) {
      return { success: true }; // Already disconnected
    }

    // Delete the connected account
    await client.connectedAccounts.delete(connection.connectedAccountId);

    return { success: true };
  } catch (error) {
    console.error('[Composio] Error disconnecting:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to disconnect',
    };
  }
}

/**
 * Get tools for connected integrations
 * Returns Vercel AI SDK compatible tools
 */
export async function getComposioToolsForUser(
  userId: string,
  apps?: IntegrationApp[]
): Promise<Record<string, unknown>> {
  const client = getComposioClient();

  try {
    // Get user's connected accounts
    const connections = await getUserConnectedAccounts(userId);
    const connectedApps = connections
      .filter((c) => c.isConnected && c.connectedAccountId)
      .map((c) => ({ app: c.app, connectedAccountId: c.connectedAccountId! }));

    // Filter to requested apps if specified
    const targetApps = apps
      ? connectedApps.filter((item) => apps.includes(item.app))
      : connectedApps;

    if (targetApps.length === 0) {
      return {};
    }

    // Get tools for each connected app
    const allTools: Record<string, unknown> = {};

    for (const { app, connectedAccountId } of targetApps) {
      try {
        // Get tools for this connected account
        const tools = await client.tools.get(connectedAccountId, {
          toolkits: [app],
        });

        // Merge tools into result
        if (tools && typeof tools === 'object') {
          Object.assign(allTools, tools);
        }
      } catch (toolError) {
        console.warn(`[Composio] Failed to get tools for ${app}:`, toolError);
      }
    }

    return allTools;
  } catch (error) {
    console.error('[Composio] Error getting tools:', error);
    return {};
  }
}

/**
 * Execute a specific Composio tool
 */
export async function executeComposioTool(
  userId: string,
  app: IntegrationApp,
  toolSlug: string,
  params: Record<string, unknown>
): Promise<unknown> {
  const client = getComposioClient();

  // Get the connected account for this app
  const connection = await getConnectedAccount(userId, app);

  if (!connection?.connectedAccountId) {
    throw new Error(`No connected account for ${app}`);
  }

  // Execute the tool
  const result = await client.tools.execute(toolSlug, {
    connectedAccountId: connection.connectedAccountId,
    arguments: params,
  });

  return result;
}
