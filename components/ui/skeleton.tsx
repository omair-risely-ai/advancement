"use client";

import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
}

/**
 * Base skeleton component for loading states
 */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-gray-200 dark:bg-[#3a3a3a]",
        className
      )}
    />
  );
}

/**
 * Message skeleton for chat loading states
 */
export function MessageSkeleton({ isUser = false }: { isUser?: boolean }) {
  return (
    <div
      className={cn(
        "flex gap-3 p-4",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* Avatar */}
      <Skeleton className="h-8 w-8 rounded-full shrink-0" />

      {/* Content */}
      <div className={cn("flex-1 space-y-2", isUser ? "items-end" : "items-start")}>
        <Skeleton className="h-4 w-24" />
        <div className="space-y-2">
          <Skeleton className={cn("h-4", isUser ? "w-48 ml-auto" : "w-64")} />
          <Skeleton className={cn("h-4", isUser ? "w-32 ml-auto" : "w-48")} />
          {!isUser && <Skeleton className="h-4 w-40" />}
        </div>
      </div>
    </div>
  );
}

/**
 * Chat loading skeleton with multiple messages
 */
export function ChatSkeleton() {
  return (
    <div className="flex-1 overflow-hidden">
      <MessageSkeleton isUser={false} />
      <MessageSkeleton isUser={true} />
      <MessageSkeleton isUser={false} />
    </div>
  );
}

/**
 * Conversation item skeleton for sidebar
 */
export function ConversationItemSkeleton() {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg">
      <Skeleton className="h-9 w-9 rounded-lg shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
  );
}

/**
 * Sidebar loading skeleton
 */
export function SidebarSkeleton() {
  return (
    <div className="p-3 space-y-2">
      {/* Search bar skeleton */}
      <Skeleton className="h-9 w-full rounded-lg mb-4" />

      {/* Conversation items */}
      <ConversationItemSkeleton />
      <ConversationItemSkeleton />
      <ConversationItemSkeleton />
      <ConversationItemSkeleton />
      <ConversationItemSkeleton />
    </div>
  );
}

/**
 * Canvas panel loading skeleton
 */
export function CanvasSkeleton() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-lg" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
      </div>

      {/* Summary card */}
      <Skeleton className="h-32 w-full rounded-xl" />

      {/* Content sections */}
      <div className="space-y-4">
        <Skeleton className="h-6 w-40" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-24 rounded-lg" />
          <Skeleton className="h-24 rounded-lg" />
        </div>
      </div>

      <div className="space-y-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-16 rounded-lg" />
        <Skeleton className="h-16 rounded-lg" />
      </div>
    </div>
  );
}

/**
 * Document panel loading skeleton
 */
export function DocumentSkeleton() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-3">
        <Skeleton className="h-6 w-64" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
      </div>

      {/* Content */}
      <div className="space-y-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <div className="h-4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <div className="h-4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
      </div>
    </div>
  );
}

/**
 * Card loading skeleton
 */
export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-lg border border-gray-200 dark:border-[#3a3a3a] p-4 space-y-3", className)}>
      <div className="flex items-center gap-3">
        <Skeleton className="h-8 w-8 rounded" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <Skeleton className="h-16 w-full rounded" />
    </div>
  );
}

/**
 * Inline loading spinner
 */
export function LoadingSpinner({ className, size = "default" }: { className?: string; size?: "sm" | "default" | "lg" }) {
  const sizeClasses = {
    sm: "h-4 w-4",
    default: "h-6 w-6",
    lg: "h-8 w-8",
  };

  return (
    <svg
      className={cn("animate-spin text-gray-400 dark:text-[#e5e5e5]/50", sizeClasses[size], className)}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

/**
 * Full-page loading state
 */
export function PageLoading({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center space-y-4">
        <LoadingSpinner size="lg" className="mx-auto" />
        <p className="text-sm text-gray-500 dark:text-[#e5e5e5]/60">{message}</p>
      </div>
    </div>
  );
}
