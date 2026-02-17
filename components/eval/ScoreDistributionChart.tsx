"use client";

import { cn } from "@/lib/utils";
import type { RunAggregation, ScoreDistribution } from "@/lib/eval";

interface ScoreDistributionChartProps {
  aggregation: RunAggregation;
  height?: number;
}

function getBarColor(bucket: string): string {
  // Extract the start number from bucket (e.g., "70-80%" -> 70)
  const start = parseInt(bucket.split("-")[0]);

  if (start >= 70) return "fill-green-500";
  if (start >= 50) return "fill-yellow-500";
  return "fill-red-500";
}

export function ScoreDistributionChart({
  aggregation,
  height = 200,
}: ScoreDistributionChartProps) {
  // Get distribution from first scorer or create empty
  const distribution: ScoreDistribution[] =
    aggregation.byScorer[0]?.distribution || [];

  if (distribution.length === 0) {
    return (
      <div className="text-center text-gray-500 dark:text-[#e5e5e5]/50 py-8">
        No distribution data available
      </div>
    );
  }

  const maxCount = Math.max(...distribution.map((d) => d.count), 1);
  const barWidth = 40;
  const gap = 8;
  const padding = 40;
  const width = distribution.length * (barWidth + gap) + padding * 2;

  return (
    <div className="overflow-x-auto">
      <svg
        width={width}
        height={height + 60}
        className="mx-auto"
        role="img"
        aria-label="Score distribution chart"
      >
        {/* Y-axis */}
        <line
          x1={padding}
          y1={20}
          x2={padding}
          y2={height + 20}
          className="stroke-gray-200 dark:stroke-[#3a3a3a]"
          strokeWidth={1}
        />

        {/* X-axis */}
        <line
          x1={padding}
          y1={height + 20}
          x2={width - padding}
          y2={height + 20}
          className="stroke-gray-200 dark:stroke-[#3a3a3a]"
          strokeWidth={1}
        />

        {/* Bars */}
        {distribution.map((d, i) => {
          const barHeight = (d.count / maxCount) * height;
          const x = padding + i * (barWidth + gap) + gap / 2;
          const y = height + 20 - barHeight;

          return (
            <g key={d.bucket}>
              {/* Bar */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={4}
                className={cn(getBarColor(d.bucket), "opacity-80")}
              />

              {/* Count label */}
              {d.count > 0 && (
                <text
                  x={x + barWidth / 2}
                  y={y - 6}
                  textAnchor="middle"
                  className="fill-gray-600 dark:fill-[#e5e5e5]/70 text-xs font-medium"
                >
                  {d.count}
                </text>
              )}

              {/* X-axis label */}
              <text
                x={x + barWidth / 2}
                y={height + 40}
                textAnchor="middle"
                className="fill-gray-500 dark:fill-[#e5e5e5]/50 text-[10px]"
              >
                {d.bucket}
              </text>
            </g>
          );
        })}

        {/* Overall score indicator */}
        <g>
          <text
            x={width - padding}
            y={20}
            textAnchor="end"
            className="fill-gray-900 dark:fill-[#e5e5e5] text-sm font-semibold"
          >
            Avg: {Math.round(aggregation.overallScore * 100)}%
          </text>
        </g>
      </svg>

      {/* Legend */}
      <div className="flex justify-center gap-6 mt-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-green-500" />
          <span className="text-gray-600 dark:text-[#e5e5e5]/70">Pass (≥70%)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-yellow-500" />
          <span className="text-gray-600 dark:text-[#e5e5e5]/70">Warning (50-69%)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-red-500" />
          <span className="text-gray-600 dark:text-[#e5e5e5]/70">Fail (&lt;50%)</span>
        </div>
      </div>
    </div>
  );
}
