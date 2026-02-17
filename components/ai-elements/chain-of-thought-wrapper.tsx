'use client';

import {
  ChainOfThought,
  ChainOfThoughtTrigger,
  ChainOfThoughtContent,
  ChainOfThoughtTimeline,
} from './chain-of-thought';
import { aggregatePartsToSteps } from '@/lib/chat/aggregate-steps';

/**
 * Message part type (simplified for wrapper)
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

export interface ChainOfThoughtWrapperProps {
  messageId: string;
  parts: MessagePart[];
  status: 'streaming' | 'ready' | 'submitted' | 'error';
  className?: string;
}

/**
 * Wrapper component that aggregates message parts into ChainOfThought steps
 *
 * This component:
 * 1. Takes raw message parts (reasoning, tools, text)
 * 2. Aggregates them into a unified timeline using aggregatePartsToSteps
 * 3. Renders the ChainOfThought component with proper state
 */
export function ChainOfThoughtWrapper({
  messageId,
  parts,
  status,
  className,
}: ChainOfThoughtWrapperProps) {
  // Aggregate parts into steps - no memoization during streaming to ensure updates
  const aggregatedSteps = aggregatePartsToSteps(parts, status);

  // Don't render if no steps
  if (aggregatedSteps.steps.length === 0) {
    return null;
  }

  return (
    <ChainOfThought
      key={`cot-${messageId}`}
      steps={aggregatedSteps.steps}
      isStreaming={aggregatedSteps.isStreaming}
      status={aggregatedSteps.status}
      className={className}
    >
      <ChainOfThoughtTrigger />
      <ChainOfThoughtContent>
        <ChainOfThoughtTimeline />
      </ChainOfThoughtContent>
    </ChainOfThought>
  );
}

ChainOfThoughtWrapper.displayName = 'ChainOfThoughtWrapper';
