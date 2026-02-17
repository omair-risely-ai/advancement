"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import type { MentionableStudent, MentionedStudent } from "@/lib/types";

interface UseMentionOptions {
  students: MentionableStudent[];
  onMentionSelect?: (student: MentionableStudent) => void;
}

interface MentionState {
  isOpen: boolean;
  query: string;
  startIndex: number;
  selectedIndex: number;
}

export function useMention({ students, onMentionSelect }: UseMentionOptions) {
  const [mentionState, setMentionState] = useState<MentionState>({
    isOpen: false,
    query: "",
    startIndex: -1,
    selectedIndex: 0,
  });

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Filter students based on query
  const filteredStudents = students.filter((student) => {
    if (!mentionState.query) return true;
    const query = mentionState.query.toLowerCase();
    const fullName = `${student.name_first} ${student.name_last}`.toLowerCase();
    const preferredName = student.preferred_name?.toLowerCase() || "";
    return (
      student.name_first.toLowerCase().includes(query) ||
      student.name_last.toLowerCase().includes(query) ||
      fullName.includes(query) ||
      preferredName.includes(query)
    );
  });

  // Handle text input change
  const handleInputChange = useCallback(
    (value: string, cursorPosition: number) => {
      // Find if we're in a mention context (after @)
      const textBeforeCursor = value.slice(0, cursorPosition);
      const lastAtIndex = textBeforeCursor.lastIndexOf("@");

      if (lastAtIndex === -1) {
        // No @ found, close dropdown
        setMentionState((prev) => ({
          ...prev,
          isOpen: false,
          query: "",
          startIndex: -1,
          selectedIndex: 0,
        }));
        return;
      }

      // Check if there's a space between @ and cursor (meaning mention is complete)
      const textAfterAt = textBeforeCursor.slice(lastAtIndex + 1);

      // Check if we're inside a completed mention (has closing bracket)
      const mentionMatch = value.slice(lastAtIndex).match(/^@\[([^\]]+)\]\(([^)]+)\)/);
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

      // Check if @ is at start or after a space
      const charBeforeAt = lastAtIndex > 0 ? value[lastAtIndex - 1] : " ";
      if (charBeforeAt !== " " && charBeforeAt !== "\n" && lastAtIndex !== 0) {
        // @ is in the middle of a word, don't open dropdown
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
        query: textAfterAt,
        startIndex: lastAtIndex,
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
              filteredStudents.length - 1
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
    [mentionState.isOpen, mentionState.selectedIndex, filteredStudents]
  );

  // Select a mention and insert it into the text
  const selectMention = useCallback(
    (student: MentionableStudent) => {
      const displayName = student.preferred_name || student.name_first;
      const fullDisplayName = `${displayName} ${student.name_last}`;

      onMentionSelect?.(student);

      setMentionState({
        isOpen: false,
        query: "",
        startIndex: -1,
        selectedIndex: 0,
      });

      // Return the mention format for the caller to insert
      return {
        mentionText: `@[${fullDisplayName}](${student.student_id})`,
        student: {
          student_id: student.student_id,
          display_name: fullDisplayName,
        } as MentionedStudent,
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
    filteredStudents,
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
 * Parse mentions from message text
 * Format: @[Display Name](student_id)
 */
export function parseMentions(text: string): MentionedStudent[] {
  const mentionRegex = /@\[([^\]]+)\]\(([^)]+)\)/g;
  const mentions: MentionedStudent[] = [];
  let match;

  while ((match = mentionRegex.exec(text)) !== null) {
    mentions.push({
      display_name: match[1],
      student_id: match[2],
    });
  }

  return mentions;
}

/**
 * Convert mention format to plain text for display
 * @[Sarah Martinez](STU001) -> @Sarah Martinez
 */
export function mentionsToPlainText(text: string): string {
  return text.replace(/@\[([^\]]+)\]\([^)]+\)/g, "@$1");
}
