"use client";

import { useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { X, FlaskConical, Plus, Loader2 } from "lucide-react";
import { ExperimentSidebar } from "./ExperimentSidebar";
import { ExperimentDetail } from "./ExperimentDetail";
import { CreateExperimentDialog } from "./CreateExperimentDialog";
import type { EvalExperiment, EvalDataset } from "@/lib/eval";

interface EvalModalProps {
  isOpen: boolean;
  onClose: () => void;
  schoolId?: string;
}

export function EvalModal({
  isOpen,
  onClose,
  schoolId = "default-school",
}: EvalModalProps) {
  const [datasets, setDatasets] = useState<EvalDataset[]>([]);
  const [experiments, setExperiments] = useState<EvalExperiment[]>([]);
  const [selectedExperiment, setSelectedExperiment] = useState<EvalExperiment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  // Fetch datasets and experiments
  const fetchData = useCallback(async () => {
    try {
      setError(null);
      setIsLoading(true);

      const [datasetsRes, experimentsRes] = await Promise.all([
        fetch(`/api/eval/datasets?schoolId=${schoolId}`),
        fetch(`/api/eval/experiments?schoolId=${schoolId}`),
      ]);

      if (!datasetsRes.ok || !experimentsRes.ok) {
        throw new Error("Failed to fetch data");
      }

      const datasetsData = await datasetsRes.json();
      const experimentsData = await experimentsRes.json();

      setDatasets(datasetsData.data || []);
      setExperiments(experimentsData.data || []);

      // Select first experiment if none selected
      if (!selectedExperiment && experimentsData.data?.length > 0) {
        setSelectedExperiment(experimentsData.data[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setIsLoading(false);
    }
  }, [schoolId, selectedExperiment]);

  useEffect(() => {
    if (isOpen) {
      fetchData();
    }
  }, [isOpen, fetchData]);

  // Handle keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleCreateExperiment = async (data: {
    name: string;
    description?: string;
    datasetId: string;
    config: EvalExperiment["config"];
  }) => {
    try {
      const response = await fetch("/api/eval/experiments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, schoolId }),
      });

      if (!response.ok) {
        throw new Error("Failed to create experiment");
      }

      const result = await response.json();
      setExperiments([result.data, ...experiments]);
      setSelectedExperiment(result.data);
      setShowCreateDialog(false);
    } catch (err) {
      throw err;
    }
  };

  const handleDeleteExperiment = async (experimentId: string) => {
    try {
      const response = await fetch(
        `/api/eval/experiments/${experimentId}?schoolId=${schoolId}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error("Failed to delete experiment");
      }

      setExperiments(experiments.filter((e) => e.id !== experimentId));
      if (selectedExperiment?.id === experimentId) {
        setSelectedExperiment(experiments[0] || null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  const handleImportDataset = async () => {
    try {
      const response = await fetch("/api/eval/datasets/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schoolId }),
      });

      if (!response.ok) {
        throw new Error("Failed to import prompts");
      }

      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to import");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-gray-50 dark:bg-[#171717]">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white dark:bg-[#202123] border-b border-gray-200 dark:border-[#3a3a3a]">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <FlaskConical className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-[#e5e5e5]">
              Evaluations
            </h1>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 dark:text-[#e5e5e5]/50 hover:text-gray-600 dark:hover:text-[#e5e5e5] hover:bg-gray-100 dark:hover:bg-[#3a3a3a] transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="flex h-[calc(100vh-65px)]">
        {/* Sidebar */}
        <div className="w-72 border-r border-gray-200 dark:border-[#3a3a3a] bg-white dark:bg-[#202123] flex flex-col">
          <div className="p-4 border-b border-gray-200 dark:border-[#3a3a3a]">
            <button
              onClick={() => setShowCreateDialog(true)}
              disabled={datasets.length === 0}
              className={cn(
                "w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors",
                datasets.length === 0
                  ? "bg-gray-100 dark:bg-[#3a3a3a] text-gray-400 cursor-not-allowed"
                  : "bg-violet-600 hover:bg-violet-700 text-white"
              )}
            >
              <Plus className="w-4 h-4" />
              New Experiment
            </button>
            {datasets.length === 0 && (
              <button
                onClick={handleImportDataset}
                className="w-full mt-2 text-sm text-violet-600 dark:text-violet-400 hover:underline"
              >
                Import Advisor Prompts
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          ) : (
            <ExperimentSidebar
              experiments={experiments}
              selectedId={selectedExperiment?.id || null}
              onSelect={setSelectedExperiment}
              onDelete={handleDeleteExperiment}
            />
          )}
        </div>

        {/* Detail Panel */}
        <div className="flex-1 overflow-auto bg-gray-50 dark:bg-[#171717]">
          {error && (
            <div className="m-6 p-4 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-sm">
              {error}
            </div>
          )}

          {selectedExperiment ? (
            <ExperimentDetail
              experiment={selectedExperiment}
              schoolId={schoolId}
              onUpdate={(updated) => {
                setExperiments(
                  experiments.map((e) => (e.id === updated.id ? updated : e))
                );
                setSelectedExperiment(updated);
              }}
            />
          ) : (
            <div className="h-full flex items-center justify-center text-gray-500 dark:text-[#e5e5e5]/50">
              <div className="text-center">
                <FlaskConical className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-[#3a3a3a]" />
                <p>Select an experiment or create a new one</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Dialog */}
      {showCreateDialog && (
        <CreateExperimentDialog
          datasets={datasets}
          onClose={() => setShowCreateDialog(false)}
          onCreate={handleCreateExperiment}
        />
      )}
    </div>
  );
}
