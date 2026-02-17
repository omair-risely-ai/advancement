"use client";

import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import type { ComparisonCanvasData } from "@/lib/types";
import { ComparisonHeader } from "./ComparisonHeader";
import { ComparisonGrid } from "./ComparisonGrid";

interface ComparisonCanvasProps {
  data: ComparisonCanvasData;
  onSelectionChange?: (optionId: string | undefined) => void;
  onExport?: () => void;
  className?: string;
}

/**
 * Main ComparisonCanvas component
 * Provides an interactive side-by-side comparison view for majors, scenarios, or options
 */
export function ComparisonCanvas({
  data,
  onSelectionChange,
  onExport,
  className,
}: ComparisonCanvasProps) {
  // Local selection state (can be controlled via props if needed)
  const [localSelectedId, setLocalSelectedId] = useState<string | undefined>(
    data.selectedOptionId
  );

  const selectedOptionId = localSelectedId;

  const handleSelectOption = useCallback(
    (optionId: string) => {
      const newSelectedId = selectedOptionId === optionId ? undefined : optionId;
      setLocalSelectedId(newSelectedId);
      onSelectionChange?.(newSelectedId);
    },
    [selectedOptionId, onSelectionChange]
  );

  const handleExport = useCallback(() => {
    if (onExport) {
      onExport();
    } else {
      // Default export behavior: generate markdown summary
      const selectedOption = data.options.find((o) => o.id === selectedOptionId);
      const content = generateMarkdownSummary(data, selectedOption);

      // Copy to clipboard
      navigator.clipboard.writeText(content).then(() => {
        // Could show a toast notification here
        console.log("Comparison exported to clipboard");
      });
    }
  }, [data, selectedOptionId, onExport]);

  return (
    <div className={cn("flex flex-col h-full", className)} style={{ background: 'var(--white)' }}>
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <ComparisonHeader
          title={data.title}
          entityType={data.entityType}
          entityName={data.entityName}
          optionCount={data.options.length}
          dimensionCount={data.dimensions.length}
          selectedOptionId={selectedOptionId}
          onExport={handleExport}
        />
      </div>

      {/* Scrollable Grid Area */}
      <div className="flex-1 overflow-auto px-6 py-4">
        <ComparisonGrid
          options={data.options}
          dimensions={data.dimensions}
          selectedOptionId={selectedOptionId}
          recommendedOptionId={data.recommendedOptionId}
          onSelectOption={handleSelectOption}
        />
      </div>

      {/* Footer with Selection Summary */}
      {selectedOptionId && (
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500 dark:text-gray-400">Selected:</span>
              <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {data.options.find((o) => o.id === selectedOptionId)?.label}
              </span>
              {selectedOptionId === data.recommendedOptionId && (
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2 py-0.5 text-[10px] font-medium text-violet-600 dark:text-violet-300">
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
                  Matches Recommendation
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => handleSelectOption(selectedOptionId)}
              className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Generate a markdown summary of the comparison
 */
function generateMarkdownSummary(
  data: ComparisonCanvasData,
  selectedOption?: { id: string; label: string; subtitle?: string }
): string {
  const lines: string[] = [];

  lines.push(`# ${data.title}`);
  lines.push("");
  lines.push(`**${data.entityType === "major" ? "Major Comparison" : "Scenario Analysis"}** for ${data.entityName}`);
  lines.push("");

  // Comparison table header
  lines.push("| Dimension | " + data.options.map((o) => o.label).join(" | ") + " |");
  lines.push("|" + "-|".repeat(data.options.length + 1));

  // Dimension rows
  for (const dim of data.dimensions) {
    const values = data.options.map((option) => {
      const val = option.values.find((v) => v.dimensionId === dim.id);
      return val?.value?.toString() || "—";
    });
    lines.push(`| ${dim.label} | ${values.join(" | ")} |`);
  }

  lines.push("");

  // Recommendation
  if (data.recommendedOptionId) {
    const recommended = data.options.find((o) => o.id === data.recommendedOptionId);
    if (recommended) {
      lines.push(`**Recommended:** ${recommended.label}`);
      lines.push("");
    }
  }

  // Selection
  if (selectedOption) {
    lines.push(`**Selected:** ${selectedOption.label}`);
  }

  return lines.join("\n");
}

export default ComparisonCanvas;
