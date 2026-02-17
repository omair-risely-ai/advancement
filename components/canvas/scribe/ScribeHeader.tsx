"use client";

import { cn } from "@/lib/utils";
import type { ScribeCanvasData } from "@/lib/types";

interface ScribeHeaderProps {
  data: ScribeCanvasData;
  onExport?: () => void;
  onStatusChange?: (status: ScribeCanvasData["status"]) => void;
  className?: string;
}

/**
 * Get meeting type styling
 */
function getMeetingTypeStyle(type: ScribeCanvasData["meetingType"]): {
  bg: string;
  text: string;
  label: string;
} {
  switch (type) {
    case "scheduled":
      return {
        bg: "bg-blue-500/20",
        text: "text-blue-300",
        label: "Scheduled",
      };
    case "drop_in":
      return {
        bg: "bg-amber-500/20",
        text: "text-amber-300",
        label: "Drop-in",
      };
    case "virtual":
      return {
        bg: "bg-violet-500/20",
        text: "text-violet-300",
        label: "Virtual",
      };
  }
}

/**
 * Get status styling
 */
function getStatusStyle(status: ScribeCanvasData["status"]): {
  bg: string;
  text: string;
  label: string;
} {
  switch (status) {
    case "draft":
      return {
        bg: "bg-gray-200 dark:bg-gray-700",
        text: "text-gray-600 dark:text-gray-400",
        label: "Draft",
      };
    case "in_progress":
      return {
        bg: "bg-amber-500/20",
        text: "text-amber-300",
        label: "In Progress",
      };
    case "completed":
      return {
        bg: "bg-emerald-500/20",
        text: "text-emerald-300",
        label: "Completed",
      };
  }
}

/**
 * Format date for display
 */
function formatMeetingDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

/**
 * Header component for scribe canvas
 * Shows meeting info, participants, and status
 */
export function ScribeHeader({
  data,
  onExport,
  onStatusChange,
  className,
}: ScribeHeaderProps) {
  const meetingTypeStyle = getMeetingTypeStyle(data.meetingType);
  const statusStyle = getStatusStyle(data.status);

  return (
    <div
      className={cn(
        "flex flex-col gap-4 p-4 border-b border-gray-200 dark:border-gray-700",
        className
      )}
    >
      {/* Top row: Meeting info and export */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          {/* Meeting ID and Type */}
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Meeting #{data.meetingId}
            </span>
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium",
                meetingTypeStyle.bg,
                meetingTypeStyle.text
              )}
            >
              {meetingTypeStyle.label}
            </span>
          </div>

          {/* Date */}
          <p className="text-lg font-medium text-gray-900 dark:text-gray-100">
            {formatMeetingDate(data.meetingDate)}
          </p>
        </div>

        {/* Export and Status */}
        <div className="flex items-center gap-2">
          {onStatusChange && (
            <select
              value={data.status}
              onChange={(e) =>
                onStatusChange(e.target.value as ScribeCanvasData["status"])
              }
              className={cn(
                "rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-2.5 py-1.5 text-xs font-medium focus:border-gray-300 dark:focus:border-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:focus:ring-gray-700",
                statusStyle.text
              )}
            >
              <option value="draft">Draft</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          )}
          {onExport && (
            <button
              type="button"
              onClick={onExport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="w-4 h-4"
              >
                <path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.235a.75.75 0 10-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.129V2.75z" />
                <path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" />
              </svg>
              Export
            </button>
          )}
        </div>
      </div>

      {/* Participants */}
      <div className="flex items-center gap-6">
        {/* Student */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-4 h-4 text-blue-500 dark:text-blue-300"
            >
              <path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z" />
            </svg>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Student</p>
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {data.student.name}
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="h-8 w-px bg-gray-200 dark:bg-gray-700" />

        {/* Advisor */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-4 h-4 text-emerald-500 dark:text-emerald-300"
            >
              <path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z" />
            </svg>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Advisor</p>
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {data.advisor.name}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ScribeHeader;
