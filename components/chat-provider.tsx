"use client";

import React, { createContext, useContext, ReactNode, useState, useEffect, useCallback, useMemo } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { MyUiMessage, CreateCanvasPart, ThinkingLevel } from "@/lib/types";
import { useAuth } from "./auth-provider";

// Type for the chat hook return value
type UseChatReturn = ReturnType<typeof useChat<MyUiMessage>>;

// LocalStorage key for chat settings persistence
const CHAT_SETTINGS_KEY = "risely-chat-settings";

interface ChatSettings {
  thinkingLevel: ThinkingLevel;
  webSearchEnabled: boolean;
}

const DEFAULT_SETTINGS: ChatSettings = {
  thinkingLevel: 'balanced',
  webSearchEnabled: true,  // Default ON to match backend and provide web grounding
};

// Token usage estimation
export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  reasoningTokens?: number;
  cachedTokens?: number;
}

interface ChatContextValue {
  // Chat state from useChat - single source of truth
  messages: UseChatReturn['messages'];
  status: UseChatReturn['status'];
  error: UseChatReturn['error'];
  sendMessage: UseChatReturn['sendMessage'];
  stop: UseChatReturn['stop'];
  setMessages: UseChatReturn['setMessages'];
  // Chat management
  clearChat: () => void;
  loadConversation: (messages: MyUiMessage[]) => void;
  // Document state
  setOpenedDocumentId: (id: string | null) => void;
  openedDocumentId: string | null;
  // Canvas state
  setOpenedCanvasId: (id: string | null) => void;
  openedCanvasId: string | null;
  canvasData: Map<string, CreateCanvasPart>;
  updateCanvasData: (id: string, data: CreateCanvasPart) => void;
  // Advisor state
  advisorId: string | null;
  pendingPrompt: string | null;
  setPendingPrompt: (prompt: string | null) => void;
  // Thinking level for Gemini reasoning
  thinkingLevel: ThinkingLevel;
  setThinkingLevel: (level: ThinkingLevel) => void;
  // Web search toggle
  webSearchEnabled: boolean;
  setWebSearchEnabled: (enabled: boolean) => void;
  // Token usage estimation
  tokenUsage: TokenUsage | null;
}

const ChatContext = createContext<ChatContextValue | undefined>(undefined);

/**
 * Estimate token count from text (rough approximation: ~4 chars = 1 token)
 */
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

/**
 * Extract text content from a message for token estimation
 */
function getMessageText(message: MyUiMessage): string {
  if (!message.parts) return '';
  return message.parts
    .filter((p): p is { type: 'text'; text: string } => p.type === 'text')
    .map(p => p.text)
    .join(' ');
}

/**
 * Extract reasoning content from a message for token estimation
 * Note: AI SDK uses 'text' property, but some versions may use 'reasoning'
 */
function getReasoningText(message: MyUiMessage): string {
  if (!message.parts) return '';
  return message.parts
    .filter((p) => p.type === 'reasoning')
    .map(p => {
      // AI SDK ReasoningUIPart uses 'text', but check 'reasoning' as fallback
      const part = p as { text?: string; reasoning?: string };
      return part.text || part.reasoning || '';
    })
    .join(' ');
}

/**
 * Creates a custom fetch function that injects advisorId, thinkingLevel, and webSearchEnabled into the request body
 */
function createAdvisorFetch(
  advisorId: string | null,
  thinkingLevel: ThinkingLevel,
  webSearchEnabled: boolean
): typeof fetch {
  return async (input, init) => {
    if (init?.body && typeof init.body === 'string') {
      const body = JSON.parse(init.body);
      body.advisorId = advisorId;
      body.thinkingLevel = thinkingLevel;
      body.webSearchEnabled = webSearchEnabled;
      init = { ...init, body: JSON.stringify(body) };
    }
    return fetch(input, init);
  };
}

export function ChatProvider({
  children,
  apiEndpoint
}: {
  children: ReactNode;
  apiEndpoint?: string;
}) {
  const { advisorId } = useAuth();
  const [thinkingLevel, setThinkingLevelState] = useState<ThinkingLevel>(DEFAULT_SETTINGS.thinkingLevel);
  const [webSearchEnabled, setWebSearchEnabledState] = useState<boolean>(DEFAULT_SETTINGS.webSearchEnabled);
  const [openedDocumentId, setOpenedDocumentId] = useState<string | null>(null);
  const [openedCanvasId, setOpenedCanvasId] = useState<string | null>(null);
  const [canvasData, setCanvasData] = useState<Map<string, CreateCanvasPart>>(new Map());
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  // Key to force recreation of useChat when needed
  const [chatKey, setChatKey] = useState(0);

  // Load settings from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CHAT_SETTINGS_KEY);
      if (stored) {
        const settings: ChatSettings = JSON.parse(stored);
        if (settings.thinkingLevel) setThinkingLevelState(settings.thinkingLevel);
        if (typeof settings.webSearchEnabled === 'boolean') setWebSearchEnabledState(settings.webSearchEnabled);
      }
    } catch {
      // Ignore parse errors
    }
    setIsHydrated(true);
  }, []);

  // Persist settings to localStorage
  const setThinkingLevel = useCallback((level: ThinkingLevel) => {
    setThinkingLevelState(level);
    try {
      const stored = localStorage.getItem(CHAT_SETTINGS_KEY);
      const settings: ChatSettings = stored ? JSON.parse(stored) : { ...DEFAULT_SETTINGS };
      settings.thinkingLevel = level;
      localStorage.setItem(CHAT_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setWebSearchEnabled = useCallback((enabled: boolean) => {
    setWebSearchEnabledState(enabled);
    try {
      const stored = localStorage.getItem(CHAT_SETTINGS_KEY);
      const settings: ChatSettings = stored ? JSON.parse(stored) : { ...DEFAULT_SETTINGS };
      settings.webSearchEnabled = enabled;
      localStorage.setItem(CHAT_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Create transport with current config - memoized to prevent unnecessary recreations
  const transport = useMemo(() => {
    return new DefaultChatTransport({
      api: apiEndpoint || "/api/chat/advisor",
      fetch: createAdvisorFetch(advisorId || null, thinkingLevel, webSearchEnabled),
    });
  }, [apiEndpoint, advisorId, thinkingLevel, webSearchEnabled]);

  // Single useChat hook - source of truth for all chat state
  const {
    messages,
    status,
    error,
    sendMessage,
    stop,
    setMessages,
  } = useChat<MyUiMessage>({
    transport,
    id: `chat-${chatKey}`, // Unique ID to allow resetting
  });

  // Clear chat by incrementing key to reset useChat
  const clearChat = useCallback(() => {
    setChatKey(prev => prev + 1);
    setCanvasData(new Map());
    setOpenedCanvasId(null);
    setOpenedDocumentId(null);
  }, []);

  // Load conversation by setting messages
  const loadConversation = useCallback((newMessages: MyUiMessage[]) => {
    setMessages(newMessages);
    setCanvasData(new Map());
    setOpenedCanvasId(null);
    setOpenedDocumentId(null);
  }, [setMessages]);

  const updateCanvasData = useCallback((id: string, data: CreateCanvasPart) => {
    setCanvasData((prev) => {
      const next = new Map(prev);
      next.set(id, data);
      return next;
    });
  }, []);

  // Calculate token usage from messages
  const tokenUsage = useMemo((): TokenUsage | null => {
    if (messages.length === 0) return null;

    let promptTokens = 0;
    let completionTokens = 0;
    let reasoningTokens = 0;

    // Add base system prompt estimate (~2000 tokens for advisor system prompt)
    promptTokens += 2000;

    for (const message of messages) {
      const textContent = getMessageText(message as MyUiMessage);
      const reasoningContent = getReasoningText(message as MyUiMessage);
      const textTokens = estimateTokens(textContent);
      const reasoningToks = estimateTokens(reasoningContent);

      if (message.role === 'user') {
        promptTokens += textTokens;
      } else if (message.role === 'assistant') {
        completionTokens += textTokens;
        reasoningTokens += reasoningToks;
      }
    }

    return {
      promptTokens,
      completionTokens,
      totalTokens: promptTokens + completionTokens + reasoningTokens,
      reasoningTokens: reasoningTokens > 0 ? reasoningTokens : undefined,
    };
  }, [messages]);

  const value = useMemo(() => ({
    // Chat state
    messages,
    status,
    error,
    sendMessage,
    stop,
    setMessages,
    // Chat management
    clearChat,
    loadConversation,
    // Document state
    setOpenedDocumentId,
    openedDocumentId,
    // Canvas state
    setOpenedCanvasId,
    openedCanvasId,
    canvasData,
    updateCanvasData,
    // Advisor state
    advisorId,
    pendingPrompt,
    setPendingPrompt,
    // Thinking level
    thinkingLevel,
    setThinkingLevel,
    // Web search
    webSearchEnabled,
    setWebSearchEnabled,
    // Token usage
    tokenUsage,
  }), [
    messages,
    status,
    error,
    sendMessage,
    stop,
    setMessages,
    clearChat,
    loadConversation,
    openedDocumentId,
    openedCanvasId,
    canvasData,
    updateCanvasData,
    advisorId,
    pendingPrompt,
    thinkingLevel,
    setThinkingLevel,
    webSearchEnabled,
    setWebSearchEnabled,
    tokenUsage,
  ]);

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
}

export function useSharedChatContext() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useSharedChatContext must be used within a ChatProvider");
  }
  return context;
}
