"use client";

import { Clock, Zap, DollarSign, CheckCircle, XCircle, BarChart3, Target, TrendingUp, Users } from "lucide-react";
import type { EvalRun } from "@/lib/eval";

interface RunMetricsPanelProps {
  run: EvalRun;
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.round((ms % 60000) / 1000);
  return `${minutes}m ${seconds}s`;
}

function formatTokens(count: number): string {
  if (count < 1000) return count.toString();
  if (count < 1_000_000) return `${(count / 1000).toFixed(1)}K`;
  return `${(count / 1_000_000).toFixed(2)}M`;
}

function formatCost(cost: number): string {
  if (cost < 0.01) return `$${cost.toFixed(4)}`;
  return `$${cost.toFixed(2)}`;
}

function formatPercentage(value: number): string {
  return `${Math.round(value * 100)}%`;
}

export function RunMetricsPanel({ run }: RunMetricsPanelProps) {
  const { metrics } = run;

  // Calculate pass rate
  const passRate = metrics.totalTestCases > 0
    ? (metrics.passedTestCases || metrics.completedTestCases - metrics.failedTestCases) / metrics.totalTestCases
    : 0;

  const metricCards = [
    // Primary metrics (first row)
    {
      label: "Pass Rate",
      value: formatPercentage(passRate),
      subtitle: `${metrics.passedTestCases || (metrics.completedTestCases - metrics.failedTestCases)}/${metrics.totalTestCases} passed`,
      icon: Target,
      color: passRate >= 0.7 ? "text-green-500" : passRate >= 0.5 ? "text-yellow-500" : "text-red-500",
      bgColor: passRate >= 0.7 ? "bg-green-50 dark:bg-green-500/10" : passRate >= 0.5 ? "bg-yellow-50 dark:bg-yellow-500/10" : "bg-red-50 dark:bg-red-500/10",
    },
    {
      label: "Tool Accuracy",
      value: formatPercentage(metrics.toolSelectionAccuracy || 0),
      subtitle: "Correct tool selection",
      icon: TrendingUp,
      color: (metrics.toolSelectionAccuracy || 0) >= 0.7 ? "text-green-500" : "text-yellow-500",
      bgColor: (metrics.toolSelectionAccuracy || 0) >= 0.7 ? "bg-green-50 dark:bg-green-500/10" : "bg-yellow-50 dark:bg-yellow-500/10",
    },
    {
      label: "Context Accuracy",
      value: formatPercentage(metrics.studentContextAccuracy || 0),
      subtitle: "Student detection",
      icon: Users,
      color: (metrics.studentContextAccuracy || 0) >= 0.7 ? "text-blue-500" : "text-yellow-500",
      bgColor: "bg-blue-50 dark:bg-blue-500/10",
    },
    {
      label: "Avg Latency",
      value: formatDuration(metrics.averageLatencyMs),
      subtitle: "Response time",
      icon: Clock,
      color: "text-purple-500",
      bgColor: "bg-purple-50 dark:bg-purple-500/10",
    },
  ];

  const secondaryMetrics = [
    {
      label: "Completed",
      value: `${metrics.completedTestCases}/${metrics.totalTestCases}`,
      icon: CheckCircle,
      color: "text-green-500",
    },
    {
      label: "Failed",
      value: metrics.failedTestCases.toString(),
      icon: XCircle,
      color: metrics.failedTestCases > 0 ? "text-red-500" : "text-gray-400",
    },
    {
      label: "Avg Score",
      value: `${Math.round(metrics.averageScore * 100)}%`,
      icon: BarChart3,
      color: metrics.averageScore >= 0.7 ? "text-green-500" : metrics.averageScore >= 0.5 ? "text-yellow-500" : "text-red-500",
    },
    {
      label: "Total Tokens",
      value: formatTokens(metrics.tokenUsage.total),
      icon: Zap,
      color: "text-purple-500",
    },
    {
      label: "Est. Cost",
      value: formatCost(metrics.estimatedCostUsd),
      icon: DollarSign,
      color: "text-emerald-500",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Primary metrics - large cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {metricCards.map((card) => (
          <div
            key={card.label}
            className="bg-white dark:bg-[#202123] rounded-xl border border-gray-200 dark:border-[#3a3a3a] p-4"
          >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${card.bgColor}`}>
              <card.icon className={`w-5 h-5 ${card.color}`} />
            </div>
            <div className="text-sm text-gray-500 dark:text-[#e5e5e5]/50 mb-1">
              {card.label}
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-[#e5e5e5]">
              {card.value}
            </div>
            <div className="text-xs text-gray-400 dark:text-[#e5e5e5]/40 mt-1">
              {card.subtitle}
            </div>
          </div>
        ))}
      </div>

      {/* Secondary metrics - smaller row */}
      <div className="grid grid-cols-5 gap-3">
        {secondaryMetrics.map((card) => (
          <div
            key={card.label}
            className="bg-white dark:bg-[#202123] rounded-lg border border-gray-200 dark:border-[#3a3a3a] p-3"
          >
            <div className="flex items-center gap-2 mb-1">
              <card.icon className={`w-3.5 h-3.5 ${card.color}`} />
              <span className="text-xs text-gray-500 dark:text-[#e5e5e5]/50">
                {card.label}
              </span>
            </div>
            <div className="text-lg font-semibold text-gray-900 dark:text-[#e5e5e5]">
              {card.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
