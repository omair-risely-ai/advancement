"use client";

import {
  SearchIcon,
  PrinterIcon,
  MaximizeIcon,
  MinimizeIcon,
  DatabaseIcon,
  MailIcon,
  SparklesIcon,
  TypeIcon,
  ExpandIcon,
  LanguagesIcon,
  PencilIcon,
  RotateCcwIcon,
  CopyIcon,
  ShareIcon,
  MoreVerticalIcon,
  Loader2Icon,
  CheckIcon,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useSharedChatContext } from "@/components/chat-provider";
import { useState, useCallback, useMemo } from "react";
import type { CanvasType, CreateDocumentPart, CreateCanvasPart } from "@/lib/types";
import { useToast } from "@/components/ui/toast";

// Editable canvas types that support edit mode
const EDITABLE_CANVAS_TYPES: CanvasType[] = ["scribe", "degree-planning", "intervention"];

interface PanelActionsMenuProps {
  className?: string;
  panelType: "document" | "canvas";
  canvasType?: CanvasType;
  isEditing?: boolean;
  onToggleEdit?: () => void;
  onToggleFullscreen?: () => void;
  isFullscreen?: boolean;
}

export function PanelActionsMenu({
  className,
  panelType,
  canvasType,
  isEditing = false,
  onToggleEdit,
  onToggleFullscreen,
  isFullscreen = false,
}: PanelActionsMenuProps) {
  const { messages, openedDocumentId, openedCanvasId, sendMessage } = useSharedChatContext();
  const { success, error, info } = useToast();

  // Compute openedDocPart from messages
  const openedDocPart = useMemo((): CreateDocumentPart | null => {
    if (!openedDocumentId) return null;
    const allParts = messages.flatMap((m) => m.parts ?? []);
    const docParts = allParts.filter(
      (p) => p && p.type === "data-createDocument" && p.id === openedDocumentId
    );
    const lastPart = docParts[docParts.length - 1];
    return lastPart ? (lastPart as unknown as CreateDocumentPart) : null;
  }, [messages, openedDocumentId]);

  // Compute openedCanvasPart from messages
  const openedCanvasPart = useMemo((): CreateCanvasPart | null => {
    if (!openedCanvasId) return null;
    const allParts = messages.flatMap((m) => m.parts ?? []);
    const canvasParts = allParts.filter(
      (p) => p && p.type === "data-createCanvas" && p.id === openedCanvasId
    );
    const lastPart = canvasParts[canvasParts.length - 1];
    return lastPart ? (lastPart as unknown as CreateCanvasPart) : null;
  }, [messages, openedCanvasId]);

  // Get canvas type from the opened canvas part
  const actualCanvasType = canvasType || openedCanvasPart?.canvasType;

  const [searchQuery, setSearchQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [successAction, setSuccessAction] = useState<string | null>(null);

  // Check if canvas type is editable
  const isEditableCanvas = actualCanvasType && EDITABLE_CANVAS_TYPES.includes(actualCanvasType);

  // Filter menu items based on search
  const filterItems = (label: string) => {
    if (!searchQuery) return true;
    return label.toLowerCase().includes(searchQuery.toLowerCase());
  };

  // Handle print action
  const handlePrint = useCallback(() => {
    setIsOpen(false);
    window.print();
  }, []);

  // Handle fullscreen toggle
  const handleFullscreen = useCallback(() => {
    setIsOpen(false);
    onToggleFullscreen?.();
  }, [onToggleFullscreen]);

  // Handle save to knowledge base
  const handleSaveToKB = useCallback(async () => {
    if (panelType !== "document" || !openedDocPart?.content) {
      error("No document content", "There is no document content to save.");
      return;
    }

    setLoadingAction("save-kb");
    setIsOpen(false);
    try {
      const title = openedDocPart.title || "Untitled Document";
      const content = openedDocPart.content;

      // Create a plain text file and upload to knowledge base
      const file = new File([content], `${title}.txt`, { type: "text/plain" });
      const formData = new FormData();
      formData.append("file", file);
      formData.append("schoolId", "default-school");
      formData.append("title", title);
      formData.append("category", "ai-generated");
      formData.append("description", `Generated document: ${title}`);
      formData.append("tags", JSON.stringify(["document", "ai-generated"]));

      const response = await fetch("/api/knowledge-base/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to save to knowledge base");
      }

      setSuccessAction("save-kb");
      setTimeout(() => setSuccessAction(null), 2000);
      success("Saved to Knowledge Base", `"${title}" has been saved successfully.`);
    } catch (err) {
      console.error("Failed to save to KB:", err);
      error("Failed to save", "Could not save document to knowledge base.");
    } finally {
      setLoadingAction(null);
    }
  }, [panelType, openedDocPart, success, error]);

  // Handle email to student via AI (uses Composio Gmail)
  const handleEmailStudent = useCallback(() => {
    if (!openedDocPart?.content) {
      error("No document content", "There is no document to email.");
      return;
    }

    setIsOpen(false);
    const title = openedDocPart.title || "Document";

    // Ask AI to compose and send email via Composio Gmail
    sendMessage({
      text: `Please help me email this document "${title}" to the student. First, ask me for the student's email address, then compose a professional email with the document content and send it via Gmail.`,
    });
  }, [openedDocPart, sendMessage, error]);

  // Handle AI refinement actions
  const handleAIRefine = useCallback(
    (action: "summarize" | "simplify" | "expand" | "translate") => {
      if (panelType !== "document" || !openedDocPart?.content) {
        error("No document content", "There is no document content to refine.");
        return;
      }

      setIsOpen(false);
      const title = openedDocPart.title || "the document";
      const prompts = {
        summarize: `Please create a concise summary of "${title}". Keep the key points but reduce the length significantly.`,
        simplify: `Please simplify the language in "${title}". Make it easier to understand while keeping all the important information.`,
        expand: `Please expand on "${title}" with more details and explanations. Add relevant context and examples.`,
        translate: `Please translate "${title}" to Spanish. Maintain the same formatting and structure.`,
      };

      sendMessage({
        text: prompts[action],
      });
    },
    [panelType, openedDocPart, sendMessage, error]
  );

  // Handle canvas edit toggle
  const handleEditToggle = useCallback(() => {
    setIsOpen(false);
    onToggleEdit?.();
  }, [onToggleEdit]);

  // Handle canvas reset via AI
  const handleReset = useCallback(() => {
    if (!openedCanvasPart) {
      error("No canvas", "There is no canvas to reset.");
      return;
    }

    setIsOpen(false);
    sendMessage({
      text: `Please regenerate the current ${openedCanvasPart.canvasType} canvas "${openedCanvasPart.title}" with the same original parameters. Reset any changes I may have made.`,
    });
  }, [openedCanvasPart, sendMessage, error]);

  // Handle canvas duplicate via AI
  const handleDuplicate = useCallback(() => {
    if (!openedCanvasPart) {
      error("No canvas", "There is no canvas to duplicate.");
      return;
    }

    setIsOpen(false);
    sendMessage({
      text: `Please create a duplicate of the current ${openedCanvasPart.canvasType} canvas "${openedCanvasPart.title}" with the same data. Name it "${openedCanvasPart.title} (Copy)".`,
    });
  }, [openedCanvasPart, sendMessage, error]);

  // Handle canvas share (copy to clipboard)
  const handleShare = useCallback(async () => {
    if (!openedCanvasPart) {
      error("No canvas", "There is no canvas to share.");
      return;
    }

    setIsOpen(false);

    try {
      const exportData = {
        type: openedCanvasPart.canvasType,
        title: openedCanvasPart.title,
        data: openedCanvasPart.data,
        exportedAt: new Date().toISOString(),
      };

      await navigator.clipboard.writeText(JSON.stringify(exportData, null, 2));
      success("Copied to clipboard", "Canvas data copied. Share via email or message.");
    } catch (err) {
      error("Failed to copy", "Could not copy canvas to clipboard.");
    }
  }, [openedCanvasPart, success, error]);

  // Render action button with loading/success states
  const renderActionButton = (
    key: string,
    label: string,
    icon: React.ReactNode,
    onClick: () => void,
    disabled = false
  ) => {
    const isLoading = loadingAction === key;
    const isSuccess = successAction === key;

    return (
      <button
        key={key}
        onClick={onClick}
        disabled={isLoading || disabled}
        className="flex items-center justify-between w-full px-3 py-2.5 hover:bg-[#3a3a3a] transition-colors disabled:opacity-50"
      >
        <div className="flex items-center gap-3">
          {isLoading ? (
            <Loader2Icon className="h-4 w-4 animate-spin text-[#9ca3af]" />
          ) : isSuccess ? (
            <CheckIcon className="h-4 w-4 text-green-400" />
          ) : (
            icon
          )}
          <span className="text-sm text-[#e5e5e5]">{label}</span>
        </div>
      </button>
    );
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        className={cn(
          "fixed bottom-6 right-6 p-3 rounded-full",
          "bg-gray-900 dark:bg-[#2f2f2f] text-white shadow-lg",
          "hover:bg-gray-800 dark:hover:bg-[#3a3a3a] transition-colors",
          "z-50 print:hidden",
          className
        )}
      >
        <MoreVerticalIcon className="w-5 h-5" />
      </PopoverTrigger>

      <PopoverContent
        align="end"
        side="top"
        sideOffset={8}
        className="w-72 p-0 bg-[#2f2f2f] border-[#424242] rounded-xl overflow-hidden"
      >
        {/* Search Input */}
        <div className="px-3 py-2 border-b border-[#424242]">
          <div className="flex items-center gap-2 text-[#9ca3af]">
            <SearchIcon className="h-4 w-4" />
            <input
              type="text"
              placeholder="Search actions"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none text-sm text-[#e5e5e5] placeholder:text-[#9ca3af]"
            />
          </div>
        </div>

        {/* Menu Items */}
        <div className="py-1 max-h-80 overflow-y-auto">
          {/* Common Actions */}
          {filterItems("Print") &&
            renderActionButton(
              "print",
              "Print",
              <PrinterIcon className="h-4 w-4 text-[#9ca3af]" />,
              handlePrint
            )}

          {filterItems("Fullscreen") &&
            renderActionButton(
              "fullscreen",
              isFullscreen ? "Exit Fullscreen" : "Fullscreen",
              isFullscreen ? (
                <MinimizeIcon className="h-4 w-4 text-[#9ca3af]" />
              ) : (
                <MaximizeIcon className="h-4 w-4 text-[#9ca3af]" />
              ),
              handleFullscreen
            )}

          {/* Document-specific Actions */}
          {panelType === "document" && (
            <>
              {filterItems("Save to Knowledge Base") &&
                renderActionButton(
                  "save-kb",
                  "Save to Knowledge Base",
                  <DatabaseIcon className="h-4 w-4 text-[#9ca3af]" />,
                  handleSaveToKB
                )}

              {filterItems("Email to Student") &&
                renderActionButton(
                  "email",
                  "Email to Student",
                  <MailIcon className="h-4 w-4 text-[#9ca3af]" />,
                  handleEmailStudent
                )}

              {/* Divider */}
              <div className="my-1 border-t border-[#424242]" />

              {/* AI Refinement Actions */}
              {filterItems("Summarize") &&
                renderActionButton(
                  "summarize",
                  "Summarize",
                  <SparklesIcon className="h-4 w-4 text-[#9ca3af]" />,
                  () => handleAIRefine("summarize")
                )}

              {filterItems("Simplify") &&
                renderActionButton(
                  "simplify",
                  "Simplify Language",
                  <TypeIcon className="h-4 w-4 text-[#9ca3af]" />,
                  () => handleAIRefine("simplify")
                )}

              {filterItems("Expand") &&
                renderActionButton(
                  "expand",
                  "Expand Details",
                  <ExpandIcon className="h-4 w-4 text-[#9ca3af]" />,
                  () => handleAIRefine("expand")
                )}

              {filterItems("Translate") &&
                renderActionButton(
                  "translate",
                  "Translate",
                  <LanguagesIcon className="h-4 w-4 text-[#9ca3af]" />,
                  () => handleAIRefine("translate")
                )}
            </>
          )}

          {/* Canvas-specific Actions */}
          {panelType === "canvas" && (
            <>
              {/* Edit mode toggle (only for editable canvases) */}
              {isEditableCanvas && filterItems("Edit") &&
                renderActionButton(
                  "edit",
                  isEditing ? "Exit Edit Mode" : "Edit Mode",
                  <PencilIcon className="h-4 w-4 text-[#9ca3af]" />,
                  handleEditToggle
                )}

              {/* Divider */}
              <div className="my-1 border-t border-[#424242]" />

              {filterItems("Reset") &&
                renderActionButton(
                  "reset",
                  "Reset to Original",
                  <RotateCcwIcon className="h-4 w-4 text-[#9ca3af]" />,
                  handleReset
                )}

              {filterItems("Duplicate") &&
                renderActionButton(
                  "duplicate",
                  "Duplicate Canvas",
                  <CopyIcon className="h-4 w-4 text-[#9ca3af]" />,
                  handleDuplicate
                )}

              {filterItems("Share") &&
                renderActionButton(
                  "share",
                  "Share with Student",
                  <ShareIcon className="h-4 w-4 text-[#9ca3af]" />,
                  handleShare
                )}
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
