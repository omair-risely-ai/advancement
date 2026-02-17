"use client";

import { cn } from "@/lib/utils";

type Sentiment = "positive" | "negative" | "neutral" | "warning";

interface SentimentBadgeProps {
  sentiment: Sentiment;
  className?: string;
}

/**
 * Get styling based on sentiment
 */
function getSentimentStyles(sentiment: Sentiment): {
  bg: string;
  text: string;
  border: string;
  icon: React.ReactNode;
} {
  switch (sentiment) {
    case "positive":
      return {
        bg: "bg-emerald-500/10",
        text: "text-emerald-400",
        border: "border-emerald-500/20",
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
          </svg>
        ),
      };
    case "negative":
      return {
        bg: "bg-red-500/10",
        text: "text-red-400",
        border: "border-red-500/20",
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
          </svg>
        ),
      };
    case "warning":
      return {
        bg: "bg-amber-500/10",
        text: "text-amber-400",
        border: "border-amber-500/20",
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
            <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 6a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 6zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
          </svg>
        ),
      };
    case "neutral":
    default:
      return {
        bg: "bg-gray-100 dark:bg-gray-800",
        text: "text-gray-500 dark:text-gray-400",
        border: "border-gray-200 dark:border-gray-700",
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
          </svg>
        ),
      };
  }
}

/**
 * Small sentiment indicator badge with icon
 */
export function SentimentBadge({ sentiment, className }: SentimentBadgeProps) {
  const styles = getSentimentStyles(sentiment);

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full p-1",
        styles.bg,
        styles.text,
        className
      )}
      title={sentiment.charAt(0).toUpperCase() + sentiment.slice(1)}
    >
      {styles.icon}
    </span>
  );
}

/**
 * Larger sentiment indicator with optional label
 */
export function SentimentIndicator({
  sentiment,
  label,
  className,
}: SentimentBadgeProps & { label?: string }) {
  const styles = getSentimentStyles(sentiment);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium",
        styles.bg,
        styles.text,
        styles.border,
        className
      )}
    >
      {styles.icon}
      {label || sentiment.charAt(0).toUpperCase() + sentiment.slice(1)}
    </span>
  );
}

export default SentimentBadge;
