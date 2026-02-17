"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { ChatPanel } from "@/components/chat/chat-panel";
import { DocumentPanel } from "@/components/chat/document-panel";
import { CanvasPanel } from "@/components/chat/canvas-panel";
import { VisualArtifactPanel } from "@/components/advancement/artifacts/VisualArtifactPanel";
import { ChatProvider, useSharedChatContext } from "@/components/chat-provider";
import { useAuth, mockAdvisors } from "@/components/auth-provider";
import { useRouter } from "next/navigation";
import { PromptLibraryDrawer } from "@/components/chat/prompt-library-drawer";
import { Sidebar, type ConversationItem } from "@/components/chat/sidebar";
import { IntegrationsModal } from "@/components/integrations";
import { KnowledgeBaseModal } from "@/components/knowledge-base";
import { EvalModal } from "@/components/eval";
import { Sparkles, Sun, Moon, Menu, Command, HelpCircle } from "lucide-react";
import { PanelActionsMenu } from "@/components/ai-elements/panel-actions-menu";
import { ContextDisplay } from "@/components/chat/context-display";
// useChat is now centralized in ChatProvider
import { ThemeProvider, useTheme } from "@/components/theme-provider";
import { useKeyboardShortcuts, getShortcutDisplay } from "@/hooks/use-keyboard-shortcuts";
import { ErrorBoundary, ErrorFallback } from "@/components/ui/error-boundary";
import { ToastProvider, useToast } from "@/components/ui/toast";
import { OnboardingModal } from "@/components/ui/onboarding-modal";
import {
  getAllConversations,
  saveConversation,
  getConversation,
  deleteConversation,
  renameConversation,
  type StoredConversation,
  isIndexedDBSupported,
} from "@/lib/conversation-db";
import { useConversationPersistence } from "@/hooks/use-conversation-persistence";
import type { MyUiMessage } from "@/lib/types";

// Legacy localStorage key for migration
const CONVERSATIONS_KEY = "risely-conversations-advancement";

/**
 * Theme toggle button component
 */
function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-lg text-gray-600 dark:text-[#e5e5e5]/70 hover:bg-gray-100 dark:hover:bg-[#3a3a3a] transition-colors"
      title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
    >
      {theme === "light" ? (
        <Moon className="w-5 h-5" />
      ) : (
        <Sun className="w-5 h-5" />
      )}
    </button>
  );
}

/**
 * Load conversations from localStorage
 */
function loadConversations(): ConversationItem[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(CONVERSATIONS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((c: ConversationItem) => ({
        ...c,
        timestamp: new Date(c.timestamp),
      }));
    }
  } catch (e) {
    console.error("Failed to load conversations:", e);
  }
  return [];
}

/**
 * Save conversations to localStorage
 */
function saveConversations(conversations: ConversationItem[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations));
  } catch (e) {
    console.error("Failed to save conversations:", e);
  }
}

/**
 * Inner component that uses ChatProvider context
 */
function ChatContent({
  conversations,
  currentConversationId,
  onAddConversation,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  onRenameConversation,
  userName,
  userEmail,
  onLogout,
  onClearChatRef,
}: {
  conversations: ConversationItem[];
  currentConversationId?: string;
  onAddConversation: (title: string) => void;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  userName?: string;
  userEmail?: string;
  onLogout: () => void;
  onClearChatRef?: React.MutableRefObject<(() => void) | null>;
}) {
  const [promptLibraryOpen, setPromptLibraryOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [integrationsModalOpen, setIntegrationsModalOpen] = useState(false);
  const [connectedIntegrationsCount, setConnectedIntegrationsCount] = useState(0);
  const [knowledgeBaseModalOpen, setKnowledgeBaseModalOpen] = useState(false);
  const [knowledgeBaseDocumentCount, setKnowledgeBaseDocumentCount] = useState(0);
  const [evalModalOpen, setEvalModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [openedVisualArtifactId, setOpenedVisualArtifactId] = useState<string | null>(null);

  // Get all chat state from context (single useChat in provider)
  const { setPendingPrompt, openedDocumentId, openedCanvasId, setOpenedDocumentId, setOpenedCanvasId, loadConversation, clearChat, advisorId, messages, status, tokenUsage } =
    useSharedChatContext();

  // Reset fullscreen when panel is closed (e.g., via X button)
  useEffect(() => {
    if (!openedCanvasId && !openedDocumentId) {
      setIsFullscreen(false);
    }
  }, [openedCanvasId, openedDocumentId]);

  // Persistence hook
  const { saveMessages, loadMessages } = useConversationPersistence({
    conversationId: currentConversationId,
    advisorId,
  });

  // Track previous conversation ID to detect changes
  const prevConversationIdRef = useRef<string | undefined>(currentConversationId);
  const isLoadingRef = useRef(false);

  // Load messages when conversation ID changes
  useEffect(() => {
    const loadConversationMessages = async () => {
      if (currentConversationId && currentConversationId !== prevConversationIdRef.current && !isLoadingRef.current) {
        isLoadingRef.current = true;
        const storedMessages = await loadMessages(currentConversationId);
        if (storedMessages.length > 0) {
          loadConversation(storedMessages);
        }
        isLoadingRef.current = false;
      }
      prevConversationIdRef.current = currentConversationId;
    };

    loadConversationMessages();
  }, [currentConversationId, loadMessages, loadConversation]);

  // Save messages when AI response completes
  const prevStatusRef = useRef(status);
  useEffect(() => {
    if (prevStatusRef.current === "streaming" && status === "ready" && currentConversationId) {
      saveMessages(messages as MyUiMessage[]);
    }
    prevStatusRef.current = status;
  }, [status, messages, currentConversationId, saveMessages]);

  // Expose clearChat to parent via ref
  useEffect(() => {
    if (onClearChatRef) {
      onClearChatRef.current = clearChat;
    }
  }, [onClearChatRef, clearChat]);

  // Focus prompt input function (exposed via custom event)
  const focusPromptInput = useCallback(() => {
    const event = new CustomEvent("focus-prompt-input");
    document.dispatchEvent(event);
  }, []);

  // Keyboard shortcuts
  const shortcuts = useMemo(
    () => [
      {
        key: "k",
        meta: true,
        action: focusPromptInput,
        description: "Focus prompt input",
      },
      {
        key: "/",
        meta: true,
        action: () => setPromptLibraryOpen(true),
        description: "Open prompt library",
      },
      {
        key: "Escape",
        action: () => {
          // Close panels in order: eval modal, knowledge base modal, integrations modal, prompt library, then document/canvas panels
          if (evalModalOpen) {
            setEvalModalOpen(false);
          } else if (knowledgeBaseModalOpen) {
            setKnowledgeBaseModalOpen(false);
          } else if (integrationsModalOpen) {
            setIntegrationsModalOpen(false);
          } else if (promptLibraryOpen) {
            setPromptLibraryOpen(false);
          } else if (openedCanvasId) {
            setOpenedCanvasId(null);
          } else if (openedDocumentId) {
            setOpenedDocumentId(null);
          } else if (mobileSidebarOpen) {
            setMobileSidebarOpen(false);
          }
        },
        description: "Close panels",
      },
      {
        key: "n",
        meta: true,
        shift: true,
        action: onNewConversation,
        description: "New conversation",
      },
      {
        key: "e",
        meta: true,
        shift: true,
        action: () => setEvalModalOpen(true),
        description: "Open evaluations",
      },
    ],
    [focusPromptInput, evalModalOpen, knowledgeBaseModalOpen, integrationsModalOpen, promptLibraryOpen, openedCanvasId, openedDocumentId, mobileSidebarOpen, setOpenedCanvasId, setOpenedDocumentId, onNewConversation]
  );

  useKeyboardShortcuts({ shortcuts });

  // Fetch connected integrations count on mount and when modal closes
  useEffect(() => {
    async function fetchIntegrationsCount() {
      try {
        const response = await fetch('/api/integrations');
        if (response.ok) {
          const data = await response.json();
          const connectedCount = data.integrations?.filter(
            (i: { isConnected: boolean }) => i.isConnected
          ).length || 0;
          setConnectedIntegrationsCount(connectedCount);
        }
      } catch (error) {
        console.error('Failed to fetch integrations:', error);
      }
    }

    fetchIntegrationsCount();
  }, [integrationsModalOpen]); // Refetch when modal closes to update count

  // Fetch knowledge base document count on mount and when modal closes
  useEffect(() => {
    async function fetchDocumentCount() {
      try {
        const response = await fetch('/api/knowledge-base?schoolId=default-school');
        if (response.ok) {
          const data = await response.json();
          setKnowledgeBaseDocumentCount(data.documents?.length || 0);
        }
      } catch (error) {
        console.error('Failed to fetch knowledge base documents:', error);
      }
    }

    fetchDocumentCount();
  }, [knowledgeBaseModalOpen]); // Refetch when modal closes to update count

  // Track first user message to save as conversation title
  useEffect(() => {
    if (messages.length > 0 && !currentConversationId) {
      const firstUserMessage = messages.find((m) => m.role === "user");
      if (firstUserMessage) {
        const title =
          firstUserMessage.parts
            .filter((p) => p.type === "text")
            .map((p) => (p as { type: "text"; text: string }).text)
            .join(" ")
            .slice(0, 50) || "New conversation";
        onAddConversation(title);
      }
    }
  }, [messages, currentConversationId, onAddConversation]);

  const handleSelectPrompt = (prompt: string) => {
    setPendingPrompt(prompt);
  };

  return (
    <div className="flex h-full w-full">
      {/* Sidebar - hidden when printing */}
      <div className="print:hidden">
        <Sidebar
          conversations={conversations}
          currentConversationId={currentConversationId}
          onSelectConversation={onSelectConversation}
          onNewConversation={onNewConversation}
          onDeleteConversation={onDeleteConversation}
          onRenameConversation={onRenameConversation}
          userName={userName}
          userEmail={userEmail}
          onLogout={onLogout}
          collapsed={sidebarCollapsed}
          onCollapsedChange={setSidebarCollapsed}
          mobileOpen={mobileSidebarOpen}
          onMobileOpenChange={setMobileSidebarOpen}
          onIntegrationsClick={() => setIntegrationsModalOpen(true)}
          connectedIntegrationsCount={connectedIntegrationsCount}
          onKnowledgeBaseClick={() => setKnowledgeBaseModalOpen(true)}
          knowledgeBaseDocumentCount={knowledgeBaseDocumentCount}
          onEvalClick={() => setEvalModalOpen(true)}
          agentTitle="AI Advancement"
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-[#1e1e1e] print:bg-white">
        {/* Header - hidden when printing */}
        <div className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-gray-200 dark:border-[#3a3a3a] print:hidden">
          <div className="flex items-center gap-2">
            {/* Mobile hamburger menu */}
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden p-2 -ml-2 rounded-lg text-gray-600 dark:text-[#e5e5e5]/70 hover:bg-gray-100 dark:hover:bg-[#3a3a3a] transition-colors"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Sparkles className="w-5 h-5 text-violet-600 dark:text-violet-400" />
            <h1 className="text-lg font-semibold text-gray-900 dark:text-[#e5e5e5]">AI Advancement</h1>
          </div>
          <div className="flex items-center gap-1 md:gap-2">
            {/* Context/Token Usage Display */}
            {tokenUsage && (
              <ContextDisplay
                usage={tokenUsage}
                modelId="gemini-2.5-flash"
              />
            )}
            <ThemeToggle />
            <button
              onClick={() => setPromptLibraryOpen(true)}
              className="flex items-center gap-2 px-2 md:px-3 py-1.5 rounded-lg text-sm text-gray-600 dark:text-[#e5e5e5]/70 hover:bg-gray-100 dark:hover:bg-[#3a3a3a] transition-colors"
              title={`Prompt Library (${getShortcutDisplay({ key: "/", meta: true })})`}
            >
              <span className="hidden md:inline">Help</span>
              <kbd className="hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-medium text-gray-400 dark:text-[#e5e5e5]/40 bg-gray-100 dark:bg-[#3a3a3a] rounded">
                <Command className="w-2.5 h-2.5" />/
              </kbd>
            </button>
          </div>
        </div>

        {/* Chat and Panels */}
        <div className="flex-1 flex overflow-hidden">
          {!isFullscreen && (
            <ChatPanel
              onOpenIntegrations={() => setIntegrationsModalOpen(true)}
              isMinimized={!!(openedCanvasId || openedDocumentId || openedVisualArtifactId)}
              mentionType="donor"
              wideLayout
              openedVisualArtifactId={openedVisualArtifactId}
              setOpenedVisualArtifactId={setOpenedVisualArtifactId}
              onOpenPromptLibrary={() => setPromptLibraryOpen(true)}
            />
          )}
          {/* Show DocumentPanel, CanvasPanel, or VisualArtifactPanel based on which is open */}
          {openedCanvasId ? (
            <CanvasPanel />
          ) : openedDocumentId ? (
            <DocumentPanel />
          ) : openedVisualArtifactId ? (
            <VisualArtifactPanel
              openedArtifactId={openedVisualArtifactId}
              setOpenedArtifactId={setOpenedVisualArtifactId}
              messages={messages}
            />
          ) : null}
        </div>
      </div>

      {/* Prompt Library Drawer */}
      <PromptLibraryDrawer
        open={promptLibraryOpen}
        onOpenChange={setPromptLibraryOpen}
        onSelectPrompt={handleSelectPrompt}
        agentType="advancement"
      />

      {/* Integrations Modal */}
      <IntegrationsModal
        isOpen={integrationsModalOpen}
        onClose={() => setIntegrationsModalOpen(false)}
        onConnectionChange={setConnectedIntegrationsCount}
      />

      {/* Knowledge Base Modal */}
      <KnowledgeBaseModal
        isOpen={knowledgeBaseModalOpen}
        onClose={() => setKnowledgeBaseModalOpen(false)}
        onDocumentCountChange={setKnowledgeBaseDocumentCount}
      />

      {/* Eval Modal */}
      <EvalModal
        isOpen={evalModalOpen}
        onClose={() => setEvalModalOpen(false)}
      />

      {/* Panel Actions Menu (when canvas/document is open) */}
      {(openedCanvasId || openedDocumentId) && (
        <PanelActionsMenu
          panelType={openedCanvasId ? "canvas" : "document"}
          isFullscreen={isFullscreen}
          onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
        />
      )}
    </div>
  );
}

export default function ChatApp() {
  const { currentAdvisor, logout } = useAuth();
  const router = useRouter();
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string>();
  const clearChatRef = useRef<(() => void) | null>(null);

  // Use first mock advisor if none selected (demo mode)
  const effectiveAdvisor = currentAdvisor || mockAdvisors[0];

  // Load conversations on mount (from IndexedDB with localStorage fallback)
  useEffect(() => {
    async function loadConversationsFromDB() {
      if (isIndexedDBSupported()) {
        try {
          const stored = await getAllConversations();
          // Convert StoredConversation to ConversationItem (without messages for display)
          const items: ConversationItem[] = stored.map((conv) => ({
            id: conv.id,
            title: conv.title,
            timestamp: conv.timestamp,
          }));
          setConversations(items);

          // Migrate from localStorage if it exists and IndexedDB is empty
          if (items.length === 0) {
            const legacyConversations = loadConversations();
            if (legacyConversations.length > 0) {
              // Save legacy conversations to IndexedDB
              for (const conv of legacyConversations) {
                await saveConversation({
                  id: conv.id,
                  title: conv.title,
                  timestamp: conv.timestamp,
                  updatedAt: conv.timestamp,
                  messages: [],
                });
              }
              setConversations(legacyConversations);
              // Clear legacy localStorage after migration
              localStorage.removeItem(CONVERSATIONS_KEY);
            }
          }
        } catch (error) {
          console.error("Failed to load from IndexedDB:", error);
          // Fallback to localStorage
          setConversations(loadConversations());
        }
      } else {
        // Fallback to localStorage
        setConversations(loadConversations());
      }
    }
    loadConversationsFromDB();
  }, []);

  const handleAddConversation = useCallback(async (title: string) => {
    const newConversation: ConversationItem = {
      id: `conv-${Date.now()}`,
      title,
      timestamp: new Date(),
    };

    setConversations((prev) => [newConversation, ...prev].slice(0, 50));
    setCurrentConversationId(newConversation.id);

    // Save to IndexedDB
    if (isIndexedDBSupported()) {
      try {
        await saveConversation({
          id: newConversation.id,
          title: newConversation.title,
          timestamp: newConversation.timestamp,
          updatedAt: newConversation.timestamp,
          messages: [],
        });
      } catch (error) {
        console.error("Failed to save conversation:", error);
      }
    }
  }, []);

  const handleSelectConversation = useCallback((id: string) => {
    setCurrentConversationId(id);
    // Messages will be loaded by ChatContent when conversationId changes
  }, []);

  const handleNewConversation = useCallback(() => {
    setCurrentConversationId(undefined);
    // Clear chat state without page reload
    if (clearChatRef.current) {
      clearChatRef.current();
    }
  }, []);

  const handleDeleteConversation = useCallback(async (id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));

    // If deleting the current conversation, clear the selection
    if (currentConversationId === id) {
      setCurrentConversationId(undefined);
    }

    // Delete from IndexedDB
    if (isIndexedDBSupported()) {
      try {
        await deleteConversation(id);
      } catch (error) {
        console.error("Failed to delete conversation:", error);
      }
    }
  }, [currentConversationId]);

  const handleRenameConversation = useCallback(async (id: string, newTitle: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: newTitle } : c))
    );

    // Update in IndexedDB
    if (isIndexedDBSupported()) {
      try {
        await renameConversation(id, newTitle);
      } catch (error) {
        console.error("Failed to rename conversation:", error);
      }
    }
  }, []);

  const handleLogout = useCallback(() => {
    logout();
    router.push("/login");
  }, [logout, router]);

  const userName = `${effectiveAdvisor.name_first} ${effectiveAdvisor.name_last}`;
  const userEmail = `${effectiveAdvisor.name_first.toLowerCase()}@risely.ai`;

  return (
    <ThemeProvider>
      <ToastProvider>
        <ErrorBoundary
          fallback={
            <div className="flex h-screen items-center justify-center bg-white dark:bg-[#1e1e1e]">
              <ErrorFallback
                error={null}
                title="Application Error"
                description="Something went wrong. Please refresh the page to continue."
                onRetry={() => window.location.reload()}
              />
            </div>
          }
        >
          <div className="flex h-screen overflow-hidden bg-white dark:bg-[#1e1e1e]">
            <ChatProvider apiEndpoint="/api/chat/advancement">
              <ChatContent
                conversations={conversations}
                currentConversationId={currentConversationId}
                onAddConversation={handleAddConversation}
                onSelectConversation={handleSelectConversation}
                onNewConversation={handleNewConversation}
                onDeleteConversation={handleDeleteConversation}
                onRenameConversation={handleRenameConversation}
                userName={userName}
                userEmail={userEmail}
                onLogout={handleLogout}
                onClearChatRef={clearChatRef}
              />
            </ChatProvider>
          </div>
        </ErrorBoundary>
        {/* Onboarding Modal */}
        <OnboardingModal />
      </ToastProvider>
    </ThemeProvider>
  );
}
