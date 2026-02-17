"use client";

import { cn } from "@/lib/utils";
import type { GPARecoveryCanvasData, GPARecoveryScenario } from "@/lib/types";
import { TrendingUp, Target, Clock, AlertCircle, CheckCircle, ChevronRight } from "lucide-react";

interface GPARecoveryCanvasProps {
  data: GPARecoveryCanvasData;
  className?: string;
}

function FeasibilityBadge({ feasibility }: { feasibility: GPARecoveryScenario["feasibility"] }) {
  const styles = {
    easy: "bg-green-500/20 text-green-400 border-green-500/30",
    moderate: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    challenging: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    very_challenging: "bg-red-500/20 text-red-400 border-red-500/30",
  };

  const labels = {
    easy: "Easy",
    moderate: "Moderate",
    challenging: "Challenging",
    very_challenging: "Very Challenging",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
        styles[feasibility]
      )}
    >
      {labels[feasibility]}
    </span>
  );
}

function ScenarioCard({ scenario, isSelected }: { scenario: GPARecoveryScenario; isSelected?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-lg border p-4 transition-all cursor-pointer hover:shadow-md",
        isSelected
          ? "border-violet-500 dark:border-violet-400 bg-violet-50 dark:bg-violet-500/10"
          : "border-[var(--stroke)]"
      )}
      style={!isSelected ? { background: 'var(--white)' } : undefined}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h4 className="font-medium" style={{ color: 'var(--text-primary)' }}>{scenario.name}</h4>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>{scenario.description}</p>
        </div>
        <FeasibilityBadge feasibility={scenario.feasibility} />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div>
          <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>Projected GPA</p>
          <p className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>{scenario.projectedGPA.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>Credits Needed</p>
          <p className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>{scenario.requiredCredits}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>Timeframe</p>
          <p className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>{scenario.timeframe}</p>
        </div>
      </div>

      {scenario.semesterPlan.length > 0 && (
        <div className="pt-3 mt-3" style={{ borderTop: '1px solid var(--stroke)' }}>
          <p className="text-xs uppercase tracking-wider mb-2" style={{ color: 'var(--text-tertiary)' }}>Semester Plan</p>
          <div className="space-y-2">
            {scenario.semesterPlan.slice(0, 2).map((semester, idx) => (
              <div key={idx} className="flex items-center justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>{semester.term}</span>
                <div className="flex items-center gap-2">
                  <span style={{ color: 'var(--text-tertiary)' }}>{semester.credits} cr</span>
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                    Target: {semester.targetGPA.toFixed(1)}
                  </span>
                </div>
              </div>
            ))}
            {scenario.semesterPlan.length > 2 && (
              <button className="flex items-center text-xs text-violet-600 dark:text-violet-400 hover:underline">
                View {scenario.semesterPlan.length - 2} more semesters
                <ChevronRight className="w-3 h-3 ml-0.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function GPARecoveryCanvas({ data, className }: GPARecoveryCanvasProps) {
  const gpaGap = data.targetGPA - data.currentGPA;

  return (
    <div className={cn("p-6 space-y-6", className)}>
      {/* Header Summary */}
      <div className="bg-gradient-to-r from-violet-500/10 to-indigo-500/10 dark:from-violet-500/20 dark:to-indigo-500/20 rounded-xl p-6 border border-violet-200 dark:border-violet-500/30">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-violet-600 dark:text-violet-400" />
          <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>GPA Recovery Plan</h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>Current GPA</p>
            <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{data.currentGPA.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>Target GPA</p>
            <p className="text-2xl font-bold text-violet-600 dark:text-violet-400">{data.targetGPA.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>Gap to Close</p>
            <p className={cn(
              "text-2xl font-bold",
              gpaGap > 0.5 ? "text-red-500" : gpaGap > 0.2 ? "text-amber-500" : "text-green-500"
            )}>
              +{gpaGap.toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>Credits Completed</p>
            <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{data.creditsCompleted}</p>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-violet-200 dark:border-violet-500/30">
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            <span className="font-medium">{data.student.name}</span> • {data.student.major}
          </p>
        </div>
      </div>

      {/* Recovery Scenarios */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <Target className="w-5 h-5" />
          Recovery Scenarios
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          {data.scenarios.map((scenario, idx) => (
            <ScenarioCard key={scenario.id} scenario={scenario} isSelected={idx === 0} />
          ))}
        </div>
      </div>

      {/* Recommendations */}
      {data.recommendations.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-500/10 rounded-lg p-4 border border-amber-200 dark:border-amber-500/30">
          <h4 className="font-medium text-amber-800 dark:text-amber-300 mb-3 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            Recommendations
          </h4>
          <ul className="space-y-2">
            {data.recommendations.map((rec, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-amber-700 dark:text-amber-200/80">
                <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                {rec}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
