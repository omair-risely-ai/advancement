"use client";

import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import {
  Sparkles,
  Settings,
  ChevronLeft,
  LogOut,
  MessageSquare,
  Plus,
  X,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  Check,
  BookOpen,
  FlaskConical,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export interface ConversationItem {
  id: string;
  title: string;
  timestamp: Date;
}

interface SidebarProps {
  conversations: ConversationItem[];
  currentConversationId?: string;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation?: (id: string) => void;
  onRenameConversation?: (id: string, newTitle: string) => void;
  userName?: string;
  userEmail?: string;
  onLogout: () => void;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Mobile open state - controlled externally */
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
  /** Loading state for conversations */
  isLoading?: boolean;
  /** Handler for integrations button click */
  onIntegrationsClick?: () => void;
  /** Number of connected integrations (for badge) */
  connectedIntegrationsCount?: number;
  /** Handler for knowledge base button click */
  onKnowledgeBaseClick?: () => void;
  /** Number of uploaded documents in knowledge base (for badge) */
  knowledgeBaseDocumentCount?: number;
  /** Handler for evaluations button click */
  onEvalClick?: () => void;
  /** Agent title displayed in sidebar (default: "AI Advisor") */
  agentTitle?: string;
  className?: string;
}

/** Hook to detect mobile screen */
function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < breakpoint);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, [breakpoint]);

  return isMobile;
}

/** Conversation item skeleton for loading state */
function ConversationSkeleton() {
  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg">
      <Skeleton className="w-4 h-4 rounded" />
      <div className="flex-1 space-y-1">
        <Skeleton className="h-3.5 w-32" />
      </div>
    </div>
  );
}

export function Sidebar({
  conversations,
  currentConversationId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  onRenameConversation,
  userName,
  userEmail,
  onLogout,
  collapsed: controlledCollapsed,
  onCollapsedChange,
  mobileOpen = false,
  onMobileOpenChange,
  isLoading = false,
  onIntegrationsClick,
  connectedIntegrationsCount = 0,
  onKnowledgeBaseClick,
  knowledgeBaseDocumentCount = 0,
  onEvalClick,
  agentTitle = "AI Advisor",
  className,
}: SidebarProps) {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isCollapsed = controlledCollapsed ?? internalCollapsed;
  const isMobile = useIsMobile();

  // Search state
  const [searchQuery, setSearchQuery] = useState("");

  // Edit state for renaming
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const editInputRef = useRef<HTMLInputElement>(null);

  // Menu state for hover actions
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  const handleCollapse = () => {
    const newCollapsed = !isCollapsed;
    setInternalCollapsed(newCollapsed);
    onCollapsedChange?.(newCollapsed);
  };

  const handleMobileClose = () => {
    onMobileOpenChange?.(false);
  };

  // On mobile, clicking a conversation should close the sidebar
  const handleSelectConversationMobile = (id: string) => {
    if (editingId) return; // Don't select while editing
    onSelectConversation(id);
    if (isMobile) {
      handleMobileClose();
    }
  };

  // Start editing a conversation title
  const handleStartEdit = (conv: ConversationItem) => {
    setEditingId(conv.id);
    setEditingTitle(conv.title);
    setMenuOpenId(null);
    setTimeout(() => editInputRef.current?.focus(), 50);
  };

  // Save edited title
  const handleSaveEdit = () => {
    if (editingId && editingTitle.trim() && onRenameConversation) {
      onRenameConversation(editingId, editingTitle.trim());
    }
    setEditingId(null);
    setEditingTitle("");
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingTitle("");
  };

  // Delete conversation
  const handleDelete = (id: string) => {
    if (onDeleteConversation) {
      onDeleteConversation(id);
    }
    setMenuOpenId(null);
  };

  // Filter conversations by search query
  const filteredConversations = searchQuery
    ? conversations.filter((conv) =>
        conv.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : conversations;

  // Get initials for avatar
  const initials = userName
    ? userName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : userEmail?.[0]?.toUpperCase() || "U";

  // On mobile, don't render if not open
  if (isMobile && !mobileOpen) {
    return null;
  }

  return (
    <>
      {/* Mobile backdrop */}
      {isMobile && mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={handleMobileClose}
          aria-hidden="true"
        />
      )}

      <div
        className={cn(
          "flex flex-col h-full transition-all duration-300 flex-shrink-0",
          "bg-white dark:bg-[#202123] border-r border-gray-200 dark:border-[#3a3a3a]",
          // Mobile: fixed overlay, full width
          isMobile
            ? "fixed inset-y-0 left-0 z-50 w-72 shadow-xl"
            : isCollapsed
            ? "w-16"
            : "w-64",
          className
        )}
      >
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100 dark:border-[#3a3a3a]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex-shrink-0 overflow-hidden">
          <svg
            width="32"
            height="32"
            viewBox="0 0 49 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="0.25"
              width="48"
              height="48"
              rx="12"
              fill="url(#paint0_linear_sidebar)"
            />
            <path
              d="M18.1746 18.3541H22.1289C25.5999 12.5952 31.0042 12.3754 34.2556 12.9909C34.7828 13.0788 35.1782 13.4744 35.2661 14.002C35.8812 17.2551 35.6615 22.6623 29.9058 26.1352V30.0917C29.9058 31.1907 29.2907 32.2457 28.324 32.8172L24.4576 35.1032C24.1061 35.2791 23.7106 35.323 23.4031 35.1032C23.0516 34.9274 22.8758 34.5757 22.8758 34.18V29.1685C22.8758 28.1574 22.4804 27.1902 21.7774 26.4869C21.0744 25.7835 20.1078 25.3878 19.0973 25.3878H14.0884C13.693 25.3878 13.3415 25.212 13.1657 24.8603C12.9461 24.5526 12.9461 24.1569 13.1657 23.8052L15.4505 19.9367C16.0217 18.9695 17.0761 18.3541 18.1746 18.3541ZM29.9058 16.5957C28.8952 16.5957 28.1483 17.387 28.1483 18.3541C28.1483 19.3652 28.8952 20.1125 29.9058 20.1125C30.8724 20.1125 31.6633 19.3652 31.6633 18.3541C31.6633 17.387 30.8724 16.5957 29.9058 16.5957Z"
              fill="white"
            />
            <path
              d="M20.328 33.3886C18.1751 35.5866 13.0345 35.2349 13.0345 35.2349C13.0345 35.2349 12.683 30.0915 14.8359 27.9374C16.3737 26.4427 18.8342 26.4427 20.328 27.9374C21.8219 29.4321 21.8219 31.8939 20.328 33.3886ZM18.263 30.0036C17.7797 29.476 16.9449 29.476 16.4616 30.0036C15.7146 30.7069 15.8465 32.4214 15.8465 32.4214C15.8465 32.4214 17.56 32.5533 18.263 31.806C18.7902 31.3224 18.7902 30.4871 18.263 30.0036Z"
              fill="url(#paint1_linear_sidebar)"
            />
            <defs>
              <linearGradient
                id="paint0_linear_sidebar"
                x1="46.823"
                y1="0"
                x2="2.19791"
                y2="46.3463"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#5533E2" stopOpacity="0.909804" />
                <stop offset="0.782165" stopColor="#2F1E7F" />
              </linearGradient>
              <linearGradient
                id="paint1_linear_sidebar"
                x1="20.1517"
                y1="28.024"
                x2="13.0309"
                y2="34.6684"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0.112544" stopColor="#FF707E" />
                <stop offset="0.949303" stopColor="#FFA3AC" />
              </linearGradient>
            </defs>
          </svg>
        </div>
          {!isCollapsed && !isMobile && (
            <span className="font-semibold text-gray-900 dark:text-[#e5e5e5] text-lg">
              risely
            </span>
          )}
          {isMobile && (
            <span className="font-semibold text-gray-900 dark:text-[#e5e5e5] text-lg">
              risely
            </span>
          )}
        </div>
        {/* Mobile close button */}
        {isMobile && (
          <button
            onClick={handleMobileClose}
            className="p-1 text-gray-400 dark:text-[#e5e5e5]/50 hover:text-gray-600 dark:hover:text-[#e5e5e5] transition-colors rounded"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="px-2 py-3 space-y-1">
        <button
          onClick={onNewConversation}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors",
            "bg-violet-50 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 font-medium",
            isCollapsed && "justify-center"
          )}
        >
          <Sparkles className="w-5 h-5 flex-shrink-0" />
          {!isCollapsed && <span>{agentTitle}</span>}
        </button>
        <button
          onClick={onIntegrationsClick}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors",
            "text-gray-600 dark:text-[#e5e5e5]/70 hover:bg-gray-100 dark:hover:bg-[#3a3a3a]",
            isCollapsed && "justify-center"
          )}
        >
          <div className="relative flex-shrink-0">
            <Settings className="w-5 h-5" />
            {connectedIntegrationsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-green-500 rounded-full text-[9px] font-medium text-white flex items-center justify-center">
                {connectedIntegrationsCount}
              </span>
            )}
          </div>
          {!isCollapsed && <span>Integrations</span>}
        </button>
        <button
          onClick={onKnowledgeBaseClick}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors",
            "text-gray-600 dark:text-[#e5e5e5]/70 hover:bg-gray-100 dark:hover:bg-[#3a3a3a]",
            isCollapsed && "justify-center"
          )}
        >
          <div className="relative flex-shrink-0">
            <BookOpen className="w-5 h-5" />
            {knowledgeBaseDocumentCount > 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-blue-500 rounded-full text-[9px] font-medium text-white flex items-center justify-center">
                {knowledgeBaseDocumentCount > 9 ? "9+" : knowledgeBaseDocumentCount}
              </span>
            )}
          </div>
          {!isCollapsed && <span>Knowledge Base</span>}
        </button>
        <button
          onClick={onEvalClick}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors",
            "text-gray-600 dark:text-[#e5e5e5]/70 hover:bg-gray-100 dark:hover:bg-[#3a3a3a]",
            isCollapsed && "justify-center"
          )}
        >
          <FlaskConical className="w-5 h-5 flex-shrink-0" />
          {!isCollapsed && <span>Evaluations</span>}
        </button>
      </div>

      {/* Recent Conversations */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-2">
        {(!isCollapsed || isMobile) && (
          <>
            {/* Search Input */}
            <div className="px-2 pb-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-[#e5e5e5]/40" />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-sm bg-gray-50 dark:bg-[#2a2a2a] border border-gray-200 dark:border-[#3a3a3a] rounded-lg text-gray-900 dark:text-[#e5e5e5] placeholder:text-gray-400 dark:placeholder:text-[#e5e5e5]/40 focus:outline-none focus:ring-1 focus:ring-violet-500 dark:focus:ring-violet-400"
                />
              </div>
            </div>

            <div className="flex items-center justify-between px-3 py-2">
              <p className="text-xs font-medium text-gray-400 dark:text-[#e5e5e5]/50 uppercase tracking-wider">
                {searchQuery ? "Results" : "Recent"}
              </p>
              <button
                onClick={onNewConversation}
                className="p-1 text-gray-400 dark:text-[#e5e5e5]/50 hover:text-gray-600 dark:hover:text-[#e5e5e5] transition-colors rounded"
                title="New conversation"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-0.5">
              {isLoading ? (
                // Loading skeletons
                <>
                  <ConversationSkeleton />
                  <ConversationSkeleton />
                  <ConversationSkeleton />
                  <ConversationSkeleton />
                </>
              ) : filteredConversations.length === 0 ? (
                <p className="px-3 py-2 text-sm text-gray-400 dark:text-[#e5e5e5]/50">
                  {searchQuery ? "No matching conversations" : "No conversations yet"}
                </p>
              ) : (
                filteredConversations.map((conv) => (
                  <div
                    key={conv.id}
                    className={cn(
                      "group relative flex items-center rounded-lg transition-colors",
                      currentConversationId === conv.id
                        ? "bg-gray-100 dark:bg-[#3a3a3a]"
                        : "hover:bg-gray-50 dark:hover:bg-[#2a2a2a]"
                    )}
                  >
                    {editingId === conv.id ? (
                      // Edit mode
                      <div className="flex-1 flex items-center gap-2 px-3 py-2">
                        <input
                          ref={editInputRef}
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSaveEdit();
                            if (e.key === "Escape") handleCancelEdit();
                          }}
                          onBlur={handleSaveEdit}
                          className="flex-1 px-2 py-0.5 text-sm bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-[#4a4a4a] rounded text-gray-900 dark:text-[#e5e5e5] focus:outline-none focus:ring-1 focus:ring-violet-500"
                        />
                        <button
                          onClick={handleSaveEdit}
                          className="p-1 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 rounded"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-[#3a3a3a] rounded"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      // Normal mode
                      <>
                        <button
                          onClick={() => handleSelectConversationMobile(conv.id)}
                          className={cn(
                            "flex-1 min-w-0 flex items-center gap-2 px-3 py-2 text-left text-sm",
                            currentConversationId === conv.id
                              ? "text-gray-900 dark:text-[#e5e5e5]"
                              : "text-gray-600 dark:text-[#e5e5e5]/70"
                          )}
                        >
                          <MessageSquare className="w-4 h-4 flex-shrink-0 opacity-50" />
                          <span className="truncate">{conv.title}</span>
                        </button>
                        {/* Actions menu */}
                        <div className="relative pr-2">
                          <button
                            onClick={() => setMenuOpenId(menuOpenId === conv.id ? null : conv.id)}
                            className={cn(
                              "p-1 rounded text-gray-400 dark:text-[#e5e5e5]/50 hover:text-gray-600 dark:hover:text-[#e5e5e5] hover:bg-gray-100 dark:hover:bg-[#3a3a3a] transition-colors",
                              "opacity-0 group-hover:opacity-100",
                              menuOpenId === conv.id && "opacity-100"
                            )}
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                          {/* Dropdown menu */}
                          {menuOpenId === conv.id && (
                            <div className="absolute right-0 top-full mt-1 z-50 w-32 bg-white dark:bg-[#2a2a2a] border border-gray-200 dark:border-[#3a3a3a] rounded-lg shadow-lg py-1">
                              <button
                                onClick={() => handleStartEdit(conv)}
                                className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 dark:text-[#e5e5e5]/80 hover:bg-gray-100 dark:hover:bg-[#3a3a3a]"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                Rename
                              </button>
                              <button
                                onClick={() => handleDelete(conv.id)}
                                className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>

      {/* Collapse Button - Hidden on mobile */}
      {!isMobile && (
        <div className="px-2 py-2 border-t border-gray-100 dark:border-[#3a3a3a]">
          <button
            onClick={handleCollapse}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
              "text-gray-500 dark:text-[#e5e5e5]/60 hover:bg-gray-100 dark:hover:bg-[#3a3a3a]",
              isCollapsed && "justify-center"
            )}
          >
            <ChevronLeft
              className={cn(
                "w-5 h-5 transition-transform",
                isCollapsed && "rotate-180"
              )}
            />
            {!isCollapsed && <span className="text-sm">Collapse</span>}
          </button>
        </div>
      )}

      {/* User Info */}
      <div className="px-2 py-3 border-t border-gray-100 dark:border-[#3a3a3a]">
        <div
          className={cn(
            "flex items-center gap-3 px-3 py-2",
            isCollapsed && !isMobile && "justify-center"
          )}
        >
          <div className="w-8 h-8 rounded-full bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-medium text-violet-700 dark:text-violet-300">
              {initials}
            </span>
          </div>
          {(!isCollapsed || isMobile) && (
            <>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-[#e5e5e5] truncate">
                  {userEmail || userName}
                </p>
              </div>
              <button
                onClick={onLogout}
                className="p-1 text-gray-400 dark:text-[#e5e5e5]/50 hover:text-gray-600 dark:hover:text-[#e5e5e5] transition-colors"
                title="Switch Advisor"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
    </>
  );
}
