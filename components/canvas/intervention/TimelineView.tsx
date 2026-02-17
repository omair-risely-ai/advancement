"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";
import type { Touchpoint, Escalation } from "@/lib/types";
import { TouchpointNode } from "./TouchpointNode";

interface TimelineViewProps {
  touchpoints: Touchpoint[];
  escalations: Escalation[];
  selectedTouchpointId?: string;
  onSelectTouchpoint: (touchpointId: string) => void;
  className?: string;
}

/**
 * Group touchpoints by date
 */
function groupTouchpointsByDate(touchpoints: Touchpoint[]): Map<string, Touchpoint[]> {
  const groups = new Map<string, Touchpoint[]>();

  // Sort by scheduled date
  const sorted = [...touchpoints].sort(
    (a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
  );

  for (const touchpoint of sorted) {
    const date = new Date(touchpoint.scheduledDate);
    const key = date.toISOString().split("T")[0];

    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(touchpoint);
  }

  return groups;
}

/**
 * Format date for group header
 */
function formatGroupDate(dateKey: string): string {
  const date = new Date(dateKey);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const isSameDay = (d1: Date, d2: Date) =>
    d1.toISOString().split("T")[0] === d2.toISOString().split("T")[0];

  if (isSameDay(date, today)) {
    return "Today";
  } else if (isSameDay(date, yesterday)) {
    return "Yesterday";
  } else if (isSameDay(date, tomorrow)) {
    return "Tomorrow";
  } else {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    }).format(date);
  }
}

/**
 * Check if a date is in the past
 */
function isPast(dateKey: string): boolean {
  const today = new Date().toISOString().split("T")[0];
  return dateKey < today;
}

/**
 * Timeline view showing all touchpoints grouped by date
 */
export function TimelineView({
  touchpoints,
  escalations,
  selectedTouchpointId,
  onSelectTouchpoint,
  className,
}: TimelineViewProps) {
  // Group touchpoints by date
  const groupedTouchpoints = useMemo(
    () => groupTouchpointsByDate(touchpoints),
    [touchpoints]
  );

  // Create a map of touchpointId -> escalation for quick lookup
  const escalationMap = useMemo(() => {
    const map = new Map<string, Escalation>();
    for (const escalation of escalations) {
      if (escalation.status !== "resolved") {
        map.set(escalation.touchpointId, escalation);
      }
    }
    return map;
  }, [escalations]);

  // Calculate stats
  const stats = useMemo(() => {
    const completed = touchpoints.filter((t) => t.status === "completed").length;
    const pending = touchpoints.filter(
      (t) => t.status === "pending" || t.status === "scheduled"
    ).length;
    const escalated = touchpoints.filter((t) => t.status === "escalated").length;
    const noResponse = touchpoints.filter((t) => t.status === "no_response").length;
    return { completed, pending, escalated, noResponse };
  }, [touchpoints]);

  if (touchpoints.length === 0) {
    return (
      <div className={cn("flex items-center justify-center py-12", className)}>
        <div className="text-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            No touchpoints scheduled yet
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col", className)}>
      {/* Stats Bar */}
      <div className="flex items-center gap-4 px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
        <StatItem label="Completed" value={stats.completed} color="emerald" />
        <StatItem label="Pending" value={stats.pending} color="blue" />
        <StatItem label="Escalated" value={stats.escalated} color="red" />
        <StatItem label="No Response" value={stats.noResponse} color="orange" />
      </div>

      {/* Timeline */}
      <div className="flex-1 overflow-auto p-4">
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-5 top-0 bottom-0 w-px bg-gray-200 dark:bg-gray-700" />

          {/* Date groups */}
          {Array.from(groupedTouchpoints.entries()).map(([dateKey, dateTouchpoints]) => (
            <div key={dateKey} className="relative mb-6 last:mb-0">
              {/* Date header */}
              <div className="flex items-center gap-3 mb-3">
                <div
                  className={cn(
                    "relative z-10 w-10 h-10 rounded-full flex items-center justify-center",
                    isPast(dateKey) ? "bg-gray-200 dark:bg-gray-700" : "bg-blue-500/20"
                  )}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className={cn(
                      "w-5 h-5",
                      isPast(dateKey) ? "text-gray-500 dark:text-gray-400" : "text-blue-500 dark:text-blue-400"
                    )}
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <span
                  className={cn(
                    "text-sm font-medium",
                    isPast(dateKey) ? "text-gray-500 dark:text-gray-400" : "text-gray-900 dark:text-gray-100"
                  )}
                >
                  {formatGroupDate(dateKey)}
                </span>
              </div>

              {/* Touchpoints for this date */}
              <div className="ml-12 space-y-2">
                {dateTouchpoints.map((touchpoint) => (
                  <TouchpointNode
                    key={touchpoint.id}
                    touchpoint={touchpoint}
                    isSelected={selectedTouchpointId === touchpoint.id}
                    hasEscalation={escalationMap.has(touchpoint.id)}
                    onClick={() => onSelectTouchpoint(touchpoint.id)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Stat item component
 */
function StatItem({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: "emerald" | "blue" | "red" | "orange";
}) {
  const colorStyles: Record<typeof color, string> = {
    emerald: "text-emerald-400",
    blue: "text-blue-400",
    red: "text-red-400",
    orange: "text-orange-400",
  };

  return (
    <div className="flex items-center gap-1.5">
      <span className={cn("text-lg font-semibold", colorStyles[color])}>
        {value}
      </span>
      <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
    </div>
  );
}

export default TimelineView;
