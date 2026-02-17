"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";
import type {
  ComparisonOption,
  ComparisonDimension,
  DimensionValue,
} from "@/lib/types";
import { OptionColumn } from "./OptionColumn";
import { DimensionRow } from "./DimensionRow";

interface ComparisonGridProps {
  options: ComparisonOption[];
  dimensions: ComparisonDimension[];
  selectedOptionId?: string;
  recommendedOptionId?: string;
  onSelectOption?: (optionId: string) => void;
  className?: string;
}

/**
 * Get values for a specific dimension across all options
 */
function getValuesForDimension(
  options: ComparisonOption[],
  dimensionId: string
): (DimensionValue | undefined)[] {
  return options.map((option) =>
    option.values.find((v) => v.dimensionId === dimensionId)
  );
}

/**
 * Main comparison grid component
 * Renders options as columns and dimensions as rows
 */
export function ComparisonGrid({
  options,
  dimensions,
  selectedOptionId,
  recommendedOptionId,
  onSelectOption,
  className,
}: ComparisonGridProps) {
  // Memoize dimension values for performance
  const dimensionValues = useMemo(() => {
    return dimensions.map((dim) => ({
      dimension: dim,
      values: getValuesForDimension(options, dim.id),
    }));
  }, [dimensions, options]);

  if (options.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 text-gray-400 dark:text-gray-500">
        No options to compare
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col", className)}>
      {/* Header Row with Option Columns */}
      <div
        className="grid gap-4 pb-4 border-b border-gray-200 dark:border-gray-700"
        style={{
          gridTemplateColumns: `180px repeat(${options.length}, 1fr)`,
        }}
      >
        {/* Empty cell for dimension label column */}
        <div className="flex items-center">
          <span className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider font-medium">
            Dimension
          </span>
        </div>

        {/* Option Headers */}
        {options.map((option) => (
          <OptionColumn
            key={option.id}
            option={option}
            isSelected={selectedOptionId === option.id}
            isRecommended={recommendedOptionId === option.id}
            onSelect={onSelectOption}
          />
        ))}
      </div>

      {/* Dimension Rows */}
      <div className="flex flex-col mt-2">
        {dimensionValues.map(({ dimension, values }, idx) => (
          <DimensionRow
            key={dimension.id}
            dimension={dimension}
            values={values}
            isLast={idx === dimensionValues.length - 1}
          />
        ))}
      </div>

      {/* Summary Row */}
      {recommendedOptionId && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div
            className="grid gap-4 items-center"
            style={{
              gridTemplateColumns: `180px repeat(${options.length}, 1fr)`,
            }}
          >
            <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">
              Recommendation
            </span>
            {options.map((option) => (
              <div
                key={`summary-${option.id}`}
                className={cn(
                  "flex items-center justify-center px-3 py-2 rounded-lg text-sm",
                  recommendedOptionId === option.id
                    ? "bg-violet-500/10 text-violet-600 dark:text-violet-300 font-medium"
                    : "text-gray-400 dark:text-gray-500"
                )}
              >
                {recommendedOptionId === option.id ? (
                  <span className="flex items-center gap-1.5">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="w-4 h-4"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Best Choice
                  </span>
                ) : (
                  "—"
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ComparisonGrid;
