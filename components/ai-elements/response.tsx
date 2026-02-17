'use client';

import { cn } from '@/lib/utils';
import { type ComponentProps, memo } from 'react';
import { Streamdown } from 'streamdown';

type ResponseProps = ComponentProps<typeof Streamdown> & {
  /** Set to true when content is actively streaming */
  isStreaming?: boolean;
};

export const Response = memo(
  ({ className, isStreaming = false, children, ...props }: ResponseProps) => (
    <Streamdown
      className={cn(
        'size-full [&>*:first-child]:mt-0 [&>*:last-child]:mb-0',
        className
      )}
      mode={isStreaming ? 'streaming' : 'static'}
      parseIncompleteMarkdown={isStreaming}
      {...props}
    >
      {children}
    </Streamdown>
  ),
  (prevProps, nextProps) => {
    // Always re-render during streaming to show content updates
    if (prevProps.isStreaming || nextProps.isStreaming) {
      return false;
    }
    // When not streaming, only re-render if children changed
    return prevProps.children === nextProps.children;
  }
);

Response.displayName = 'Response';
