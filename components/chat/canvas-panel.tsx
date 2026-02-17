"use client";

import { useMemo, useState, useCallback, useEffect } from "react";
import { useSharedChatContext } from "../chat-provider";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import type {
  CanvasType,
  ScribeCanvasData,
  ComparisonCanvasData,
  DegreePlanningCanvasData,
  InterventionCanvasData,
  GPARecoveryCanvasData,
  ProgressAuditCanvasData,
  Touchpoint,
} from "@/lib/types";
import { ComparisonCanvas } from "@/components/canvas/comparison";
import { InterventionCanvas } from "@/components/canvas/intervention";
import { ScribeCanvas } from "@/components/canvas/scribe";
import { DegreePlanningCanvas } from "@/components/canvas/degree-planning";
import { GPARecoveryCanvas } from "@/components/canvas/gpa-recovery";
import { ProgressAuditCanvas } from "@/components/canvas/progress-audit";
import { exportCanvasAsMarkdown, exportCanvasAsJson, copyToClipboard, getCanvasMarkdown } from "@/lib/export-utils";
import { downloadPDF } from "@/lib/pdf-document";
import { downloadCanvasPDFStyled } from "@/lib/pdf-canvas";
import { Download, Copy, Check, Pencil, X, Save, Loader2 } from "lucide-react";
import { CanvasSkeleton } from "@/components/ui/skeleton";

/**
 * Get badge styling based on canvas type
 */
function getCanvasBadgeStyle(canvasType: CanvasType): string {
  const styles: Record<CanvasType, string> = {
    scribe: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    comparison: "bg-violet-500/20 text-violet-300 border-violet-500/30",
    "degree-planning": "bg-sky-500/20 text-sky-300 border-sky-500/30",
    intervention: "bg-rose-500/20 text-rose-300 border-rose-500/30",
    "gpa-recovery": "bg-amber-500/20 text-amber-300 border-amber-500/30",
    "progress-audit": "bg-teal-500/20 text-teal-300 border-teal-500/30",
  };
  return styles[canvasType] || "bg-[var(--surface)] text-[var(--text-secondary)] border-[var(--stroke)]";
}

/**
 * Get canvas type label for display
 */
function getCanvasLabel(canvasType: CanvasType): string {
  const labels: Record<CanvasType, string> = {
    scribe: "Meeting Notes",
    comparison: "Comparison",
    "degree-planning": "Degree Plan",
    intervention: "Intervention Case",
    "gpa-recovery": "GPA Recovery",
    "progress-audit": "Progress Audit",
  };
  return labels[canvasType] || "Canvas";
}

/**
 * Get canvas icon based on type
 */
function CanvasIcon({ type, className }: { type: CanvasType; className?: string }) {
  switch (type) {
    case "scribe":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
          <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
        </svg>
      );
    case "comparison":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
          <path fillRule="evenodd" d="M10 3a.75.75 0 01.75.75v10.638l3.96-4.158a.75.75 0 111.08 1.04l-5.25 5.5a.75.75 0 01-1.08 0l-5.25-5.5a.75.75 0 111.08-1.04l3.96 4.158V3.75A.75.75 0 0110 3z" clipRule="evenodd" />
        </svg>
      );
    case "degree-planning":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
          <path d="M10 1a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 1zM5.05 3.05a.75.75 0 011.06 0l1.062 1.06A.75.75 0 116.11 5.173L5.05 4.11a.75.75 0 010-1.06zm9.9 0a.75.75 0 010 1.06l-1.06 1.062a.75.75 0 01-1.062-1.061l1.061-1.06a.75.75 0 011.06 0zM3 8a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5h-1.5A.75.75 0 013 8zm11 0a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5h-1.5A.75.75 0 0114 8zm-6.828 2.828a.75.75 0 010 1.061L6.11 12.95a.75.75 0 01-1.06-1.06l1.06-1.06a.75.75 0 011.06 0zm6.594 0a.75.75 0 010 1.061l-1.06 1.06a.75.75 0 11-1.061-1.06l1.06-1.06a.75.75 0 011.06 0zM10 16a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 16z" />
          <path d="M5.05 10.607a.75.75 0 01.927.505l.584 2.186a.75.75 0 01-.96.94L3.5 13.5l-.74 2.1a.75.75 0 01-.948.475l-.1-.035a.75.75 0 01-.475-.949l.74-2.1-2.1-.74a.75.75 0 01-.035-.1.75.75 0 01.475-.948l2.1-.74.74-2.1a.75.75 0 01.896-.506z" />
        </svg>
      );
    case "intervention":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
          <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
        </svg>
      );
    case "gpa-recovery":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
          <path fillRule="evenodd" d="M12.577 4.878a.75.75 0 01.919-.53l4.78 1.281a.75.75 0 01.531.919l-1.281 4.78a.75.75 0 01-1.449-.387l.81-3.022a19.407 19.407 0 00-5.594 5.203.75.75 0 01-1.139.093L7 10.06l-4.72 4.72a.75.75 0 01-1.06-1.061l5.25-5.25a.75.75 0 011.06 0l3.074 3.073a20.923 20.923 0 015.545-4.931l-3.042-.815a.75.75 0 01-.53-.919z" clipRule="evenodd" />
        </svg>
      );
    case "progress-audit":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
        </svg>
      );
  }
}

/**
 * Placeholder component for canvas types not yet implemented
 */
function CanvasPlaceholder({
  canvasType,
  title
}: {
  canvasType: CanvasType;
  title: string;
}) {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="text-center space-y-4 max-w-md">
        <div className="mx-auto w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'var(--surface)' }}>
          <span style={{ color: 'var(--text-tertiary)' }}>
            <CanvasIcon type={canvasType} className="w-8 h-8" />
          </span>
        </div>
        <h3 className="text-lg font-medium" style={{ color: 'var(--text-primary)' }}>{title}</h3>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          The {getCanvasLabel(canvasType)} canvas is coming soon.
          This interactive workspace will allow you to {getCanvasDescription(canvasType)}.
        </p>
      </div>
    </div>
  );
}

function getCanvasDescription(canvasType: CanvasType): string {
  const descriptions: Record<CanvasType, string> = {
    scribe: "document meeting notes, track action items, and schedule follow-ups",
    comparison: "compare majors, recovery scenarios, or other options side-by-side",
    "degree-planning": "plan semesters, drag courses, and optimize your path to graduation",
    intervention: "coordinate multi-department support and track student touchpoints",
    "gpa-recovery": "explore GPA improvement scenarios and create a recovery plan",
    "progress-audit": "track degree progress, view requirements, and identify gaps",
  };
  return descriptions[canvasType] || "work interactively with structured data";
}

type CanvasData = ScribeCanvasData | ComparisonCanvasData | DegreePlanningCanvasData | InterventionCanvasData | GPARecoveryCanvasData | ProgressAuditCanvasData;

interface CanvasRendererProps {
  canvasType: CanvasType;
  title: string;
  data: CanvasData | undefined;
  status: "processing" | "ready" | "editing" | "error";
  isEditing: boolean;
  onDataChange?: (updates: Partial<CanvasData>) => void;
  onTouchpointStatusChange?: (touchpointId: string, status: Touchpoint["status"]) => void;
}

/**
 * Render the appropriate canvas component based on type
 */
function CanvasRenderer({
  canvasType,
  title,
  data,
  status,
  isEditing,
  onDataChange,
  onTouchpointStatusChange,
}: CanvasRendererProps) {
  // Show loading skeleton when canvas is processing
  if (status === "processing" || !data) {
    return <CanvasSkeleton />;
  }
  // Render ComparisonCanvas for comparison type
  if (canvasType === "comparison" && data) {
    return <ComparisonCanvas data={data as ComparisonCanvasData} className="flex-1" />;
  }

  // Render InterventionCanvas for intervention type
  if (canvasType === "intervention" && data) {
    return (
      <InterventionCanvas
        data={data as InterventionCanvasData}
        className="flex-1"
        onTouchpointStatusChange={isEditing ? onTouchpointStatusChange : undefined}
      />
    );
  }

  // Render ScribeCanvas for scribe/meeting notes type
  if (canvasType === "scribe" && data) {
    return (
      <ScribeCanvas
        data={data as ScribeCanvasData}
        className="flex-1"
        isEditable={isEditing}
        onDataChange={isEditing ? (updates) => onDataChange?.(updates as Partial<CanvasData>) : undefined}
      />
    );
  }

  // Render DegreePlanningCanvas for degree planning type
  if (canvasType === "degree-planning" && data) {
    return (
      <DegreePlanningCanvas
        data={data as DegreePlanningCanvasData}
        className="flex-1"
        onDataChange={isEditing ? (updates) => onDataChange?.(updates as Partial<CanvasData>) : undefined}
      />
    );
  }

  // Render GPARecoveryCanvas for GPA recovery type
  if (canvasType === "gpa-recovery" && data) {
    return <GPARecoveryCanvas data={data as GPARecoveryCanvasData} className="flex-1" />;
  }

  // Render ProgressAuditCanvas for progress audit type
  if (canvasType === "progress-audit" && data) {
    return <ProgressAuditCanvas data={data as ProgressAuditCanvasData} className="flex-1" />;
  }

  // Placeholder for canvas types not yet implemented
  return <CanvasPlaceholder canvasType={canvasType} title={title} />;
}

export function CanvasPanel() {
  // Get all state from context (single useChat in provider)
  const { openedCanvasId, setOpenedCanvasId, messages } = useSharedChatContext();
  const [copied, setCopied] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState<CanvasData | null>(null);
  const [pdfExporting, setPdfExporting] = useState<"quick" | "styled" | null>(null);

  // Track the canvas part in state to ensure re-renders happen correctly
  const [openedCanvasPart, setOpenedCanvasPart] = useState<ReturnType<typeof findCanvasPart>>(null);

  // Helper function to find the canvas part
  function findCanvasPart() {
    if (!openedCanvasId) return null;

    const parts = messages
      .flatMap((m) => m.parts ?? [])
      .filter(
        (p) => p && p.type === "data-createCanvas" && p.id === openedCanvasId
      );

    const part = parts[parts.length - 1];

    if (!part) return null;
    if (part.type !== "data-createCanvas") return null;

    return part;
  }

  // Update the canvas part whenever openedCanvasId or messages change
  useEffect(() => {
    const part = findCanvasPart();
    setOpenedCanvasPart(part);

    // If part not found immediately, retry after a short delay (handles race conditions)
    if (openedCanvasId && !part) {
      const timer = setTimeout(() => {
        const retryPart = findCanvasPart();
        if (retryPart) {
          setOpenedCanvasPart(retryPart);
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [openedCanvasId, messages]);

  // Get the current data (edited or original)
  const currentData = useMemo(() => {
    if (isEditing && editedData) {
      return editedData;
    }
    return openedCanvasPart?.data.data;
  }, [isEditing, editedData, openedCanvasPart]);

  // Handle entering edit mode
  const handleStartEditing = useCallback(() => {
    if (openedCanvasPart?.data.data) {
      setEditedData(openedCanvasPart.data.data as CanvasData);
      setIsEditing(true);
    }
  }, [openedCanvasPart]);

  // Handle canceling edits
  const handleCancelEditing = useCallback(() => {
    setIsEditing(false);
    setEditedData(null);
  }, []);

  // Handle saving edits (for now just logs - would connect to API)
  const handleSaveEditing = useCallback(() => {
    if (editedData) {
      console.log("Saving canvas data:", editedData);
      // TODO: Connect to API to persist changes
      // For now, we just exit edit mode
      setIsEditing(false);
      // Keep editedData so the view shows the updated content
    }
  }, [editedData]);

  // Handle data changes from canvas components
  const handleDataChange = useCallback((updates: Partial<CanvasData>) => {
    setEditedData((prev) => {
      if (!prev) return prev;
      return { ...prev, ...updates } as CanvasData;
    });
  }, []);

  // Handle touchpoint status changes for intervention canvas
  const handleTouchpointStatusChange = useCallback((touchpointId: string, status: Touchpoint["status"]) => {
    setEditedData((prev) => {
      if (!prev || !("touchpoints" in prev)) return prev;
      const interventionData = prev as InterventionCanvasData;
      return {
        ...interventionData,
        touchpoints: interventionData.touchpoints.map((t) =>
          t.id === touchpointId ? { ...t, status } : t
        ),
      } as CanvasData;
    });
  }, []);

  // Check if canvas type supports editing
  const supportsEditing = useMemo(() => {
    const editableTypes: CanvasType[] = ["scribe", "degree-planning", "intervention"];
    return openedCanvasPart?.data.canvasType && editableTypes.includes(openedCanvasPart.data.canvasType);
  }, [openedCanvasPart]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {openedCanvasPart && (
        <motion.div
          key={openedCanvasPart.id}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 16 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className={cn(
            "flex-1 flex overflow-x-hidden flex-col overflow-y-auto",
            // Mobile: fixed full-screen overlay
            "max-md:fixed max-md:inset-0 max-md:z-40 max-md:border-l-0"
          )}
          style={{ borderLeft: '1px solid var(--stroke)', background: 'var(--white)' }}
        >
          {/* Header */}
          <div className="p-4 flex flex-col gap-2" style={{ borderBottom: '1px solid var(--stroke)' }}>
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-medium flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                {openedCanvasPart?.data.title || "Untitled Canvas"}
                {/* Status Badge */}
                <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px]" style={{ background: 'var(--surface)', color: 'var(--text-secondary)' }}>
                  {openedCanvasPart?.data.status === "processing" ? (
                    <span className="relative inline-flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping" style={{ background: 'var(--text-tertiary)' }} />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ background: 'var(--text-secondary)' }} />
                    </span>
                  ) : openedCanvasPart?.data.status === "editing" ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="w-3 h-3 text-amber-400"
                    >
                      <path d="M5.433 13.917l1.262-3.155A4 4 0 017.58 9.42l6.92-6.918a2.121 2.121 0 013 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 01-.65-.65z" />
                      <path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0010 3H4.75A2.75 2.75 0 002 5.75v9.5A2.75 2.75 0 004.75 18h9.5A2.75 2.75 0 0017 15.25V10a.75.75 0 00-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5z" />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="w-3 h-3 text-green-400"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                  {openedCanvasPart?.data.status
                    ? openedCanvasPart.data.status.charAt(0).toUpperCase() +
                      openedCanvasPart.data.status.slice(1)
                    : null}
                </span>
              </h2>
              <div className="flex items-center gap-1">
                {/* Edit mode buttons */}
                {isEditing ? (
                  <>
                    {/* Save button */}
                    <button
                      type="button"
                      onClick={handleSaveEditing}
                      className="inline-flex items-center justify-center gap-1.5 rounded-md bg-green-500/10 border border-green-500/30 text-green-400 hover:bg-green-500/20 transition-colors h-8 px-3 text-sm font-medium"
                      title="Save changes"
                    >
                      <Save className="w-4 h-4" />
                      <span className="max-md:hidden">Save</span>
                    </button>
                    {/* Cancel button */}
                    <button
                      type="button"
                      onClick={handleCancelEditing}
                      className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--stroke)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-secondary)] transition-colors h-8 px-3 text-sm"
                      title="Cancel editing"
                    >
                      <X className="w-4 h-4" />
                      <span className="max-md:hidden">Cancel</span>
                    </button>
                  </>
                ) : (
                  <>
                    {/* Edit button - only show for editable canvas types */}
                    {supportsEditing && (
                      <button
                        type="button"
                        onClick={handleStartEditing}
                        className="inline-flex items-center justify-center rounded-md border border-[var(--stroke)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-secondary)] transition-colors h-8 w-8"
                        title="Edit canvas"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    )}
                    {/* Copy button */}
                    <button
                      type="button"
                      onClick={async () => {
                        if (currentData) {
                          const success = await copyToClipboard(
                            JSON.stringify(currentData, null, 2)
                          );
                          if (success) {
                            setCopied(true);
                            setTimeout(() => setCopied(false), 2000);
                          }
                        }
                      }}
                      className="inline-flex items-center justify-center rounded-md border border-[var(--stroke)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-secondary)] transition-colors h-8 w-8"
                      title="Copy to clipboard"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                    {/* Export dropdown */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setExportMenuOpen(!exportMenuOpen)}
                        className="inline-flex items-center justify-center rounded-md border border-[var(--stroke)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-secondary)] transition-colors h-8 w-8"
                        title="Export canvas"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      {exportMenuOpen && (
                        <div className="absolute right-0 top-full mt-1 z-50 w-40 rounded-lg shadow-lg py-1" style={{ background: 'var(--white)', border: '1px solid var(--stroke)' }}>
                          <button
                            onClick={() => {
                              if (openedCanvasPart?.data) {
                                exportCanvasAsMarkdown(
                                  openedCanvasPart.data.title || "Canvas",
                                  openedCanvasPart.data.canvasType,
                                  currentData
                                );
                              }
                              setExportMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-[var(--surface)]"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            Export as Markdown
                          </button>
                          <button
                            onClick={() => {
                              if (openedCanvasPart?.data) {
                                exportCanvasAsJson(
                                  openedCanvasPart.data.title || "Canvas",
                                  openedCanvasPart.data.canvasType,
                                  currentData
                                );
                              }
                              setExportMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-[var(--surface)]"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            Export as JSON
                          </button>
                          {/* Divider */}
                          <div className="my-1 border-t" style={{ borderColor: 'var(--stroke)' }} />
                          <button
                            onClick={async () => {
                              if (openedCanvasPart?.data && currentData) {
                                setPdfExporting("quick");
                                setExportMenuOpen(false);
                                const markdown = getCanvasMarkdown(
                                  openedCanvasPart.data.title || "Canvas",
                                  openedCanvasPart.data.canvasType,
                                  currentData
                                );
                                await downloadPDF(openedCanvasPart.data.title || "Canvas", markdown);
                                setPdfExporting(null);
                              }
                            }}
                            disabled={pdfExporting === "quick"}
                            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-[var(--surface)] disabled:opacity-50"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {pdfExporting === "quick" ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : null}
                            Export as PDF
                          </button>
                          <button
                            onClick={async () => {
                              if (openedCanvasPart?.data && currentData) {
                                setPdfExporting("styled");
                                setExportMenuOpen(false);
                                await downloadCanvasPDFStyled(
                                  openedCanvasPart.data.title || "Canvas",
                                  openedCanvasPart.data.canvasType,
                                  currentData
                                );
                                setPdfExporting(null);
                              }
                            }}
                            disabled={pdfExporting === "styled"}
                            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-[var(--surface)] disabled:opacity-50"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {pdfExporting === "styled" ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : null}
                            Export as PDF (Styled)
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                )}
                {/* Close button */}
                <button
                  type="button"
                  onClick={() => {
                    if (isEditing) {
                      handleCancelEditing();
                    }
                    setOpenedCanvasId(null);
                  }}
                  className="inline-flex items-center justify-center rounded-md border border-[var(--stroke)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-secondary)] transition-colors h-8 w-8"
                  aria-label="Close canvas"
                  title="Close"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="w-4 h-4"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 6l12 12M18 6L6 18"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* Canvas Type Badge */}
            <div className="flex items-center gap-2 flex-wrap">
              {openedCanvasPart?.data.canvasType && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                    getCanvasBadgeStyle(openedCanvasPart.data.canvasType)
                  )}
                >
                  <CanvasIcon
                    type={openedCanvasPart.data.canvasType}
                    className="w-3 h-3"
                  />
                  {getCanvasLabel(openedCanvasPart.data.canvasType)}
                </span>
              )}
              {/* Editing mode indicator */}
              {isEditing && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 text-[11px] font-medium text-amber-400">
                  <Pencil className="w-3 h-3" />
                  Editing
                </span>
              )}
            </div>
          </div>

          {/* Canvas Content */}
          <CanvasRenderer
            canvasType={openedCanvasPart?.data.canvasType}
            title={openedCanvasPart?.data.title || "Untitled"}
            data={currentData as CanvasData | undefined}
            status={openedCanvasPart?.data.status || "ready"}
            isEditing={isEditing}
            onDataChange={handleDataChange}
            onTouchpointStatusChange={handleTouchpointStatusChange}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
