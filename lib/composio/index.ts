/**
 * Composio Integration Module
 *
 * Provides integration with external services via Composio:
 * - Gmail, Outlook (email)
 * - Google Drive (storage)
 * - Google Calendar (calendar)
 * - Slack (communication)
 */

// Export types
export * from './types';

// Export client utilities
export {
  getComposioClient,
  getVercelProvider,
  getUserConnectedAccounts,
  getConnectedAccount,
  initiateConnection,
  disconnectIntegration,
  getComposioToolsForUser,
  executeComposioTool,
} from './client';

// Export tool utilities
export {
  TOOL_SLUGS,
  getComposioTools,
  getSpecificTools,
  buildIntegrationsPrompt,
  getEmailTools,
  getCalendarTools,
  getStorageTools,
  getMessagingTools,
  type ComposioToolCollection,
} from './tools';
