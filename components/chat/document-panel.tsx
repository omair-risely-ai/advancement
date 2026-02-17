"use client";

import { useEffect, useRef, useState } from "react";
import { SelectionMenu } from "@/components/chat/selection-menu";
import { useSharedChatContext } from "../chat-provider";
import { AnimatePresence, motion } from "motion/react";
import { Response } from "../ai-elements/response";
import { getTemplateMetadata, type DocumentTemplate } from "@/lib/templates";
import { cn } from "@/lib/utils";
import { exportDocumentAsMarkdown, exportDocumentAsText, copyToClipboard } from "@/lib/export-utils";
import { downloadPDF } from "@/lib/pdf-document";
import { Download, Copy, Check, FileText, Loader2 } from "lucide-react";
import { DocumentSkeleton } from "@/components/ui/skeleton";

/**
 * Get badge styling based on template category
 */
function getTemplateBadgeStyle(category: string): string {
  const styles: Record<string, string> = {
    briefing: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    report: "bg-purple-500/20 text-purple-300 border-purple-500/30",
    analysis: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    plan: "bg-green-500/20 text-green-300 border-green-500/30",
    notes: "bg-slate-500/20 text-slate-300 border-slate-500/30",
    communication: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
  };
  return styles[category] || "bg-[var(--surface)] text-[var(--text-secondary)] border-[var(--stroke)]";
}

export function DocumentPanel() {
  // Get all state from context (single useChat in provider)
  const { openedDocumentId, setOpenedDocumentId, messages, sendMessage } =
    useSharedChatContext();

  // Track the document part in state to ensure re-renders happen correctly
  const [openedDocPart, setOpenedDocPart] = useState<ReturnType<typeof findDocumentPart>>(null);

  // Helper function to find the document part
  function findDocumentPart() {
    if (!openedDocumentId) return null;

    // Find parts matching the opened document ID
    const parts = messages
      .flatMap((m) => m.parts ?? [])
      .filter(
        (p) =>
          p && p.type === "data-createDocument" && p.id === openedDocumentId
      );

    // Get the latest part (in case there are multiple updates)
    const part = parts[parts.length - 1];

    if (!part) return null;
    if (part.type !== "data-createDocument") return null;

    return part;
  }

  // Update the document part whenever openedDocumentId or messages change
  useEffect(() => {
    const part = findDocumentPart();
    setOpenedDocPart(part);

    // If part not found immediately, retry after a short delay (handles race conditions)
    if (openedDocumentId && !part) {
      const timer = setTimeout(() => {
        const retryPart = findDocumentPart();
        if (retryPart) {
          setOpenedDocPart(retryPart);
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [openedDocumentId, messages]);

  const [selectionMenu, setSelectionMenu] = useState({
    visible: false,
    x: 0,
    y: 0,
    selectedText: "",
    inputValue: "",
  });
  const documentRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [pdfExporting, setPdfExporting] = useState(false);

  const handleTextSelection = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim() && documentRef.current) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();

      setSelectionMenu({
        visible: true,
        x: rect.left + rect.width / 2,
        y: rect.top - 60,
        selectedText: selection.toString(),
        inputValue: "",
      });
    } else {
      setSelectionMenu((prev) => ({ ...prev, visible: false }));
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        selectionMenu.visible &&
        !(event.target as Element).closest(".selection-menu")
      ) {
        setSelectionMenu((prev) => ({ ...prev, visible: false }));
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [selectionMenu.visible]);

  const handleApply = () => {
    sendMessage({
      text: `
      User requested changes to the document.
      Here is the selected text: ${selectionMenu.selectedText}. 
      Here is the user's input: ${selectionMenu.inputValue}`,
      metadata: {
        documentId: openedDocumentId || undefined,
      },
    });
    setSelectionMenu((prev) => ({ ...prev, visible: false }));
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {openedDocPart && (
        <motion.div
          key={openedDocPart.id}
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
                {openedDocPart?.data.title || "Untitled"}
                {/* Status Badge */}
                <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px]" style={{ background: 'var(--surface)', color: 'var(--text-secondary)' }}>
                  {openedDocPart?.data.status === "streaming" ||
                  openedDocPart?.data.status === "processing" ? (
                    <span className="relative inline-flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping" style={{ background: 'var(--text-tertiary)' }} />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ background: 'var(--text-secondary)' }} />
                    </span>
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
                  {openedDocPart?.data.status
                    ? openedDocPart.data.status.charAt(0).toUpperCase() +
                      openedDocPart.data.status.slice(1)
                    : null}
                </span>
              </h2>
              <div className="flex items-center gap-1">
                {/* Copy button */}
                <button
                  type="button"
                  onClick={async () => {
                    if (openedDocPart?.data.content) {
                      const success = await copyToClipboard(openedDocPart.data.content);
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
                    title="Export document"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  {exportMenuOpen && (
                    <div className="absolute right-0 top-full mt-1 z-50 w-40 rounded-lg shadow-lg py-1" style={{ background: 'var(--white)', border: '1px solid var(--stroke)' }}>
                      <button
                        onClick={() => {
                          if (openedDocPart?.data) {
                            exportDocumentAsMarkdown(
                              openedDocPart.data.title || "Document",
                              openedDocPart.data.content || "",
                              openedDocPart.data.metadata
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
                          if (openedDocPart?.data) {
                            exportDocumentAsText(
                              openedDocPart.data.title || "Document",
                              openedDocPart.data.content || ""
                            );
                          }
                          setExportMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-[var(--surface)]"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Export as Text
                      </button>
                      <button
                        onClick={async () => {
                          if (openedDocPart?.data) {
                            setPdfExporting(true);
                            setExportMenuOpen(false);
                            await downloadPDF(
                              openedDocPart.data.title || "Document",
                              openedDocPart.data.content || ""
                            );
                            setPdfExporting(false);
                          }
                        }}
                        disabled={pdfExporting}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-[var(--surface)] disabled:opacity-50"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {pdfExporting ? (
                          <>
                            <Loader2 className="w-3 h-3 animate-spin" />
                            Generating PDF...
                          </>
                        ) : (
                          <>
                            <FileText className="w-3 h-3" />
                            Export as PDF
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
                {/* Close button */}
                <button
                  type="button"
                  onClick={() => setOpenedDocumentId(null)}
                  className="inline-flex items-center justify-center rounded-md border border-[var(--stroke)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-secondary)] transition-colors h-8 w-8"
                  aria-label="Close document"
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

            {/* Template Type Badge & Student Context */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* Template Badge */}
              {openedDocPart?.data.template && (
                (() => {
                  const templateType = openedDocPart.data.template as DocumentTemplate;
                  const metadata = getTemplateMetadata(templateType);
                  return (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                        getTemplateBadgeStyle(metadata.category)
                      )}
                      title={metadata.description}
                    >
                      {/* Category Icon */}
                      {metadata.category === "briefing" && (
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                          <path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z" />
                        </svg>
                      )}
                      {metadata.category === "report" && (
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                          <path fillRule="evenodd" d="M1 2.75A.75.75 0 011.75 2h16.5a.75.75 0 010 1.5H18v8.75A2.75 2.75 0 0115.25 15h-1.072l.798 3.06a.75.75 0 01-1.452.38L13.041 17H6.96l-.483 1.44a.75.75 0 01-1.452-.38L5.823 15H4.75A2.75 2.75 0 012 12.25V3.5h-.25A.75.75 0 011 2.75z" clipRule="evenodd" />
                        </svg>
                      )}
                      {metadata.category === "analysis" && (
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                          <path d="M15.5 2A1.5 1.5 0 0014 3.5v13a1.5 1.5 0 001.5 1.5h1a1.5 1.5 0 001.5-1.5v-13A1.5 1.5 0 0016.5 2h-1zM9.5 6A1.5 1.5 0 008 7.5v9A1.5 1.5 0 009.5 18h1a1.5 1.5 0 001.5-1.5v-9A1.5 1.5 0 0010.5 6h-1zM3.5 10A1.5 1.5 0 002 11.5v5A1.5 1.5 0 003.5 18h1A1.5 1.5 0 006 16.5v-5A1.5 1.5 0 004.5 10h-1z" />
                        </svg>
                      )}
                      {metadata.category === "plan" && (
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                          <path fillRule="evenodd" d="M6 4.75A.75.75 0 016.75 4h10.5a.75.75 0 010 1.5H6.75A.75.75 0 016 4.75zM6 10a.75.75 0 01.75-.75h10.5a.75.75 0 010 1.5H6.75A.75.75 0 016 10zm0 5.25a.75.75 0 01.75-.75h10.5a.75.75 0 010 1.5H6.75a.75.75 0 01-.75-.75zM1.99 4.75a1 1 0 011-1h.5a1 1 0 011 1v.5a1 1 0 01-1 1h-.5a1 1 0 01-1-1v-.5zM1.99 9.5a1 1 0 011-1h.5a1 1 0 011 1v.5a1 1 0 01-1 1h-.5a1 1 0 01-1-1v-.5zM1.99 14.75a1 1 0 011-1h.5a1 1 0 011 1v.5a1 1 0 01-1 1h-.5a1 1 0 01-1-1v-.5z" clipRule="evenodd" />
                        </svg>
                      )}
                      {metadata.category === "communication" && (
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                          <path d="M3 4a2 2 0 00-2 2v1.161l8.441 4.221a1.25 1.25 0 001.118 0L19 7.162V6a2 2 0 00-2-2H3z" />
                          <path d="M19 8.839l-7.77 3.885a2.75 2.75 0 01-2.46 0L1 8.839V14a2 2 0 002 2h14a2 2 0 002-2V8.839z" />
                        </svg>
                      )}
                      {metadata.category === "notes" && (
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                          <path fillRule="evenodd" d="M4.5 2A1.5 1.5 0 003 3.5v13A1.5 1.5 0 004.5 18h11a1.5 1.5 0 001.5-1.5V7.621a1.5 1.5 0 00-.44-1.06l-4.12-4.122A1.5 1.5 0 0011.378 2H4.5zm2.25 8.5a.75.75 0 000 1.5h6.5a.75.75 0 000-1.5h-6.5zm0 3a.75.75 0 000 1.5h6.5a.75.75 0 000-1.5h-6.5z" clipRule="evenodd" />
                        </svg>
                      )}
                      {metadata.label}
                    </span>
                  );
                })()
              )}

              {/* Student Context Badge */}
              {openedDocPart?.data.metadata?.studentName && (
                <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px]" style={{ background: 'var(--surface)', border: '1px solid var(--stroke)', color: 'var(--text-secondary)' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                    <path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z" />
                  </svg>
                  {openedDocPart.data.metadata.studentName}
                  {openedDocPart.data.metadata.studentId && (
                    <span style={{ color: 'var(--text-tertiary)' }}>
                      ({openedDocPart.data.metadata.studentId})
                    </span>
                  )}
                </span>
              )}
            </div>
          </div>

          {/* Canvas/Editor */}
          <div className="flex-1 p-8 overflow-auto">
            <div className="max-w-2xl mx-auto">
              {/* Show skeleton when processing/streaming without content */}
              {(openedDocPart?.data.status === "processing" || openedDocPart?.data.status === "streaming") && !openedDocPart?.data.content ? (
                <DocumentSkeleton />
              ) : (
                <div
                  ref={documentRef}
                  onMouseUp={handleTextSelection}
                  className="leading-relaxed space-y-4 text-base select-text"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {openedDocPart?.data.content ? (
                    <Response className="">{openedDocPart.data.content}</Response>
                  ) : (
                    <p style={{ color: 'var(--text-secondary)' }}>Waiting for content...</p>
                  )}
                </div>
              )}
            </div>
          </div>

          <SelectionMenu
            visible={selectionMenu.visible}
            x={selectionMenu.x}
            y={selectionMenu.y}
            selectedText={selectionMenu.selectedText}
            inputValue={selectionMenu.inputValue}
            onChange={(val) =>
              setSelectionMenu((prev) => ({ ...prev, inputValue: val }))
            }
            onApply={() => {
              handleApply();
            }}
            onCancel={() =>
              setSelectionMenu((prev) => ({ ...prev, visible: false }))
            }
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
