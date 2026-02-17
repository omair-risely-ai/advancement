"use client";

import { cn } from "@/lib/utils";
import type { PlannedCourse, AvailableCourse } from "@/lib/types";

interface CourseCardProps {
  course: PlannedCourse;
  semesterStatus: "completed" | "in_progress" | "planned";
  onRemove?: () => void;
  className?: string;
}

/**
 * Get requirement category styling
 */
function getRequirementStyle(requirement: string): {
  bg: string;
  text: string;
} {
  // Map common requirement types to colors
  if (requirement.toLowerCase().includes("core") || requirement.toLowerCase().includes("general")) {
    return { bg: "bg-blue-500/20", text: "text-blue-300" };
  }
  if (requirement.toLowerCase().includes("major")) {
    return { bg: "bg-violet-500/20", text: "text-violet-300" };
  }
  if (requirement.toLowerCase().includes("elective")) {
    return { bg: "bg-amber-500/20", text: "text-amber-300" };
  }
  if (requirement.toLowerCase().includes("writing") || requirement.toLowerCase().includes("comm")) {
    return { bg: "bg-emerald-500/20", text: "text-emerald-300" };
  }
  if (requirement.toLowerCase().includes("math") || requirement.toLowerCase().includes("quant")) {
    return { bg: "bg-cyan-500/20", text: "text-cyan-300" };
  }
  return { bg: "bg-gray-500/10 dark:bg-gray-500/20", text: "text-gray-600 dark:text-gray-400" };
}

/**
 * Individual course card for the degree plan
 */
export function CourseCard({
  course,
  semesterStatus,
  onRemove,
  className,
}: CourseCardProps) {
  const isCompleted = semesterStatus === "completed";
  const isInProgress = semesterStatus === "in_progress";

  return (
    <div
      className={cn(
        "group relative rounded-lg border p-2.5 transition-all",
        isCompleted
          ? "bg-emerald-500/5 border-emerald-500/20"
          : isInProgress
          ? "bg-sky-500/5 border-sky-500/20"
          : "bg-gray-500/5 dark:bg-gray-500/10 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600",
        !course.prerequisitesMet && "border-red-500/30 bg-red-500/5",
        className
      )}
    >
      {/* Remove button */}
      {onRemove && semesterStatus === "planned" && (
        <button
          type="button"
          onClick={onRemove}
          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:border-red-500/50 hover:text-red-400"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-3 h-3"
          >
            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
          </svg>
        </button>
      )}

      {/* Prerequisite warning */}
      {!course.prerequisitesMet && (
        <div className="absolute -top-1.5 -left-1.5">
          <span className="relative flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex items-center justify-center rounded-full h-4 w-4 bg-red-500 text-white">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="w-2.5 h-2.5"
              >
                <path
                  fillRule="evenodd"
                  d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          </span>
        </div>
      )}

      {/* Course code and credits */}
      <div className="flex items-center justify-between gap-2 mb-1">
        <span
          className={cn(
            "text-xs font-semibold",
            isCompleted
              ? "text-emerald-600 dark:text-emerald-300"
              : isInProgress
              ? "text-sky-600 dark:text-sky-300"
              : "text-gray-900 dark:text-gray-100"
          )}
        >
          {course.code}
        </span>
        <span
          className={cn(
            "text-[10px] font-medium rounded px-1.5 py-0.5",
            isCompleted
              ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300"
              : isInProgress
              ? "bg-sky-500/20 text-sky-600 dark:text-sky-300"
              : "bg-gray-500/10 text-gray-600 dark:text-gray-400"
          )}
        >
          {course.credits} cr
        </span>
      </div>

      {/* Course name */}
      <p
        className={cn(
          "text-xs line-clamp-2",
          isCompleted
            ? "text-emerald-600/70 dark:text-emerald-200/70"
            : isInProgress
            ? "text-sky-600/70 dark:text-sky-200/70"
            : "text-gray-600 dark:text-gray-400"
        )}
      >
        {course.name}
      </p>

      {/* Requirements satisfied */}
      {course.satisfies.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {course.satisfies.slice(0, 2).map((req) => {
            const style = getRequirementStyle(req);
            return (
              <span
                key={req}
                className={cn(
                  "inline-flex items-center rounded px-1.5 py-0.5 text-[9px] font-medium",
                  style.bg,
                  style.text
                )}
              >
                {req}
              </span>
            );
          })}
          {course.satisfies.length > 2 && (
            <span className="text-[9px] text-gray-500 dark:text-gray-500">
              +{course.satisfies.length - 2}
            </span>
          )}
        </div>
      )}

      {/* Required badge */}
      {course.isRequired && (
        <div className="mt-1.5">
          <span className="text-[9px] text-amber-400/70 uppercase tracking-wide font-medium">
            Required
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Available course card (for drag source)
 */
export function AvailableCourseCard({
  course,
  onAdd,
  className,
}: {
  course: AvailableCourse;
  onAdd?: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-2.5 hover:border-gray-300 dark:hover:border-gray-600 transition-all cursor-pointer",
        className
      )}
      onClick={onAdd}
    >
      {/* Course code and credits */}
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">
          {course.code}
        </span>
        <span className="text-[10px] font-medium rounded px-1.5 py-0.5 bg-gray-500/10 text-gray-600 dark:text-gray-400">
          {course.credits} cr
        </span>
      </div>

      {/* Course name */}
      <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-1">{course.name}</p>

      {/* Available terms */}
      <div className="mt-1.5 flex items-center gap-1">
        {course.availableTerms.map((term) => (
          <span
            key={term}
            className="text-[9px] text-gray-500 dark:text-gray-500 uppercase"
          >
            {term.slice(0, 2)}
          </span>
        ))}
      </div>

      {/* Add indicator */}
      <div className="mt-1.5 flex items-center gap-1 text-[10px] text-sky-500 dark:text-sky-400 opacity-0 group-hover:opacity-100 transition-opacity">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="w-3 h-3"
        >
          <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
        </svg>
        Click to add
      </div>
    </div>
  );
}

export default CourseCard;
