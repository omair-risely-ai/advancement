/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { PieChart, Gift, LayoutDashboard, HeartPulse, ChevronRight } from "lucide-react";

type VisualArtifactCardProps = {
  title?: string;
  id: string;
  status?: "processing" | "streaming" | "success" | "error";
  artifactType?: string;
  openedVisualArtifactId?: string | null;
  setOpenedVisualArtifactId?: (id: string | null) => void;
};

/**
 * Get icon for artifact type
 */
function getArtifactIcon(type: string) {
  switch (type) {
    case 'constituency_dashboard':
      return <PieChart className="w-5 h-5" />;
    case 'unacknowledged_gifts':
      return <Gift className="w-5 h-5" />;
    case 'executive_command_center':
      return <LayoutDashboard className="w-5 h-5" />;
    case 'portfolio_health':
      return <HeartPulse className="w-5 h-5" />;
    default:
      return <LayoutDashboard className="w-5 h-5" />;
  }
}

/**
 * Get display label for artifact type
 */
function getArtifactLabel(type: string): string {
  const labels: Record<string, string> = {
    constituency_dashboard: "Constituency Dashboard",
    unacknowledged_gifts: "Unacknowledged Gifts",
    executive_command_center: "Executive Command Center",
    portfolio_health: "Portfolio Health Dashboard",
  };
  return labels[type] || type?.replace(/_/g, " ") || "";
}

/**
 * Get description for artifact type
 */
function getArtifactDescription(type: string): string {
  const descriptions: Record<string, string> = {
    constituency_dashboard: "Interactive constituency breakdown with charts",
    unacknowledged_gifts: "Gifts needing acknowledgment with priority levels",
    executive_command_center: "Executive KPIs, revenue at risk, and opportunities",
    portfolio_health: "Portfolio health with donors at risk and urgency levels",
  };
  return descriptions[type] || "Interactive visual dashboard";
}

const VisualArtifactCard: React.FC<VisualArtifactCardProps> = ({
  title,
  id,
  status,
  artifactType,
  openedVisualArtifactId,
  setOpenedVisualArtifactId
}) => {
  const isActive = openedVisualArtifactId === id;

  const handleActivate = React.useCallback(() => {
    setOpenedVisualArtifactId?.(id);
  }, [id, setOpenedVisualArtifactId]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleActivate();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={isActive}
      onClick={handleActivate}
      onKeyDown={onKeyDown}
      className={cn(
        "group relative overflow-hidden rounded-xl border backdrop-blur-sm",
        "transition-all duration-300 ease-out cursor-pointer",
        "hover:shadow-lg hover:-translate-y-0.5",
        "border-border hover:border-border/80",
        "bg-card",
        isActive ? "ring-2 ring-purple-500/20 border-purple-500/30" : "ring-0"
      )}
    >
      {/* gradient shimmer on hover */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 opacity-0",
          "bg-gradient-to-r from-transparent via-purple-500/20 to-transparent",
          "translate-x-[-60%] group-hover:translate-x-[60%]",
          "transition-transform duration-700 ease-out group-hover:opacity-100"
        )}
      />

      {/* content */}
      <div className="relative p-4 sm:p-5">
        <div className="flex items-start gap-3">
          {/* Artifact Icon */}
          <div className={cn(
            "flex-shrink-0 p-2 rounded-lg",
            "bg-gradient-to-br from-indigo-500 to-purple-600 text-white"
          )}>
            {getArtifactIcon(artifactType || '')}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3
                className={cn(
                  "text-sm sm:text-base font-medium truncate",
                  isActive ? "text-foreground" : "text-muted-foreground"
                )}
                title={title}
              >
                {title ?? "Untitled Dashboard"}
              </h3>
              {status && (
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] bg-muted text-muted-foreground"
                  aria-label={`status: ${status}`}
                >
                  {/* status dot / icon */}
                  {status === "success" ? (
                    <svg
                      className="h-3 w-3 text-green-500"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <path
                        d="M20 6L9 17l-5-5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    <span className="relative inline-flex h-1.5 w-1.5">
                      <span
                        className={cn(
                          "absolute inline-flex h-full w-full rounded-full bg-muted-foreground opacity-75",
                          status === "streaming" || status === "processing"
                            ? "animate-ping"
                            : ""
                        )}
                      />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                    </span>
                  )}
                  <span className="capitalize">
                    {status === "processing"
                      ? "Processing"
                      : status === "streaming"
                      ? "Streaming"
                      : status === "error"
                      ? "Error"
                      : "Ready"}
                  </span>
                </span>
              )}
            </div>
            {/* Artifact type label and description */}
            {artifactType && (
              <div className="mt-1">
                <p className="text-xs font-medium text-purple-600 dark:text-purple-400">
                  {getArtifactLabel(artifactType)}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {getArtifactDescription(artifactType)}
                </p>
              </div>
            )}
          </div>

          {/* Chevron */}
          <ChevronRight
            className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* active underline accent */}
      <div
        aria-hidden
        className={cn(
          "absolute inset-x-0 bottom-0 h-0.5",
          "transition-colors",
          isActive ? "bg-gradient-to-r from-indigo-500 to-purple-600" : "bg-transparent"
        )}
      />
    </div>
  );
};

export default VisualArtifactCard;
