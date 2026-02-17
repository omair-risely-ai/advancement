"use client";

import { cn } from "@/lib/utils";

interface CreditsProgressProps {
  totalCredits: number;
  completedCredits: number;
  remainingCredits: number;
  className?: string;
}

/**
 * Visual progress bar for degree credits
 */
export function CreditsProgress({
  totalCredits,
  completedCredits,
  remainingCredits,
  className,
}: CreditsProgressProps) {
  const completedPercentage = totalCredits > 0
    ? Math.round((completedCredits / totalCredits) * 100)
    : 0;
  const inProgressCredits = totalCredits - completedCredits - remainingCredits;
  const inProgressPercentage = totalCredits > 0
    ? Math.round((inProgressCredits / totalCredits) * 100)
    : 0;

  return (
    <div className={cn("space-y-2", className)}>
      {/* Progress bar */}
      <div className="relative h-3 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
        {/* Completed segment */}
        <div
          className="absolute left-0 top-0 h-full bg-emerald-500 transition-all duration-500"
          style={{ width: `${completedPercentage}%` }}
        />
        {/* In Progress segment */}
        <div
          className="absolute top-0 h-full bg-sky-500 transition-all duration-500"
          style={{
            left: `${completedPercentage}%`,
            width: `${inProgressPercentage}%`
          }}
        />
      </div>

      {/* Legend */}
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-4">
          {/* Completed */}
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-gray-600 dark:text-gray-400">
              <span className="font-medium text-emerald-600 dark:text-emerald-400">{completedCredits}</span>
              {" "}completed
            </span>
          </div>

          {/* In Progress */}
          {inProgressCredits > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
              <span className="text-gray-600 dark:text-gray-400">
                <span className="font-medium text-sky-600 dark:text-sky-400">{inProgressCredits}</span>
                {" "}in progress
              </span>
            </div>
          )}

          {/* Remaining */}
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-gray-300 dark:bg-gray-600" />
            <span className="text-gray-600 dark:text-gray-400">
              <span className="font-medium text-gray-500 dark:text-gray-500">{remainingCredits}</span>
              {" "}remaining
            </span>
          </div>
        </div>

        {/* Percentage */}
        <span className="text-gray-500 dark:text-gray-500">
          {completedPercentage}% complete
        </span>
      </div>
    </div>
  );
}

/**
 * Compact credits badge
 */
export function CreditsBadge({
  credits,
  variant = "default",
  className,
}: {
  credits: number;
  variant?: "default" | "completed" | "in_progress" | "planned";
  className?: string;
}) {
  const variantStyles = {
    default: "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400",
    completed: "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300",
    in_progress: "bg-sky-500/20 text-sky-600 dark:text-sky-300",
    planned: "bg-violet-500/20 text-violet-600 dark:text-violet-300",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium",
        variantStyles[variant],
        className
      )}
    >
      {credits} cr
    </span>
  );
}

export default CreditsProgress;
