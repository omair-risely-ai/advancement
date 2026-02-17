"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import type { EvalResult } from "@/lib/eval";

interface EvalResultsTableProps {
  results: EvalResult[];
}

function getScoreStatus(score: number): "pass" | "warning" | "fail" {
  if (score >= 0.7) return "pass";
  if (score >= 0.5) return "warning";
  return "fail";
}

function getStatusIcon(status: "pass" | "warning" | "fail") {
  switch (status) {
    case "pass":
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    case "warning":
      return <AlertCircle className="w-4 h-4 text-yellow-500" />;
    case "fail":
      return <XCircle className="w-4 h-4 text-red-500" />;
  }
}

function getStatusBg(status: "pass" | "warning" | "fail") {
  switch (status) {
    case "pass":
      return "bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400";
    case "warning":
      return "bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400";
    case "fail":
      return "bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400";
  }
}

function ResultRow({ result }: { result: EvalResult }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const status = getScoreStatus(result.scores.composite);

  return (
    <>
      <tr
        className="border-b border-gray-100 dark:border-[#3a3a3a] hover:bg-gray-50 dark:hover:bg-[#2a2a2a] cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <td className="px-4 py-3">
          <button className="text-gray-400">
            {isExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </td>
        <td className="px-4 py-3">
          <div className="flex items-center gap-2">
            {getStatusIcon(status)}
            <span
              className={cn(
                "px-2 py-0.5 rounded text-xs font-medium",
                getStatusBg(status)
              )}
            >
              {Math.round(result.scores.composite * 100)}%
            </span>
          </div>
        </td>
        <td className="px-4 py-3 max-w-xs">
          <p className="truncate text-sm text-gray-900 dark:text-[#e5e5e5]">
            {result.input.messages[0]?.content || "-"}
          </p>
        </td>
        <td className="px-4 py-3 max-w-xs">
          <p className="truncate text-sm text-gray-600 dark:text-[#e5e5e5]/70">
            {result.output?.response?.slice(0, 100) || "-"}
          </p>
        </td>
        <td className="px-4 py-3 text-sm text-gray-500 dark:text-[#e5e5e5]/50">
          {result.execution.latencyMs.toFixed(0)}ms
        </td>
        <td className="px-4 py-3 text-sm text-gray-500 dark:text-[#e5e5e5]/50">
          {result.tokenUsage?.totalTokens || "-"}
        </td>
      </tr>
      {isExpanded && (
        <tr className="bg-gray-50 dark:bg-[#1a1a1a]">
          <td colSpan={6} className="px-4 py-4">
            <div className="space-y-4">
              {/* Input */}
              <div>
                <h4 className="text-xs font-medium text-gray-500 dark:text-[#e5e5e5]/50 uppercase mb-1">
                  Input
                </h4>
                <p className="text-sm text-gray-900 dark:text-[#e5e5e5] whitespace-pre-wrap">
                  {result.input.messages[0]?.content}
                </p>
              </div>

              {/* Output */}
              <div>
                <h4 className="text-xs font-medium text-gray-500 dark:text-[#e5e5e5]/50 uppercase mb-1">
                  Output
                </h4>
                <p className="text-sm text-gray-700 dark:text-[#e5e5e5]/80 whitespace-pre-wrap max-h-48 overflow-y-auto">
                  {result.output?.response || "No response"}
                </p>
              </div>

              {/* Tool Calls */}
              {result.output?.toolCalls && result.output.toolCalls.length > 0 && (
                <div>
                  <h4 className="text-xs font-medium text-gray-500 dark:text-[#e5e5e5]/50 uppercase mb-1">
                    Tool Calls ({result.output.toolCalls.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {result.output.toolCalls.map((tc, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-400 rounded text-xs"
                      >
                        {tc.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Scores */}
              <div>
                <h4 className="text-xs font-medium text-gray-500 dark:text-[#e5e5e5]/50 uppercase mb-1">
                  Scores by Scorer
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {Object.entries(result.scores.byScorer).map(([name, score]) => (
                    <div
                      key={name}
                      className="p-2 bg-white dark:bg-[#202123] rounded border border-gray-200 dark:border-[#3a3a3a]"
                    >
                      <div className="text-xs text-gray-500 dark:text-[#e5e5e5]/50">
                        {name}
                      </div>
                      <div className="font-medium text-gray-900 dark:text-[#e5e5e5]">
                        {score.percentage}
                      </div>
                      {score.explanation && (
                        <div className="text-xs text-gray-500 dark:text-[#e5e5e5]/50 mt-1 line-clamp-2">
                          {score.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Error */}
              {result.execution.error && (
                <div className="p-3 bg-red-50 dark:bg-red-500/10 rounded-lg">
                  <h4 className="text-xs font-medium text-red-600 dark:text-red-400 uppercase mb-1">
                    Error
                  </h4>
                  <p className="text-sm text-red-700 dark:text-red-300">
                    {result.execution.error}
                  </p>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export function EvalResultsTable({ results }: EvalResultsTableProps) {
  return (
    <div className="bg-white dark:bg-[#202123] rounded-xl border border-gray-200 dark:border-[#3a3a3a] overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="bg-gray-50 dark:bg-[#1a1a1a] border-b border-gray-200 dark:border-[#3a3a3a]">
            <th className="w-10 px-4 py-3"></th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-[#e5e5e5]/50 uppercase">
              Score
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-[#e5e5e5]/50 uppercase">
              Input
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-[#e5e5e5]/50 uppercase">
              Output
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-[#e5e5e5]/50 uppercase">
              Latency
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-[#e5e5e5]/50 uppercase">
              Tokens
            </th>
          </tr>
        </thead>
        <tbody>
          {results.map((result) => (
            <ResultRow key={result.id} result={result} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
