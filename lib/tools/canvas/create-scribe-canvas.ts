import { tool, generateId, UIMessageStreamWriter } from "ai";
import { z } from "zod";
import type { MyUiMessage, ScribeCanvasData } from "@/lib/types";

/**
 * Schema for topic items
 */
const topicItemSchema = z.object({
  id: z.string().describe("Unique identifier for this topic"),
  title: z.string().describe("Title of the discussion topic"),
  notes: z.string().describe("Notes or details about this topic"),
});

/**
 * Schema for action items
 */
const actionItemSchema = z.object({
  id: z.string().describe("Unique identifier for this action item"),
  description: z.string().describe("Description of the action to be taken"),
  assignee: z
    .enum(["student", "advisor"])
    .describe("Who is responsible for this action"),
  dueDate: z.string().optional().describe("Optional ISO date string for when this is due"),
  priority: z
    .enum(["high", "medium", "low"])
    .describe("Priority level of this action item"),
  status: z
    .enum(["pending", "completed"])
    .describe("Current status of the action item"),
});

/**
 * Schema for follow-ups
 */
const followUpSchema = z.object({
  id: z.string().describe("Unique identifier for this follow-up"),
  type: z
    .enum(["meeting", "email", "task"])
    .describe("Type of follow-up activity"),
  description: z.string().describe("Description of the follow-up"),
  scheduledDate: z.string().optional().describe("Optional ISO date string for scheduled follow-up"),
});

/**
 * Create the createScribeCanvas tool for use in API routes
 */
export function createScribeCanvasTool(writer: UIMessageStreamWriter<MyUiMessage>) {
  return tool({
    name: "createScribeCanvas",
    description: [
      "Create an interactive meeting notes canvas for documenting advising sessions.",
      "",
      "Use this tool when:",
      "- Starting or documenting an advising meeting with a student",
      "- Recording discussion topics, action items, and follow-ups",
      "- Creating structured meeting notes that can be exported",
      "",
      "The canvas provides:",
      "- Meeting header with date, type, and participants",
      "- Editable summary section",
      "- Topics discussed with expandable notes",
      "- Action items with assignee, priority, and status tracking",
      "- Follow-up scheduling (meetings, emails, tasks)",
      "- Export to markdown for record-keeping",
    ].join("\n"),
    inputSchema: z.object({
      meetingId: z.string().describe("Unique meeting identifier (e.g., 'MTG-2024-001')"),
      student: z.object({
        id: z.string().describe("Student ID"),
        name: z.string().describe("Student full name"),
      }),
      advisor: z.object({
        id: z.string().describe("Advisor ID"),
        name: z.string().describe("Advisor full name"),
      }),
      meetingDate: z.string().describe("ISO date string for the meeting"),
      meetingType: z
        .enum(["scheduled", "drop_in", "virtual"])
        .describe("Type of meeting"),
      summary: z.string().default("").describe("Optional initial meeting summary"),
      topicsDiscussed: z
        .array(topicItemSchema)
        .optional()
        .default([])
        .describe("Topics discussed during the meeting"),
      actionItems: z
        .array(actionItemSchema)
        .optional()
        .default([])
        .describe("Action items from the meeting"),
      followUps: z
        .array(followUpSchema)
        .optional()
        .default([])
        .describe("Scheduled follow-up activities"),
      status: z
        .enum(["draft", "in_progress", "completed"])
        .default("draft")
        .describe("Status of the meeting notes"),
    }),
    execute: async (input) => {
      const canvasId = generateId();

      // Write processing state immediately so user sees feedback
      writer.write({
        type: "data-createCanvas",
        id: canvasId,
        data: {
          status: "processing",
          canvasType: "scribe",
          title: `Meeting: ${input.student.name}`,
          data: undefined,
        },
      });

      // Build the canvas data structure
      const canvasData: ScribeCanvasData = {
        id: canvasId,
        meetingId: input.meetingId,
        student: input.student,
        advisor: input.advisor,
        meetingDate: input.meetingDate,
        meetingType: input.meetingType,
        summary: input.summary || "",
        topicsDiscussed: input.topicsDiscussed || [],
        actionItems: input.actionItems || [],
        followUps: input.followUps || [],
        status: input.status || "draft",
      };

      // Write the canvas to the stream with ready status
      writer.write({
        type: "data-createCanvas",
        id: canvasId,
        data: {
          status: "ready",
          canvasType: "scribe",
          title: `Meeting: ${input.student.name}`,
          data: canvasData,
        },
      });

      // Generate summary for AI
      const topicCount = (input.topicsDiscussed || []).length;
      const actionCount = (input.actionItems || []).length;
      const followUpCount = (input.followUps || []).length;

      const meetingDate = new Date(input.meetingDate).toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      });

      let summary = `Created meeting notes canvas for ${input.student.name} with ${input.advisor.name}.`;
      summary += ` Meeting type: ${input.meetingType.replace("_", " ")}. Date: ${meetingDate}.`;

      if (topicCount > 0 || actionCount > 0 || followUpCount > 0) {
        const parts = [];
        if (topicCount > 0) parts.push(`${topicCount} topic${topicCount !== 1 ? "s" : ""}`);
        if (actionCount > 0) parts.push(`${actionCount} action item${actionCount !== 1 ? "s" : ""}`);
        if (followUpCount > 0) parts.push(`${followUpCount} follow-up${followUpCount !== 1 ? "s" : ""}`);
        summary += ` Includes: ${parts.join(", ")}.`;
      }

      summary += " The canvas is now available for the user to view and interact with.";

      return summary;
    },
  });
}

/**
 * Helper to generate a topic ID
 */
export function generateTopicId(): string {
  return `topic-${generateId()}`;
}

/**
 * Helper to generate an action item ID
 */
export function generateActionItemId(): string {
  return `action-${generateId()}`;
}

/**
 * Helper to generate a follow-up ID
 */
export function generateFollowUpId(): string {
  return `followup-${generateId()}`;
}

/**
 * Standard advising meeting input type
 */
interface StandardAdvisingMeetingInput {
  meetingId: string;
  student: { id: string; name: string };
  advisor: { id: string; name: string };
  meetingDate: string;
  meetingType: "scheduled" | "drop_in" | "virtual";
  topicsDiscussed: Array<{ id: string; title: string; notes: string }>;
}

/**
 * Helper to create a standard advising meeting structure
 */
export function createStandardAdvisingMeeting(
  meetingId: string,
  student: { id: string; name: string },
  advisor: { id: string; name: string },
  meetingDate: Date = new Date()
): Partial<StandardAdvisingMeetingInput> {
  return {
    meetingId,
    student,
    advisor,
    meetingDate: meetingDate.toISOString(),
    meetingType: "scheduled",
    topicsDiscussed: [
      {
        id: generateTopicId(),
        title: "Academic Progress",
        notes: "",
      },
      {
        id: generateTopicId(),
        title: "Course Planning",
        notes: "",
      },
      {
        id: generateTopicId(),
        title: "Goals & Next Steps",
        notes: "",
      },
    ],
  };
}
