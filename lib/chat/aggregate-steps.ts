import type { ChainOfThoughtStep, AggregatedSteps } from '@/lib/types';

/**
 * Message part type (simplified for aggregation)
 */
interface MessagePart {
  type: string;
  text?: string;
  state?: string;
  input?: unknown;
  output?: unknown;
  errorText?: string;
  [key: string]: unknown;
}

/**
 * Check if a message part is a tool part
 */
function isToolPart(part: MessagePart): boolean {
  return part.type.startsWith('tool-');
}

/**
 * Get tool name from part type
 */
function getToolNameFromPart(partType: string): string {
  return partType.replace('tool-', '');
}

/**
 * Determine overall status from steps and streaming state
 */
function determineOverallStatus(
  steps: ChainOfThoughtStep[],
  status: string
): AggregatedSteps['status'] {
  // Check for errors
  const hasErrors = steps.some(
    s => s.type === 'tool' && s.state === 'output-error'
  );
  if (hasErrors) return 'error';

  // Check for pending tools
  const hasPendingTools = steps.some(
    s => s.type === 'tool' && s.state === 'input-available'
  );
  if (hasPendingTools) return 'executing';

  // Check if still streaming
  if (status === 'streaming') return 'thinking';

  return 'complete';
}

/**
 * Aggregate message parts into ChainOfThought steps
 *
 * Converts reasoning parts into a unified timeline for display.
 * Tool parts are intentionally hidden from users for a cleaner
 * consumer-grade chat experience (like Claude/ChatGPT/Gemini).
 */
export function aggregatePartsToSteps(
  parts: MessagePart[],
  status: string
): AggregatedSteps {
  const steps: ChainOfThoughtStep[] = [];
  let timestamp = 0;

  // Track if any tools are still executing (for status calculation)
  let hasExecutingTools = false;
  let hasToolErrors = false;

  for (const part of parts) {
    // Check part-specific streaming state (AI SDK v5: each part has state)
    const isPartStreaming = part.state === 'streaming' || (status === 'streaming' && part.state === undefined);

    // Handle reasoning parts - these ARE shown to users
    if (part.type === 'reasoning' && part.text) {
      steps.push({
        id: `reasoning-${timestamp}`,
        type: 'reasoning',
        text: part.text,
        timestamp: timestamp++,
        isStreaming: isPartStreaming,
      });
    }
    // Track tool status but DON'T add to visible steps
    // This keeps the "Thinking..." state accurate while hiding tool machinery
    else if (isToolPart(part)) {
      if (part.state === 'input-available') {
        hasExecutingTools = true;
      }
      if (part.state === 'output-error') {
        hasToolErrors = true;
      }
    }
  }

  // Determine status based on both visible steps and hidden tool execution
  let overallStatus: AggregatedSteps['status'] = 'complete';
  if (hasToolErrors) {
    overallStatus = 'error';
  } else if (hasExecutingTools || status === 'streaming') {
    overallStatus = 'thinking';
  }

  return {
    steps,
    isStreaming: status === 'streaming' || hasExecutingTools,
    status: overallStatus,
  };
}

/**
 * Get the active step index (last active or pending step)
 */
export function getActiveStepIndex(steps: ChainOfThoughtStep[]): number {
  // Find the last step that is still in progress
  for (let i = steps.length - 1; i >= 0; i--) {
    const step = steps[i];
    if (step.type === 'reasoning' && step.isStreaming) {
      return i;
    }
    if (step.type === 'tool' && step.state === 'input-available') {
      return i;
    }
  }
  // Return the last step if none are active
  return Math.max(0, steps.length - 1);
}

/**
 * Calculate total duration from steps
 */
export function calculateTotalDuration(steps: ChainOfThoughtStep[]): number {
  return steps.reduce((total, step) => {
    return total + (step.duration || 0);
  }, 0);
}
