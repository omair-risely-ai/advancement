"use client";

import { cn } from "@/lib/utils";
import type { PlanSemester } from "@/lib/types";
import { CourseCard } from "./CourseCard";

interface SemesterColumnProps {
  semester: PlanSemester;
  onRemoveCourse?: (courseId: string) => void;
  className?: string;
}

/**
 * Get semester status styling
 */
function getSemesterStatusStyle(status: PlanSemester["status"]): {
  headerBg: string;
  headerText: string;
  borderColor: string;
  label: string;
} {
  switch (status) {
    case "completed":
      return {
        headerBg: "bg-emerald-500/20",
        headerText: "text-emerald-300",
        borderColor: "border-emerald-500/30",
        label: "Completed",
      };
    case "in_progress":
      return {
        headerBg: "bg-sky-500/20",
        headerText: "text-sky-300",
        borderColor: "border-sky-500/30",
        label: "In Progress",
      };
    case "planned":
      return {
        headerBg: "bg-violet-500/20",
        headerText: "text-violet-300",
        borderColor: "border-violet-500/30",
        label: "Planned",
      };
  }
}

/**
 * Get term icon
 */
function TermIcon({
  term,
  className,
}: {
  term: PlanSemester["term"];
  className?: string;
}) {
  switch (term) {
    case "Fall":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className={className}
        >
          <path d="M15.312 11.424a5.5 5.5 0 01-9.201 2.466l-.312-.311h2.433a.75.75 0 000-1.5H3.989a.75.75 0 00-.75.75v4.242a.75.75 0 001.5 0v-2.43l.31.31a7 7 0 0011.712-3.138.75.75 0 00-1.449-.39zm1.23-3.723a.75.75 0 00.219-.53V2.929a.75.75 0 00-1.5 0V5.36l-.31-.31A7 7 0 003.239 8.188a.75.75 0 101.448.389A5.5 5.5 0 0113.89 6.11l.311.31h-2.432a.75.75 0 000 1.5h4.243a.75.75 0 00.53-.219z" />
        </svg>
      );
    case "Spring":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className={className}
        >
          <path d="M10 2a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 2zM10 15a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 15zM10 7a3 3 0 100 6 3 3 0 000-6zM15.657 5.404a.75.75 0 10-1.06-1.06l-1.061 1.06a.75.75 0 001.06 1.06l1.06-1.06zM6.464 14.596a.75.75 0 10-1.06-1.06l-1.06 1.06a.75.75 0 001.06 1.06l1.06-1.06zM18 10a.75.75 0 01-.75.75h-1.5a.75.75 0 010-1.5h1.5A.75.75 0 0118 10zM5 10a.75.75 0 01-.75.75h-1.5a.75.75 0 010-1.5h1.5A.75.75 0 015 10zM14.596 15.657a.75.75 0 001.06-1.06l-1.06-1.061a.75.75 0 10-1.06 1.06l1.06 1.06zM5.404 6.464a.75.75 0 001.06-1.06l-1.06-1.06a.75.75 0 10-1.061 1.06l1.06 1.06z" />
        </svg>
      );
    case "Summer":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className={className}
        >
          <path d="M10 2a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 2zM10 15a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 15zM10 7a3 3 0 100 6 3 3 0 000-6zM15.657 5.404a.75.75 0 10-1.06-1.06l-1.061 1.06a.75.75 0 001.06 1.06l1.06-1.06zM6.464 14.596a.75.75 0 10-1.06-1.06l-1.06 1.06a.75.75 0 001.06 1.06l1.06-1.06zM18 10a.75.75 0 01-.75.75h-1.5a.75.75 0 010-1.5h1.5A.75.75 0 0118 10zM5 10a.75.75 0 01-.75.75h-1.5a.75.75 0 010-1.5h1.5A.75.75 0 015 10zM14.596 15.657a.75.75 0 001.06-1.06l-1.06-1.061a.75.75 0 10-1.06 1.06l1.06 1.06zM5.404 6.464a.75.75 0 001.06-1.06l-1.06-1.06a.75.75 0 10-1.061 1.06l1.06 1.06z" />
        </svg>
      );
  }
}

/**
 * A single semester column in the degree plan
 */
export function SemesterColumn({
  semester,
  onRemoveCourse,
  className,
}: SemesterColumnProps) {
  const statusStyle = getSemesterStatusStyle(semester.status);

  return (
    <div
      className={cn(
        "flex flex-col rounded-lg border overflow-hidden min-w-[200px] max-w-[240px]",
        statusStyle.borderColor,
        className
      )}
    >
      {/* Header */}
      <div
        className={cn(
          "flex items-center justify-between gap-2 px-3 py-2",
          statusStyle.headerBg
        )}
      >
        <div className="flex items-center gap-2">
          <TermIcon term={semester.term} className={cn("w-4 h-4", statusStyle.headerText)} />
          <div>
            <span className={cn("text-sm font-semibold", statusStyle.headerText)}>
              {semester.term} {semester.year}
            </span>
          </div>
        </div>
        <span
          className={cn(
            "text-[10px] font-medium rounded px-1.5 py-0.5",
            statusStyle.headerBg,
            statusStyle.headerText
          )}
        >
          {semester.totalCredits} cr
        </span>
      </div>

      {/* Status label */}
      <div className="px-3 py-1.5 border-b" style={{ borderColor: 'var(--stroke)' }}>
        <span className={cn("text-[10px] uppercase tracking-wide font-medium", statusStyle.headerText)}>
          {statusStyle.label}
        </span>
      </div>

      {/* Courses */}
      <div className="flex-1 p-2 space-y-2 min-h-[120px]" style={{ background: 'var(--white)' }}>
        {semester.courses.length > 0 ? (
          semester.courses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              semesterStatus={semester.status}
              onRemove={
                onRemoveCourse && semester.status === "planned"
                  ? () => onRemoveCourse(course.id)
                  : undefined
              }
            />
          ))
        ) : (
          <div className="h-full flex items-center justify-center text-xs" style={{ color: 'var(--text-tertiary)' }}>
            No courses
          </div>
        )}
      </div>

      {/* Footer with credit count */}
      <div className="px-3 py-2 border-t" style={{ borderColor: 'var(--stroke)', background: 'var(--surface)' }}>
        <div className="flex items-center justify-between text-xs">
          <span style={{ color: 'var(--text-secondary)' }}>
            {semester.courses.length} course{semester.courses.length !== 1 ? "s" : ""}
          </span>
          <span className={cn("font-medium", statusStyle.headerText)}>
            {semester.totalCredits} credits
          </span>
        </div>
      </div>
    </div>
  );
}

export default SemesterColumn;
