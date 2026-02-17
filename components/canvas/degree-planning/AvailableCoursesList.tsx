"use client";

import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import type { AvailableCourse } from "@/lib/types";
import { AvailableCourseCard } from "./CourseCard";

interface AvailableCoursesListProps {
  courses: AvailableCourse[];
  onAddCourse?: (course: AvailableCourse, targetSemesterId: string) => void;
  targetSemesters?: Array<{ id: string; label: string }>;
  className?: string;
}

/**
 * Sidebar list of available courses to add to the plan
 */
export function AvailableCoursesList({
  courses,
  onAddCourse,
  targetSemesters = [],
  className,
}: AvailableCoursesListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourse, setSelectedCourse] = useState<AvailableCourse | null>(null);
  const [filterTerm, setFilterTerm] = useState<"all" | "Fall" | "Spring" | "Summer">("all");

  // Filter courses based on search and term
  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      // Search filter
      const matchesSearch =
        searchQuery === "" ||
        course.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.name.toLowerCase().includes(searchQuery.toLowerCase());

      // Term filter
      const matchesTerm =
        filterTerm === "all" || course.availableTerms.includes(filterTerm);

      return matchesSearch && matchesTerm;
    });
  }, [courses, searchQuery, filterTerm]);

  // Handle course selection for adding
  const handleCourseClick = (course: AvailableCourse) => {
    if (targetSemesters.length > 0 && onAddCourse) {
      setSelectedCourse(course);
    }
  };

  // Handle adding to a specific semester
  const handleAddToSemester = (semesterId: string) => {
    if (selectedCourse && onAddCourse) {
      onAddCourse(selectedCourse, semesterId);
      setSelectedCourse(null);
    }
  };

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Header */}
      <div className="p-3 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2 flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-4 h-4 text-sky-500 dark:text-sky-400"
          >
            <path d="M10.75 16.82A7.462 7.462 0 0115 15.5c.71 0 1.396.098 2.046.282A.75.75 0 0018 15.06v-11a.75.75 0 00-.546-.721A9.006 9.006 0 0015 3a8.963 8.963 0 00-4.25 1.065V16.82zM9.25 4.065A8.963 8.963 0 005 3c-.85 0-1.673.118-2.454.339A.75.75 0 002 4.06v11a.75.75 0 00.954.721A7.506 7.506 0 015 15.5c1.579 0 3.042.487 4.25 1.32V4.065z" />
          </svg>
          Available Courses
        </h3>

        {/* Search */}
        <div className="relative">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"
          >
            <path
              fillRule="evenodd"
              d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
              clipRule="evenodd"
            />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search courses..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-gray-300 dark:focus:border-gray-600 focus:outline-none"
          />
        </div>

        {/* Term filter */}
        <div className="flex items-center gap-1 mt-2">
          {(["all", "Fall", "Spring", "Summer"] as const).map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setFilterTerm(term)}
              className={cn(
                "px-2 py-1 rounded text-[10px] font-medium transition-colors",
                filterTerm === term
                  ? "bg-sky-500/20 text-sky-600 dark:text-sky-300"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              )}
            >
              {term === "all" ? "All" : term}
            </button>
          ))}
        </div>
      </div>

      {/* Course list */}
      <div className="flex-1 overflow-auto p-2 space-y-2">
        {filteredCourses.length > 0 ? (
          filteredCourses.map((course) => (
            <AvailableCourseCard
              key={course.id}
              course={course}
              onAdd={() => handleCourseClick(course)}
            />
          ))
        ) : (
          <div className="text-center py-8 text-sm text-gray-400 dark:text-gray-500">
            {searchQuery ? "No courses match your search" : "No courses available"}
          </div>
        )}
      </div>

      {/* Semester selection modal */}
      {selectedCourse && targetSemesters.length > 0 && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-4 max-w-sm w-full mx-4">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">
              Add {selectedCourse.code}
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
              Select a semester to add this course
            </p>

            <div className="space-y-2 max-h-[200px] overflow-auto">
              {targetSemesters.map((semester) => (
                <button
                  key={semester.id}
                  type="button"
                  onClick={() => handleAddToSemester(semester.id)}
                  className="w-full text-left px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
                >
                  {semester.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSelectedCourse(null)}
              className="w-full mt-3 px-3 py-1.5 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="p-3 border-t border-gray-200 dark:border-gray-700">
        <p className="text-[10px] text-gray-500 dark:text-gray-400">
          {filteredCourses.length} course{filteredCourses.length !== 1 ? "s" : ""} available
        </p>
      </div>
    </div>
  );
}

export default AvailableCoursesList;
