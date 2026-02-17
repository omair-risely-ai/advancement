"use client";

import { useState, useCallback, useRef } from "react";
import type { MentionableFile, MentionedFile } from "@/lib/types";

interface UseMentionFileOptions {
  files: MentionableFile[];
  onMentionSelect?: (file: MentionableFile) => void;
}

interface FileMentionState {
  isOpen: boolean;
  query: string;
  startIndex: number;
  selectedIndex: number;
}

export function useMentionFile({ files, onMentionSelect }: UseMentionFileOptions) {
  const [mentionState, setMentionState] = useState<FileMentionState>({
    isOpen: false,
    query: "",
    startIndex: -1,
    selectedIndex: 0,
  });

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Only show ready files
  const readyFiles = files.filter((f) => f.status === "ready");

  // Filter files based on query
  const filteredFiles = readyFiles.filter((file) => {
    if (!mentionState.query) return true;
    const query = mentionState.query.toLowerCase();
    return (
      file.title.toLowerCase().includes(query) ||
      file.filename.toLowerCase().includes(query)
    );
  });

  // Handle text input change
  const handleInputChange = useCallback(
    (value: string, cursorPosition: number) => {
      // Find if we're in a file mention context (after #)
      const textBeforeCursor = value.slice(0, cursorPosition);
      const lastHashIndex = textBeforeCursor.lastIndexOf("#");

      if (lastHashIndex === -1) {
        // No # found, close dropdown
        setMentionState((prev) => ({
          ...prev,
          isOpen: false,
          query: "",
          startIndex: -1,
          selectedIndex: 0,
        }));
        return;
      }

      // Check if there's a space between # and cursor (meaning mention is complete)
      const textAfterHash = textBeforeCursor.slice(lastHashIndex + 1);

      // Check if we're inside a completed mention (has closing bracket)
      const mentionMatch = value.slice(lastHashIndex).match(/^#\[([^\]]+)\]\(([^)]+)\)/);
      if (mentionMatch) {
        // We're after a completed mention
        setMentionState((prev) => ({
          ...prev,
          isOpen: false,
          query: "",
          startIndex: -1,
          selectedIndex: 0,
        }));
        return;
      }

      // Check if # is at start or after a space
      const charBeforeHash = lastHashIndex > 0 ? value[lastHashIndex - 1] : " ";
      if (charBeforeHash !== " " && charBeforeHash !== "\n" && lastHashIndex !== 0) {
        // # is in the middle of a word, don't open dropdown
        setMentionState((prev) => ({
          ...prev,
          isOpen: false,
          query: "",
          startIndex: -1,
          selectedIndex: 0,
        }));
        return;
      }

      // Open dropdown with query
      setMentionState((prev) => ({
        ...prev,
        isOpen: true,
        query: textAfterHash,
        startIndex: lastHashIndex,
        selectedIndex: 0,
      }));
    },
    []
  );

  // Handle keyboard navigation (arrows and escape only)
  // Enter/Tab are handled by the consumer to insert the mention
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (!mentionState.isOpen) return false;

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setMentionState((prev) => ({
            ...prev,
            selectedIndex: Math.min(
              prev.selectedIndex + 1,
              filteredFiles.length - 1
            ),
          }));
          return true;

        case "ArrowUp":
          e.preventDefault();
          setMentionState((prev) => ({
            ...prev,
            selectedIndex: Math.max(prev.selectedIndex - 1, 0),
          }));
          return true;

        case "Escape":
          e.preventDefault();
          setMentionState((prev) => ({
            ...prev,
            isOpen: false,
            query: "",
            startIndex: -1,
            selectedIndex: 0,
          }));
          return true;
      }

      return false;
    },
    [mentionState.isOpen, mentionState.selectedIndex, filteredFiles]
  );

  // Select a mention and insert it into the text
  const selectMention = useCallback(
    (file: MentionableFile) => {
      const displayName = file.title || file.filename;

      onMentionSelect?.(file);

      setMentionState({
        isOpen: false,
        query: "",
        startIndex: -1,
        selectedIndex: 0,
      });

      // Return the mention format for the caller to insert
      return {
        mentionText: `#[${displayName}](${file.id})`,
        file: {
          file_id: file.id,
          display_name: displayName,
        } as MentionedFile,
      };
    },
    [onMentionSelect]
  );

  // Close dropdown
  const closeMention = useCallback(() => {
    setMentionState({
      isOpen: false,
      query: "",
      startIndex: -1,
      selectedIndex: 0,
    });
  }, []);

  return {
    mentionState,
    filteredFiles,
    textareaRef,
    handleInputChange,
    handleKeyDown,
    selectMention,
    closeMention,
    setSelectedIndex: (index: number) =>
      setMentionState((prev) => ({ ...prev, selectedIndex: index })),
  };
}

/**
 * Parse file mentions from message text
 * Format: #[Display Name](file_id)
 */
export function parseFileMentions(text: string): MentionedFile[] {
  const mentionRegex = /#\[([^\]]+)\]\(([^)]+)\)/g;
  const mentions: MentionedFile[] = [];
  let match;

  while ((match = mentionRegex.exec(text)) !== null) {
    mentions.push({
      display_name: match[1],
      file_id: match[2],
    });
  }

  return mentions;
}

/**
 * Convert file mention format to plain text for display
 * #[Academic Policies](doc123) -> #Academic Policies
 */
export function fileMentionsToPlainText(text: string): string {
  return text.replace(/#\[([^\]]+)\]\([^)]+\)/g, "#$1");
}
