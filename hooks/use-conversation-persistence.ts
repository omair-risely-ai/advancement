"use client";

import { useCallback, useRef } from "react";
import type { MyUiMessage } from "@/lib/types";
import {
  saveConversation,
  getConversation,
} from "@/lib/conversation-db";

interface UseConversationPersistenceOptions {
  conversationId: string | undefined;
  advisorId?: string | null;
}

export function useConversationPersistence({
  conversationId,
  advisorId,
}: UseConversationPersistenceOptions) {
  const lastSavedRef = useRef<number>(0);

  // Save messages to IndexedDB
  const saveMessages = useCallback(async (messages: MyUiMessage[]) => {
    if (!conversationId || messages.length === 0) return;

    try {
      const existing = await getConversation(conversationId);
      if (!existing) return;

      await saveConversation({
        ...existing,
        messages,
        updatedAt: new Date(),
        advisorId: advisorId || undefined,
      });
      lastSavedRef.current = Date.now();
    } catch (error) {
      console.error("Failed to save conversation:", error);
    }
  }, [conversationId, advisorId]);

  // Load messages from IndexedDB
  const loadMessages = useCallback(async (id: string): Promise<MyUiMessage[]> => {
    try {
      const conversation = await getConversation(id);
      return (conversation?.messages as MyUiMessage[]) || [];
    } catch (error) {
      console.error("Failed to load conversation:", error);
      return [];
    }
  }, []);

  return {
    saveMessages,
    loadMessages,
  };
}
