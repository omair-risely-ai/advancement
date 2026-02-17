'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ArrowDownIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { useCallback, useEffect, useRef } from 'react';
import { StickToBottom, useStickToBottomContext } from 'use-stick-to-bottom';

export type ConversationProps = ComponentProps<typeof StickToBottom>;

export const Conversation = ({ className, ...props }: ConversationProps) => (
  <StickToBottom
    className={cn('relative flex-1 overflow-y-auto', className)}
    initial="smooth"
    resize="smooth"
    role="log"
    {...props}
  />
);

/**
 * Hook to programmatically scroll to bottom - useful for streaming
 */
export const useScrollToBottom = () => {
  const context = useStickToBottomContext();
  return context;
};

/**
 * Component that auto-scrolls during streaming based on content changes
 *
 * Watches the actual message content length and triggers scroll when:
 * 1. Streaming starts (transition from not-streaming to streaming)
 * 2. Content grows during streaming (text or reasoning)
 *
 * Respects user intent: if user scrolls up, stops auto-scrolling for that session.
 */
export const ConversationAutoScroller = ({
  isStreaming,
  contentLength = 0,
}: {
  isStreaming: boolean;
  contentLength?: number;
}) => {
  const { scrollToBottom, isAtBottom } = useStickToBottomContext();
  const wasStreamingRef = useRef(false);
  const prevContentLengthRef = useRef(0);
  const userScrolledAwayRef = useRef(false);

  // Track if user manually scrolled away during this streaming session
  useEffect(() => {
    if (!isStreaming) {
      // Reset when streaming ends
      userScrolledAwayRef.current = false;
      prevContentLengthRef.current = 0;
      return;
    }

    // If we were at bottom and now we're not, user scrolled away
    if (!isAtBottom && prevContentLengthRef.current > 0) {
      userScrolledAwayRef.current = true;
    }
  }, [isStreaming, isAtBottom]);

  // Scroll on streaming start or content growth
  useEffect(() => {
    // Don't scroll if user explicitly scrolled away
    if (userScrolledAwayRef.current) {
      return;
    }

    const streamingJustStarted = isStreaming && !wasStreamingRef.current;
    const contentGrew = contentLength > prevContentLengthRef.current;

    if (streamingJustStarted || (isStreaming && contentGrew)) {
      scrollToBottom();
    }

    wasStreamingRef.current = isStreaming;
    prevContentLengthRef.current = contentLength;
  }, [isStreaming, contentLength, scrollToBottom]);

  return null;
};

export type ConversationContentProps = ComponentProps<
  typeof StickToBottom.Content
>;

export const ConversationContent = ({
  className,
  ...props
}: ConversationContentProps) => (
  <StickToBottom.Content className={cn('p-4', className)} {...props} />
);

export type ConversationScrollButtonProps = ComponentProps<typeof Button>;

export const ConversationScrollButton = ({
  className,
  ...props
}: ConversationScrollButtonProps) => {
  const { isAtBottom, scrollToBottom } = useStickToBottomContext();

  const handleScrollToBottom = useCallback(() => {
    scrollToBottom();
  }, [scrollToBottom]);

  return (
    !isAtBottom && (
      <Button
        className={cn(
          'absolute bottom-4 left-[50%] translate-x-[-50%] rounded-full',
          className
        )}
        onClick={handleScrollToBottom}
        size="icon"
        type="button"
        variant="outline"
        {...props}
      >
        <ArrowDownIcon className="size-4" />
      </Button>
    )
  );
};
