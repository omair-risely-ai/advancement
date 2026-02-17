"use client";

import { forwardRef, useRef, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";

interface HighlightedTextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'value'> {
  value: string;
}

/**
 * Escape HTML entities
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Highlight mentions in text
 * @mentions (students) -> blue
 * #mentions (files) -> yellow/amber
 */
function highlightMentions(text: string): string {
  // First escape HTML
  let result = escapeHtml(text);

  // Replace student mentions @[Name](id) with blue highlight
  result = result.replace(
    /@\[([^\]]+)\]\([^)]+\)/g,
    '<span class="mention-student">@$1</span>'
  );

  // Replace file mentions #[Name](id) with yellow highlight
  result = result.replace(
    /#\[([^\]]+)\]\([^)]+\)/g,
    '<span class="mention-file">#$1</span>'
  );

  // Preserve newlines
  result = result.replace(/\n/g, "<br>");

  // Add trailing space to ensure cursor positioning works
  if (result === "" || result.endsWith("<br>")) {
    result += "&nbsp;";
  }

  return result;
}

export const HighlightedTextarea = forwardRef<
  HTMLTextAreaElement,
  HighlightedTextareaProps
>(function HighlightedTextarea(
  { value, className, onChange, ...props },
  ref
) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const internalRef = useRef<HTMLTextAreaElement>(null);
  const textareaRef = (ref as React.RefObject<HTMLTextAreaElement>) || internalRef;

  // Sync scroll position between textarea and backdrop
  const handleScroll = useCallback(() => {
    if (textareaRef.current && backdropRef.current) {
      backdropRef.current.scrollTop = textareaRef.current.scrollTop;
      backdropRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  }, [textareaRef]);

  // Sync on value change
  useEffect(() => {
    handleScroll();
  }, [value, handleScroll]);

  const highlightedText = highlightMentions(value || "");

  return (
    <div className="relative w-full">
      {/* Backdrop with highlighted text - must match textarea padding/sizing exactly */}
      <div
        ref={backdropRef}
        className="absolute inset-0 pointer-events-none overflow-hidden whitespace-pre-wrap break-words p-3 text-sm leading-normal font-sans"
        style={{
          wordBreak: 'break-word',
          overflowWrap: 'break-word',
        }}
        aria-hidden="true"
      >
        <div
          dangerouslySetInnerHTML={{ __html: highlightedText }}
          className="highlighted-mentions"
        />
      </div>

      {/* Actual textarea - transparent text so backdrop shows through */}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={onChange}
        onScroll={handleScroll}
        className={cn(
          "relative w-full resize-none border-none p-3 text-sm leading-normal font-sans",
          "bg-transparent shadow-none outline-none ring-0 focus-visible:ring-0",
          "field-sizing-content min-h-[44px] max-h-[200px]",
          // Transparent text, visible caret
          "text-transparent caret-current",
          // Selection styling
          "selection:bg-blue-500/20",
          className
        )}
        style={{
          caretColor: 'currentColor',
          WebkitTextFillColor: 'transparent',
        }}
        {...props}
      />

      {/* Styles for highlighted mentions */}
      <style jsx global>{`
        .highlighted-mentions {
          color: var(--text-primary, #374151);
        }

        .dark .highlighted-mentions {
          color: var(--text-primary, #e5e5e5);
        }

        .mention-student {
          color: #3b82f6;
          font-weight: 500;
          background-color: rgba(59, 130, 246, 0.15);
          border-radius: 4px;
          padding: 0 4px;
        }

        .mention-file {
          color: #d97706;
          font-weight: 500;
          background-color: rgba(217, 119, 6, 0.15);
          border-radius: 4px;
          padding: 0 4px;
        }

        .dark .mention-student {
          color: #60a5fa;
          background-color: rgba(96, 165, 250, 0.2);
        }

        .dark .mention-file {
          color: #fbbf24;
          background-color: rgba(251, 191, 36, 0.2);
        }
      `}</style>
    </div>
  );
});
