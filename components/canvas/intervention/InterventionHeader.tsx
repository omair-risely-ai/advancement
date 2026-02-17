"use client";

import { cn } from "@/lib/utils";
import type { InterventionCanvasData } from "@/lib/types";

interface InterventionHeaderProps {
  data: InterventionCanvasData;
  onExport?: () => void;
  className?: string;
}

/**
 * Get risk level badge styling
 */
function getRiskLevelStyle(level: InterventionCanvasData["riskLevel"]): {
  bg: string;
  text: string;
  border: string;
  label: string;
} {
  switch (level) {
    case "critical":
      return {
        bg: "bg-red-500/20",
        text: "text-red-300",
        border: "border-red-500/30",
        label: "Critical Risk",
      };
    case "high":
      return {
        bg: "bg-orange-500/20",
        text: "text-orange-300",
        border: "border-orange-500/30",
        label: "High Risk",
      };
    case "medium":
      return {
        bg: "bg-amber-500/20",
        text: "text-amber-300",
        border: "border-amber-500/30",
        label: "Medium Risk",
      };
    case "low":
      return {
        bg: "bg-emerald-500/20",
        text: "text-emerald-300",
        border: "border-emerald-500/30",
        label: "Low Risk",
      };
  }
}

/**
 * Get case status styling
 */
function getStatusStyle(status: InterventionCanvasData["status"]): {
  bg: string;
  text: string;
  label: string;
} {
  switch (status) {
    case "planned":
      return {
        bg: "bg-blue-500/20",
        text: "text-blue-300",
        label: "Planned",
      };
    case "in_progress":
      return {
        bg: "bg-violet-500/20",
        text: "text-violet-300",
        label: "In Progress",
      };
    case "waiting":
      return {
        bg: "bg-amber-500/20",
        text: "text-amber-300",
        label: "Waiting",
      };
    case "escalated":
      return {
        bg: "bg-red-500/20",
        text: "text-red-300",
        label: "Escalated",
      };
    case "resolved":
      return {
        bg: "bg-emerald-500/20",
        text: "text-emerald-300",
        label: "Resolved",
      };
  }
}

/**
 * Format date for display
 */
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

/**
 * Header component for intervention canvas
 * Shows student info, risk level, status, and case owner
 */
export function InterventionHeader({
  data,
  onExport,
  className,
}: InterventionHeaderProps) {
  const riskStyle = getRiskLevelStyle(data.riskLevel);
  const statusStyle = getStatusStyle(data.status);

  // Calculate escalation count
  const pendingEscalations = data.escalations.filter(
    (e) => e.status === "pending"
  ).length;

  return (
    <div
      className={cn(
        "flex flex-col gap-4 p-4 border-b border-gray-200 dark:border-gray-700",
        className
      )}
    >
      {/* Top row: Student info and export button */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          {/* Student name and ID */}
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {data.student.name}
            </h2>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              #{data.student.id}
            </span>
          </div>

          {/* Student details */}
          <div className="mt-1 flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
            <span>{data.student.major}</span>
            <span className="text-gray-300 dark:text-gray-600">•</span>
            <span>{data.student.classYear}</span>
          </div>
        </div>

        {/* Export button */}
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

      {/* Bottom row: Status badges and case info */}
      <div className="flex items-center justify-between gap-4">
        {/* Status badges */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Risk Level */}
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
              riskStyle.bg,
              riskStyle.text,
              riskStyle.border
            )}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-3.5 h-3.5"
            >
              <path
                fillRule="evenodd"
                d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z"
                clipRule="evenodd"
              />
            </svg>
            {riskStyle.label}
          </span>

          {/* Case Status */}
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
              statusStyle.bg,
              statusStyle.text
            )}
          >
            {statusStyle.label}
          </span>

          {/* Escalation Count */}
          {pendingEscalations > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2.5 py-1 text-xs font-medium text-red-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
              </span>
              {pendingEscalations} Escalation{pendingEscalations > 1 ? "s" : ""}
            </span>
          )}
        </div>

        {/* Case metadata */}
        <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
          <span>Case #{data.caseId}</span>
          <span className="text-gray-300 dark:text-gray-600">•</span>
          <span>Created {formatDate(data.createdAt)}</span>
        </div>
      </div>

      {/* Case Owner */}
      <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
        <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-4 h-4 text-gray-500 dark:text-gray-400"
          >
            <path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z" />
          </svg>
        </div>
        <div className="flex-1">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            Case Owner
          </p>
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {data.owner.name}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{data.owner.role}</p>
        </div>
      </div>
    </div>
  );
}

export default InterventionHeader;
