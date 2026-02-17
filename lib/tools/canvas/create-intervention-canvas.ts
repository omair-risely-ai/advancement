import { tool, generateId, UIMessageStreamWriter } from "ai";
import { z } from "zod";
import type { MyUiMessage, InterventionCanvasData } from "@/lib/types";

/**
 * Schema for assigned person
 */
const assignedToSchema = z.object({
  id: z.string().describe("Unique identifier for the assigned person"),
  name: z.string().describe("Full name of the assigned person"),
});

/**
 * Schema for touchpoints
 */
const touchpointSchema = z.object({
  id: z.string().describe("Unique identifier for this touchpoint"),
  type: z
    .enum(["meeting", "email", "referral", "call", "follow_up"])
    .describe("Type of touchpoint interaction"),
  department: z
    .enum(["advising", "tutoring", "counseling", "faculty", "financial_aid"])
    .describe("Department responsible for this touchpoint"),
  title: z.string().describe("Title of the touchpoint (e.g., 'Academic Advising Check-in')"),
  description: z.string().optional().describe("Detailed description of the touchpoint purpose"),
  assignedTo: assignedToSchema.describe("Person assigned to handle this touchpoint"),
  scheduledDate: z.string().describe("ISO date string for when this is scheduled"),
  completedDate: z.string().optional().describe("ISO date string for when completed (if applicable)"),
  status: z
    .enum(["scheduled", "pending", "completed", "no_response", "escalated"])
    .describe("Current status of the touchpoint"),
  notes: z.string().optional().describe("Additional notes about the touchpoint"),
});

/**
 * Schema for escalations
 */
const escalationSchema = z.object({
  id: z.string().describe("Unique identifier for this escalation"),
  touchpointId: z.string().describe("ID of the touchpoint that triggered this escalation"),
  reason: z.string().describe("Reason for the escalation"),
  triggeredAt: z.string().describe("ISO date string for when escalation was triggered"),
  status: z
    .enum(["pending", "acknowledged", "resolved"])
    .describe("Current status of the escalation"),
  acknowledgedAt: z.string().optional().describe("ISO date string for when acknowledged"),
  resolvedAt: z.string().optional().describe("ISO date string for when resolved"),
});

/**
 * Create the createInterventionCanvas tool for use in API routes
 */
export function createInterventionCanvasTool(writer: UIMessageStreamWriter<MyUiMessage>) {
  return tool({
    name: "createInterventionCanvas",
    description: [
      "Create an interactive intervention case canvas for coordinating multi-department student support.",
      "",
      "Use this tool when:",
      "- A student requires coordinated intervention from multiple departments",
      "- Setting up a retention intervention with scheduled touchpoints",
      "- Managing escalated cases that need tracking across advising, tutoring, counseling, etc.",
      "- Creating a support plan with clear accountability and timelines",
      "",
      "The canvas displays:",
      "- Student information and risk level",
      "- Timeline of all touchpoints grouped by date",
      "- Department-coded touchpoints (advising=blue, tutoring=green, counseling=purple, etc.)",
      "- Escalation alerts and status tracking",
      "- Case owner and progress overview",
    ].join("\n"),
    inputSchema: z.object({
      caseId: z.string().describe("Unique case identifier (e.g., 'CASE-2024-001')"),
      student: z.object({
        id: z.string().describe("Student ID"),
        name: z.string().describe("Student full name"),
        major: z.string().describe("Student's major/program"),
        classYear: z.string().describe("Class year (e.g., 'Junior', 'Senior')"),
      }),
      riskLevel: z
        .enum(["low", "medium", "high", "critical"])
        .describe("Current risk level for the student"),
      status: z
        .enum(["planned", "in_progress", "waiting", "escalated", "resolved"])
        .describe("Current status of the intervention case"),
      owner: z.object({
        id: z.string().describe("Case owner ID"),
        name: z.string().describe("Case owner full name"),
        role: z.string().describe("Role of the case owner (e.g., 'Academic Advisor')"),
      }),
      touchpoints: z
        .array(touchpointSchema)
        .min(1)
        .describe("List of touchpoints for this intervention (at least 1)"),
      escalations: z
        .array(escalationSchema)
        .optional()
        .default([])
        .describe("List of any escalations (optional)"),
    }),
    execute: async (input) => {
      const canvasId = generateId();
      const now = new Date().toISOString();

      // Write processing state immediately so user sees feedback
      writer.write({
        type: "data-createCanvas",
        id: canvasId,
        data: {
          status: "processing",
          canvasType: "intervention",
          title: `Intervention: ${input.student.name}`,
          data: undefined,
        },
      });

      // Build the canvas data structure
      const canvasData: InterventionCanvasData = {
        id: canvasId,
        caseId: input.caseId,
        student: input.student,
        riskLevel: input.riskLevel,
        status: input.status,
        owner: input.owner,
        touchpoints: input.touchpoints,
        escalations: input.escalations || [],
        createdAt: now,
        updatedAt: now,
      };

      // Write the canvas to the stream with ready status
      writer.write({
        type: "data-createCanvas",
        id: canvasId,
        data: {
          status: "ready",
          canvasType: "intervention",
          title: `Intervention: ${input.student.name}`,
          data: canvasData,
        },
      });

      // Generate summary for AI
      const touchpointCount = input.touchpoints.length;
      const departmentsInvolved = [
        ...new Set(input.touchpoints.map((t) => t.department)),
      ];
      const escalationCount = (input.escalations || []).filter(
        (e) => e.status !== "resolved"
      ).length;

      let summary = `Created intervention canvas for ${input.student.name} (${input.student.classYear}, ${input.student.major}).`;
      summary += ` Risk level: ${input.riskLevel}. Case status: ${input.status.replace("_", " ")}.`;
      summary += ` ${touchpointCount} touchpoint${touchpointCount !== 1 ? "s" : ""} scheduled across ${departmentsInvolved.length} department${departmentsInvolved.length !== 1 ? "s" : ""} (${departmentsInvolved.join(", ")}).`;

      if (escalationCount > 0) {
        summary += ` ${escalationCount} active escalation${escalationCount !== 1 ? "s" : ""} pending.`;
      }

      summary += " The canvas is now available for the user to view and interact with.";

      return summary;
    },
  });
}

/**
 * Helper to generate a touchpoint ID
 */
export function generateTouchpointId(): string {
  return `tp-${generateId()}`;
}

/**
 * Helper to generate an escalation ID
 */
export function generateEscalationId(): string {
  return `esc-${generateId()}`;
}

/**
 * Helper to create a standard retention intervention touchpoint set
 */
export function createStandardRetentionTouchpoints(
  studentId: string,
  advisorId: string,
  advisorName: string,
  startDate: Date = new Date()
): z.infer<typeof touchpointSchema>[] {
  const addDays = (date: Date, days: number) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result.toISOString();
  };

  return [
    {
      id: generateTouchpointId(),
      type: "email",
      department: "advising",
      title: "Initial Outreach Email",
      description: "First contact to check in with student and express support",
      assignedTo: { id: advisorId, name: advisorName },
      scheduledDate: startDate.toISOString(),
      status: "scheduled",
    },
    {
      id: generateTouchpointId(),
      type: "meeting",
      department: "advising",
      title: "Academic Advising Meeting",
      description: "In-depth discussion of academic progress and challenges",
      assignedTo: { id: advisorId, name: advisorName },
      scheduledDate: addDays(startDate, 3),
      status: "scheduled",
    },
    {
      id: generateTouchpointId(),
      type: "referral",
      department: "tutoring",
      title: "Tutoring Services Referral",
      description: "Connect student with subject-specific tutoring support",
      assignedTo: { id: "tutor-001", name: "Tutoring Center" },
      scheduledDate: addDays(startDate, 5),
      status: "scheduled",
    },
    {
      id: generateTouchpointId(),
      type: "follow_up",
      department: "advising",
      title: "Week 2 Check-in",
      description: "Follow up on initial interventions and progress",
      assignedTo: { id: advisorId, name: advisorName },
      scheduledDate: addDays(startDate, 14),
      status: "scheduled",
    },
  ];
}
