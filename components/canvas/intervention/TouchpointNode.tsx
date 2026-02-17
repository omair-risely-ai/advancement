"use client";

import { cn } from "@/lib/utils";
import type { Touchpoint } from "@/lib/types";

interface TouchpointNodeProps {
  touchpoint: Touchpoint;
  isSelected?: boolean;
  hasEscalation?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * Get icon for touchpoint type
 */
function TouchpointTypeIcon({
  type,
  className,
}: {
  type: Touchpoint["type"];
  className?: string;
}) {
  switch (type) {
    case "meeting":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
          <path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z" />
        </svg>
      );
    case "email":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
          <path d="M3 4a2 2 0 00-2 2v1.161l8.441 4.221a1.25 1.25 0 001.118 0L19 7.162V6a2 2 0 00-2-2H3z" />
          <path d="M19 8.839l-7.77 3.885a2.75 2.75 0 01-2.46 0L1 8.839V14a2 2 0 002 2h14a2 2 0 002-2V8.839z" />
        </svg>
      );
    case "referral":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
          <path d="M12.232 4.232a2.5 2.5 0 013.536 3.536l-1.225 1.224a.75.75 0 001.061 1.06l1.224-1.224a4 4 0 00-5.656-5.656l-3 3a4 4 0 00.225 5.865.75.75 0 00.977-1.138 2.5 2.5 0 01-.142-3.667l3-3z" />
          <path d="M11.603 7.963a.75.75 0 00-.977 1.138 2.5 2.5 0 01.142 3.667l-3 3a2.5 2.5 0 01-3.536-3.536l1.225-1.224a.75.75 0 00-1.061-1.06l-1.224 1.224a4 4 0 105.656 5.656l3-3a4 4 0 00-.225-5.865z" />
        </svg>
      );
    case "call":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
          <path fillRule="evenodd" d="M2 3.5A1.5 1.5 0 013.5 2h1.148a1.5 1.5 0 011.465 1.175l.716 3.223a1.5 1.5 0 01-1.052 1.767l-.933.267c-.41.117-.643.555-.48.95a11.542 11.542 0 006.254 6.254c.395.163.833-.07.95-.48l.267-.933a1.5 1.5 0 011.767-1.052l3.223.716A1.5 1.5 0 0118 15.352V16.5a1.5 1.5 0 01-1.5 1.5H15c-1.149 0-2.263-.15-3.326-.43A13.022 13.022 0 012.43 8.326 13.019 13.019 0 012 5V3.5z" clipRule="evenodd" />
        </svg>
      );
    case "follow_up":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z" clipRule="evenodd" />
        </svg>
      );
  }
}

/**
 * Get color scheme for department
 */
function getDepartmentColor(department: Touchpoint["department"]): {
  bg: string;
  text: string;
  border: string;
} {
  switch (department) {
    case "advising":
      return {
        bg: "bg-blue-500/10",
        text: "text-blue-300",
        border: "border-blue-500/30",
      };
    case "tutoring":
      return {
        bg: "bg-emerald-500/10",
        text: "text-emerald-300",
        border: "border-emerald-500/30",
      };
    case "counseling":
      return {
        bg: "bg-purple-500/10",
        text: "text-purple-300",
        border: "border-purple-500/30",
      };
    case "faculty":
      return {
        bg: "bg-amber-500/10",
        text: "text-amber-300",
        border: "border-amber-500/30",
      };
    case "financial_aid":
      return {
        bg: "bg-cyan-500/10",
        text: "text-cyan-300",
        border: "border-cyan-500/30",
      };
  }
}

/**
 * Get status styling
 */
function getStatusStyle(status: Touchpoint["status"]): {
  dot: string;
  label: string;
} {
  switch (status) {
    case "scheduled":
      return { dot: "bg-blue-400", label: "Scheduled" };
    case "pending":
      return { dot: "bg-amber-400", label: "Pending" };
    case "completed":
      return { dot: "bg-emerald-400", label: "Completed" };
    case "no_response":
      return { dot: "bg-orange-400", label: "No Response" };
    case "escalated":
      return { dot: "bg-red-400", label: "Escalated" };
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
  }).format(date);
}

/**
 * Single touchpoint node in the intervention timeline
 */
export function TouchpointNode({
  touchpoint,
  isSelected = false,
  hasEscalation = false,
  onClick,
  className,
}: TouchpointNodeProps) {
  const departmentColor = getDepartmentColor(touchpoint.department);
  const statusStyle = getStatusStyle(touchpoint.status);

  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick();
        }
      }}
      className={cn(
        "relative flex items-start gap-3 p-3 rounded-lg border transition-all",
        onClick && "cursor-pointer hover:border-gray-300 dark:hover:border-gray-600",
        isSelected
          ? "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600 ring-2 ring-gray-200 dark:ring-gray-700"
          : "bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700",
        hasEscalation && "border-red-500/30",
        className
      )}
    >
      {/* Escalation indicator */}
      {hasEscalation && (
        <div className="absolute -top-1 -right-1">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
          </span>
        </div>
      )}

      {/* Type Icon */}
      <div
        className={cn(
          "flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center",
          departmentColor.bg
        )}
      >
        <TouchpointTypeIcon type={touchpoint.type} className={cn("w-5 h-5", departmentColor.text)} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
            {touchpoint.title}
          </span>
        </div>

        <div className="mt-1 flex items-center gap-2 flex-wrap">
          {/* Department Badge */}
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium capitalize",
              departmentColor.bg,
              departmentColor.text
            )}
          >
            {touchpoint.department.replace("_", " ")}
          </span>

          {/* Status */}
          <span className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            <span className={cn("w-1.5 h-1.5 rounded-full", statusStyle.dot)} />
            {statusStyle.label}
          </span>

          {/* Date */}
          <span className="text-xs text-gray-400 dark:text-gray-500">
            {formatDate(touchpoint.scheduledDate)}
          </span>
        </div>

        {/* Assignee */}
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          Assigned to: {touchpoint.assignedTo.name}
        </p>
      </div>

      {/* Chevron */}
      {onClick && (
        <svg
          className="w-4 h-4 text-gray-400 dark:text-gray-500 flex-shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M9 5l7 7-7 7"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
}

/**
 * Compact touchpoint for timeline view
 */
export function TouchpointDot({
  touchpoint,
  isSelected,
  hasEscalation,
  onClick,
}: Omit<TouchpointNodeProps, "className">) {
  const departmentColor = getDepartmentColor(touchpoint.department);
  const statusStyle = getStatusStyle(touchpoint.status);

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative group",
        isSelected && "ring-2 ring-gray-300 dark:ring-gray-600 rounded-full"
      )}
      title={touchpoint.title}
    >
      <div
        className={cn(
          "w-4 h-4 rounded-full border-2 transition-all",
          statusStyle.dot.replace("bg-", "border-"),
          touchpoint.status === "completed"
            ? statusStyle.dot
            : "bg-white dark:bg-gray-900",
          "group-hover:scale-110"
        )}
      />
      {hasEscalation && (
        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500" />
      )}
      {/* Tooltip */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
        <div className={cn("px-2 py-1 rounded text-xs whitespace-nowrap", departmentColor.bg, departmentColor.text)}>
          {touchpoint.title}
        </div>
      </div>
    </button>
  );
}

export default TouchpointNode;
