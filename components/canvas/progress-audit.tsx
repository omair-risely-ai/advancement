"use client";

import { cn } from "@/lib/utils";
import type { ProgressAuditCanvasData, ProgressCategory, ProgressRequirement, ProgressAlert } from "@/lib/types";
import { GraduationCap, CheckCircle2, Clock, AlertTriangle, XCircle, ChevronDown, ChevronRight, BookOpen, Target, Info } from "lucide-react";
import { useState } from "react";

interface ProgressAuditCanvasProps {
  data: ProgressAuditCanvasData;
  className?: string;
}

function StatusIcon({ status }: { status: ProgressRequirement["status"] }) {
  switch (status) {
    case "completed":
      return <CheckCircle2 className="w-4 h-4 text-green-500" />;
    case "in_progress":
      return <Clock className="w-4 h-4 text-blue-500" />;
    case "waived":
      return <CheckCircle2 className="w-4 h-4 text-gray-400" />;
    default:
      return <div className="w-4 h-4 rounded-full border-2" style={{ borderColor: 'var(--stroke)' }} />;
  }
}

function CategoryProgress({ category }: { category: ProgressCategory }) {
  const [expanded, setExpanded] = useState(false);
  const progress = Math.round((category.completed / category.required) * 100);
  const inProgressPct = Math.round((category.inProgress / category.required) * 100);

  const typeColors: Record<string, string> = {
    core: "bg-violet-500",
    major: "bg-blue-500",
    elective: "bg-emerald-500",
    general_ed: "bg-amber-500",
    minor: "bg-pink-500",
  };

  return (
    <div className="rounded-lg border" style={{ background: 'var(--white)', borderColor: 'var(--stroke)' }}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:opacity-90 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={cn("w-2 h-10 rounded-full", typeColors[category.type] || "bg-gray-400")} />
          <div className="text-left">
            <h4 className="font-medium" style={{ color: 'var(--text-primary)' }}>{category.name}</h4>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              {category.completed} of {category.required} credits
              {category.inProgress > 0 && ` (${category.inProgress} in progress)`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-32 h-2 rounded-full overflow-hidden" style={{ background: 'var(--surface)' }}>
            <div
              className="h-full flex"
              style={{ width: `${Math.min(progress + inProgressPct, 100)}%` }}
            >
              <div
                className="bg-green-500 h-full"
                style={{ width: `${(progress / (progress + inProgressPct)) * 100}%` }}
              />
              <div
                className="bg-blue-400 h-full"
                style={{ width: `${(inProgressPct / (progress + inProgressPct)) * 100}%` }}
              />
            </div>
          </div>
          <span className="text-sm font-medium w-12 text-right" style={{ color: 'var(--text-secondary)' }}>
            {progress}%
          </span>
          {expanded ? (
            <ChevronDown className="w-5 h-5" style={{ color: 'var(--text-tertiary)' }} />
          ) : (
            <ChevronRight className="w-5 h-5" style={{ color: 'var(--text-tertiary)' }} />
          )}
        </div>
      </button>

      {expanded && (
        <div className="p-4" style={{ borderTop: '1px solid var(--stroke)' }}>
          <div className="space-y-2">
            {category.requirements.map((req) => (
              <div
                key={req.id}
                className={cn(
                  "flex items-start gap-3 p-2 rounded-lg",
                  req.status === "completed" && "bg-green-50 dark:bg-green-500/10",
                  req.status === "in_progress" && "bg-blue-50 dark:bg-blue-500/10",
                  req.status === "waived" && "bg-gray-50 dark:bg-gray-500/10"
                )}
              >
                <StatusIcon status={req.status} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className={cn(
                      "text-sm font-medium",
                      req.status === "completed" ? "text-green-700 dark:text-green-300" :
                      req.status === "in_progress" ? "text-blue-700 dark:text-blue-300" :
                      req.status === "waived" ? "text-gray-500 dark:text-gray-400 line-through" :
                      ""
                    )}
                    style={req.status === "not_started" ? { color: 'var(--text-secondary)' } : undefined}
                    >
                      {req.name}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                      {req.credits} cr
                    </span>
                  </div>
                  {req.satisfiedBy && (
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
                      Satisfied by: {req.satisfiedBy} {req.grade && `(${req.grade})`}
                    </p>
                  )}
                  {req.alternatives && req.alternatives.length > 0 && req.status === "not_started" && (
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)', opacity: 0.7 }}>
                      Options: {req.alternatives.join(", ")}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AlertCard({ alert }: { alert: ProgressAlert }) {
  const styles = {
    warning: "bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300",
    error: "bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/30 text-red-800 dark:text-red-300",
    info: "bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/30 text-blue-800 dark:text-blue-300",
  };

  const icons = {
    warning: <AlertTriangle className="w-4 h-4" />,
    error: <XCircle className="w-4 h-4" />,
    info: <Info className="w-4 h-4" />,
  };

  return (
    <div className={cn("flex items-start gap-3 p-3 rounded-lg border", styles[alert.type])}>
      {icons[alert.type]}
      <div>
        <p className="text-sm font-medium">{alert.message}</p>
        {alert.actionRequired && (
          <p className="text-xs mt-1 opacity-80">Action: {alert.actionRequired}</p>
        )}
      </div>
    </div>
  );
}

export function ProgressAuditCanvas({ data, className }: ProgressAuditCanvasProps) {
  const { overallProgress } = data;

  return (
    <div className={cn("p-6 space-y-6", className)}>
      {/* Header Summary */}
      <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 dark:from-emerald-500/20 dark:to-teal-500/20 rounded-xl p-6 border border-emerald-200 dark:border-emerald-500/30">
        <div className="flex items-center gap-2 mb-4">
          <GraduationCap className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Degree Progress Audit</h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div>
            <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>Completed</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">{overallProgress.completed}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>In Progress</p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{overallProgress.inProgress}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>Remaining</p>
            <p className="text-2xl font-bold" style={{ color: 'var(--text-secondary)' }}>{overallProgress.remaining}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>Total Required</p>
            <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{overallProgress.totalRequired}</p>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Overall Progress</span>
            <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              {overallProgress.percentComplete}%
            </span>
          </div>
          <div className="w-full h-3 rounded-full overflow-hidden" style={{ background: 'var(--surface)' }}>
            <div
              className="h-full flex"
              style={{
                width: `${Math.min(
                  ((overallProgress.completed + overallProgress.inProgress) / overallProgress.totalRequired) * 100,
                  100
                )}%`
              }}
            >
              <div
                className="bg-green-500 h-full transition-all"
                style={{
                  width: `${(overallProgress.completed / (overallProgress.completed + overallProgress.inProgress)) * 100}%`
                }}
              />
              <div
                className="bg-blue-400 h-full transition-all"
                style={{
                  width: `${(overallProgress.inProgress / (overallProgress.completed + overallProgress.inProgress)) * 100}%`
                }}
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-emerald-200 dark:border-emerald-500/30 flex flex-wrap gap-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <span><span className="font-medium">{data.student.name}</span></span>
          <span>•</span>
          <span>{data.major}</span>
          <span>•</span>
          <span>Expected: {data.expectedGraduation}</span>
        </div>
      </div>

      {/* Alerts */}
      {data.alerts.length > 0 && (
        <div className="space-y-2">
          {data.alerts.map((alert) => (
            <AlertCard key={alert.id} alert={alert} />
          ))}
        </div>
      )}

      {/* Milestones */}
      {data.milestones.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Target className="w-5 h-5" />
            Milestones
          </h3>
          <div className="flex flex-wrap gap-3">
            {data.milestones.map((milestone) => (
              <div
                key={milestone.id}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg border text-sm",
                  milestone.status === "completed" && "bg-green-50 dark:bg-green-500/10 border-green-200 dark:border-green-500/30 text-green-700 dark:text-green-300",
                  milestone.status === "upcoming" && "bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/30 text-blue-700 dark:text-blue-300",
                  milestone.status === "overdue" && "bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300",
                  milestone.status === "at_risk" && "bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-300"
                )}
              >
                {milestone.status === "completed" ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : milestone.status === "overdue" ? (
                  <XCircle className="w-4 h-4" />
                ) : milestone.status === "at_risk" ? (
                  <AlertTriangle className="w-4 h-4" />
                ) : (
                  <Clock className="w-4 h-4" />
                )}
                <span className="font-medium">{milestone.name}</span>
                {milestone.dueDate && (
                  <span className="opacity-70">({milestone.dueDate})</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Requirements by Category */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <BookOpen className="w-5 h-5" />
          Requirements by Category
        </h3>
        <div className="space-y-3">
          {data.categories.map((category) => (
            <CategoryProgress key={category.id} category={category} />
          ))}
        </div>
      </div>
    </div>
  );
}
