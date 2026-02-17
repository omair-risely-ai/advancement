"use client";

import { cn } from "@/lib/utils";
import type { DegreePlanningCanvasData } from "@/lib/types";
import { CreditsProgress } from "./CreditsProgress";

interface DegreePlanningHeaderProps {
  data: DegreePlanningCanvasData;
  onExport?: () => void;
  className?: string;
}

/**
 * Format target graduation date
 */
function formatGraduation(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(date);
}

/**
 * Calculate semesters until graduation
 */
function getSemestersUntilGraduation(
  semesters: DegreePlanningCanvasData["semesters"]
): number {
  return semesters.filter((s) => s.status === "planned").length;
}

/**
 * Header component for degree planning canvas
 */
export function DegreePlanningHeader({
  data,
  onExport,
  className,
}: DegreePlanningHeaderProps) {
  const semestersRemaining = getSemestersUntilGraduation(data.semesters);
  const currentSemester = data.semesters.find((s) => s.status === "in_progress");

  return (
    <div className={cn("flex flex-col gap-4 p-4 border-b", className)} style={{ borderColor: 'var(--stroke)' }}>
      {/* Top row: Student info and export */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          {/* Student name */}
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              {data.student.name}
            </h2>
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>#{data.student.id}</span>
          </div>

          {/* Major and target graduation */}
          <div className="flex items-center gap-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <span className="font-medium text-sky-600 dark:text-sky-400">{data.student.major}</span>
            <span style={{ color: 'var(--text-tertiary)' }}>•</span>
            <span>Target: {formatGraduation(data.targetGraduation)}</span>
          </div>
        </div>

        {/* Export button */}
        {onExport && (
          <button
            type="button"
            onClick={onExport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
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

      {/* Progress bar */}
      <CreditsProgress
        totalCredits={data.totalCredits}
        completedCredits={data.completedCredits}
        remainingCredits={data.remainingCredits}
      />

      {/* Stats row */}
      <div className="flex items-center gap-6">
        {/* Current semester */}
        {currentSemester && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-sky-500/20 flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="w-4 h-4 text-sky-400"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide" style={{ color: 'var(--text-tertiary)' }}>
                Current
              </p>
              <p className="text-sm font-medium text-sky-600 dark:text-sky-300">
                {currentSemester.term} {currentSemester.year}
              </p>
            </div>
          </div>
        )}

        {/* Semesters remaining */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-4 h-4 text-violet-400"
            >
              <path
                fillRule="evenodd"
                d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wide" style={{ color: 'var(--text-tertiary)' }}>
              Remaining
            </p>
            <p className="text-sm font-medium text-violet-600 dark:text-violet-300">
              {semestersRemaining} semester{semestersRemaining !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {/* Total courses */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gray-500/10 dark:bg-gray-500/20 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-4 h-4 text-gray-400 dark:text-gray-500"
            >
              <path d="M10.75 16.82A7.462 7.462 0 0115 15.5c.71 0 1.396.098 2.046.282A.75.75 0 0018 15.06v-11a.75.75 0 00-.546-.721A9.006 9.006 0 0015 3a8.963 8.963 0 00-4.25 1.065V16.82zM9.25 4.065A8.963 8.963 0 005 3c-.85 0-1.673.118-2.454.339A.75.75 0 002 4.06v11a.75.75 0 00.954.721A7.506 7.506 0 015 15.5c1.579 0 3.042.487 4.25 1.32V4.065z" />
            </svg>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wide" style={{ color: 'var(--text-tertiary)' }}>
              Courses
            </p>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {data.semesters.reduce((acc, s) => acc + s.courses.length, 0)} total
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DegreePlanningHeader;
