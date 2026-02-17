"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { ActionItem } from "@/lib/types";

interface ActionItemsListProps {
  actionItems: ActionItem[];
  onItemUpdate?: (itemId: string, updates: Partial<ActionItem>) => void;
  onItemAdd?: (item: Omit<ActionItem, "id">) => void;
  onItemRemove?: (itemId: string) => void;
  isEditable?: boolean;
  className?: string;
}

/**
 * Get priority styling
 */
function getPriorityStyle(priority: ActionItem["priority"]): {
  bg: string;
  text: string;
  dot: string;
} {
  switch (priority) {
    case "high":
      return {
        bg: "bg-red-500/20",
        text: "text-red-300",
        dot: "bg-red-400",
      };
    case "medium":
      return {
        bg: "bg-amber-500/20",
        text: "text-amber-300",
        dot: "bg-amber-400",
      };
    case "low":
      return {
        bg: "bg-gray-200 dark:bg-gray-700",
        text: "text-gray-600 dark:text-gray-400",
        dot: "bg-gray-400 dark:bg-gray-500",
      };
  }
}

/**
 * Format due date
 */
function formatDueDate(dateString?: string): string {
  if (!dateString) return "";
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

/**
 * Single action item component
 */
function ActionItemCard({
  item,
  onUpdate,
  onRemove,
  isEditable,
}: {
  item: ActionItem;
  onUpdate?: (updates: Partial<ActionItem>) => void;
  onRemove?: () => void;
  isEditable: boolean;
}) {
  const priorityStyle = getPriorityStyle(item.priority);
  const isCompleted = item.status === "completed";

  const handleToggleStatus = () => {
    if (onUpdate) {
      onUpdate({ status: isCompleted ? "pending" : "completed" });
    }
  };

  return (
    <div
      className={cn(
        "group flex items-start gap-3 p-3 rounded-lg border transition-all",
        isCompleted
          ? "bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 opacity-60"
          : "bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700"
      )}
    >
      {/* Checkbox */}
      <button
        type="button"
        onClick={handleToggleStatus}
        disabled={!isEditable}
        className={cn(
          "flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all mt-0.5",
          isCompleted
            ? "bg-emerald-500/20 border-emerald-500/50"
            : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500",
          !isEditable && "cursor-default"
        )}
      >
        {isCompleted && (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-3 h-3 text-emerald-400"
          >
            <path
              fillRule="evenodd"
              d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
              clipRule="evenodd"
            />
          </svg>
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "text-sm text-gray-900 dark:text-gray-100",
            isCompleted && "line-through text-gray-500 dark:text-gray-400"
          )}
        >
          {item.description}
        </p>

        {/* Meta info */}
        <div className="mt-1.5 flex items-center gap-2 flex-wrap">
          {/* Assignee */}
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium",
              item.assignee === "student"
                ? "bg-blue-500/20 text-blue-300"
                : "bg-emerald-500/20 text-emerald-300"
            )}
          >
            {item.assignee === "student" ? "Student" : "Advisor"}
          </span>

          {/* Priority */}
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium",
              priorityStyle.bg,
              priorityStyle.text
            )}
          >
            <span className={cn("w-1.5 h-1.5 rounded-full", priorityStyle.dot)} />
            {item.priority.charAt(0).toUpperCase() + item.priority.slice(1)}
          </span>

          {/* Due date */}
          {item.dueDate && (
            <span className="inline-flex items-center gap-1 text-[10px] text-gray-500 dark:text-gray-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="w-3 h-3"
              >
                <path
                  fillRule="evenodd"
                  d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75z"
                  clipRule="evenodd"
                />
              </svg>
              {formatDueDate(item.dueDate)}
            </span>
          )}
        </div>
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
 * List of action items from the meeting
 */
export function ActionItemsList({
  actionItems,
  onItemUpdate,
  onItemAdd,
  onItemRemove,
  isEditable = false,
  className,
}: ActionItemsListProps) {
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [newDescription, setNewDescription] = useState("");
  const [newAssignee, setNewAssignee] = useState<ActionItem["assignee"]>("student");
  const [newPriority, setNewPriority] = useState<ActionItem["priority"]>("medium");

  const completedCount = actionItems.filter((i) => i.status === "completed").length;

  const handleAddItem = () => {
    if (onItemAdd && newDescription.trim()) {
      onItemAdd({
        description: newDescription.trim(),
        assignee: newAssignee,
        priority: newPriority,
        status: "pending",
      });
      setNewDescription("");
      setNewAssignee("student");
      setNewPriority("medium");
      setIsAddingItem(false);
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
            className="w-4 h-4 text-amber-400"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
              clipRule="evenodd"
            />
          </svg>
          Action Items ({completedCount}/{actionItems.length})
        </h3>
        {isEditable && onItemAdd && !isAddingItem && (
          <button
            type="button"
            onClick={() => setIsAddingItem(true)}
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
            Add Action
          </button>
        )}
      </div>

      <div className="space-y-2">
        {/* Existing action items */}
        {actionItems.map((item) => (
          <ActionItemCard
            key={item.id}
            item={item}
            isEditable={isEditable}
            onUpdate={
              onItemUpdate
                ? (updates) => onItemUpdate(item.id, updates)
                : undefined
            }
            onRemove={onItemRemove ? () => onItemRemove(item.id) : undefined}
          />
        ))}

        {/* Add new action item form */}
        {isAddingItem && (
          <div className="rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-dashed border-gray-300 dark:border-gray-600 p-3 space-y-3">
            <input
              type="text"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && newDescription.trim()) handleAddItem();
                if (e.key === "Escape") {
                  setNewDescription("");
                  setIsAddingItem(false);
                }
              }}
              autoFocus
              placeholder="Action item description..."
              className="w-full bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none"
            />

            <div className="flex items-center gap-2 flex-wrap">
              {/* Assignee selector */}
              <select
                value={newAssignee}
                onChange={(e) =>
                  setNewAssignee(e.target.value as ActionItem["assignee"])
                }
                className="rounded-md bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-2 py-1 text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-gray-300 dark:focus:border-gray-600"
              >
                <option value="student">Student</option>
                <option value="advisor">Advisor</option>
              </select>

              {/* Priority selector */}
              <select
                value={newPriority}
                onChange={(e) =>
                  setNewPriority(e.target.value as ActionItem["priority"])
                }
                className="rounded-md bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-2 py-1 text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-gray-300 dark:focus:border-gray-600"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>

              <div className="flex-1" />

              <button
                type="button"
                onClick={() => {
                  setNewDescription("");
                  setIsAddingItem(false);
                }}
                className="px-2 py-1 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddItem}
                disabled={!newDescription.trim()}
                className="px-2 py-1 text-xs bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 rounded hover:bg-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add
              </button>
            </div>
          </div>
        )}

        {/* Empty state */}
        {actionItems.length === 0 && !isAddingItem && (
          <div className="text-center py-6 text-sm text-gray-400 dark:text-gray-500">
            No action items yet.
          </div>
        )}
      </div>
    </div>
  );
}

export default ActionItemsList;
