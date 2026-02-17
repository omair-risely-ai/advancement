/**
 * Composio Tools for AI Agents
 *
 * Provides dynamically loaded tools based on user's connected integrations.
 * These tools are compatible with Vercel AI SDK.
 */

import { Composio } from '@composio/core';
import { VercelProvider } from '@composio/vercel';
import { Tool } from 'ai';
import {
  IntegrationApp,
  INTEGRATION_CONFIGS,
  IntegrationConnection,
} from '../types';

// Tool slug mappings for common actions
export const TOOL_SLUGS = {
  // Gmail tools
  gmail: {
    sendEmail: 'GMAIL_SEND_EMAIL',
    createDraft: 'GMAIL_CREATE_DRAFT',
    searchMessages: 'GMAIL_SEARCH_MESSAGES',
    getMessages: 'GMAIL_GET_MESSAGES',
    replyToMessage: 'GMAIL_REPLY_TO_MESSAGE',
  },
  // Outlook tools
  outlook: {
    sendEmail: 'OUTLOOK_SEND_EMAIL',
    createDraft: 'OUTLOOK_CREATE_DRAFT',
    searchMessages: 'OUTLOOK_SEARCH_MESSAGES',
    getMessages: 'OUTLOOK_GET_MESSAGES',
  },
  // Google Drive tools
  googledrive: {
    uploadFile: 'GOOGLEDRIVE_UPLOAD_FILE',
    searchFiles: 'GOOGLEDRIVE_SEARCH_FILES',
    createFile: 'GOOGLEDRIVE_CREATE_FILE',
    shareFile: 'GOOGLEDRIVE_SHARE_FILE',
    getFile: 'GOOGLEDRIVE_GET_FILE',
  },
  // Google Calendar tools
  googlecalendar: {
    createEvent: 'GOOGLECALENDAR_CREATE_EVENT',
    getEvents: 'GOOGLECALENDAR_GET_EVENTS',
    updateEvent: 'GOOGLECALENDAR_UPDATE_EVENT',
    deleteEvent: 'GOOGLECALENDAR_DELETE_EVENT',
    findFreeTime: 'GOOGLECALENDAR_FIND_FREE_TIME',
  },
  // Slack tools
  slack: {
    sendMessage: 'SLACK_SEND_MESSAGE',
    createChannel: 'SLACK_CREATE_CHANNEL',
    getChannels: 'SLACK_GET_CHANNELS',
    addReaction: 'SLACK_ADD_REACTION',
    uploadFile: 'SLACK_UPLOAD_FILE',
  },
} as const;

// Type for tool collections
export type ComposioToolCollection = Record<string, Tool>;

/**
 * Get Composio tools for a user based on their connected accounts
 *
 * @param client - Composio client instance
 * @param provider - Vercel provider instance (unused, kept for API compatibility)
 * @param userId - User identifier
 * @param connections - User's connected accounts
 * @param apps - Optional filter for specific apps
 * @returns Object containing Vercel AI SDK compatible tools
 */
export async function getComposioTools(
  client: Composio,
  _provider: VercelProvider,
  _userId: string,
  connections: IntegrationConnection[],
  apps?: IntegrationApp[]
): Promise<ComposioToolCollection> {
  const tools: ComposioToolCollection = {};

  // Filter to connected apps only
  const connectedApps = connections
    .filter((c) => c.isConnected && c.connectedAccountId)
    .filter((c) => !apps || apps.includes(c.app));

  if (connectedApps.length === 0) {
    return tools;
  }

  try {
    // Get tools for each connected app
    for (const connection of connectedApps) {
      const config = INTEGRATION_CONFIGS.find((c) => c.app === connection.app);
      if (!config || !connection.connectedAccountId) continue;

      try {
        // Get tools for this connected account using Composio API
        const appTools = await client.tools.get(connection.connectedAccountId, {
          toolkits: [connection.app],
        });

        // Handle different response formats from Composio API
        if (appTools && typeof appTools === 'object') {
          // If it's an array, extract tool names from each tool's function.name
          if (Array.isArray(appTools)) {
            for (const toolItem of appTools) {
              if (toolItem && typeof toolItem === 'object') {
                // Vercel AI SDK tool format has 'name' property
                const toolName = (toolItem as { name?: string }).name;
                if (toolName) {
                  // Cast through unknown to handle type differences between Composio and AI SDK
                  tools[toolName] = toolItem as unknown as Tool;
                }
              }
            }
          } else {
            // If it's already an object with named keys, merge directly
            Object.assign(tools, appTools);
          }
        }
      } catch (toolError) {
        console.warn(`[Composio Tools] Error loading tools for ${connection.app}:`, toolError);
      }
    }
  } catch (error) {
    console.error('[Composio Tools] Error loading tools:', error);
  }

  return tools;
}

/**
 * Get specific tools by slug for a connected account
 *
 * @param client - Composio client instance
 * @param provider - Vercel provider instance (unused, kept for API compatibility)
 * @param connection - Connected account
 * @param _toolSlugs - Array of tool slugs to fetch (currently fetches all tools for the toolkit)
 * @returns Object containing Vercel AI SDK compatible tools
 */
export async function getSpecificTools(
  client: Composio,
  _provider: VercelProvider,
  connection: IntegrationConnection,
  _toolSlugs: string[]
): Promise<ComposioToolCollection> {
  if (!connection.isConnected || !connection.connectedAccountId) {
    return {};
  }

  try {
    // Get tools for this toolkit using Composio API
    // Note: The API returns all tools for the toolkit, filtering by specific slugs
    // would need to be done client-side if needed
    const tools = await client.tools.get(connection.connectedAccountId, {
      toolkits: [connection.app],
    });

    if (tools && typeof tools === 'object' && !Array.isArray(tools)) {
      return tools as unknown as ComposioToolCollection;
    }

    // Handle array response (OpenAI format)
    if (Array.isArray(tools)) {
      const toolsObj: ComposioToolCollection = {};
      for (const tool of tools) {
        if (tool && typeof tool === 'object' && 'function' in tool) {
          const fn = tool.function as { name?: string };
          if (fn?.name) {
            toolsObj[fn.name] = tool as unknown as Tool;
          }
        }
      }
      return toolsObj;
    }

    return {};
  } catch (error) {
    console.error('[Composio Tools] Error loading specific tools:', error);
    return {};
  }
}

/**
 * Detailed tool descriptions for each integration
 */
const INTEGRATION_TOOL_DETAILS: Record<IntegrationApp, string[]> = {
  gmail: [
    '**Gmail Integration** - Email communication with students and colleagues',
    '',
    'Available Actions:',
    '- **GMAIL_SEND_EMAIL**: Send emails directly to students or colleagues',
    '  - Use for: meeting reminders, follow-ups, outreach, announcements',
    '  - Params: to (email), subject, body, cc (optional), bcc (optional)',
    '',
    '- **GMAIL_CREATE_DRAFT**: Create email drafts for review before sending',
    '  - Use for: sensitive communications, bulk outreach, formal notices',
    '  - Drafts can be reviewed in Gmail before sending',
    '',
    '- **GMAIL_SEARCH_MESSAGES**: Search inbox for specific emails',
    '  - Use for: finding previous correspondence with a student',
    '  - Search by sender, subject, date range, keywords',
    '',
    '- **GMAIL_GET_MESSAGES**: Retrieve recent emails or specific messages',
    '  - Use for: checking recent communications, reviewing threads',
    '',
    '- **GMAIL_REPLY_TO_MESSAGE**: Reply to existing email threads',
    '  - Use for: continuing conversations, responding to student inquiries',
    '',
    'Example uses:',
    '- "Send an email to student@university.edu about their upcoming advising session"',
    '- "Draft an email to all at-risk students about support resources"',
    '- "Search for my recent emails with John Smith"',
  ],
  outlook: [
    '**Outlook Integration** - Email communication via Microsoft 365',
    '',
    'Available Actions:',
    '- **OUTLOOK_SEND_EMAIL**: Send emails through Outlook',
    '  - Use for: meeting reminders, follow-ups, outreach',
    '  - Params: to (email), subject, body, cc (optional)',
    '',
    '- **OUTLOOK_CREATE_DRAFT**: Create email drafts in Outlook',
    '  - Drafts appear in your Outlook Drafts folder',
    '',
    '- **OUTLOOK_SEARCH_MESSAGES**: Search Outlook inbox',
    '  - Search emails by sender, subject, or content',
    '',
    '- **OUTLOOK_GET_MESSAGES**: Retrieve emails from Outlook',
    '  - Get recent messages or specific conversations',
    '',
    'Example uses:',
    '- "Send an Outlook email to the registrar about course substitutions"',
    '- "Find all emails from jane.doe@university.edu this month"',
  ],
  googledrive: [
    '**Google Drive Integration** - File storage and document management',
    '',
    'Available Actions:',
    '- **GOOGLEDRIVE_UPLOAD_FILE**: Upload documents to Google Drive',
    '  - Use for: saving meeting notes, degree plans, forms',
    '  - Params: file content, filename, folder (optional)',
    '',
    '- **GOOGLEDRIVE_SEARCH_FILES**: Search for documents in Drive',
    '  - Use for: finding student files, templates, records',
    '  - Search by name, type, or content',
    '',
    '- **GOOGLEDRIVE_CREATE_FILE**: Create new documents directly',
    '  - Use for: creating reports, notes, plans',
    '  - Supports text, docs, spreadsheets',
    '',
    '- **GOOGLEDRIVE_SHARE_FILE**: Share documents with others',
    '  - Use for: giving students access to their degree plans',
    '  - Set view/edit permissions, send notifications',
    '',
    '- **GOOGLEDRIVE_GET_FILE**: Retrieve file contents or metadata',
    '  - Use for: reviewing existing documents',
    '',
    'Example uses:',
    '- "Upload this degree plan to Google Drive in the student records folder"',
    '- "Search Drive for all documents containing \'Maria Rodriguez\'"',
    '- "Share the graduation checklist with student@university.edu"',
  ],
  googlecalendar: [
    '**Google Calendar Integration** - Scheduling and appointment management',
    '',
    'Available Actions:',
    '- **GOOGLECALENDAR_CREATE_EVENT**: Create calendar events/meetings',
    '  - Use for: scheduling advising sessions, group meetings, follow-ups',
    '  - Params: title, start time, end time, attendees, description, location',
    '  - Can add students as attendees by email',
    '',
    '- **GOOGLECALENDAR_GET_EVENTS**: View upcoming calendar events',
    '  - Use for: checking schedule, reviewing appointments',
    '  - Filter by date range',
    '',
    '- **GOOGLECALENDAR_UPDATE_EVENT**: Modify existing events',
    '  - Use for: rescheduling, adding attendees, updating details',
    '',
    '- **GOOGLECALENDAR_DELETE_EVENT**: Remove calendar events',
    '  - Use for: canceling meetings',
    '',
    '- **GOOGLECALENDAR_FIND_FREE_TIME**: Find available time slots',
    '  - Use for: suggesting meeting times to students',
    '  - Check availability across multiple calendars',
    '',
    'Example uses:',
    '- "Schedule a 30-minute advising meeting with John on Tuesday at 2pm"',
    '- "Find my available slots for next week"',
    '- "What meetings do I have tomorrow?"',
  ],
  slack: [
    '**Slack Integration** - Team communication and notifications',
    '',
    'Available Actions:',
    '- **SLACK_SEND_MESSAGE**: Send messages to channels or individuals',
    '  - Use for: team alerts, referral notifications, updates',
    '  - Params: channel/user, message text',
    '  - Supports markdown formatting',
    '',
    '- **SLACK_CREATE_CHANNEL**: Create new Slack channels',
    '  - Use for: organizing case discussions, project teams',
    '',
    '- **SLACK_GET_CHANNELS**: List available Slack channels',
    '  - Use for: finding the right channel to post to',
    '',
    '- **SLACK_ADD_REACTION**: Add emoji reactions to messages',
    '  - Use for: acknowledging messages, quick responses',
    '',
    '- **SLACK_UPLOAD_FILE**: Share files in Slack',
    '  - Use for: sharing documents, reports with team',
    '',
    'Example uses:',
    '- "Send an urgent message to #advising-team about a student crisis"',
    '- "Post to #tutoring-referrals that Maria needs math support"',
    '- "Alert the counseling team about a student who needs support"',
  ],
};

/**
 * Build system prompt additions for available integrations
 *
 * @param connections - User's connected accounts
 * @returns System prompt text describing available integrations
 */
export function buildIntegrationsPrompt(
  connections: IntegrationConnection[]
): string {
  const connectedApps = connections.filter(
    (c) => c.isConnected && c.connectedAccountId
  );

  if (connectedApps.length === 0) {
    return '';
  }

  const lines = [
    '',
    '# Connected External Integrations',
    '',
    'You have access to the following external services. Use these tools to help advisors communicate with students, schedule meetings, manage documents, and coordinate with colleagues.',
    '',
  ];

  // Add detailed descriptions for each connected app
  for (const connection of connectedApps) {
    const details = INTEGRATION_TOOL_DETAILS[connection.app];
    if (details) {
      lines.push(...details);
      if (connection.userEmail) {
        lines.push(`- Connected account: ${connection.userEmail}`);
      }
      lines.push('');
    }
  }

  // Add usage guidelines
  lines.push('---');
  lines.push('');
  lines.push('## Integration Usage Guidelines');
  lines.push('');
  lines.push('1. **Email (Gmail/Outlook)**:');
  lines.push('   - Always use professional tone for student communications');
  lines.push('   - Include clear subject lines and call-to-action');
  lines.push('   - For sensitive topics, create drafts for advisor review first');
  lines.push('');
  lines.push('2. **Calendar (Google Calendar)**:');
  lines.push('   - Include meeting purpose and any preparation needed');
  lines.push('   - Set appropriate duration (typically 30-45 mins for advising)');
  lines.push('   - Add student email as attendee so they receive invite');
  lines.push('');
  lines.push('3. **Files (Google Drive)**:');
  lines.push('   - Use descriptive filenames with student name and date');
  lines.push('   - Organize in student-specific folders when possible');
  lines.push('   - Set view-only sharing for student documents by default');
  lines.push('');
  lines.push('4. **Team (Slack)**:');
  lines.push('   - Use appropriate channels for different message types');
  lines.push('   - Mark urgent messages clearly with @channel if critical');
  lines.push('   - Include relevant context in referral notifications');
  lines.push('');

  return lines.join('\n');
}

/**
 * Get tools for email sending (Gmail or Outlook)
 */
export async function getEmailTools(
  client: Composio,
  provider: VercelProvider,
  connections: IntegrationConnection[]
): Promise<ComposioToolCollection> {
  // Prefer Gmail if connected, otherwise use Outlook
  const gmailConnection = connections.find(
    (c) => c.app === 'gmail' && c.isConnected
  );
  const outlookConnection = connections.find(
    (c) => c.app === 'outlook' && c.isConnected
  );

  const emailConnection = gmailConnection || outlookConnection;
  if (!emailConnection) {
    return {};
  }

  const slugs =
    emailConnection.app === 'gmail' ? TOOL_SLUGS.gmail : TOOL_SLUGS.outlook;

  return getSpecificTools(client, provider, emailConnection, [
    slugs.sendEmail,
    slugs.createDraft,
    slugs.searchMessages,
  ]);
}

/**
 * Get tools for calendar operations
 */
export async function getCalendarTools(
  client: Composio,
  provider: VercelProvider,
  connections: IntegrationConnection[]
): Promise<ComposioToolCollection> {
  const calendarConnection = connections.find(
    (c) => c.app === 'googlecalendar' && c.isConnected
  );

  if (!calendarConnection) {
    return {};
  }

  return getSpecificTools(client, provider, calendarConnection, [
    TOOL_SLUGS.googlecalendar.createEvent,
    TOOL_SLUGS.googlecalendar.getEvents,
    TOOL_SLUGS.googlecalendar.findFreeTime,
  ]);
}

/**
 * Get tools for file storage operations
 */
export async function getStorageTools(
  client: Composio,
  provider: VercelProvider,
  connections: IntegrationConnection[]
): Promise<ComposioToolCollection> {
  const driveConnection = connections.find(
    (c) => c.app === 'googledrive' && c.isConnected
  );

  if (!driveConnection) {
    return {};
  }

  return getSpecificTools(client, provider, driveConnection, [
    TOOL_SLUGS.googledrive.uploadFile,
    TOOL_SLUGS.googledrive.searchFiles,
    TOOL_SLUGS.googledrive.createFile,
    TOOL_SLUGS.googledrive.shareFile,
  ]);
}

/**
 * Get tools for team communication (Slack)
 */
export async function getMessagingTools(
  client: Composio,
  provider: VercelProvider,
  connections: IntegrationConnection[]
): Promise<ComposioToolCollection> {
  const slackConnection = connections.find(
    (c) => c.app === 'slack' && c.isConnected
  );

  if (!slackConnection) {
    return {};
  }

  return getSpecificTools(client, provider, slackConnection, [
    TOOL_SLUGS.slack.sendMessage,
    TOOL_SLUGS.slack.getChannels,
  ]);
}
