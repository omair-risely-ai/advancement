"use client";

import {
  SearchIcon,
  ExternalLinkIcon,
  PlusIcon,
  SettingsIcon,
  Loader2Icon,
  DownloadIcon,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useSharedChatContext } from "@/components/chat-provider";
import { useState, useEffect, useCallback } from "react";
import type { IntegrationWithStatus } from "@/lib/composio/types";
import { useChatExport } from "@/hooks/use-chat-export";

/**
 * Integration connectors that map to the Composio integrations system
 */
const CONNECTOR_INTEGRATIONS = [
  { app: "googledrive", label: "Drive search", icon: "/integrations/googledrive.svg" },
  { app: "gmail", label: "Gmail search", icon: "/integrations/gmail.svg" },
  { app: "googlecalendar", label: "Calendar search", icon: "/integrations/googlecalendar.svg" },
] as const;

interface PromptSettingsMenuProps {
  className?: string;
  onOpenIntegrations?: () => void;
}

export function PromptSettingsMenu({ className, onOpenIntegrations }: PromptSettingsMenuProps) {
  const {
    thinkingLevel,
    setThinkingLevel,
    webSearchEnabled,
    setWebSearchEnabled,
    messages,
    advisorId,
  } = useSharedChatContext();

  // Chat export for debugging
  const { downloadChat } = useChatExport(messages, {
    advisorId: advisorId ?? undefined,
    webSearchEnabled,
    thinkingLevel,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [integrations, setIntegrations] = useState<IntegrationWithStatus[]>([]);
  const [researchEnabled, setResearchEnabled] = useState(false);
  const [loadingApp, setLoadingApp] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  // Extended thinking is enabled when level is not 'off'
  const thinkingEnabled = thinkingLevel !== 'off';

  const handleThinkingToggle = (checked: boolean) => {
    if (checked) {
      setThinkingLevel('balanced');
    } else {
      setThinkingLevel('off');
    }
  };

  // Fetch integrations status
  const fetchIntegrations = useCallback(async () => {
    try {
      const response = await fetch("/api/integrations?userId=default-user");
      if (response.ok) {
        const data = await response.json();
        setIntegrations(data.integrations || []);
      }
    } catch {
      // Silently fail - integrations will show as disconnected
    }
  }, []);

  useEffect(() => {
    fetchIntegrations();
  }, [fetchIntegrations]);

  // Check if a connector is connected
  const isConnected = (app: string) => {
    const integration = integrations.find((i) => i.app === app);
    return integration?.connection?.isConnected ?? false;
  };

  // Handle connect - triggers OAuth flow (same as IntegrationsModal)
  const handleConnect = async (app: string) => {
    setLoadingApp(app);
    try {
      const response = await fetch(`/api/integrations/connect/${app}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: "default-user" }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to initiate connection");
      }

      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
      }
    } catch (err) {
      console.error("Failed to connect:", err);
      setLoadingApp(null);
    }
  };

  // Filter menu items based on search
  const filterItems = (label: string) => {
    if (!searchQuery) return true;
    return label.toLowerCase().includes(searchQuery.toLowerCase());
  };

  // Open integrations modal and close this popover
  const openIntegrationsModal = () => {
    setIsOpen(false);
    onOpenIntegrations?.();
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        className={cn(
          "flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-sm",
          "text-gray-600 dark:text-[#e5e5e5]/70",
          "hover:bg-gray-100 dark:hover:bg-[#3a3a3a] transition-colors",
          className
        )}
      >
        <SettingsIcon className="h-4 w-4" />
        <span className="hidden sm:inline text-xs">Settings</span>
      </PopoverTrigger>

      <PopoverContent
        align="start"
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
              placeholder="Search menu"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none text-sm text-[#e5e5e5] placeholder:text-[#9ca3af]"
            />
          </div>
        </div>

        {/* Menu Items */}
        <div className="py-1">
          {/* Extended thinking */}
          {filterItems("Extended thinking") && (
            <div className="flex items-center justify-between w-full px-3 py-2.5 hover:bg-[#3a3a3a] transition-colors">
              <div className="flex items-center gap-3">
                <TimerIcon className="h-4 w-4 text-[#9ca3af]" />
                <span className="text-sm text-[#e5e5e5]">Extended thinking</span>
              </div>
              <Switch
                checked={thinkingEnabled}
                onCheckedChange={handleThinkingToggle}
                className="data-[state=checked]:bg-blue-500"
              />
            </div>
          )}

          {/* Research */}
          {filterItems("Research") && (
            <div className="flex items-center justify-between w-full px-3 py-2.5 hover:bg-[#3a3a3a] transition-colors">
              <div className="flex items-center gap-3">
                <ResearchIcon className="h-4 w-4 text-[#9ca3af]" />
                <span className="text-sm text-[#e5e5e5]">Research</span>
              </div>
              <Switch
                checked={researchEnabled}
                onCheckedChange={setResearchEnabled}
                className="data-[state=checked]:bg-blue-500"
              />
            </div>
          )}

          {/* Divider */}
          <div className="my-1 border-t border-[#424242]" />

          {/* Web search */}
          {filterItems("Web search") && (
            <div className="flex items-center justify-between w-full px-3 py-2.5 hover:bg-[#3a3a3a] transition-colors">
              <div className="flex items-center gap-3">
                <GlobeIcon className="h-4 w-4 text-[#9ca3af]" />
                <span className="text-sm text-[#e5e5e5]">Web search</span>
              </div>
              <Switch
                checked={webSearchEnabled}
                onCheckedChange={setWebSearchEnabled}
                className="data-[state=checked]:bg-blue-500"
              />
            </div>
          )}

          {/* Integration Connectors */}
          {CONNECTOR_INTEGRATIONS.map((connector) => {
            if (!filterItems(connector.label)) return null;
            const connected = isConnected(connector.app);
            const isLoading = loadingApp === connector.app;

            return (
              <button
                key={connector.app}
                onClick={() => connected ? openIntegrationsModal() : handleConnect(connector.app)}
                disabled={isLoading}
                className="flex items-center justify-between w-full px-3 py-2.5 hover:bg-[#3a3a3a] transition-colors disabled:opacity-50"
              >
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={connector.icon}
                    alt={connector.label}
                    className="h-4 w-4 object-contain"
                  />
                  <span className="text-sm text-[#e5e5e5]">{connector.label}</span>
                </div>
                {isLoading ? (
                  <Loader2Icon className="h-3 w-3 animate-spin text-[#9ca3af]" />
                ) : connected ? (
                  <span className="text-xs text-green-400">Connected</span>
                ) : (
                  <span className="flex items-center gap-1 text-xs text-[#9ca3af]">
                    Connect
                    <ExternalLinkIcon className="h-3 w-3" />
                  </span>
                )}
              </button>
            );
          })}

          {/* Divider */}
          <div className="my-1 border-t border-[#424242]" />

          {/* Add connectors */}
          {filterItems("Add connectors") && (
            <button
              onClick={openIntegrationsModal}
              className="flex items-center gap-3 w-full px-3 py-2.5 hover:bg-[#3a3a3a] transition-colors"
            >
              <PlusIcon className="h-4 w-4 text-[#9ca3af]" />
              <span className="text-sm text-[#e5e5e5]">Add connectors</span>
            </button>
          )}

          {/* Manage connectors */}
          {filterItems("Manage connectors") && (
            <button
              onClick={openIntegrationsModal}
              className="flex items-center gap-3 w-full px-3 py-2.5 hover:bg-[#3a3a3a] transition-colors"
            >
              <SettingsIcon className="h-4 w-4 text-[#9ca3af]" />
              <span className="text-sm text-[#e5e5e5]">Manage connectors</span>
            </button>
          )}

          {/* Divider */}
          <div className="my-1 border-t border-[#424242]" />

          {/* Export chat for debugging */}
          {filterItems("Export chat") && (
            <button
              onClick={() => downloadChat()}
              disabled={messages.length === 0}
              className="flex items-center gap-3 w-full px-3 py-2.5 hover:bg-[#3a3a3a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <DownloadIcon className="h-4 w-4 text-[#9ca3af]" />
              <span className="text-sm text-[#e5e5e5]">Export chat (debug)</span>
            </button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Custom icons matching the screenshot style
function TimerIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function ResearchIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
      <path d="M11 8v6" />
      <path d="M8 11h6" />
    </svg>
  );
}

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}
