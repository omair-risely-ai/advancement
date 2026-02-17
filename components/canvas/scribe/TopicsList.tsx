"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { TopicItem } from "@/lib/types";

interface TopicsListProps {
  topics: TopicItem[];
  onTopicUpdate?: (topicId: string, updates: Partial<TopicItem>) => void;
  onTopicAdd?: (topic: Omit<TopicItem, "id">) => void;
  onTopicRemove?: (topicId: string) => void;
  isEditable?: boolean;
  className?: string;
}

/**
 * Single topic item component
 */
function TopicItemCard({
  topic,
  onUpdate,
  onRemove,
  isEditable,
}: {
  topic: TopicItem;
  onUpdate?: (updates: Partial<TopicItem>) => void;
  onRemove?: () => void;
  isEditable: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [localTitle, setLocalTitle] = useState(topic.title);
  const [localNotes, setLocalNotes] = useState(topic.notes);

  const handleSaveTitle = () => {
    if (onUpdate && localTitle !== topic.title) {
      onUpdate({ title: localTitle });
    }
    setIsEditingTitle(false);
  };

  const handleSaveNotes = () => {
    if (onUpdate && localNotes !== topic.notes) {
      onUpdate({ notes: localNotes });
    }
    setIsEditingNotes(false);
  };

  return (
    <div className="rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Topic Header */}
      <div className="flex items-center gap-2 p-3 bg-gray-100 dark:bg-gray-800">
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex-shrink-0 w-5 h-5 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className={cn(
              "w-4 h-4 transition-transform",
              isExpanded && "rotate-90"
            )}
          >
            <path
              fillRule="evenodd"
              d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        {isEditingTitle ? (
          <input
            type="text"
            value={localTitle}
            onChange={(e) => setLocalTitle(e.target.value)}
            onBlur={handleSaveTitle}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSaveTitle();
              if (e.key === "Escape") {
                setLocalTitle(topic.title);
                setIsEditingTitle(false);
              }
            }}
            autoFocus
            className="flex-1 bg-transparent border-b border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-900 dark:text-gray-100 focus:outline-none focus:border-emerald-400"
          />
        ) : (
          <span
            className={cn(
              "flex-1 text-sm font-medium text-gray-900 dark:text-gray-100",
              isEditable && "cursor-pointer hover:text-emerald-600 dark:hover:text-emerald-300"
            )}
            onClick={() => isEditable && setIsEditingTitle(true)}
          >
            {topic.title}
          </span>
        )}

        {isEditable && onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="flex-shrink-0 w-5 h-5 flex items-center justify-center text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 transition-colors"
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

      {/* Topic Notes */}
      {isExpanded && (
        <div className="p-3 border-t border-gray-200 dark:border-gray-700">
          {isEditingNotes ? (
            <div className="space-y-2">
              <textarea
                value={localNotes}
                onChange={(e) => setLocalNotes(e.target.value)}
                rows={3}
                className="w-full rounded-md bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-2 py-1.5 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-gray-300 dark:focus:border-gray-600 focus:outline-none focus:ring-1 focus:ring-gray-200 dark:focus:ring-gray-700 resize-none"
                placeholder="Add notes..."
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLocalNotes(topic.notes);
                    setIsEditingNotes(false);
                  }}
                  className="px-2 py-1 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  className="px-2 py-1 text-xs bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 rounded hover:bg-emerald-500/30"
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <p
              className={cn(
                "text-sm text-gray-600 dark:text-gray-300 whitespace-pre-wrap",
                isEditable && "cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 rounded p-1 -m-1",
                !topic.notes && "text-gray-400 dark:text-gray-500 italic"
              )}
              onClick={() => isEditable && setIsEditingNotes(true)}
            >
              {topic.notes || "Click to add notes..."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * List of discussion topics with notes
 */
export function TopicsList({
  topics,
  onTopicUpdate,
  onTopicAdd,
  onTopicRemove,
  isEditable = false,
  className,
}: TopicsListProps) {
  const [isAddingTopic, setIsAddingTopic] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState("");

  const handleAddTopic = () => {
    if (onTopicAdd && newTopicTitle.trim()) {
      onTopicAdd({
        title: newTopicTitle.trim(),
        notes: "",
      });
      setNewTopicTitle("");
      setIsAddingTopic(false);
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
            className="w-4 h-4 text-blue-400"
          >
            <path
              fillRule="evenodd"
              d="M10 2c-2.236 0-4.43.18-6.57.524C1.993 2.755 1 4.014 1 5.426v5.148c0 1.413.993 2.67 2.43 2.902 1.168.188 2.352.327 3.55.414.28.02.521.18.642.413l1.713 3.293a.75.75 0 001.33 0l1.713-3.293a.783.783 0 01.642-.413 41.102 41.102 0 003.55-.414c1.437-.231 2.43-1.49 2.43-2.902V5.426c0-1.413-.993-2.67-2.43-2.902A41.289 41.289 0 0010 2zM6.75 6a.75.75 0 000 1.5h6.5a.75.75 0 000-1.5h-6.5zm0 2.5a.75.75 0 000 1.5h3.5a.75.75 0 000-1.5h-3.5z"
              clipRule="evenodd"
            />
          </svg>
          Topics Discussed ({topics.length})
        </h3>
        {isEditable && onTopicAdd && !isAddingTopic && (
          <button
            type="button"
            onClick={() => setIsAddingTopic(true)}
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
            Add Topic
          </button>
        )}
      </div>

      <div className="space-y-2">
        {/* Existing topics */}
        {topics.map((topic) => (
          <TopicItemCard
            key={topic.id}
            topic={topic}
            isEditable={isEditable}
            onUpdate={
              onTopicUpdate
                ? (updates) => onTopicUpdate(topic.id, updates)
                : undefined
            }
            onRemove={
              onTopicRemove ? () => onTopicRemove(topic.id) : undefined
            }
          />
        ))}

        {/* Add new topic form */}
        {isAddingTopic && (
          <div className="rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-dashed border-gray-300 dark:border-gray-600 p-3">
            <input
              type="text"
              value={newTopicTitle}
              onChange={(e) => setNewTopicTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddTopic();
                if (e.key === "Escape") {
                  setNewTopicTitle("");
                  setIsAddingTopic(false);
                }
              }}
              autoFocus
              placeholder="Topic title..."
              className="w-full bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none"
            />
            <div className="flex justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => {
                  setNewTopicTitle("");
                  setIsAddingTopic(false);
                }}
                className="px-2 py-1 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddTopic}
                disabled={!newTopicTitle.trim()}
                className="px-2 py-1 text-xs bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 rounded hover:bg-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add
              </button>
            </div>
          </div>
        )}

        {/* Empty state */}
        {topics.length === 0 && !isAddingTopic && (
          <div className="text-center py-6 text-sm text-gray-400 dark:text-gray-500">
            No topics recorded yet.
          </div>
        )}
      </div>
    </div>
  );
}

export default TopicsList;
