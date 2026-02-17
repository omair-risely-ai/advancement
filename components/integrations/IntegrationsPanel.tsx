"use client";

import { useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { RefreshCw, AlertCircle, CheckCircle2 } from "lucide-react";
import { IntegrationCard } from "./IntegrationCard";
import type { IntegrationsStatusResponse, IntegrationWithStatus } from "@/lib/composio/types";
import { Skeleton } from "@/components/ui/skeleton";

interface IntegrationsPanelProps {
  userId?: string;
  className?: string;
  /** Called when connection status changes */
  onConnectionChange?: (connectedCount: number) => void;
}

export function IntegrationsPanel({
  userId = "default-user",
  className,
  onConnectionChange,
}: IntegrationsPanelProps) {
  const [integrations, setIntegrations] = useState<IntegrationWithStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Fetch integrations status
  const fetchIntegrations = useCallback(async () => {
    try {
      setError(null);
      const response = await fetch(`/api/integrations?userId=${userId}`);

      if (!response.ok) {
        throw new Error("Failed to fetch integrations");
      }

      const data: IntegrationsStatusResponse = await response.json();
      setIntegrations(data.integrations);
      onConnectionChange?.(data.connectedCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load integrations");
    } finally {
      setIsLoading(false);
    }
  }, [userId, onConnectionChange]);

  useEffect(() => {
    fetchIntegrations();
  }, [fetchIntegrations]);

  // Handle URL params for OAuth callback status
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");
    const errorParam = params.get("error");

    if (status === "success") {
      setStatusMessage({
        type: "success",
        message: "Integration connected successfully!",
      });
      // Refresh integrations list
      fetchIntegrations();
    } else if (status === "error" || errorParam) {
      setStatusMessage({
        type: "error",
        message: errorParam || "Failed to connect integration",
      });
    }

    // Clear URL params after reading
    if (status || errorParam) {
      window.history.replaceState({}, "", window.location.pathname);
    }

    // Clear status message after 5 seconds
    if (status || errorParam) {
      const timer = setTimeout(() => setStatusMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [fetchIntegrations]);

  // Connect integration
  const handleConnect = async (app: string) => {
    try {
      const response = await fetch(`/api/integrations/connect/${app}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to initiate connection");
      }

      if (data.redirectUrl) {
        // Redirect to OAuth flow
        window.location.href = data.redirectUrl;
      }
    } catch (err) {
      setStatusMessage({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to connect",
      });
    }
  };

  // Disconnect integration
  const handleDisconnect = async (app: string) => {
    try {
      const response = await fetch(
        `/api/integrations/disconnect/${app}?userId=${userId}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to disconnect");
      }

      setStatusMessage({
        type: "success",
        message: "Integration disconnected",
      });

      // Refresh integrations list
      await fetchIntegrations();
    } catch (err) {
      setStatusMessage({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to disconnect",
      });
    }
  };

  // Refresh integrations
  const handleRefresh = async () => {
    setIsLoading(true);
    await fetchIntegrations();
  };

  // Group integrations by category
  const groupedIntegrations = integrations.reduce(
    (acc, integration) => {
      const category = integration.category;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(integration);
      return acc;
    },
    {} as Record<string, IntegrationWithStatus[]>
  );

  const categoryLabels: Record<string, string> = {
    email: "Email",
    storage: "Cloud Storage",
    calendar: "Calendar",
    communication: "Communication",
  };

  const connectedCount = integrations.filter(
    (i) => i.connection?.isConnected
  ).length;

  if (error) {
    return (
      <div className={cn("p-6", className)}>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-[#e5e5e5] mb-2">
            Failed to load integrations
          </h3>
          <p className="text-sm text-gray-500 dark:text-[#e5e5e5]/60 mb-4">
            {error}
          </p>
          <button
            onClick={handleRefresh}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 text-white hover:bg-violet-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("p-6", className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-[#e5e5e5]">
            Integrations
          </h2>
          <p className="text-sm text-gray-500 dark:text-[#e5e5e5]/60 mt-1">
            Connect external services to enhance AI capabilities
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500 dark:text-[#e5e5e5]/60">
            {connectedCount} of {integrations.length} connected
          </span>
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="p-2 rounded-lg text-gray-500 dark:text-[#e5e5e5]/60 hover:bg-gray-100 dark:hover:bg-[#2a2a2a] transition-colors disabled:opacity-50"
            title="Refresh"
          >
            <RefreshCw
              className={cn("w-4 h-4", isLoading && "animate-spin")}
            />
          </button>
        </div>
      </div>

      {/* Status message */}
      {statusMessage && (
        <div
          className={cn(
            "flex items-center gap-2 p-3 rounded-lg mb-6",
            statusMessage.type === "success"
              ? "bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400"
              : "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400"
          )}
        >
          {statusMessage.type === "success" ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          <span className="text-sm">{statusMessage.message}</span>
        </div>
      )}

      {/* Loading state */}
      {isLoading ? (
        <div className="space-y-6">
          {[1, 2].map((section) => (
            <div key={section}>
              <Skeleton className="h-5 w-24 mb-4" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((card) => (
                  <Skeleton key={card} className="h-48 rounded-xl" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Integration categories */
        <div className="space-y-8">
          {Object.entries(groupedIntegrations).map(([category, items]) => (
            <div key={category}>
              <h3 className="text-sm font-medium text-gray-500 dark:text-[#e5e5e5]/50 uppercase tracking-wider mb-4">
                {categoryLabels[category] || category}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((integration) => (
                  <IntegrationCard
                    key={integration.app}
                    integration={integration}
                    onConnect={handleConnect}
                    onDisconnect={handleDisconnect}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
