"use client";

import { useState, useCallback, useMemo } from "react";
import { cn } from "@/lib/utils";
import type { DegreePlanningCanvasData, AvailableCourse, PlannedCourse } from "@/lib/types";
import { DegreePlanningHeader } from "./DegreePlanningHeader";
import { SemesterColumn } from "./SemesterColumn";
import { AvailableCoursesList } from "./AvailableCoursesList";

interface DegreePlanningCanvasProps {
  data: DegreePlanningCanvasData;
  onDataChange?: (updates: Partial<DegreePlanningCanvasData>) => void;
  onExport?: () => void;
  className?: string;
}

/**
 * Generate markdown export of the degree plan
 */
function generateMarkdownExport(data: DegreePlanningCanvasData): string {
  const lines: string[] = [];

  // Header
  lines.push(`# Degree Plan: ${data.student.name}`);
  lines.push("");
  lines.push(`**Student ID:** ${data.student.id}`);
  lines.push(`**Major:** ${data.student.major}`);
  lines.push(`**Target Graduation:** ${new Date(data.targetGraduation).toLocaleDateString("en-US", { month: "long", year: "numeric" })}`);
  lines.push("");

  // Progress
  lines.push("## Credit Progress");
  lines.push(`- **Completed:** ${data.completedCredits} credits`);
  lines.push(`- **Remaining:** ${data.remainingCredits} credits`);
  lines.push(`- **Total Required:** ${data.totalCredits} credits`);
  lines.push(`- **Progress:** ${Math.round((data.completedCredits / data.totalCredits) * 100)}%`);
  lines.push("");

  // Semesters
  lines.push("## Semester Plan");
  lines.push("");

  for (const semester of data.semesters) {
    const statusEmoji =
      semester.status === "completed"
        ? "✅"
        : semester.status === "in_progress"
        ? "🔄"
        : "📅";

    lines.push(`### ${statusEmoji} ${semester.term} ${semester.year}`);
    lines.push(`**Status:** ${semester.status.replace("_", " ")}`);
    lines.push(`**Credits:** ${semester.totalCredits}`);
    lines.push("");

    if (semester.courses.length > 0) {
      lines.push("| Course | Name | Credits | Requirements |");
      lines.push("|--------|------|---------|--------------|");
      for (const course of semester.courses) {
        const prereqWarning = !course.prerequisitesMet ? " ⚠️" : "";
        lines.push(
          `| ${course.code}${prereqWarning} | ${course.name} | ${course.credits} | ${course.satisfies.join(", ") || "-"} |`
        );
      }
    } else {
      lines.push("*No courses scheduled*");
    }
    lines.push("");
  }

  // Footer
  lines.push("---");
  lines.push(`*Generated on ${new Date().toLocaleString()}*`);

  return lines.join("\n");
}

/**
 * Main degree planning canvas component
 */
export function DegreePlanningCanvas({
  data,
  onDataChange,
  onExport,
  className,
}: DegreePlanningCanvasProps) {
  const [showAvailableCourses, setShowAvailableCourses] = useState(false);

  // Get target semesters (only planned ones) for adding courses
  const targetSemesters = useMemo(() => {
    return data.semesters
      .filter((s) => s.status === "planned")
      .map((s) => ({
        id: s.id,
        label: `${s.term} ${s.year}`,
      }));
  }, [data.semesters]);

  // Handle export
  const handleExport = useCallback(() => {
    if (onExport) {
      onExport();
      return;
    }

    const markdown = generateMarkdownExport(data);
    navigator.clipboard.writeText(markdown).then(() => {
      console.log("Degree plan exported to clipboard");
    });
  }, [data, onExport]);

  // Handle course removal
  const handleRemoveCourse = useCallback(
    (semesterId: string, courseId: string) => {
      if (!onDataChange) return;

      const updatedSemesters = data.semesters.map((semester) => {
        if (semester.id !== semesterId) return semester;

        const updatedCourses = semester.courses.filter((c) => c.id !== courseId);
        const totalCredits = updatedCourses.reduce((acc, c) => acc + c.credits, 0);

        return {
          ...semester,
          courses: updatedCourses,
          totalCredits,
        };
      });

      // Recalculate remaining credits
      const plannedCredits = updatedSemesters
        .filter((s) => s.status === "planned")
        .reduce((acc, s) => acc + s.totalCredits, 0);

      const inProgressCredits = updatedSemesters
        .filter((s) => s.status === "in_progress")
        .reduce((acc, s) => acc + s.totalCredits, 0);

      onDataChange({
        semesters: updatedSemesters,
        remainingCredits: data.totalCredits - data.completedCredits - inProgressCredits - plannedCredits,
      });
    },
    [data, onDataChange]
  );

  // Handle adding a course
  const handleAddCourse = useCallback(
    (course: AvailableCourse, targetSemesterId: string) => {
      if (!onDataChange) return;

      const newCourse: PlannedCourse = {
        id: `course-${Date.now()}`,
        code: course.code,
        name: course.name,
        credits: course.credits,
        satisfies: course.satisfies,
        prerequisitesMet: true, // Simplified - would need real prereq checking
        isRequired: false,
      };

      const updatedSemesters = data.semesters.map((semester) => {
        if (semester.id !== targetSemesterId) return semester;

        return {
          ...semester,
          courses: [...semester.courses, newCourse],
          totalCredits: semester.totalCredits + course.credits,
        };
      });

      // Recalculate remaining credits
      const plannedCredits = updatedSemesters
        .filter((s) => s.status === "planned")
        .reduce((acc, s) => acc + s.totalCredits, 0);

      const inProgressCredits = updatedSemesters
        .filter((s) => s.status === "in_progress")
        .reduce((acc, s) => acc + s.totalCredits, 0);

      onDataChange({
        semesters: updatedSemesters,
        remainingCredits: data.totalCredits - data.completedCredits - inProgressCredits - plannedCredits,
        availableCourses: data.availableCourses.filter((c) => c.id !== course.id),
      });

      setShowAvailableCourses(false);
    },
    [data, onDataChange]
  );

  return (
    <div className={cn("flex flex-col h-full", className)} style={{ background: 'var(--white)' }}>
      {/* Header */}
      <DegreePlanningHeader data={data} onExport={handleExport} />

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Semester grid */}
        <div className="flex-1 overflow-auto p-4">
          <div className="flex gap-4 min-w-max">
            {data.semesters.map((semester) => (
              <SemesterColumn
                key={semester.id}
                semester={semester}
                onRemoveCourse={
                  onDataChange
                    ? (courseId) => handleRemoveCourse(semester.id, courseId)
                    : undefined
                }
              />
            ))}
          </div>
        </div>

        {/* Available courses sidebar */}
        {showAvailableCourses && data.availableCourses.length > 0 && (
          <div className="w-[280px] border-l relative" style={{ borderColor: 'var(--stroke)', background: 'var(--surface)' }}>
            <button
              type="button"
              onClick={() => setShowAvailableCourses(false)}
              className="absolute top-2 right-2 w-6 h-6 rounded-md flex items-center justify-center transition-colors z-10"
              style={{ color: 'var(--text-secondary)' }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="w-4 h-4"
              >
                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
              </svg>
            </button>
            <AvailableCoursesList
              courses={data.availableCourses}
              onAddCourse={onDataChange ? handleAddCourse : undefined}
              targetSemesters={targetSemesters}
            />
          </div>
        )}
      </div>

      {/* Footer with add courses button */}
      {data.availableCourses.length > 0 && !showAvailableCourses && (
        <div className="p-3 border-t" style={{ borderColor: 'var(--stroke)' }}>
          <button
            type="button"
            onClick={() => setShowAvailableCourses(true)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500/10 border border-sky-500/30 px-4 py-2 text-sm font-medium text-sky-300 hover:bg-sky-500/20 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-4 h-4"
            >
              <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
            </svg>
            Browse Available Courses ({data.availableCourses.length})
          </button>
        </div>
      )}
    </div>
  );
}

export default DegreePlanningCanvas;
