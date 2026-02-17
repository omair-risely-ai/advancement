"use client";

import { useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { X, ExternalLink, Loader2, Check, RefreshCw } from "lucide-react";
import type {
  IntegrationsStatusResponse,
  IntegrationWithStatus,
} from "@/lib/composio/types";

interface IntegrationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
  onConnectionChange?: (connectedCount: number) => void;
}

// Integration icon component using SVG files from /public/integrations/
function IntegrationIcon({ app }: { app: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/integrations/${app}.svg`}
      alt={`${app} icon`}
      className="w-10 h-10 object-contain"
    />
  );
}

function IntegrationRow({
  integration,
  onConnect,
  onDisconnect,
  isLoading,
}: {
  integration: IntegrationWithStatus;
  onConnect: (app: string) => void;
  onDisconnect: (app: string) => void;
  isLoading: boolean;
}) {
  const isConnected = integration.connection?.isConnected;

  return (
    <div className="flex items-center justify-between py-4 border-b border-gray-100 dark:border-[#3a3a3a] last:border-0">
      <div className="flex items-center gap-4">
        <div className="flex-shrink-0">
          <IntegrationIcon app={integration.app} />
        </div>
        <div>
          <h3 className="font-medium text-gray-900 dark:text-[#e5e5e5]">
            {integration.name}
          </h3>
          <p className="text-sm text-gray-500 dark:text-[#e5e5e5]/50">
            {isConnected ? (
              <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                <Check className="w-3.5 h-3.5" />
                Connected
                {integration.connection?.userEmail && (
                  <span className="text-gray-400 dark:text-[#e5e5e5]/40 ml-1">
                    · {integration.connection.userEmail}
                  </span>
                )}
              </span>
            ) : (
              "Disconnected"
            )}
          </p>
        </div>
      </div>
      <button
        onClick={() =>
          isConnected
            ? onDisconnect(integration.app)
            : onConnect(integration.app)
        }
        disabled={isLoading}
        className={cn(
          "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
          isConnected
            ? "text-gray-600 dark:text-[#e5e5e5]/70 hover:bg-gray-100 dark:hover:bg-[#3a3a3a] border border-gray-200 dark:border-[#3a3a3a]"
            : "text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 border border-violet-200 dark:border-violet-500/30",
          "disabled:opacity-50 disabled:cursor-not-allowed"
        )}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : isConnected ? (
          "Disconnect"
        ) : (
          <>
            Connect
            <ExternalLink className="w-3.5 h-3.5" />
          </>
        )}
      </button>
    </div>
  );
}

export function IntegrationsModal({
  isOpen,
  onClose,
  userId = "default-user",
  onConnectionChange,
}: IntegrationsModalProps) {
  const [integrations, setIntegrations] = useState<IntegrationWithStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingApp, setLoadingApp] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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
      setError(
        err instanceof Error ? err.message : "Failed to load integrations"
      );
    } finally {
      setIsLoading(false);
    }
  }, [userId, onConnectionChange]);

  useEffect(() => {
    if (isOpen) {
      fetchIntegrations();
    }
  }, [isOpen, fetchIntegrations]);

  // Handle URL params for OAuth callback
  useEffect(() => {
    if (!isOpen) return;

    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");

    if (status === "success") {
      fetchIntegrations();
      // Clear URL params
      window.history.replaceState({}, "", window.location.pathname);
    } else if (status === "error") {
      setError("Failed to connect integration");
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, [isOpen, fetchIntegrations]);

  // Connect integration
  const handleConnect = async (app: string) => {
    setLoadingApp(app);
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
        window.location.href = data.redirectUrl;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect");
      setLoadingApp(null);
    }
  };

  // Disconnect integration
  const handleDisconnect = async (app: string) => {
    setLoadingApp(app);
    try {
      const response = await fetch(
        `/api/integrations/disconnect/${app}?userId=${userId}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to disconnect");
      }

      await fetchIntegrations();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to disconnect");
    } finally {
      setLoadingApp(null);
    }
  };

  if (!isOpen) return null;

  const connectedCount = integrations.filter(
    (i) => i.connection?.isConnected
  ).length;

  return (
    <div className="fixed inset-0 z-50 bg-gray-50 dark:bg-[#171717]">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white dark:bg-[#202123] border-b border-gray-200 dark:border-[#3a3a3a]">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg overflow-hidden">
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
                  fill="url(#paint0_linear_modal)"
                />
                <path
                  d="M18.1746 18.3541H22.1289C25.5999 12.5952 31.0042 12.3754 34.2556 12.9909C34.7828 13.0788 35.1782 13.4744 35.2661 14.002C35.8812 17.2551 35.6615 22.6623 29.9058 26.1352V30.0917C29.9058 31.1907 29.2907 32.2457 28.324 32.8172L24.4576 35.1032C24.1061 35.2791 23.7106 35.323 23.4031 35.1032C23.0516 34.9274 22.8758 34.5757 22.8758 34.18V29.1685C22.8758 28.1574 22.4804 27.1902 21.7774 26.4869C21.0744 25.7835 20.1078 25.3878 19.0973 25.3878H14.0884C13.693 25.3878 13.3415 25.212 13.1657 24.8603C12.9461 24.5526 12.9461 24.1569 13.1657 23.8052L15.4505 19.9367C16.0217 18.9695 17.0761 18.3541 18.1746 18.3541ZM29.9058 16.5957C28.8952 16.5957 28.1483 17.387 28.1483 18.3541C28.1483 19.3652 28.8952 20.1125 29.9058 20.1125C30.8724 20.1125 31.6633 19.3652 31.6633 18.3541C31.6633 17.387 30.8724 16.5957 29.9058 16.5957Z"
                  fill="white"
                />
                <path
                  d="M20.328 33.3886C18.1751 35.5866 13.0345 35.2349 13.0345 35.2349C13.0345 35.2349 12.683 30.0915 14.8359 27.9374C16.3737 26.4427 18.8342 26.4427 20.328 27.9374C21.8219 29.4321 21.8219 31.8939 20.328 33.3886ZM18.263 30.0036C17.7797 29.476 16.9449 29.476 16.4616 30.0036C15.7146 30.7069 15.8465 32.4214 15.8465 32.4214C15.8465 32.4214 17.56 32.5533 18.263 31.806C18.7902 31.3224 18.7902 30.4871 18.263 30.0036Z"
                  fill="url(#paint1_linear_modal)"
                />
                <defs>
                  <linearGradient
                    id="paint0_linear_modal"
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
                    id="paint1_linear_modal"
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
            <h1 className="text-lg font-semibold text-gray-900 dark:text-[#e5e5e5]">
              Integrations
            </h1>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 dark:text-[#e5e5e5]/50 hover:text-gray-600 dark:hover:text-[#e5e5e5] hover:bg-gray-100 dark:hover:bg-[#3a3a3a] transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-6 py-8">
        {/* Description */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-[#e5e5e5] mb-2">
            Connectors
          </h2>
          <p className="text-gray-500 dark:text-[#e5e5e5]/60">
            Connect external services to enable the AI to send emails, schedule
            meetings, upload files, and send team notifications on your behalf.
          </p>
        </div>

        {/* Status bar */}
        <div className="flex items-center justify-between mb-6">
          <span className="text-sm text-gray-500 dark:text-[#e5e5e5]/50">
            {connectedCount} of {integrations.length} connected
          </span>
          <button
            onClick={() => {
              setIsLoading(true);
              fetchIntegrations();
            }}
            disabled={isLoading}
            className="flex items-center gap-2 text-sm text-gray-500 dark:text-[#e5e5e5]/60 hover:text-gray-700 dark:hover:text-[#e5e5e5] transition-colors disabled:opacity-50"
          >
            <RefreshCw
              className={cn("w-4 h-4", isLoading && "animate-spin")}
            />
            Refresh
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Integrations list */}
        <div className="bg-white dark:bg-[#202123] rounded-xl border border-gray-200 dark:border-[#3a3a3a] px-6">
          {isLoading ? (
            <div className="py-12 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          ) : integrations.length === 0 ? (
            <div className="py-12 text-center text-gray-500 dark:text-[#e5e5e5]/50">
              No integrations available
            </div>
          ) : (
            integrations.map((integration) => (
              <IntegrationRow
                key={integration.app}
                integration={integration}
                onConnect={handleConnect}
                onDisconnect={handleDisconnect}
                isLoading={loadingApp === integration.app}
              />
            ))
          )}
        </div>

        {/* Help text */}
        <p className="mt-6 text-sm text-gray-400 dark:text-[#e5e5e5]/40 text-center">
          Connected services allow the AI advisor to take actions on your
          behalf, such as sending emails to students or scheduling meetings.
        </p>
      </main>
    </div>
  );
}
