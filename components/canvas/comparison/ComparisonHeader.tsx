"use client";

import { cn } from "@/lib/utils";

interface ComparisonHeaderProps {
  title: string;
  entityType: "student" | "major" | "scenario";
  entityName: string;
  optionCount: number;
  dimensionCount: number;
  selectedOptionId?: string;
  onExport?: () => void;
  className?: string;
}

/**
 * Get icon for entity type
 */
function EntityIcon({
  type,
  className,
}: {
  type: ComparisonHeaderProps["entityType"];
  className?: string;
}) {
  switch (type) {
    case "student":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className={className}
        >
          <path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z" />
        </svg>
      );
    case "major":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className={className}
        >
          <path d="M10.75 16.82A7.462 7.462 0 0115 15.5c.71 0 1.396.098 2.046.282A.75.75 0 0018 15.06v-11a.75.75 0 00-.546-.721A9.006 9.006 0 0015 3a8.963 8.963 0 00-4.25 1.065V16.82zM9.25 4.065A8.963 8.963 0 005 3c-.85 0-1.673.118-2.454.339A.75.75 0 002 4.06v11a.75.75 0 00.954.721A7.462 7.462 0 015 15.5c1.579 0 3.042.487 4.25 1.32V4.065z" />
        </svg>
      );
    case "scenario":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className={className}
        >
          <path
            fillRule="evenodd"
            d="M4.25 2A2.25 2.25 0 002 4.25v11.5A2.25 2.25 0 004.25 18h11.5A2.25 2.25 0 0018 15.75V4.25A2.25 2.25 0 0015.75 2H4.25zm4.03 6.28a.75.75 0 00-1.06-1.06L4.97 9.47a.75.75 0 000 1.06l2.25 2.25a.75.75 0 001.06-1.06l-.97-.97h5.69a.75.75 0 000-1.5H7.28l.97-.97zm3.44 2.44a.75.75 0 011.06 0l2.25 2.25a.75.75 0 010 1.06l-2.25 2.25a.75.75 0 11-1.06-1.06l.97-.97H7a.75.75 0 010-1.5h5.69l-.97-.97a.75.75 0 010-1.06z"
            clipRule="evenodd"
          />
        </svg>
      );
  }
}

/**
 * Get label for entity type
 */
function getEntityTypeLabel(type: ComparisonHeaderProps["entityType"]): string {
  switch (type) {
    case "student":
      return "Student";
    case "major":
      return "Major Comparison";
    case "scenario":
      return "Scenario Analysis";
  }
}

/**
 * Header component for ComparisonCanvas
 */
export function ComparisonHeader({
  title,
  entityType,
  entityName,
  optionCount,
  dimensionCount,
  selectedOptionId,
  onExport,
  className,
}: ComparisonHeaderProps) {
  return (
    <div className={cn("space-y-4", className)}>
      {/* Title Row */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {/* Entity Type Badge */}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 px-2.5 py-0.5 text-[11px] font-medium text-violet-600 dark:text-violet-300">
              <EntityIcon type={entityType} className="w-3 h-3" />
              {getEntityTypeLabel(entityType)}
            </span>
          </div>

          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{title}</h2>

          {/* Context Info */}
          <div className="flex items-center gap-3 mt-2 text-sm text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1.5">
              <EntityIcon type={entityType} className="w-4 h-4" />
              {entityName}
            </span>
            <span className="text-gray-300 dark:text-gray-600">|</span>
            <span>{optionCount} options</span>
            <span className="text-gray-300 dark:text-gray-600">|</span>
            <span>{dimensionCount} dimensions</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {selectedOptionId && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-300">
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
              Selection Made
            </span>
          )}

          {onExport && (
            <button
              type="button"
              onClick={onExport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="w-3.5 h-3.5"
              >
                <path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.235a.75.75 0 10-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.129V2.75z" />
                <path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" />
              </svg>
              Export
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ComparisonHeader;
