"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import type { MentionableStudent } from "@/lib/types";

interface MentionDropdownProps {
  isOpen: boolean;
  students: MentionableStudent[];
  selectedIndex: number;
  onSelect: (student: MentionableStudent) => void;
  onHover: (index: number) => void;
  position?: { top: number; left: number };
  className?: string;
}

/**
 * Get class level label
 */
function getClassLevelLabel(classLevel: string): string {
  const labels: Record<string, string> = {
    FR: "Freshman",
    SO: "Sophomore",
    JR: "Junior",
    SR: "Senior",
    GR: "Graduate",
  };
  return labels[classLevel] || classLevel;
}

/**
 * Get risk indicator color
 */
function getRiskColor(riskFlags: string[]): string | null {
  if (riskFlags.length === 0) return null;
  if (riskFlags.includes("probation") || riskFlags.includes("low_gpa")) {
    return "bg-red-500";
  }
  if (riskFlags.length > 2) {
    return "bg-orange-500";
  }
  return "bg-yellow-500";
}

export function MentionDropdown({
  isOpen,
  students,
  selectedIndex,
  onSelect,
  onHover,
  className,
}: MentionDropdownProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);

  // Scroll selected item into view
  useEffect(() => {
    if (selectedRef.current && listRef.current) {
      const list = listRef.current;
      const item = selectedRef.current;
      const listRect = list.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();

      if (itemRect.bottom > listRect.bottom) {
        item.scrollIntoView({ block: "end" });
      } else if (itemRect.top < listRect.top) {
        item.scrollIntoView({ block: "start" });
      }
    }
  }, [selectedIndex]);

  if (!isOpen || students.length === 0) {
    return null;
  }

  return (
    <div
      ref={listRef}
      className={cn(
        "absolute bottom-full left-0 mb-2 w-full max-w-md",
        "max-h-64 overflow-y-auto",
        "rounded-lg border border-gray-200 dark:border-[#3a3a3a] bg-white dark:bg-[#1e1e1e] shadow-xl",
        "z-50",
        className
      )}
    >
      <div className="p-1">
        <div className="px-2 py-1.5 text-xs font-medium text-gray-500 dark:text-[#e5e5e5]/50">
          Students in your caseload
        </div>
        {students.map((student, index) => {
          const displayName = student.preferred_name || student.name_first;
          const fullName = `${displayName} ${student.name_last}`;
          const riskColor = getRiskColor(student.risk_flags);
          const isSelected = index === selectedIndex;

          return (
            <button
              key={student.student_id}
              ref={isSelected ? selectedRef : null}
              type="button"
              className={cn(
                "flex w-full items-center gap-3 rounded-md px-2 py-2 text-left",
                "transition-colors",
                isSelected
                  ? "bg-gray-100 dark:bg-[#e5e5e5]/10 text-gray-900 dark:text-[#e5e5e5]"
                  : "text-gray-700 dark:text-[#e5e5e5]/80 hover:bg-gray-50 dark:hover:bg-[#e5e5e5]/5"
              )}
              onClick={() => onSelect(student)}
              onMouseEnter={() => onHover(index)}
            >
              {/* Avatar */}
              <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 dark:bg-[#e5e5e5]/10">
                <span className="text-xs font-medium text-gray-600 dark:text-[#e5e5e5]/70">
                  {student.name_first[0]}
                  {student.name_last[0]}
                </span>
                {riskColor && (
                  <span
                    className={cn(
                      "absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-[#1e1e1e]",
                      riskColor
                    )}
                  />
                )}
              </div>

              {/* Info */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate font-medium">{fullName}</span>
                  <span className="shrink-0 text-xs text-gray-400 dark:text-[#e5e5e5]/40">
                    {student.student_id}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-[#e5e5e5]/50">
                  <span>{getClassLevelLabel(student.class_level)}</span>
                  <span>•</span>
                  <span className="truncate">{student.email_primary}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
