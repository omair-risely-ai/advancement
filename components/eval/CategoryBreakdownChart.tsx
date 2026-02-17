"use client";

import type { CategoryBreakdown } from "@/lib/eval";

interface CategoryBreakdownChartProps {
  breakdown: CategoryBreakdown[];
}

export function CategoryBreakdownChart({ breakdown }: CategoryBreakdownChartProps) {
  if (!breakdown || breakdown.length === 0) {
    return null;
  }

  return (
    <div className="bg-white dark:bg-[#202123] border border-gray-200 dark:border-[#3a3a3a] rounded-xl p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-[#e5e5e5] mb-4">
        Performance by Category
      </h3>
      <div className="space-y-3">
        {breakdown.map((cat) => (
          <div key={cat.category} className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium text-gray-700 dark:text-[#e5e5e5]/80">
                  {formatCategoryName(cat.category)}
                </span>
                <span className="text-sm text-gray-600 dark:text-[#e5e5e5]/60">
                  {cat.passed}/{cat.total}
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-[#3a3a3a] rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${getBarColor(cat.accuracy)}`}
                  style={{ width: `${cat.accuracy * 100}%` }}
                />
              </div>
            </div>
            <span className={`text-sm font-semibold w-12 text-right ${getTextColor(cat.accuracy)}`}>
              {(cat.accuracy * 100).toFixed(0)}%
            </span>
          </div>
        ))}
      </div>

      {/* Summary stats */}
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-[#3a3a3a] grid grid-cols-3 gap-4 text-center">
        <div>
          <div className="text-xs text-gray-500 dark:text-[#e5e5e5]/50">Categories</div>
          <div className="text-lg font-semibold text-gray-900 dark:text-[#e5e5e5]">
            {breakdown.length}
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500 dark:text-[#e5e5e5]/50">Avg Accuracy</div>
          <div className="text-lg font-semibold text-gray-900 dark:text-[#e5e5e5]">
            {calculateAverageAccuracy(breakdown).toFixed(0)}%
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500 dark:text-[#e5e5e5]/50">Avg Latency</div>
          <div className="text-lg font-semibold text-gray-900 dark:text-[#e5e5e5]">
            {formatLatency(calculateAverageLatency(breakdown))}
          </div>
        </div>
      </div>
    </div>
  );
}

function formatCategoryName(category: string): string {
  return category
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function getBarColor(accuracy: number): string {
  if (accuracy >= 0.8) return "bg-green-500";
  if (accuracy >= 0.6) return "bg-yellow-500";
  return "bg-red-500";
}

function getTextColor(accuracy: number): string {
  if (accuracy >= 0.8) return "text-green-600 dark:text-green-400";
  if (accuracy >= 0.6) return "text-yellow-600 dark:text-yellow-400";
  return "text-red-600 dark:text-red-400";
}

function calculateAverageAccuracy(breakdown: CategoryBreakdown[]): number {
  if (breakdown.length === 0) return 0;
  const sum = breakdown.reduce((acc, cat) => acc + cat.accuracy, 0);
  return (sum / breakdown.length) * 100;
}

function calculateAverageLatency(breakdown: CategoryBreakdown[]): number {
  if (breakdown.length === 0) return 0;
  const sum = breakdown.reduce((acc, cat) => acc + cat.averageLatencyMs, 0);
  return sum / breakdown.length;
}

function formatLatency(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}
