"use client";

import { useState, useMemo, useCallback } from "react";
import { cn } from "@/lib/utils";
import type { InterventionCanvasData, Touchpoint } from "@/lib/types";
import { InterventionHeader } from "./InterventionHeader";
import { TimelineView } from "./TimelineView";
import { TouchpointDetail } from "./TouchpointDetail";

interface InterventionCanvasProps {
  data: InterventionCanvasData;
  onTouchpointStatusChange?: (
    touchpointId: string,
    status: Touchpoint["status"]
  ) => void;
  onEscalationAcknowledge?: (escalationId: string) => void;
  onEscalationResolve?: (escalationId: string) => void;
  onExport?: () => void;
  className?: string;
}

/**
 * Generate markdown export of the intervention case
 */
function generateMarkdownExport(data: InterventionCanvasData): string {
  const lines: string[] = [];

  // Header
  lines.push(`# Intervention Case: ${data.student.name}`);
  lines.push("");
  lines.push(`**Case ID:** ${data.caseId}`);
  lines.push(`**Student ID:** ${data.student.id}`);
  lines.push(`**Major:** ${data.student.major}`);
  lines.push(`**Class Year:** ${data.student.classYear}`);
  lines.push(`**Risk Level:** ${data.riskLevel.charAt(0).toUpperCase() + data.riskLevel.slice(1)}`);
  lines.push(`**Status:** ${data.status.replace("_", " ").charAt(0).toUpperCase() + data.status.replace("_", " ").slice(1)}`);
  lines.push("");

  // Case Owner
  lines.push("## Case Owner");
  lines.push(`- **Name:** ${data.owner.name}`);
  lines.push(`- **Role:** ${data.owner.role}`);
  lines.push("");

  // Touchpoints
  lines.push("## Touchpoints");
  lines.push("");

  const statusOrder = ["completed", "in_progress", "pending", "scheduled", "escalated", "no_response"];
  const sortedTouchpoints = [...data.touchpoints].sort(
    (a, b) => statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status)
  );

  for (const tp of sortedTouchpoints) {
    const statusEmoji =
      tp.status === "completed"
        ? "✅"
        : tp.status === "escalated"
        ? "🚨"
        : tp.status === "no_response"
        ? "⚠️"
        : "📅";

    lines.push(`### ${statusEmoji} ${tp.title}`);
    lines.push("");
    lines.push(`- **Type:** ${tp.type.replace("_", " ")}`);
    lines.push(`- **Department:** ${tp.department.replace("_", " ")}`);
    lines.push(`- **Assigned To:** ${tp.assignedTo.name}`);
    lines.push(`- **Scheduled:** ${new Date(tp.scheduledDate).toLocaleDateString()}`);
    if (tp.completedDate) {
      lines.push(`- **Completed:** ${new Date(tp.completedDate).toLocaleDateString()}`);
    }
    lines.push(`- **Status:** ${tp.status.replace("_", " ")}`);
    if (tp.description) {
      lines.push(`- **Description:** ${tp.description}`);
    }
    if (tp.notes) {
      lines.push(`- **Notes:** ${tp.notes}`);
    }
    lines.push("");
  }

  // Escalations
  const activeEscalations = data.escalations.filter((e) => e.status !== "resolved");
  if (activeEscalations.length > 0) {
    lines.push("## Active Escalations");
    lines.push("");

    for (const esc of activeEscalations) {
      const statusEmoji = esc.status === "pending" ? "🔴" : "🟡";
      lines.push(`### ${statusEmoji} Escalation (${esc.status})`);
      lines.push("");
      lines.push(`- **Reason:** ${esc.reason}`);
      lines.push(`- **Triggered:** ${new Date(esc.triggeredAt).toLocaleString()}`);
      lines.push("");
    }
  }

  // Footer
  lines.push("---");
  lines.push(`*Generated on ${new Date().toLocaleString()}*`);

  return lines.join("\n");
}

/**
 * Main intervention canvas component
 * Coordinates multi-department student interventions
 */
export function InterventionCanvas({
  data,
  onTouchpointStatusChange,
  onEscalationAcknowledge,
  onEscalationResolve,
  onExport,
  className,
}: InterventionCanvasProps) {
  const [selectedTouchpointId, setSelectedTouchpointId] = useState<string | undefined>();

  // Find the selected touchpoint
  const selectedTouchpoint = useMemo(
    () => data.touchpoints.find((t) => t.id === selectedTouchpointId),
    [data.touchpoints, selectedTouchpointId]
  );

  // Find escalation for selected touchpoint
  const selectedEscalation = useMemo(() => {
    if (!selectedTouchpointId) return undefined;
    return data.escalations.find(
      (e) => e.touchpointId === selectedTouchpointId && e.status !== "resolved"
    );
  }, [data.escalations, selectedTouchpointId]);

  // Handle export
  const handleExport = useCallback(() => {
    if (onExport) {
      onExport();
      return;
    }

    // Default export: copy to clipboard
    const markdown = generateMarkdownExport(data);
    navigator.clipboard.writeText(markdown).then(() => {
      // Could show a toast notification here
      console.log("Intervention case exported to clipboard");
    });
  }, [data, onExport]);

  // Handle touchpoint selection
  const handleSelectTouchpoint = useCallback((touchpointId: string) => {
    setSelectedTouchpointId((prev) =>
      prev === touchpointId ? undefined : touchpointId
    );
  }, []);

  // Handle status update
  const handleUpdateStatus = useCallback(
    (status: Touchpoint["status"]) => {
      if (selectedTouchpointId && onTouchpointStatusChange) {
        onTouchpointStatusChange(selectedTouchpointId, status);
      }
    },
    [selectedTouchpointId, onTouchpointStatusChange]
  );

  return (
    <div className={cn("flex flex-col h-full", className)} style={{ background: 'var(--white)' }}>
      {/* Header */}
      <InterventionHeader data={data} onExport={handleExport} />

      {/* Main content area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Timeline (left side) */}
        <div
          className={cn(
            "flex-1 flex flex-col overflow-hidden transition-all",
            selectedTouchpoint ? "max-w-[60%]" : "max-w-full"
          )}
        >
          <TimelineView
            touchpoints={data.touchpoints}
            escalations={data.escalations}
            selectedTouchpointId={selectedTouchpointId}
            onSelectTouchpoint={handleSelectTouchpoint}
            className="flex-1"
          />
        </div>

        {/* Detail panel (right side) */}
        {selectedTouchpoint && (
          <div className="w-[40%] min-w-[300px] border-l border-gray-200 dark:border-gray-700 overflow-hidden">
            <TouchpointDetail
              touchpoint={selectedTouchpoint}
              escalation={selectedEscalation}
              onClose={() => setSelectedTouchpointId(undefined)}
              onUpdateStatus={onTouchpointStatusChange ? handleUpdateStatus : undefined}
              onAcknowledgeEscalation={onEscalationAcknowledge}
              onResolveEscalation={onEscalationResolve}
              className="h-full"
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default InterventionCanvas;
