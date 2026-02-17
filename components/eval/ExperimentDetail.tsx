"use client";

import { useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Play, Loader2, RefreshCw, Download, FileJson, FileSpreadsheet } from "lucide-react";
import { ScoreDistributionChart } from "./ScoreDistributionChart";
import { EvalResultsTable } from "./EvalResultsTable";
import { RunMetricsPanel } from "./RunMetricsPanel";
import { RunProgress } from "./RunProgress";
import { CategoryBreakdownChart } from "./CategoryBreakdownChart";
import type { EvalExperiment, EvalRun, EvalResult, RunAggregation } from "@/lib/eval";

interface ExperimentDetailProps {
  experiment: EvalExperiment;
  schoolId: string;
  onUpdate: (experiment: EvalExperiment) => void;
}

export function ExperimentDetail({
  experiment,
  schoolId,
  onUpdate,
}: ExperimentDetailProps) {
  const [runs, setRuns] = useState<EvalRun[]>([]);
  const [selectedRun, setSelectedRun] = useState<EvalRun | null>(null);
  const [results, setResults] = useState<EvalResult[]>([]);
  const [aggregation, setAggregation] = useState<RunAggregation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isStartingRun, setIsStartingRun] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch runs
  const fetchRuns = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/eval/experiments/${experiment.id}/runs?schoolId=${schoolId}`
      );
      if (!response.ok) throw new Error("Failed to fetch runs");

      const data = await response.json();
      setRuns(data.data || []);

      // Select most recent run
      if (data.data?.length > 0) {
        setSelectedRun(data.data[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load runs");
    } finally {
      setIsLoading(false);
    }
  }, [experiment.id, schoolId]);

  // Fetch results for selected run
  const fetchResults = useCallback(async () => {
    if (!selectedRun) return;

    try {
      const response = await fetch(
        `/api/eval/experiments/${experiment.id}/runs/${selectedRun.id}/results?schoolId=${schoolId}&aggregate=true`
      );
      if (!response.ok) throw new Error("Failed to fetch results");

      const data = await response.json();
      setResults(data.data.results || []);
      setAggregation(data.data.aggregation || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load results");
    }
  }, [experiment.id, selectedRun, schoolId]);

  useEffect(() => {
    fetchRuns();
  }, [fetchRuns]);

  useEffect(() => {
    if (selectedRun) {
      fetchResults();
    }
  }, [selectedRun, fetchResults]);

  // Poll for updates while running
  useEffect(() => {
    if (selectedRun?.status !== "running") return;

    const interval = setInterval(() => {
      fetchRuns();
      fetchResults();
    }, 3000);

    return () => clearInterval(interval);
  }, [selectedRun?.status, fetchRuns, fetchResults]);

  // Start new run
  const handleStartRun = async () => {
    try {
      setIsStartingRun(true);
      setError(null);

      const response = await fetch(
        `/api/eval/experiments/${experiment.id}/runs`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ schoolId }),
        }
      );

      if (!response.ok) throw new Error("Failed to start run");

      const data = await response.json();
      setRuns([data.data, ...runs]);
      setSelectedRun(data.data);
      onUpdate({ ...experiment, runCount: experiment.runCount + 1, status: "running" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start run");
    } finally {
      setIsStartingRun(false);
    }
  };

  // Export results
  const handleExport = async (format: "json" | "csv") => {
    if (!selectedRun) return;

    try {
      setIsExporting(true);
      setError(null);

      const response = await fetch(
        `/api/eval/experiments/${experiment.id}/runs/${selectedRun.id}/export?format=${format}&schoolId=${schoolId}`
      );

      if (!response.ok) throw new Error("Export failed");

      // Get filename from Content-Disposition header or generate one
      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = `eval-${experiment.name}-${selectedRun.id}.${format}`;
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="([^"]+)"/);
        if (match) filename = match[1];
      }

      // Download the file
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-[#e5e5e5]">
            {experiment.name}
          </h2>
          {experiment.description && (
            <p className="mt-1 text-gray-500 dark:text-[#e5e5e5]/60">
              {experiment.description}
            </p>
          )}
          <div className="mt-2 flex items-center gap-4 text-sm text-gray-500 dark:text-[#e5e5e5]/50">
            <span>Model: {experiment.config.model}</span>
            <span>·</span>
            <span>Thinking: {experiment.config.thinkingLevel}</span>
            <span>·</span>
            <span>Concurrency: {experiment.config.maxConcurrency}</span>
          </div>
        </div>
        <button
          onClick={handleStartRun}
          disabled={isStartingRun || experiment.status === "running"}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors",
            isStartingRun || experiment.status === "running"
              ? "bg-gray-100 dark:bg-[#3a3a3a] text-gray-400 cursor-not-allowed"
              : "bg-violet-600 hover:bg-violet-700 text-white"
          )}
        >
          {isStartingRun ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Play className="w-4 h-4" />
          )}
          {isStartingRun ? "Starting..." : "Run Evaluation"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Run selector */}
      {runs.length > 0 && (
        <div className="mb-6 flex items-center gap-4">
          <select
            value={selectedRun?.id || ""}
            onChange={(e) => {
              const run = runs.find((r) => r.id === e.target.value);
              setSelectedRun(run || null);
            }}
            className="px-3 py-2 rounded-lg border border-gray-200 dark:border-[#3a3a3a] bg-white dark:bg-[#202123] text-gray-900 dark:text-[#e5e5e5] text-sm"
          >
            {runs.map((run, idx) => (
              <option key={run.id} value={run.id}>
                Run #{runs.length - idx} - {run.status} (
                {new Date(run.createdAt).toLocaleString()})
              </option>
            ))}
          </select>
          <button
            onClick={() => {
              fetchRuns();
              fetchResults();
            }}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-[#e5e5e5] rounded-lg hover:bg-gray-100 dark:hover:bg-[#3a3a3a]"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Export buttons */}
          {selectedRun && selectedRun.status === "completed" && (
            <div className="flex items-center gap-1 ml-2 pl-2 border-l border-gray-200 dark:border-[#3a3a3a]">
              <button
                onClick={() => handleExport("json")}
                disabled={isExporting}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                  isExporting
                    ? "bg-gray-100 dark:bg-[#3a3a3a] text-gray-400 cursor-not-allowed"
                    : "bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-500/20"
                )}
                title="Export as JSON (for Claude analysis)"
              >
                {isExporting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FileJson className="w-3.5 h-3.5" />
                )}
                JSON
              </button>
              <button
                onClick={() => handleExport("csv")}
                disabled={isExporting}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                  isExporting
                    ? "bg-gray-100 dark:bg-[#3a3a3a] text-gray-400 cursor-not-allowed"
                    : "bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-500/20"
                )}
                title="Export as CSV (for spreadsheets)"
              >
                {isExporting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                )}
                CSV
              </button>
            </div>
          )}
        </div>
      )}

      {/* Loading */}
      {isLoading ? (
        <div className="py-12 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
        </div>
      ) : runs.length === 0 ? (
        <div className="py-12 text-center text-gray-500 dark:text-[#e5e5e5]/50">
          <p>No runs yet. Click &quot;Run Evaluation&quot; to start.</p>
        </div>
      ) : selectedRun ? (
        <>
          {/* Progress for running */}
          {selectedRun.status === "running" && (
            <RunProgress run={selectedRun} />
          )}

          {/* Metrics Panel */}
          <RunMetricsPanel run={selectedRun} />

          {/* Category Breakdown */}
          {aggregation && aggregation.categoryBreakdown && aggregation.categoryBreakdown.length > 0 && (
            <div className="mt-6">
              <CategoryBreakdownChart breakdown={aggregation.categoryBreakdown} />
            </div>
          )}

          {/* Score Distribution */}
          {aggregation && results.length > 0 && (
            <div className="mt-6 p-6 bg-white dark:bg-[#202123] rounded-xl border border-gray-200 dark:border-[#3a3a3a]">
              <h3 className="text-lg font-medium text-gray-900 dark:text-[#e5e5e5] mb-4">
                Score Distribution
              </h3>
              <ScoreDistributionChart aggregation={aggregation} />
            </div>
          )}

          {/* Results Table */}
          {results.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-[#e5e5e5] mb-4">
                Results ({results.length})
              </h3>
              <EvalResultsTable results={results} />
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
