"use client";

import { cn } from "@/lib/utils";
import type { ComparisonOption } from "@/lib/types";

interface OptionColumnProps {
  option: ComparisonOption;
  isSelected?: boolean;
  isRecommended?: boolean;
  onSelect?: (optionId: string) => void;
  className?: string;
}

/**
 * Header for a single option column in the comparison grid
 */
export function OptionColumn({
  option,
  isSelected = false,
  isRecommended = false,
  onSelect,
  className,
}: OptionColumnProps) {
  const handleClick = () => {
    if (onSelect) {
      onSelect(option.id);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <div
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onClick={onSelect ? handleClick : undefined}
      onKeyDown={onSelect ? handleKeyDown : undefined}
      className={cn(
        "relative flex flex-col items-center justify-center px-4 py-3 rounded-xl border transition-all",
        onSelect && "cursor-pointer",
        isSelected
          ? "bg-violet-500/10 border-violet-500/30 ring-2 ring-violet-500/20"
          : "bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600",
        className
      )}
    >
      {/* Recommended Badge */}
      {isRecommended && (
        <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
          <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/20 border border-violet-500/30 px-2 py-0.5 text-[10px] font-medium text-violet-300">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-3 h-3"
            >
              <path
                fillRule="evenodd"
                d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401z"
                clipRule="evenodd"
              />
            </svg>
            Recommended
          </span>
        </div>
      )}

      {/* Selected Indicator */}
      {isSelected && (
        <div className="absolute top-2 right-2">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-violet-500 text-white">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-3 h-3"
            >
              <path
                fillRule="evenodd"
                d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                clipRule="evenodd"
              />
            </svg>
          </span>
        </div>
      )}

      {/* Option Label */}
      <h4
        className={cn(
          "text-base font-semibold",
          isSelected ? "text-violet-600 dark:text-violet-300" : "text-gray-900 dark:text-gray-100"
        )}
      >
        {option.label}
      </h4>

      {/* Subtitle */}
      {option.subtitle && (
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 text-center">
          {option.subtitle}
        </p>
      )}
    </div>
  );
}

/**
 * Compact option header for smaller views
 */
export function OptionColumnCompact({
  option,
  isSelected = false,
  isRecommended = false,
  className,
}: Omit<OptionColumnProps, "onSelect">) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-lg",
        isSelected && "bg-violet-500/10",
        className
      )}
    >
      <span
        className={cn(
          "text-sm font-medium",
          isSelected ? "text-violet-600 dark:text-violet-300" : "text-gray-900 dark:text-gray-100"
        )}
      >
        {option.label}
      </span>
      {isRecommended && (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="w-3.5 h-3.5 text-violet-400"
        >
          <path
            fillRule="evenodd"
            d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401z"
            clipRule="evenodd"
          />
        </svg>
      )}
    </div>
  );
}

export default OptionColumn;
