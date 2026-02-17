/**
 * Composio Integration Types
 *
 * Types for managing external service integrations via Composio
 */

/** Supported integration services */
export type IntegrationApp =
  | 'gmail'
  | 'outlook'
  | 'googledrive'
  | 'googlecalendar'
  | 'slack';

/** Integration metadata for UI display */
export interface IntegrationConfig {
  app: IntegrationApp;
  name: string;
  description: string;
  icon: string;
  color: string;
  authConfigId: string;
  scopes?: string[];
  category: 'email' | 'storage' | 'calendar' | 'communication';
}

/** User's connection status for an integration */
export interface IntegrationConnection {
  app: IntegrationApp;
  isConnected: boolean;
  connectedAccountId?: string;
  connectedAt?: Date;
  expiresAt?: Date;
  status: 'active' | 'expired' | 'error' | 'disconnected';
  userEmail?: string;
}

/** Integration with connection status (for UI) */
export interface IntegrationWithStatus extends IntegrationConfig {
  connection: IntegrationConnection | null;
}

/** Response from connect endpoint */
export interface ConnectResponse {
  success: boolean;
  redirectUrl?: string;
  error?: string;
}

/** Response from disconnect endpoint */
export interface DisconnectResponse {
  success: boolean;
  error?: string;
}

/** Response from status endpoint */
export interface IntegrationsStatusResponse {
  integrations: IntegrationWithStatus[];
  connectedCount: number;
  totalCount: number;
}

/** Tool execution context with user's connected accounts */
export interface ComposioToolContext {
  userId: string;
  connectedAccounts: Map<IntegrationApp, string>;
}

/**
 * Configuration for all supported integrations
 * Maps to auth config IDs in Composio platform
 */
export const INTEGRATION_CONFIGS: IntegrationConfig[] = [
  {
    app: 'gmail',
    name: 'Gmail',
    description: 'Send emails, search messages, create drafts',
    icon: 'gmail',
    color: '#EA4335',
    authConfigId: 'gmail-dev',
    category: 'email',
    scopes: [
      'https://www.googleapis.com/auth/gmail.send',
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/gmail.compose',
    ],
  },
  {
    app: 'outlook',
    name: 'Outlook',
    description: 'Send emails, manage calendar, access OneDrive',
    icon: 'outlook',
    color: '#0078D4',
    authConfigId: 'outlook-dev',
    category: 'email',
  },
  {
    app: 'googledrive',
    name: 'Google Drive',
    description: 'Upload files, search documents, share folders',
    icon: 'google-drive',
    color: '#4285F4',
    authConfigId: 'googledrive-dev',
    category: 'storage',
  },
  {
    app: 'googlecalendar',
    name: 'Google Calendar',
    description: 'Create events, schedule meetings, manage calendars',
    icon: 'google-calendar',
    color: '#4285F4',
    authConfigId: 'googlecalendar-dev',
    category: 'calendar',
  },
  {
    app: 'slack',
    name: 'Slack',
    description: 'Send messages, create channels, manage notifications',
    icon: 'slack',
    color: '#4A154B',
    authConfigId: 'slack-dev',
    category: 'communication',
  },
];

/** Get integration config by app name */
export function getIntegrationConfig(app: IntegrationApp): IntegrationConfig | undefined {
  return INTEGRATION_CONFIGS.find(config => config.app === app);
}

/** Get all integration configs by category */
export function getIntegrationsByCategory(category: IntegrationConfig['category']): IntegrationConfig[] {
  return INTEGRATION_CONFIGS.filter(config => config.category === category);
}
