"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Token usage data structure
 */
export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  reasoningTokens?: number;
  cachedTokens?: number;
}

/**
 * Context display props
 */
interface ContextDisplayProps {
  /** Maximum tokens for the model's context window */
  maxTokens?: number;
  /** Current token usage from the API response */
  usage?: TokenUsage;
  /** Model identifier for display */
  modelId?: string;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Model context limits (approximate)
 */
const MODEL_CONTEXT_LIMITS: Record<string, number> = {
  "gemini-2.5-flash": 1048576, // 1M tokens
  "gemini-2.5-pro": 1048576,
  "gemini-2.0-flash": 1048576,
  "gpt-4o": 128000,
  "claude-3-5-sonnet": 200000,
  default: 128000,
};

/**
 * Pricing per 1M tokens (approximate USD)
 */
const MODEL_PRICING: Record<string, { input: number; output: number }> = {
  "gemini-2.5-flash": { input: 0.075, output: 0.30 },
  "gemini-2.5-pro": { input: 1.25, output: 5.00 },
  default: { input: 0.50, output: 1.50 },
};

/**
 * Format number with commas
 */
function formatNumber(num: number): string {
  return num.toLocaleString();
}

/**
 * Format cost in USD
 */
function formatCost(cost: number): string {
  if (cost < 0.01) return "<$0.01";
  return `$${cost.toFixed(3)}`;
}

/**
 * Get usage percentage color
 */
function getUsageColor(percentage: number): string {
  if (percentage >= 90) return "text-red-500 dark:text-red-400";
  if (percentage >= 75) return "text-amber-500 dark:text-amber-400";
  if (percentage >= 50) return "text-yellow-500 dark:text-yellow-400";
  return "text-emerald-500 dark:text-emerald-400";
}

/**
 * Get progress bar color
 */
function getProgressColor(percentage: number): string {
  if (percentage >= 90) return "bg-red-500";
  if (percentage >= 75) return "bg-amber-500";
  if (percentage >= 50) return "bg-yellow-500";
  return "bg-emerald-500";
}

/**
 * Context Display Component
 *
 * Shows token usage monitoring with:
 * - Context window usage percentage
 * - Token breakdown (input, output, reasoning, cache)
 * - Cost estimation
 * - Warning when approaching limits
 */
export function ContextDisplay({
  maxTokens,
  usage,
  modelId = "gemini-2.5-flash",
  className,
}: ContextDisplayProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Calculate context limit
  const contextLimit = maxTokens || MODEL_CONTEXT_LIMITS[modelId] || MODEL_CONTEXT_LIMITS.default;
  const totalUsed = usage?.totalTokens || 0;
  const usagePercentage = Math.min(100, (totalUsed / contextLimit) * 100);

  // Calculate cost
  const pricing = MODEL_PRICING[modelId] || MODEL_PRICING.default;
  const inputCost = ((usage?.promptTokens || 0) / 1_000_000) * pricing.input;
  const outputCost = ((usage?.completionTokens || 0) / 1_000_000) * pricing.output;
  const totalCost = inputCost + outputCost;

  // Determine if we should show a warning
  const showWarning = usagePercentage >= 75;

  if (!usage) {
    return null;
  }

  return (
    <div className={cn("relative", className)}>
      {/* Trigger button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={cn(
          "flex items-center gap-2 px-2 py-1 rounded-md text-xs transition-colors",
          "bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700",
          "border border-gray-200 dark:border-gray-700",
          showWarning && "border-amber-300 dark:border-amber-600"
        )}
      >
        {/* Usage indicator */}
        <div className="flex items-center gap-1.5">
          <div className="w-16 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all", getProgressColor(usagePercentage))}
              style={{ width: `${usagePercentage}%` }}
            />
          </div>
          <span className={cn("font-medium tabular-nums", getUsageColor(usagePercentage))}>
            {usagePercentage.toFixed(0)}%
          </span>
        </div>

        {/* Expand/collapse icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className={cn(
            "w-3 h-3 text-gray-400 transition-transform",
            isExpanded && "rotate-180"
          )}
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {/* Expanded details popover */}
      {isExpanded && (
        <div className="absolute top-full right-0 mt-2 z-50 w-72 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg">
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                Context Usage
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {modelId}
              </span>
            </div>
            {showWarning && (
              <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="w-4 h-4"
                >
                  <path
                    fillRule="evenodd"
                    d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z"
                    clipRule="evenodd"
                  />
                </svg>
                Context window {usagePercentage >= 90 ? "nearly full" : "filling up"}
              </div>
            )}
          </div>

          {/* Token breakdown */}
          <div className="px-4 py-3 space-y-2">
            {/* Progress bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500 dark:text-gray-400">
                  {formatNumber(totalUsed)} / {formatNumber(contextLimit)} tokens
                </span>
                <span className={cn("font-medium", getUsageColor(usagePercentage))}>
                  {usagePercentage.toFixed(1)}%
                </span>
              </div>
              <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={cn("h-full rounded-full transition-all", getProgressColor(usagePercentage))}
                  style={{ width: `${usagePercentage}%` }}
                />
              </div>
            </div>

            {/* Token details */}
            <div className="space-y-1.5 pt-2">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500 dark:text-gray-400">Input tokens</span>
                <span className="text-gray-900 dark:text-gray-100 tabular-nums">
                  {formatNumber(usage.promptTokens)}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500 dark:text-gray-400">Output tokens</span>
                <span className="text-gray-900 dark:text-gray-100 tabular-nums">
                  {formatNumber(usage.completionTokens)}
                </span>
              </div>
              {usage.reasoningTokens !== undefined && usage.reasoningTokens > 0 && (
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 dark:text-gray-400">Reasoning tokens</span>
                  <span className="text-gray-900 dark:text-gray-100 tabular-nums">
                    {formatNumber(usage.reasoningTokens)}
                  </span>
                </div>
              )}
              {usage.cachedTokens !== undefined && usage.cachedTokens > 0 && (
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 dark:text-gray-400">Cached tokens</span>
                  <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {formatNumber(usage.cachedTokens)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Cost estimate */}
          <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 rounded-b-lg">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500 dark:text-gray-400">Estimated cost</span>
              <span className="text-gray-900 dark:text-gray-100 font-medium">
                {formatCost(totalCost)}
              </span>
            </div>
            <div className="mt-1 flex justify-between text-[10px] text-gray-400 dark:text-gray-500">
              <span>Input: {formatCost(inputCost)}</span>
              <span>Output: {formatCost(outputCost)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ContextDisplay;
