import { tool } from "ai";
import { z } from "zod";
import type { InterventionCase, StaffReference } from "../../types";
import { mockStudents, mockAdvisors, mockAdvisorCaseloads } from "@/lib/mock-data";

export async function createInterventionCase(
  student_id: string,
  intervention_type: string,
  priority: 'urgent' | 'high' | 'medium' | 'low',
  initial_notes: string,
  opened_by_id: string
): Promise<InterventionCase | null> {
  try {
    const student = mockStudents.find(s => s.student_id === student_id);
    const opener = mockAdvisors.find(a => a.faculty_id === opened_by_id);

    if (!student || !opener) return null;

    // Find primary advisor to assign as case owner
    const caseload = mockAdvisorCaseloads.find(
      c => c.student_id === student_id && c.primary_advisor
    );
    const caseOwner = caseload
      ? mockAdvisors.find(a => a.faculty_id === caseload.advisor_id)
      : opener;

    if (!caseOwner) return null;

    const case_id = `IC-${student_id}-${Date.now()}`;
    const currentDate = new Date().toISOString();

    // Calculate next review date based on priority
    const reviewDate = new Date();
    if (priority === 'urgent') reviewDate.setDate(reviewDate.getDate() + 3);
    else if (priority === 'high') reviewDate.setDate(reviewDate.getDate() + 7);
    else if (priority === 'medium') reviewDate.setDate(reviewDate.getDate() + 14);
    else reviewDate.setDate(reviewDate.getDate() + 30);

    const openerRef: StaffReference = {
      staff_id: opener.faculty_id,
      name: `${opener.name_first} ${opener.name_last}`,
      email: opener.email,
      role: opener.title || 'Advisor',
    };

    const ownerRef: StaffReference = {
      staff_id: caseOwner.faculty_id,
      name: `${caseOwner.name_first} ${caseOwner.name_last}`,
      email: caseOwner.email,
      role: caseOwner.title || 'Advisor',
    };

    const interventionCase: InterventionCase = {
      case_id,
      student_id,
      opened_date: currentDate,
      opened_by: openerRef,
      case_owner: ownerRef,
      intervention_type,
      status: 'active',
      priority,
      interventions_provided: [
        {
          date: currentDate,
          service: 'Case Opening',
          provider: openerRef.name,
          notes: initial_notes,
        },
      ],
      next_review_date: reviewDate.toISOString(),
    };

    console.log(`Intervention case created: ${case_id}`);
    return interventionCase;
  } catch (error) {
    console.error("Error creating intervention case:", error);
    return null;
  }
}

export const createInterventionCaseTool = tool({
  description: `Opens a formal intervention case for a student requiring ongoing support.
  Creates case record with:
  - Unique case ID for tracking
  - Case owner (usually primary advisor)
  - Priority level and intervention type
  - Initial notes and service log
  - Automatic review scheduling based on priority

  Use this when moving from alert/concern to active intervention.`,
  inputSchema: z.object({
    student_id: z.string().describe("The student's unique identifier"),
    intervention_type: z.string().describe("Type of intervention (e.g., 'Academic Support', 'Mental Health', 'Financial Counseling')"),
    priority: z.enum(['urgent', 'high', 'medium', 'low']).describe("Case priority level"),
    initial_notes: z.string().describe("Initial assessment and reason for opening case"),
    opened_by_id: z.string().describe("Staff member opening the case"),
  }),
  execute: async ({ student_id, intervention_type, priority, initial_notes, opened_by_id }) => {
    const interventionCase = await createInterventionCase(
      student_id,
      intervention_type,
      priority,
      initial_notes,
      opened_by_id
    );

    if (!interventionCase) {
      return { success: false, error: "Failed to create intervention case" };
    }

    return {
      success: true,
      case_id: interventionCase.case_id,
      case_owner: interventionCase.case_owner.name,
      next_review_date: interventionCase.next_review_date?.split('T')[0],
      message: `Intervention case ${interventionCase.case_id} opened. Assigned to ${interventionCase.case_owner.name}. Next review: ${interventionCase.next_review_date?.split('T')[0]}.`,
      case: interventionCase,
    };
  },
});
