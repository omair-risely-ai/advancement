"use client";

import { cn } from "@/lib/utils";
import { FlaskConical, Trash2, Play, CheckCircle, XCircle, Clock } from "lucide-react";
import type { EvalExperiment } from "@/lib/eval";

interface ExperimentSidebarProps {
  experiments: EvalExperiment[];
  selectedId: string | null;
  onSelect: (experiment: EvalExperiment) => void;
  onDelete: (id: string) => void;
}

function getStatusIcon(status: EvalExperiment["status"]) {
  switch (status) {
    case "running":
      return <Play className="w-3.5 h-3.5 text-blue-500" />;
    case "completed":
      return <CheckCircle className="w-3.5 h-3.5 text-green-500" />;
    case "failed":
      return <XCircle className="w-3.5 h-3.5 text-red-500" />;
    default:
      return <Clock className="w-3.5 h-3.5 text-gray-400" />;
  }
}

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function ExperimentSidebar({
  experiments,
  selectedId,
  onSelect,
  onDelete,
}: ExperimentSidebarProps) {
  if (experiments.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 text-center text-gray-500 dark:text-[#e5e5e5]/50">
        <div>
          <FlaskConical className="w-10 h-10 mx-auto mb-2 text-gray-300 dark:text-[#3a3a3a]" />
          <p className="text-sm">No experiments yet</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {experiments.map((experiment) => (
        <div
          key={experiment.id}
          className={cn(
            "group relative px-4 py-3 border-b border-gray-100 dark:border-[#3a3a3a] cursor-pointer transition-colors",
            selectedId === experiment.id
              ? "bg-violet-50 dark:bg-violet-500/10"
              : "hover:bg-gray-50 dark:hover:bg-[#2a2a2a]"
          )}
          onClick={() => onSelect(experiment)}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                {getStatusIcon(experiment.status)}
                <h3
                  className={cn(
                    "font-medium truncate",
                    selectedId === experiment.id
                      ? "text-violet-700 dark:text-violet-400"
                      : "text-gray-900 dark:text-[#e5e5e5]"
                  )}
                >
                  {experiment.name}
                </h3>
              </div>
              <div className="mt-1 flex items-center gap-2 text-xs text-gray-500 dark:text-[#e5e5e5]/50">
                <span>{experiment.runCount} runs</span>
                <span>·</span>
                <span>{formatDate(experiment.createdAt)}</span>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(experiment.id);
              }}
              className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
