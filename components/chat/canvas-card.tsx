"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useSharedChatContext } from "../chat-provider";
import type { CanvasType } from "@/lib/types";

type CanvasCardProps = {
  title: string;
  id: string;
  canvasType: CanvasType;
  status?: "processing" | "ready" | "editing" | "error";
};

/**
 * Get icon for canvas type
 */
function CanvasTypeIcon({ type, className }: { type: CanvasType; className?: string }) {
  switch (type) {
    case "scribe":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
          <path fillRule="evenodd" d="M4.5 2A1.5 1.5 0 003 3.5v13A1.5 1.5 0 004.5 18h11a1.5 1.5 0 001.5-1.5V7.621a1.5 1.5 0 00-.44-1.06l-4.12-4.122A1.5 1.5 0 0011.378 2H4.5zm2.25 8.5a.75.75 0 000 1.5h6.5a.75.75 0 000-1.5h-6.5zm0 3a.75.75 0 000 1.5h6.5a.75.75 0 000-1.5h-6.5z" clipRule="evenodd" />
        </svg>
      );
    case "comparison":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
          <path d="M1 4.25a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0119 4.25v11.5A2.25 2.25 0 0116.75 18H3.25A2.25 2.25 0 011 15.75V4.25zM3.25 3.5a.75.75 0 00-.75.75v11.5c0 .414.336.75.75.75h6v-13h-6zm7.5 13h6a.75.75 0 00.75-.75V4.25a.75.75 0 00-.75-.75h-6v13z" />
        </svg>
      );
    case "degree-planning":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
          <path fillRule="evenodd" d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75z" clipRule="evenodd" />
        </svg>
      );
    case "intervention":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
          <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
        </svg>
      );
    case "gpa-recovery":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
          <path fillRule="evenodd" d="M12.577 4.878a.75.75 0 01.919-.53l4.78 1.281a.75.75 0 01.531.919l-1.281 4.78a.75.75 0 01-1.449-.387l.81-3.022a19.407 19.407 0 00-5.594 5.203.75.75 0 01-1.139.093L7 10.06l-4.72 4.72a.75.75 0 01-1.06-1.061l5.25-5.25a.75.75 0 011.06 0l3.074 3.073a20.923 20.923 0 015.545-4.931l-3.042-.815a.75.75 0 01-.53-.919z" clipRule="evenodd" />
        </svg>
      );
    case "progress-audit":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
        </svg>
      );
  }
}

/**
 * Get badge color for canvas type
 */
function getCanvasTypeColor(type: CanvasType): string {
  const colors: Record<CanvasType, string> = {
    scribe: "bg-emerald-500/20 text-emerald-300",
    comparison: "bg-violet-500/20 text-violet-300",
    "degree-planning": "bg-sky-500/20 text-sky-300",
    intervention: "bg-rose-500/20 text-rose-300",
    "gpa-recovery": "bg-amber-500/20 text-amber-300",
    "progress-audit": "bg-teal-500/20 text-teal-300",
  };
  return colors[type] || "bg-[var(--surface)] text-[var(--text-secondary)]";
}

/**
 * Get label for canvas type
 */
function getCanvasTypeLabel(type: CanvasType): string {
  const labels: Record<CanvasType, string> = {
    scribe: "Meeting Notes",
    comparison: "Comparison",
    "degree-planning": "Degree Plan",
    intervention: "Intervention",
    "gpa-recovery": "GPA Recovery Plan",
    "progress-audit": "Progress Audit",
  };
  return labels[type] || "Canvas";
}

const CanvasCard: React.FC<CanvasCardProps> = ({ title, id, canvasType, status }) => {
  const { setOpenedCanvasId, openedCanvasId } = useSharedChatContext();
  const isActive = openedCanvasId === id;

  const handleActivate = React.useCallback(() => {
    setOpenedCanvasId(id);
  }, [id, setOpenedCanvasId]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleActivate();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={isActive}
      onClick={handleActivate}
      onKeyDown={onKeyDown}
      className={cn(
        "group relative overflow-hidden rounded-xl border backdrop-blur-sm",
        "transition-all duration-300 ease-out",
        "hover:shadow-lg hover:-translate-y-0.5",
        "border-[var(--stroke)] hover:border-[var(--border-secondary)]",
        isActive ? "ring-2 ring-[var(--stroke)] border-[var(--border-secondary)]" : "ring-0"
      )}
      style={{ background: 'var(--white)' }}
    >
      {/* subtle gradient shimmer on hover */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 opacity-0",
          "bg-gradient-to-r from-transparent via-[var(--surface)] to-transparent",
          "translate-x-[-60%] group-hover:translate-x-[60%]",
          "transition-transform duration-700 ease-out group-hover:opacity-100"
        )}
      />

      {/* content */}
      <div className="relative p-4 sm:p-5">
        <div className="flex items-start gap-3">
          {/* Canvas Type Icon */}
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
              getCanvasTypeColor(canvasType)
            )}
          >
            <CanvasTypeIcon type={canvasType} className="h-4 w-4" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3
                className="text-sm sm:text-base font-medium truncate"
                style={{ color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)' }}
                title={title}
              >
                {title ?? "Untitled Canvas"}
              </h3>
              {status && (
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px]"
                  style={{ background: 'var(--surface)', color: 'var(--text-secondary)' }}
                  aria-label={`status: ${status}`}
                >
                  {status === "ready" ? (
                    <svg
                      className="h-3 w-3"
                      style={{ color: 'var(--text-secondary)' }}
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <path
                        d="M20 6L9 17l-5-5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : status === "editing" ? (
                    <svg
                      className="h-3 w-3 text-amber-400"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <path
                        d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    <span className="relative inline-flex h-1.5 w-1.5">
                      <span
                        className={cn(
                          "absolute inline-flex h-full w-full rounded-full opacity-75",
                          status === "processing" ? "animate-ping" : ""
                        )}
                        style={{ background: 'var(--text-tertiary)' }}
                      />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ background: 'var(--text-secondary)' }} />
                    </span>
                  )}
                  <span className="capitalize">
                    {status === "processing"
                      ? "Loading"
                      : status === "editing"
                      ? "Editing"
                      : status === "error"
                      ? "Error"
                      : "Ready"}
                  </span>
                </span>
              )}
            </div>
            {/* Canvas type label */}
            <p className="mt-0.5 text-xs" style={{ color: 'var(--text-tertiary)' }}>
              {getCanvasTypeLabel(canvasType)}
            </p>
          </div>

          {/* Chevron */}
          <svg
            className="mt-0.5 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
            style={{ color: 'var(--text-tertiary)' }}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M9 5l7 7-7 7"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* active underline accent */}
      <div
        aria-hidden
        className={cn(
          "absolute inset-x-0 bottom-0 h-px",
          "transition-colors"
        )}
        style={{ background: isActive ? 'var(--stroke)' : 'transparent' }}
      />
    </div>
  );
};

export default CanvasCard;
