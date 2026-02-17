"use client";

import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import type { EvalDataset, EvalExperiment } from "@/lib/eval";

interface CreateExperimentDialogProps {
  datasets: EvalDataset[];
  onClose: () => void;
  onCreate: (data: {
    name: string;
    description?: string;
    datasetId: string;
    config: EvalExperiment["config"];
  }) => Promise<void>;
}

export function CreateExperimentDialog({
  datasets,
  onClose,
  onCreate,
}: CreateExperimentDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [datasetId, setDatasetId] = useState(datasets[0]?.id || "");
  const [model, setModel] = useState("gemini-2.5-flash");
  const [thinkingLevel, setThinkingLevel] = useState<"off" | "fast" | "balanced" | "deep">("balanced");
  const [webSearchEnabled, setWebSearchEnabled] = useState(true);
  const [maxConcurrency, setMaxConcurrency] = useState(3);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    if (!datasetId) {
      setError("Please select a dataset");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await onCreate({
        name: name.trim(),
        description: description.trim() || undefined,
        datasetId,
        config: {
          targetEndpoint: "/api/chat/advisor",
          model,
          thinkingLevel,
          webSearchEnabled,
          maxConcurrency,
          timeout: 60000,
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create experiment");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
      <div className="w-full max-w-lg bg-white dark:bg-[#202123] rounded-xl shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-[#3a3a3a]">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-[#e5e5e5]">
            Create Experiment
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-[#e5e5e5] rounded-lg hover:bg-gray-100 dark:hover:bg-[#3a3a3a]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-[#e5e5e5]/80 mb-1">
              Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Baseline Evaluation"
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-[#3a3a3a] bg-white dark:bg-[#171717] text-gray-900 dark:text-[#e5e5e5] focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-[#e5e5e5]/80 mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
              rows={2}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-[#3a3a3a] bg-white dark:bg-[#171717] text-gray-900 dark:text-[#e5e5e5] focus:ring-2 focus:ring-violet-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Dataset */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-[#e5e5e5]/80 mb-1">
              Dataset *
            </label>
            <select
              value={datasetId}
              onChange={(e) => setDatasetId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-[#3a3a3a] bg-white dark:bg-[#171717] text-gray-900 dark:text-[#e5e5e5] focus:ring-2 focus:ring-violet-500"
            >
              {datasets.map((dataset) => (
                <option key={dataset.id} value={dataset.id}>
                  {dataset.name} ({dataset.testCaseCount} test cases)
                </option>
              ))}
            </select>
          </div>

          {/* Model */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-[#e5e5e5]/80 mb-1">
              Model
            </label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-[#3a3a3a] bg-white dark:bg-[#171717] text-gray-900 dark:text-[#e5e5e5] focus:ring-2 focus:ring-violet-500"
            >
              <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
              <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
            </select>
          </div>

          {/* Thinking Level */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-[#e5e5e5]/80 mb-1">
              Thinking Level
            </label>
            <select
              value={thinkingLevel}
              onChange={(e) => setThinkingLevel(e.target.value as typeof thinkingLevel)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-[#3a3a3a] bg-white dark:bg-[#171717] text-gray-900 dark:text-[#e5e5e5] focus:ring-2 focus:ring-violet-500"
            >
              <option value="off">Off</option>
              <option value="fast">Fast</option>
              <option value="balanced">Balanced</option>
              <option value="deep">Deep</option>
            </select>
          </div>

          {/* Web Search & Concurrency */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={webSearchEnabled}
                  onChange={(e) => setWebSearchEnabled(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                />
                <span className="text-sm text-gray-700 dark:text-[#e5e5e5]/80">
                  Web Search
                </span>
              </label>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-[#e5e5e5]/80 mb-1">
                Concurrency
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={maxConcurrency}
                onChange={(e) => setMaxConcurrency(parseInt(e.target.value) || 3)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-[#3a3a3a] bg-white dark:bg-[#171717] text-gray-900 dark:text-[#e5e5e5] focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 dark:text-[#e5e5e5] hover:bg-gray-100 dark:hover:bg-[#3a3a3a] rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Experiment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
