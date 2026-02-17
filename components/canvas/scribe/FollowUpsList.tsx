"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { FollowUp } from "@/lib/types";

interface FollowUpsListProps {
  followUps: FollowUp[];
  onFollowUpUpdate?: (followUpId: string, updates: Partial<FollowUp>) => void;
  onFollowUpAdd?: (followUp: Omit<FollowUp, "id">) => void;
  onFollowUpRemove?: (followUpId: string) => void;
  isEditable?: boolean;
  className?: string;
}

/**
 * Get follow-up type styling and icon
 */
function getFollowUpTypeInfo(type: FollowUp["type"]): {
  bg: string;
  text: string;
  label: string;
  icon: React.ReactNode;
} {
  switch (type) {
    case "meeting":
      return {
        bg: "bg-blue-500/20",
        text: "text-blue-300",
        label: "Meeting",
        icon: (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-4 h-4"
          >
            <path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z" />
          </svg>
        ),
      };
    case "email":
      return {
        bg: "bg-violet-500/20",
        text: "text-violet-300",
        label: "Email",
        icon: (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-4 h-4"
          >
            <path d="M3 4a2 2 0 00-2 2v1.161l8.441 4.221a1.25 1.25 0 001.118 0L19 7.162V6a2 2 0 00-2-2H3z" />
            <path d="M19 8.839l-7.77 3.885a2.75 2.75 0 01-2.46 0L1 8.839V14a2 2 0 002 2h14a2 2 0 002-2V8.839z" />
          </svg>
        ),
      };
    case "task":
      return {
        bg: "bg-emerald-500/20",
        text: "text-emerald-300",
        label: "Task",
        icon: (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-4 h-4"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
              clipRule="evenodd"
            />
          </svg>
        ),
      };
  }
}

/**
 * Format scheduled date
 */
function formatScheduledDate(dateString?: string): string {
  if (!dateString) return "Not scheduled";
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

/**
 * Single follow-up card
 */
function FollowUpCard({
  followUp,
  onRemove,
  isEditable,
}: {
  followUp: FollowUp;
  onRemove?: () => void;
  isEditable: boolean;
}) {
  const typeInfo = getFollowUpTypeInfo(followUp.type);

  return (
    <div className="group flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
      {/* Type Icon */}
      <div
        className={cn(
          "flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center",
          typeInfo.bg
        )}
      >
        <span className={typeInfo.text}>{typeInfo.icon}</span>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium",
              typeInfo.bg,
              typeInfo.text
            )}
          >
            {typeInfo.label}
          </span>
        </div>
        <p className="text-sm text-gray-900 dark:text-gray-100">{followUp.description}</p>
        {followUp.scheduledDate && (
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-3 h-3"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z"
                clipRule="evenodd"
              />
            </svg>
            {formatScheduledDate(followUp.scheduledDate)}
          </p>
        )}
      </div>

      {/* Remove button */}
      {isEditable && onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="flex-shrink-0 opacity-0 group-hover:opacity-100 w-5 h-5 flex items-center justify-center text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 transition-all"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-4 h-4"
          >
            <path
              fillRule="evenodd"
              d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.519.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      )}
    </div>
  );
}

/**
 * List of scheduled follow-ups
 */
export function FollowUpsList({
  followUps,
  onFollowUpAdd,
  onFollowUpRemove,
  isEditable = false,
  className,
}: FollowUpsListProps) {
  const [isAddingFollowUp, setIsAddingFollowUp] = useState(false);
  const [newDescription, setNewDescription] = useState("");
  const [newType, setNewType] = useState<FollowUp["type"]>("meeting");

  const handleAddFollowUp = () => {
    if (onFollowUpAdd && newDescription.trim()) {
      onFollowUpAdd({
        type: newType,
        description: newDescription.trim(),
      });
      setNewDescription("");
      setNewType("meeting");
      setIsAddingFollowUp(false);
    }
  };

  return (
    <div className={cn("p-4", className)}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 uppercase tracking-wide flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-4 h-4 text-violet-400"
          >
            <path
              fillRule="evenodd"
              d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75z"
              clipRule="evenodd"
            />
          </svg>
          Follow-Ups ({followUps.length})
        </h3>
        {isEditable && onFollowUpAdd && !isAddingFollowUp && (
          <button
            type="button"
            onClick={() => setIsAddingFollowUp(true)}
            className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-300 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-3.5 h-3.5"
            >
              <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
            </svg>
            Add Follow-Up
          </button>
        )}
      </div>

      <div className="space-y-2">
        {/* Existing follow-ups */}
        {followUps.map((followUp) => (
          <FollowUpCard
            key={followUp.id}
            followUp={followUp}
            isEditable={isEditable}
            onRemove={
              onFollowUpRemove ? () => onFollowUpRemove(followUp.id) : undefined
            }
          />
        ))}

        {/* Add new follow-up form */}
        {isAddingFollowUp && (
          <div className="rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-dashed border-gray-300 dark:border-gray-600 p-3 space-y-3">
            <input
              type="text"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && newDescription.trim()) handleAddFollowUp();
                if (e.key === "Escape") {
                  setNewDescription("");
                  setIsAddingFollowUp(false);
                }
              }}
              autoFocus
              placeholder="Follow-up description..."
              className="w-full bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none"
            />

            <div className="flex items-center gap-2">
              {/* Type selector */}
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as FollowUp["type"])}
                className="rounded-md bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-2 py-1 text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-gray-300 dark:focus:border-gray-600"
              >
                <option value="meeting">Meeting</option>
                <option value="email">Email</option>
                <option value="task">Task</option>
              </select>

              <div className="flex-1" />

              <button
                type="button"
                onClick={() => {
                  setNewDescription("");
                  setIsAddingFollowUp(false);
                }}
                className="px-2 py-1 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddFollowUp}
                disabled={!newDescription.trim()}
                className="px-2 py-1 text-xs bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 rounded hover:bg-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add
              </button>
            </div>
          </div>
        )}

        {/* Empty state */}
        {followUps.length === 0 && !isAddingFollowUp && (
          <div className="text-center py-6 text-sm text-gray-400 dark:text-gray-500">
            No follow-ups scheduled.
          </div>
        )}
      </div>
    </div>
  );
}

export default FollowUpsList;
