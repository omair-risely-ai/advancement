"use client";

import { Loader2, CheckCircle, XCircle, Clock } from "lucide-react";
import type { EvalRun, EvalResult } from "@/lib/eval";

interface RunProgressProps {
  run: EvalRun;
  currentResult?: EvalResult;
  currentTestName?: string;
}

export function RunProgress({ run, currentResult, currentTestName }: RunProgressProps) {
  const { metrics } = run;
  const completed = metrics.completedTestCases + metrics.failedTestCases;
  const total = metrics.totalTestCases || 1;
  const percentage = Math.round((completed / total) * 100);
  const passedCount = metrics.passedTestCases || (metrics.completedTestCases - metrics.failedTestCases);
  const failedCount = metrics.failedTestCases || 0;

  return (
    <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-500/10 dark:to-indigo-500/10 rounded-xl border border-blue-200 dark:border-blue-500/30">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            </div>
          </div>
          <div>
            <span className="font-semibold text-blue-700 dark:text-blue-400">
              Running Evaluation
            </span>
            <span className="ml-2 text-blue-600 dark:text-blue-300">
              Test {completed + 1} of {total}
            </span>
          </div>
        </div>

        {/* Quick stats */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5 text-green-600 dark:text-green-400">
            <CheckCircle className="w-4 h-4" />
            <span>{passedCount} passed</span>
          </div>
          <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400">
            <XCircle className="w-4 h-4" />
            <span>{failedCount} failed</span>
          </div>
          {metrics.averageLatencyMs > 0 && (
            <div className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400">
              <Clock className="w-4 h-4" />
              <span>{formatLatency(metrics.averageLatencyMs)} avg</span>
            </div>
          )}
        </div>
      </div>

      {/* Current test info */}
      {currentTestName && (
        <div className="mb-3 px-3 py-2 bg-white/50 dark:bg-[#202123]/50 rounded-lg border border-blue-200/50 dark:border-blue-500/20">
          <div className="text-xs text-blue-600 dark:text-blue-400 mb-1">Currently testing:</div>
          <div className="text-sm font-medium text-gray-900 dark:text-[#e5e5e5] truncate">
            {currentTestName}
          </div>
        </div>
      )}

      {/* Progress bar */}
      <div className="h-3 bg-blue-100 dark:bg-blue-500/20 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-300 rounded-full"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="mt-2 flex justify-between text-sm text-blue-600 dark:text-blue-300">
        <span className="font-medium">{percentage}% complete</span>
        {metrics.averageLatencyMs > 0 && (
          <span>
            ~{formatTimeRemaining((total - completed) * metrics.averageLatencyMs)} remaining
          </span>
        )}
      </div>
    </div>
  );
}

function formatLatency(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function formatTimeRemaining(ms: number): string {
  if (ms < 60000) return `${Math.round(ms / 1000)}s`;
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.round((ms % 60000) / 1000);
  return `${minutes}m ${seconds}s`;
}
