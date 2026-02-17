"use client";

import { cn } from "@/lib/utils";
import type { Escalation } from "@/lib/types";

interface EscalationBannerProps {
  escalation: Escalation;
  onAcknowledge?: (escalationId: string) => void;
  onResolve?: (escalationId: string) => void;
  className?: string;
}

/**
 * Format time since escalation
 */
function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 0) {
    return `${diffDays}d ago`;
  } else if (diffHours > 0) {
    return `${diffHours}h ago`;
  } else {
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    return `${diffMinutes}m ago`;
  }
}

/**
 * Alert banner for escalated touchpoints
 */
export function EscalationBanner({
  escalation,
  onAcknowledge,
  onResolve,
  className,
}: EscalationBannerProps) {
  const isPending = escalation.status === "pending";
  const isAcknowledged = escalation.status === "acknowledged";

  return (
    <div
      className={cn(
        "rounded-lg border p-3",
        isPending
          ? "bg-red-500/10 border-red-500/30"
          : isAcknowledged
          ? "bg-amber-500/10 border-amber-500/30"
          : "bg-emerald-500/10 border-emerald-500/30",
        className
      )}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div
          className={cn(
            "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
            isPending
              ? "bg-red-500/20"
              : isAcknowledged
              ? "bg-amber-500/20"
              : "bg-emerald-500/20"
          )}
        >
          {isPending ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-4 h-4 text-red-400"
            >
              <path
                fillRule="evenodd"
                d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z"
                clipRule="evenodd"
              />
            </svg>
          ) : isAcknowledged ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-4 h-4 text-amber-400"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z"
                clipRule="evenodd"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-4 h-4 text-emerald-400"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
                clipRule="evenodd"
              />
            </svg>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "text-xs font-medium uppercase tracking-wide",
                isPending
                  ? "text-red-400"
                  : isAcknowledged
                  ? "text-amber-400"
                  : "text-emerald-400"
              )}
            >
              {isPending
                ? "Escalation Pending"
                : isAcknowledged
                ? "Escalation Acknowledged"
                : "Escalation Resolved"}
            </span>
            <span className="text-xs text-gray-400 dark:text-gray-500">
              {getTimeAgo(escalation.triggeredAt)}
            </span>
          </div>
          <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">{escalation.reason}</p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {isPending && onAcknowledge && (
            <button
              type="button"
              onClick={() => onAcknowledge(escalation.id)}
              className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 px-2.5 py-1 text-xs font-medium text-amber-300 hover:bg-amber-500/30 transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="w-3.5 h-3.5"
              >
                <path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" />
                <path
                  fillRule="evenodd"
                  d="M.664 10.59a1.651 1.651 0 010-1.186A10.004 10.004 0 0110 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0110 17c-4.257 0-7.893-2.66-9.336-6.41zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
                  clipRule="evenodd"
                />
              </svg>
              Acknowledge
            </button>
          )}
          {(isPending || isAcknowledged) && onResolve && (
            <button
              type="button"
              onClick={() => onResolve(escalation.id)}
              className="inline-flex items-center gap-1 rounded-md bg-emerald-500/20 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/30 transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="w-3.5 h-3.5"
              >
                <path
                  fillRule="evenodd"
                  d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                  clipRule="evenodd"
                />
              </svg>
              Resolve
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Compact escalation count badge
 */
export function EscalationCount({
  count,
  status,
  className,
}: {
  count: number;
  status: "pending" | "acknowledged" | "resolved";
  className?: string;
}) {
  if (count === 0) return null;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
        status === "pending"
          ? "bg-red-500/20 text-red-300"
          : status === "acknowledged"
          ? "bg-amber-500/20 text-amber-300"
          : "bg-emerald-500/20 text-emerald-300",
        className
      )}
    >
      {count} {status}
    </span>
  );
}

export default EscalationBanner;
