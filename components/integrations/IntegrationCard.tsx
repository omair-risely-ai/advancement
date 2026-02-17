"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Check, Loader2, ExternalLink, Unplug } from "lucide-react";
import type { IntegrationWithStatus } from "@/lib/composio/types";
import Image from "next/image";

interface IntegrationCardProps {
  integration: IntegrationWithStatus;
  onConnect: (app: string) => Promise<void>;
  onDisconnect: (app: string) => Promise<void>;
}

// Map integration app names to their SVG file names in /public/integrations/
const IntegrationIconPaths: Record<string, string> = {
  gmail: "/integrations/gmail.svg",
  outlook: "/integrations/outlook.svg",
  googledrive: "/integrations/googledrive.svg",
  googlecalendar: "/integrations/googlecalendar.svg",
  slack: "/integrations/slack.svg",
  canvas: "/integrations/canvas.svg",
  salesforce: "/integrations/salesforce.svg",
};

export function IntegrationCard({
  integration,
  onConnect,
  onDisconnect,
}: IntegrationCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const isConnected = integration.connection?.isConnected;

  const handleConnect = async () => {
    setIsLoading(true);
    try {
      await onConnect(integration.app);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnect = async () => {
    setIsLoading(true);
    try {
      await onDisconnect(integration.app);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={cn(
        "relative flex flex-col p-4 rounded-xl border transition-all",
        "bg-white dark:bg-[#1e1e1e]",
        isConnected
          ? "border-green-200 dark:border-green-500/30"
          : "border-gray-200 dark:border-[#3a3a3a]",
        "hover:shadow-md dark:hover:shadow-none dark:hover:border-[#4a4a4a]"
      )}
    >
      {/* Connected badge */}
      {isConnected && (
        <div className="absolute top-3 right-3">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400">
            <Check className="w-3 h-3" />
            Connected
          </span>
        </div>
      )}

      {/* Icon and name */}
      <div className="flex items-start gap-3 mb-3">
        <div className="flex-shrink-0">
          {IntegrationIconPaths[integration.app] ? (
            <Image
              src={IntegrationIconPaths[integration.app]}
              alt={`${integration.name} logo`}
              width={32}
              height={32}
              className="w-8 h-8"
            />
          ) : (
            <div
              className="w-8 h-8 rounded-lg"
              style={{ backgroundColor: integration.color }}
            />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 dark:text-[#e5e5e5]">
            {integration.name}
          </h3>
          <p className="text-sm text-gray-500 dark:text-[#e5e5e5]/60 line-clamp-2">
            {integration.description}
          </p>
        </div>
      </div>

      {/* Connected user info */}
      {isConnected && integration.connection?.userEmail && (
        <p className="text-xs text-gray-400 dark:text-[#e5e5e5]/40 mb-3 truncate">
          {integration.connection.userEmail}
        </p>
      )}

      {/* Category badge */}
      <div className="mb-4">
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 dark:bg-[#2a2a2a] text-gray-600 dark:text-[#e5e5e5]/60 capitalize">
          {integration.category}
        </span>
      </div>

      {/* Action button */}
      <div className="mt-auto">
        {isConnected ? (
          <button
            onClick={handleDisconnect}
            disabled={isLoading}
            className={cn(
              "w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
              "border border-gray-200 dark:border-[#3a3a3a]",
              "text-gray-600 dark:text-[#e5e5e5]/70",
              "hover:bg-gray-50 dark:hover:bg-[#2a2a2a]",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Unplug className="w-4 h-4" />
            )}
            Disconnect
          </button>
        ) : (
          <button
            onClick={handleConnect}
            disabled={isLoading}
            className={cn(
              "w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
              "bg-violet-600 hover:bg-violet-700 text-white",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ExternalLink className="w-4 h-4" />
            )}
            Connect
          </button>
        )}
      </div>
    </div>
  );
}
