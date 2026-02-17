"use client";

import { cn } from "@/lib/utils";
import type { ComparisonDimension, DimensionValue } from "@/lib/types";
import { SentimentBadge } from "./SentimentBadge";

interface DimensionRowProps {
  dimension: ComparisonDimension;
  values: (DimensionValue | undefined)[];
  isLast?: boolean;
  className?: string;
}

/**
 * Format value based on dimension type
 */
function formatValue(
  value: string | number | undefined,
  type: ComparisonDimension["type"]
): string {
  if (value === undefined || value === null) return "—";

  switch (type) {
    case "currency":
      return typeof value === "number"
        ? new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
          }).format(value)
        : value.toString();

    case "percentage":
      return typeof value === "number" ? `${value}%` : value.toString();

    case "number":
      return typeof value === "number"
        ? new Intl.NumberFormat("en-US").format(value)
        : value.toString();

    case "date":
      if (typeof value === "string") {
        try {
          return new Intl.DateTimeFormat("en-US", {
            month: "short",
            year: "numeric",
          }).format(new Date(value));
        } catch {
          return value;
        }
      }
      return value.toString();

    case "text":
    default:
      return value.toString();
  }
}

/**
 * Get indicator icon based on comparator and position
 */
function getComparatorIcon(
  comparator: ComparisonDimension["comparator"],
  sentiment: DimensionValue["sentiment"]
): React.ReactNode | null {
  if (comparator === "neutral") return null;

  // Only show icon for best value in the row
  if (sentiment === "positive") {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 20 20"
        fill="currentColor"
        className="w-3 h-3 text-emerald-400"
      >
        <path
          fillRule="evenodd"
          d="M10 17a.75.75 0 01-.75-.75V5.612L5.29 9.77a.75.75 0 01-1.08-1.04l5.25-5.5a.75.75 0 011.08 0l5.25 5.5a.75.75 0 11-1.08 1.04l-3.96-4.158V16.25A.75.75 0 0110 17z"
          clipRule="evenodd"
        />
      </svg>
    );
  }

  return null;
}

/**
 * Single row in the comparison grid representing one dimension
 */
export function DimensionRow({
  dimension,
  values,
  isLast = false,
  className,
}: DimensionRowProps) {
  return (
    <div
      className={cn(
        "grid items-center gap-4 py-3",
        !isLast && "border-b border-gray-200 dark:border-gray-700",
        className
      )}
      style={{
        gridTemplateColumns: `180px repeat(${values.length}, 1fr)`,
      }}
    >
      {/* Dimension Label */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">
          {dimension.label}
        </span>
        {dimension.comparator !== "neutral" && (
          <span className="text-[10px] text-gray-400 dark:text-gray-500">
            ({dimension.comparator === "lower_better" ? "lower is better" : "higher is better"})
          </span>
        )}
      </div>

      {/* Values */}
      {values.map((val, idx) => (
        <div
          key={`${dimension.id}-${idx}`}
          className={cn(
            "flex items-center justify-between gap-2 px-3 py-2 rounded-lg",
            val?.sentiment === "positive" && "bg-emerald-500/5",
            val?.sentiment === "negative" && "bg-red-500/5",
            val?.sentiment === "warning" && "bg-amber-500/5",
            val?.sentiment === "neutral" && "bg-gray-100 dark:bg-gray-800/50"
          )}
        >
          <span
            className={cn(
              "text-sm font-medium",
              val?.sentiment === "positive" && "text-emerald-600 dark:text-emerald-300",
              val?.sentiment === "negative" && "text-red-600 dark:text-red-300",
              val?.sentiment === "warning" && "text-amber-600 dark:text-amber-300",
              (!val || val.sentiment === "neutral") && "text-gray-700 dark:text-gray-300"
            )}
          >
            {formatValue(val?.value, dimension.type)}
          </span>

          <div className="flex items-center gap-1">
            {val && getComparatorIcon(dimension.comparator, val.sentiment)}
            {val && val.sentiment !== "neutral" && (
              <SentimentBadge sentiment={val.sentiment} />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default DimensionRow;
