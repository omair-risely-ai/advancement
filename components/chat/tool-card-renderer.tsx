'use client';

import React from 'react';
import { getToolLoadingText, renderToolCard, hasCardMapping } from '@/lib/tools/tool-card-mapping';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Tool part states from AI SDK v5
 */
type ToolPartState = 'input-available' | 'output-available' | 'output-error';

interface ToolCardRendererProps {
  toolName: string;
  state: ToolPartState;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  input?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  output?: any;
  errorText?: string;
  className?: string;
}

/**
 * Renders tool results as composable UI cards
 *
 * Follows AI SDK v5 patterns for generative UI:
 * - input-available: Show loading state
 * - output-available: Render the appropriate card component
 * - output-error: Show error message
 */
export const ToolCardRenderer: React.FC<ToolCardRendererProps> = ({
  toolName,
  state,
  input,
  output,
  errorText,
  className,
}) => {
  // Loading state
  if (state === 'input-available') {
    return (
      <div
        className={cn(
          'flex items-center gap-2 p-3 rounded-lg border animate-pulse',
          className
        )}
        style={{
          background: 'var(--surface-secondary, #f5f5f5)',
          borderColor: 'var(--stroke, #e5e5e5)',
        }}
      >
        <Loader2 className="h-4 w-4 animate-spin" style={{ color: 'var(--text-secondary)' }} />
        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {getToolLoadingText(toolName)}
        </span>
        {input && (
          <span className="text-xs ml-auto" style={{ color: 'var(--text-tertiary)' }}>
            {formatInputPreview(input)}
          </span>
        )}
      </div>
    );
  }

  // Error state
  if (state === 'output-error') {
    return (
      <div
        className={cn(
          'p-3 rounded-lg border',
          className
        )}
        style={{
          background: 'var(--error-bg, #fef2f2)',
          borderColor: 'var(--error, #ef4444)',
        }}
      >
        <div className="flex items-start gap-2">
          <span className="text-red-500">⚠️</span>
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--error)' }}>
              Error executing {formatToolName(toolName)}
            </p>
            {errorText && (
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                {errorText}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Output available - render the card
  if (state === 'output-available' && output) {
    // Check if we have a custom card mapping
    if (hasCardMapping(toolName)) {
      return (
        <div className={cn('tool-card-output w-[75%] min-w-[75%] flex-none', className)}>
          {renderToolCard(toolName, output)}
        </div>
      );
    }

    // Fallback for tools without card mapping
    return (
      <div
        className={cn(
          'p-3 rounded-lg border overflow-hidden',
          className
        )}
        style={{
          background: 'var(--surface-primary, #ffffff)',
          borderColor: 'var(--stroke, #e5e5e5)',
        }}
      >
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
            {formatToolName(toolName)}
          </span>
        </div>
        <pre className="text-xs overflow-auto max-h-48 p-2 rounded bg-gray-50">
          {JSON.stringify(output, null, 2)}
        </pre>
      </div>
    );
  }

  return null;
};

/**
 * Format tool name for display
 */
function formatToolName(toolName: string): string {
  return toolName
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}

/**
 * Format input parameters for preview
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function formatInputPreview(input: any): string {
  if (!input) return '';

  // Show student_id if present
  if (input.student_id) {
    return `Student: ${input.student_id}`;
  }

  // Show first key-value pair
  const keys = Object.keys(input);
  if (keys.length > 0) {
    const firstKey = keys[0];
    const value = input[firstKey];
    if (typeof value === 'string' || typeof value === 'number') {
      return `${firstKey}: ${value}`;
    }
  }

  return '';
}

export default ToolCardRenderer;
