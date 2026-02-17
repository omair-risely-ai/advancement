"use client";

import { useCallback } from "react";
import { cn } from "@/lib/utils";
import type { ScribeCanvasData, TopicItem, ActionItem, FollowUp } from "@/lib/types";
import { ScribeHeader } from "./ScribeHeader";
import { SummarySection } from "./SummarySection";
import { TopicsList } from "./TopicsList";
import { ActionItemsList } from "./ActionItemsList";
import { FollowUpsList } from "./FollowUpsList";

interface ScribeCanvasProps {
  data: ScribeCanvasData;
  onDataChange?: (updates: Partial<ScribeCanvasData>) => void;
  onExport?: () => void;
  isEditable?: boolean;
  className?: string;
}

/**
 * Generate markdown export of meeting notes
 */
function generateMarkdownExport(data: ScribeCanvasData): string {
  const lines: string[] = [];

  // Header
  lines.push(`# Meeting Notes: ${data.student.name}`);
  lines.push("");
  lines.push(`**Meeting ID:** ${data.meetingId}`);
  lines.push(`**Date:** ${new Date(data.meetingDate).toLocaleString()}`);
  lines.push(`**Type:** ${data.meetingType.replace("_", " ").charAt(0).toUpperCase() + data.meetingType.replace("_", " ").slice(1)}`);
  lines.push(`**Status:** ${data.status.replace("_", " ").charAt(0).toUpperCase() + data.status.replace("_", " ").slice(1)}`);
  lines.push("");

  // Participants
  lines.push("## Participants");
  lines.push(`- **Student:** ${data.student.name} (ID: ${data.student.id})`);
  lines.push(`- **Advisor:** ${data.advisor.name} (ID: ${data.advisor.id})`);
  lines.push("");

  // Summary
  if (data.summary) {
    lines.push("## Summary");
    lines.push(data.summary);
    lines.push("");
  }

  // Topics Discussed
  if (data.topicsDiscussed.length > 0) {
    lines.push("## Topics Discussed");
    lines.push("");
    for (const topic of data.topicsDiscussed) {
      lines.push(`### ${topic.title}`);
      if (topic.notes) {
        lines.push(topic.notes);
      }
      lines.push("");
    }
  }

  // Action Items
  if (data.actionItems.length > 0) {
    lines.push("## Action Items");
    lines.push("");
    for (const item of data.actionItems) {
      const checkbox = item.status === "completed" ? "[x]" : "[ ]";
      const assignee = item.assignee === "student" ? "Student" : "Advisor";
      const priority = item.priority.charAt(0).toUpperCase() + item.priority.slice(1);
      const dueDate = item.dueDate
        ? ` - Due: ${new Date(item.dueDate).toLocaleDateString()}`
        : "";
      lines.push(`- ${checkbox} ${item.description} (${assignee}, ${priority}${dueDate})`);
    }
    lines.push("");
  }

  // Follow-Ups
  if (data.followUps.length > 0) {
    lines.push("## Follow-Ups");
    lines.push("");
    for (const followUp of data.followUps) {
      const type = followUp.type.charAt(0).toUpperCase() + followUp.type.slice(1);
      const scheduled = followUp.scheduledDate
        ? ` - ${new Date(followUp.scheduledDate).toLocaleString()}`
        : "";
      lines.push(`- **${type}:** ${followUp.description}${scheduled}`);
    }
    lines.push("");
  }

  // Footer
  lines.push("---");
  lines.push(`*Generated on ${new Date().toLocaleString()}*`);

  return lines.join("\n");
}

/**
 * Main scribe canvas component for meeting documentation
 */
export function ScribeCanvas({
  data,
  onDataChange,
  onExport,
  isEditable = false,
  className,
}: ScribeCanvasProps) {
  // Handle export
  const handleExport = useCallback(() => {
    if (onExport) {
      onExport();
      return;
    }

    // Default export: copy to clipboard
    const markdown = generateMarkdownExport(data);
    navigator.clipboard.writeText(markdown).then(() => {
      console.log("Meeting notes exported to clipboard");
    });
  }, [data, onExport]);

  // Handle status change
  const handleStatusChange = useCallback(
    (status: ScribeCanvasData["status"]) => {
      if (onDataChange) {
        onDataChange({ status });
      }
    },
    [onDataChange]
  );

  // Handle summary change
  const handleSummaryChange = useCallback(
    (summary: string) => {
      if (onDataChange) {
        onDataChange({ summary });
      }
    },
    [onDataChange]
  );

  // Handle topic operations
  const handleTopicUpdate = useCallback(
    (topicId: string, updates: Partial<TopicItem>) => {
      if (onDataChange) {
        onDataChange({
          topicsDiscussed: data.topicsDiscussed.map((t) =>
            t.id === topicId ? { ...t, ...updates } : t
          ),
        });
      }
    },
    [data.topicsDiscussed, onDataChange]
  );

  const handleTopicAdd = useCallback(
    (topic: Omit<TopicItem, "id">) => {
      if (onDataChange) {
        const newTopic: TopicItem = {
          ...topic,
          id: `topic-${Date.now()}`,
        };
        onDataChange({
          topicsDiscussed: [...data.topicsDiscussed, newTopic],
        });
      }
    },
    [data.topicsDiscussed, onDataChange]
  );

  const handleTopicRemove = useCallback(
    (topicId: string) => {
      if (onDataChange) {
        onDataChange({
          topicsDiscussed: data.topicsDiscussed.filter((t) => t.id !== topicId),
        });
      }
    },
    [data.topicsDiscussed, onDataChange]
  );

  // Handle action item operations
  const handleActionItemUpdate = useCallback(
    (itemId: string, updates: Partial<ActionItem>) => {
      if (onDataChange) {
        onDataChange({
          actionItems: data.actionItems.map((i) =>
            i.id === itemId ? { ...i, ...updates } : i
          ),
        });
      }
    },
    [data.actionItems, onDataChange]
  );

  const handleActionItemAdd = useCallback(
    (item: Omit<ActionItem, "id">) => {
      if (onDataChange) {
        const newItem: ActionItem = {
          ...item,
          id: `action-${Date.now()}`,
        };
        onDataChange({
          actionItems: [...data.actionItems, newItem],
        });
      }
    },
    [data.actionItems, onDataChange]
  );

  const handleActionItemRemove = useCallback(
    (itemId: string) => {
      if (onDataChange) {
        onDataChange({
          actionItems: data.actionItems.filter((i) => i.id !== itemId),
        });
      }
    },
    [data.actionItems, onDataChange]
  );

  // Handle follow-up operations
  const handleFollowUpAdd = useCallback(
    (followUp: Omit<FollowUp, "id">) => {
      if (onDataChange) {
        const newFollowUp: FollowUp = {
          ...followUp,
          id: `followup-${Date.now()}`,
        };
        onDataChange({
          followUps: [...data.followUps, newFollowUp],
        });
      }
    },
    [data.followUps, onDataChange]
  );

  const handleFollowUpRemove = useCallback(
    (followUpId: string) => {
      if (onDataChange) {
        onDataChange({
          followUps: data.followUps.filter((f) => f.id !== followUpId),
        });
      }
    },
    [data.followUps, onDataChange]
  );

  return (
    <div className={cn("flex flex-col h-full", className)} style={{ background: 'var(--white)' }}>
      {/* Header */}
      <ScribeHeader
        data={data}
        onExport={handleExport}
        onStatusChange={isEditable ? handleStatusChange : undefined}
      />

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-auto">
        {/* Summary */}
        <SummarySection
          summary={data.summary}
          onSummaryChange={isEditable ? handleSummaryChange : undefined}
          isEditable={isEditable}
        />

        <div className="border-t border-gray-200 dark:border-gray-700" />

        {/* Topics */}
        <TopicsList
          topics={data.topicsDiscussed}
          onTopicUpdate={isEditable ? handleTopicUpdate : undefined}
          onTopicAdd={isEditable ? handleTopicAdd : undefined}
          onTopicRemove={isEditable ? handleTopicRemove : undefined}
          isEditable={isEditable}
        />

        <div className="border-t border-gray-200 dark:border-gray-700" />

        {/* Action Items */}
        <ActionItemsList
          actionItems={data.actionItems}
          onItemUpdate={isEditable ? handleActionItemUpdate : undefined}
          onItemAdd={isEditable ? handleActionItemAdd : undefined}
          onItemRemove={isEditable ? handleActionItemRemove : undefined}
          isEditable={isEditable}
        />

        <div className="border-t border-gray-200 dark:border-gray-700" />

        {/* Follow-Ups */}
        <FollowUpsList
          followUps={data.followUps}
          onFollowUpAdd={isEditable ? handleFollowUpAdd : undefined}
          onFollowUpRemove={isEditable ? handleFollowUpRemove : undefined}
          isEditable={isEditable}
        />
      </div>
    </div>
  );
}

export default ScribeCanvas;
