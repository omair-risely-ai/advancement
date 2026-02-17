'use client';

import { useControllableState } from '@radix-ui/react-use-controllable-state';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import {
  BrainIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  CircleIcon,
  LoaderIcon,
  WrenchIcon,
  XCircleIcon,
} from 'lucide-react';
import type { ComponentProps } from 'react';
import { createContext, memo, useContext, useEffect, useState } from 'react';
import { Response } from './response';
import type { ChainOfThoughtStep, AggregatedSteps } from '@/lib/types';

// ============================================================================
// Context
// ============================================================================

type ChainOfThoughtContextValue = {
  isStreaming: boolean;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  steps: ChainOfThoughtStep[];
  status: AggregatedSteps['status'];
  activeStepIndex: number;
};

const ChainOfThoughtContext = createContext<ChainOfThoughtContextValue | null>(null);

const useChainOfThought = () => {
  const context = useContext(ChainOfThoughtContext);
  if (!context) {
    throw new Error('ChainOfThought components must be used within ChainOfThought');
  }
  return context;
};

// ============================================================================
// Main Component
// ============================================================================

export type ChainOfThoughtProps = ComponentProps<typeof Collapsible> & {
  steps: ChainOfThoughtStep[];
  isStreaming?: boolean;
  status?: AggregatedSteps['status'];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

const AUTO_CLOSE_DELAY = 1500;

export const ChainOfThought = memo(
  ({
    className,
    steps,
    isStreaming = false,
    status = 'complete',
    open,
    defaultOpen = false,
    onOpenChange,
    children,
    ...props
  }: ChainOfThoughtProps) => {
    const [isOpen, setIsOpen] = useControllableState({
      prop: open,
      defaultProp: defaultOpen,
      onChange: onOpenChange,
    });

    const [hasAutoClosedRef, setHasAutoClosedRef] = useState(false);

    // Calculate active step index
    const activeStepIndex = steps.findIndex(
      (step) =>
        (step.type === 'reasoning' && step.isStreaming) ||
        (step.type === 'tool' && step.state === 'input-available')
    );
    const effectiveActiveIndex = activeStepIndex >= 0 ? activeStepIndex : steps.length - 1;

    // Auto-open when streaming starts, auto-close when complete
    useEffect(() => {
      if (isStreaming && !isOpen) {
        setIsOpen(true);
      } else if (!isStreaming && isOpen && !defaultOpen && !hasAutoClosedRef && status === 'complete') {
        const timer = setTimeout(() => {
          setIsOpen(false);
          setHasAutoClosedRef(true);
        }, AUTO_CLOSE_DELAY);
        return () => clearTimeout(timer);
      }
    }, [isStreaming, isOpen, defaultOpen, setIsOpen, hasAutoClosedRef, status]);

    const handleOpenChange = (newOpen: boolean) => {
      setIsOpen(newOpen);
    };

    return (
      <ChainOfThoughtContext.Provider
        value={{
          isStreaming,
          isOpen,
          setIsOpen,
          steps,
          status,
          activeStepIndex: effectiveActiveIndex,
        }}
      >
        <Collapsible
          className={cn('not-prose mb-4', className)}
          onOpenChange={handleOpenChange}
          open={isOpen}
          {...props}
        >
          {children}
        </Collapsible>
      </ChainOfThoughtContext.Provider>
    );
  }
);

// ============================================================================
// Trigger
// ============================================================================

export type ChainOfThoughtTriggerProps = ComponentProps<typeof CollapsibleTrigger> & {
  title?: string;
};

export const ChainOfThoughtTrigger = memo(
  ({
    className,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    title = 'Chain of Thought',
    children,
    ...props
  }: ChainOfThoughtTriggerProps) => {
    const { isStreaming, isOpen, steps, status } = useChainOfThought();

    // Consumer-friendly status text (no tool counts or execution details)
    const statusText = () => {
      if (isStreaming || status === 'thinking') {
        return 'Thinking...';
      }
      if (status === 'error') {
        return 'Encountered an issue';
      }
      // Show "Thought process" when complete with reasoning, otherwise just "Done"
      if (steps.length > 0) {
        return 'Thought process';
      }
      return 'Done';
    };

    return (
      <CollapsibleTrigger
        className={cn(
          'flex items-center gap-2 text-muted-foreground text-sm hover:text-foreground transition-colors',
          className
        )}
        {...props}
      >
        {children ?? (
          <>
            <BrainIcon className="size-4" />
            <p>{statusText()}</p>
            <ChevronDownIcon
              className={cn(
                'size-4 text-muted-foreground transition-transform',
                isOpen ? 'rotate-180' : 'rotate-0'
              )}
            />
          </>
        )}
      </CollapsibleTrigger>
    );
  }
);

// ============================================================================
// Content
// ============================================================================

export type ChainOfThoughtContentProps = ComponentProps<typeof CollapsibleContent>;

export const ChainOfThoughtContent = memo(
  ({ className, children, ...props }: ChainOfThoughtContentProps) => (
    <CollapsibleContent
      className={cn(
        'mt-4',
        'data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-top-2 data-[state=open]:slide-in-from-top-2 text-popover-foreground outline-none data-[state=closed]:animate-out data-[state=open]:animate-in',
        className
      )}
      {...props}
    >
      {children}
    </CollapsibleContent>
  )
);

// ============================================================================
// Timeline
// ============================================================================

export type ChainOfThoughtTimelineProps = ComponentProps<'div'>;

export const ChainOfThoughtTimeline = ({ className, ...props }: ChainOfThoughtTimelineProps) => {
  const { steps, isStreaming } = useChainOfThought();

  if (steps.length === 0) {
    return null;
  }

  return (
    <div className={cn('flex flex-col gap-0', className)} {...props}>
      {steps.map((step, index) => (
        <ChainOfThoughtStepItem
          key={step.id}
          step={step}
          isLast={index === steps.length - 1}
          isMessageStreaming={isStreaming}
        />
      ))}
    </div>
  );
};

// ============================================================================
// Step Item
// ============================================================================

interface ChainOfThoughtStepItemProps {
  step: ChainOfThoughtStep;
  isLast: boolean;
  isMessageStreaming?: boolean;
}

const ChainOfThoughtStepItem = (
  { step, isLast, isMessageStreaming = false }: ChainOfThoughtStepItemProps
) => {
    // Determine step status for styling
    const getStepStatus = (): 'pending' | 'active' | 'complete' | 'error' => {
      if (step.type === 'tool') {
        if (step.state === 'output-error') return 'error';
        if (step.state === 'input-available') return 'active';
        if (step.state === 'output-available') return 'complete';
      }
      if (step.type === 'reasoning') {
        if (step.isStreaming) return 'active';
        return 'complete';
      }
      return 'complete';
    };

    const status = getStepStatus();

    // Get icon based on step type and status
    const getIcon = () => {
      // Status icons override type icons
      if (status === 'error') {
        return <XCircleIcon className="size-4 text-destructive" />;
      }
      if (status === 'active') {
        return <LoaderIcon className="size-4 text-blue-500 animate-spin" />;
      }
      if (status === 'complete') {
        return <CheckCircleIcon className="size-4 text-green-500" />;
      }

      // Type-based icons for pending
      if (step.type === 'reasoning') {
        return <BrainIcon className="size-4 text-muted-foreground" />;
      }
      if (step.type === 'tool') {
        return <WrenchIcon className="size-4 text-muted-foreground" />;
      }
      return <CircleIcon className="size-4 text-muted-foreground" />;
    };

    // Get step title
    const getTitle = () => {
      if (step.type === 'reasoning') {
        return 'Reasoning';
      }
      if (step.type === 'tool' && step.toolName) {
        // Convert camelCase to readable format
        return step.toolName
          .replace(/([A-Z])/g, ' $1')
          .replace(/^./, (str) => str.toUpperCase())
          .trim();
      }
      return 'Processing';
    };

    return (
      <div className="flex gap-3">
        {/* Timeline line and icon */}
        <div className="flex flex-col items-center">
          <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
            {getIcon()}
          </div>
          {!isLast && (
            <div
              className={cn(
                'w-0.5 flex-1 min-h-4',
                status === 'complete' ? 'bg-green-200 dark:bg-green-900' : 'bg-border'
              )}
            />
          )}
        </div>

        {/* Step content */}
        <div className={cn('flex-1 pb-4', isLast && 'pb-0')}>
          <div className="flex items-center gap-2 mb-1">
            <span
              className={cn(
                'text-sm font-medium',
                status === 'error' && 'text-destructive',
                status === 'active' && 'text-blue-500',
                status === 'complete' && 'text-foreground',
                status === 'pending' && 'text-muted-foreground'
              )}
            >
              {getTitle()}
            </span>
            {step.duration && (
              <span className="text-xs text-muted-foreground">
                ({step.duration}s)
              </span>
            )}
          </div>

          {/* Reasoning text content */}
          {step.type === 'reasoning' && step.text && (
            <div className="text-sm text-muted-foreground pl-0 border-l-2 border-muted ml-0 pl-3">
              <Response
                className="text-sm leading-relaxed"
                isStreaming={isMessageStreaming && step.isStreaming}
              >
                {step.text as string}
              </Response>
            </div>
          )}

          {/* Tool error text */}
          {step.type === 'tool' && step.state === 'output-error' && step.errorText && (
            <div className="text-sm text-destructive mt-1">
              {step.errorText as string}
            </div>
          )}

          {/* Tool output preview (optional - can be expanded) */}
          {step.type === 'tool' && step.state === 'output-available' && !!step.output && (
            <div className="text-xs text-muted-foreground mt-1 truncate max-w-md">
              Output available
            </div>
          )}
        </div>
      </div>
    );
};

// ============================================================================
// Display Names
// ============================================================================

ChainOfThought.displayName = 'ChainOfThought';
ChainOfThoughtTrigger.displayName = 'ChainOfThoughtTrigger';
ChainOfThoughtContent.displayName = 'ChainOfThoughtContent';
ChainOfThoughtTimeline.displayName = 'ChainOfThoughtTimeline';
ChainOfThoughtStepItem.displayName = 'ChainOfThoughtStepItem';
