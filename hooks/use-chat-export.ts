'use client';

import { useCallback } from 'react';
import type { UIMessage } from 'ai';

/**
 * Exported message format for debugging
 */
export interface ExportedMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  createdAt?: string;
  parts: ExportedPart[];
}

/**
 * Exported part with full details for debugging
 */
export interface ExportedPart {
  type: string;
  // Text content
  text?: string;
  // Tool details (for debugging - normally hidden from users)
  toolName?: string;
  toolState?: string;
  toolInput?: unknown;
  toolOutput?: unknown;
  toolError?: string;
  // Reasoning
  reasoning?: string;
  // Source URLs
  sourceUrl?: string;
  sourceTitle?: string;
  // Data parts (documents, canvases)
  data?: unknown;
}

/**
 * Full export format
 */
export interface ChatExport {
  version: '1.0';
  exportedAt: string;
  metadata: {
    advisorId?: string;
    webSearchEnabled?: boolean;
    thinkingLevel?: string;
    totalMessages: number;
    totalToolCalls: number;
    totalReasoningParts: number;
  };
  messages: ExportedMessage[];
}

/**
 * Extract tool name from part type (e.g., "tool-searchStudentByName" -> "searchStudentByName")
 */
function getToolName(partType: string): string | undefined {
  if (partType.startsWith('tool-')) {
    return partType.replace('tool-', '');
  }
  return undefined;
}

/**
 * Convert a message part to export format
 */
function exportPart(part: Record<string, unknown>): ExportedPart {
  const partType = part.type as string;

  // Tool parts
  if (partType.startsWith('tool-')) {
    return {
      type: 'tool',
      toolName: getToolName(partType),
      toolState: part.state as string,
      toolInput: part.input,
      toolOutput: part.output,
      toolError: part.errorText as string,
    };
  }

  // Reasoning parts
  if (partType === 'reasoning') {
    return {
      type: 'reasoning',
      reasoning: part.text as string,
    };
  }

  // Text parts
  if (partType === 'text') {
    return {
      type: 'text',
      text: part.text as string,
    };
  }

  // Source URL parts
  if (partType === 'source-url') {
    return {
      type: 'source',
      sourceUrl: part.url as string,
      sourceTitle: part.title as string,
    };
  }

  // Data parts (documents, canvases)
  if (partType.startsWith('data-')) {
    return {
      type: partType,
      data: part.data,
    };
  }

  // Unknown parts - include raw data
  return {
    type: partType,
    data: part,
  };
}

/**
 * Convert messages to export format
 */
function exportMessages(messages: UIMessage[]): ExportedMessage[] {
  return messages.map((message) => ({
    id: message.id,
    role: message.role,
    // createdAt may not be available on all message types
    createdAt: new Date().toISOString(),
    parts: message.parts.map((part) => exportPart(part as Record<string, unknown>)),
  }));
}

/**
 * Count tool calls in messages
 */
function countToolCalls(messages: UIMessage[]): number {
  let count = 0;
  for (const message of messages) {
    for (const part of message.parts) {
      if ((part.type as string).startsWith('tool-')) {
        count++;
      }
    }
  }
  return count;
}

/**
 * Count reasoning parts in messages
 */
function countReasoningParts(messages: UIMessage[]): number {
  let count = 0;
  for (const message of messages) {
    for (const part of message.parts) {
      if (part.type === 'reasoning') {
        count++;
      }
    }
  }
  return count;
}

/**
 * Hook for exporting chat conversations for debugging
 *
 * Usage:
 * ```tsx
 * const { exportChat, downloadChat } = useChatExport(messages, {
 *   advisorId: 'ADV001',
 *   webSearchEnabled: true,
 * });
 *
 * // Get export object
 * const data = exportChat();
 *
 * // Download as JSON file
 * downloadChat('my-conversation.json');
 * ```
 */
export function useChatExport(
  messages: UIMessage[],
  options?: {
    advisorId?: string;
    webSearchEnabled?: boolean;
    thinkingLevel?: string;
  }
) {
  /**
   * Export chat to JSON object
   */
  const exportChat = useCallback((): ChatExport => {
    return {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      metadata: {
        advisorId: options?.advisorId,
        webSearchEnabled: options?.webSearchEnabled,
        thinkingLevel: options?.thinkingLevel,
        totalMessages: messages.length,
        totalToolCalls: countToolCalls(messages),
        totalReasoningParts: countReasoningParts(messages),
      },
      messages: exportMessages(messages),
    };
  }, [messages, options?.advisorId, options?.webSearchEnabled, options?.thinkingLevel]);

  /**
   * Download chat as JSON file
   */
  const downloadChat = useCallback((filename?: string) => {
    const data = exportChat();
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = filename || `chat-export-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [exportChat]);

  /**
   * Copy chat export to clipboard
   */
  const copyToClipboard = useCallback(async () => {
    const data = exportChat();
    const json = JSON.stringify(data, null, 2);
    await navigator.clipboard.writeText(json);
  }, [exportChat]);

  return {
    exportChat,
    downloadChat,
    copyToClipboard,
  };
}

export default useChatExport;
