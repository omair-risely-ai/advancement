"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import type { MentionableFile } from "@/lib/types";
import Image from "next/image";
import { FileText } from "lucide-react";

interface FileMentionDropdownProps {
  isOpen: boolean;
  files: MentionableFile[];
  selectedIndex: number;
  onSelect: (file: MentionableFile) => void;
  onHover: (index: number) => void;
  className?: string;
}

/**
 * Get file icon based on file type
 */
function getFileIcon(fileType: string) {
  const type = fileType?.toLowerCase() || "";

  if (type === "pdf" || type === "application/pdf") {
    return <Image src="/integrations/pdf.webp" alt="PDF" width={16} height={16} className="w-4 h-4 object-contain" />;
  }

  if (
    type === "doc" ||
    type === "docx" ||
    type === "application/msword" ||
    type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return <Image src="/integrations/googledocs.svg" alt="Document" width={16} height={16} className="w-4 h-4" />;
  }

  if (
    type === "xls" ||
    type === "xlsx" ||
    type === "csv" ||
    type === "application/vnd.ms-excel" ||
    type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    type === "text/csv"
  ) {
    return <Image src="/integrations/googlesheets.svg" alt="Spreadsheet" width={16} height={16} className="w-4 h-4" />;
  }

  return <FileText className="w-4 h-4 text-gray-500" />;
}

export function FileMentionDropdown({
  isOpen,
  files,
  selectedIndex,
  onSelect,
  onHover,
  className,
}: FileMentionDropdownProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);

  // Scroll selected item into view
  useEffect(() => {
    if (selectedRef.current && listRef.current) {
      const list = listRef.current;
      const item = selectedRef.current;
      const listRect = list.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();

      if (itemRect.bottom > listRect.bottom) {
        item.scrollIntoView({ block: "end" });
      } else if (itemRect.top < listRect.top) {
        item.scrollIntoView({ block: "start" });
      }
    }
  }, [selectedIndex]);

  if (!isOpen || files.length === 0) {
    return null;
  }

  return (
    <div
      ref={listRef}
      className={cn(
        "absolute bottom-full left-0 mb-2 w-full max-w-md",
        "max-h-64 overflow-y-auto",
        "rounded-lg border border-gray-200 dark:border-[#3a3a3a] bg-white dark:bg-[#1e1e1e] shadow-xl",
        "z-50",
        className
      )}
    >
      <div className="p-1">
        <div className="px-2 py-1.5 text-xs font-medium text-gray-500 dark:text-[#e5e5e5]/50">
          Knowledge Base Documents
        </div>
        {files.map((file, index) => {
          const displayName = file.title || file.filename;
          const isSelected = index === selectedIndex;

          return (
            <button
              key={file.id}
              ref={isSelected ? selectedRef : null}
              type="button"
              className={cn(
                "flex w-full items-center gap-3 rounded-md px-2 py-2 text-left",
                "transition-colors",
                isSelected
                  ? "bg-amber-50 dark:bg-amber-500/10 text-gray-900 dark:text-[#e5e5e5]"
                  : "text-gray-700 dark:text-[#e5e5e5]/80 hover:bg-gray-50 dark:hover:bg-[#e5e5e5]/5"
              )}
              onClick={() => onSelect(file)}
              onMouseEnter={() => onHover(index)}
            >
              {/* File Icon */}
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-500/10">
                {getFileIcon(file.fileType)}
              </div>

              {/* Info */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate font-medium">{displayName}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-[#e5e5e5]/50">
                  <span>{file.filename}</span>
                  <span>•</span>
                  <span>{file.totalChunks} chunks</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
