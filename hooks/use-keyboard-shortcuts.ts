"use client";

import { useEffect, useCallback } from "react";

interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  meta?: boolean;
  shift?: boolean;
  alt?: boolean;
  action: () => void;
  description: string;
}

interface UseKeyboardShortcutsOptions {
  shortcuts: KeyboardShortcut[];
  enabled?: boolean;
}

/**
 * Hook to handle keyboard shortcuts
 * Supports Cmd (Mac) / Ctrl (Windows/Linux) modifier
 */
export function useKeyboardShortcuts({
  shortcuts,
  enabled = true,
}: UseKeyboardShortcutsOptions) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Don't trigger shortcuts when typing in inputs (unless it's Escape)
      const target = event.target as HTMLElement;
      const isInputField =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      for (const shortcut of shortcuts) {
        const keyMatches = event.key.toLowerCase() === shortcut.key.toLowerCase();

        // Check if Cmd (Mac) or Ctrl (Windows/Linux) is required
        const cmdOrCtrlRequired = shortcut.meta || shortcut.ctrl;
        const cmdOrCtrlPressed = event.metaKey || event.ctrlKey;
        const cmdOrCtrlMatches = cmdOrCtrlRequired ? cmdOrCtrlPressed : !cmdOrCtrlPressed;

        const shiftMatches = shortcut.shift ? event.shiftKey : !event.shiftKey;
        const altMatches = shortcut.alt ? event.altKey : !event.altKey;

        if (keyMatches && cmdOrCtrlMatches && shiftMatches && altMatches) {
          // Allow Escape in input fields, but block other shortcuts
          if (isInputField && shortcut.key.toLowerCase() !== "escape") {
            continue;
          }

          event.preventDefault();
          event.stopPropagation();
          shortcut.action();
          return;
        }
      }
    },
    [shortcuts, enabled]
  );

  useEffect(() => {
    if (!enabled) return;

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown, enabled]);
}

/**
 * Get keyboard shortcut display string (e.g., "⌘K" or "Ctrl+K")
 */
export function getShortcutDisplay(shortcut: Pick<KeyboardShortcut, "key" | "ctrl" | "meta" | "shift" | "alt">): string {
  const isMac = typeof navigator !== "undefined" && navigator.platform.toUpperCase().indexOf("MAC") >= 0;
  const parts: string[] = [];

  if (shortcut.ctrl || shortcut.meta) {
    parts.push(isMac ? "⌘" : "Ctrl");
  }
  if (shortcut.shift) {
    parts.push(isMac ? "⇧" : "Shift");
  }
  if (shortcut.alt) {
    parts.push(isMac ? "⌥" : "Alt");
  }

  // Capitalize single letter keys
  const key = shortcut.key.length === 1 ? shortcut.key.toUpperCase() : shortcut.key;
  parts.push(key);

  return isMac ? parts.join("") : parts.join("+");
}
