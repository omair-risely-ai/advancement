/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { BarChart3, ChevronRight } from "lucide-react";

type DashboardCardProps = {
  title?: string;
  id: string;
  status?: "processing" | "streaming" | "success" | "error";
  artifactType?: string;
  openedVisualArtifactId?: string | null;
  setOpenedVisualArtifactId?: (id: string | null) => void;
};

const DashboardCard: React.FC<DashboardCardProps> = ({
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
        isActive ? "ring-2 ring-primary/20 border-primary/30" : "ring-0"
      )}
    >
      {/* subtle gradient shimmer on hover */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 opacity-0",
          "bg-gradient-to-r from-transparent via-accent/50 to-transparent",
          "translate-x-[-60%] group-hover:translate-x-[60%]",
          "transition-transform duration-700 ease-out group-hover:opacity-100"
        )}
      />

      {/* content */}
      <div className="relative p-4 sm:p-5">
        <div className="flex items-center gap-3">
          {/* Dashboard Icon */}
          <div className={cn(
            "flex-shrink-0 p-2 rounded-lg",
            "bg-primary/10 text-primary"
          )}>
            <BarChart3 className="w-5 h-5" />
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
          </div>

          {/* Chevron */}
          <ChevronRight
            className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5"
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
          isActive ? "bg-primary" : "bg-transparent"
        )}
      />
    </div>
  );
};

export default DashboardCard;
