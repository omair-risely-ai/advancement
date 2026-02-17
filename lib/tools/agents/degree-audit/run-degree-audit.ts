import { tool } from "ai";
import { z } from "zod";
import type { DegreeAudit } from "../../types";
import { mockStudents } from "@/lib/mock-data";

export async function runDegreeAudit(student_id: string): Promise<DegreeAudit | null> {
  try {
    const student = mockStudents.find(s => s.student_id === student_id);
    if (!student) return null;

    const creditsEarned = student.credits_completed;
    const majorId = student.primary_major_id;

    // Generate audit based on student data
    const audit: DegreeAudit = {
      student_id,
      audit_date: new Date().toISOString(),
      requirements: [
        {
          category: 'General Education',
          requirement_id: 'GEN-ED-001',
          requirement_name: 'General Education Core',
          technical_description: 'Complete 30 credits across humanities, social sciences, and natural sciences',
          credits_required: 30,
          credits_completed: creditsEarned >= 30 ? 30 : Math.floor(creditsEarned * 0.25),
          status: creditsEarned >= 30 ? 'complete' : 'in_progress',
          courses_applied: [
            { course_code: 'ENG-101', credits: 3 },
            { course_code: 'MATH-101', credits: 3 },
            { course_code: 'HIST-101', credits: 3 },
          ],
        },
        {
          category: 'Major Requirements',
          requirement_id: 'MAJ-CORE-001',
          requirement_name: `${majorId} Core Courses`,
          technical_description: `Complete all core courses required for ${majorId} major`,
          credits_required: 45,
          credits_completed: Math.floor(creditsEarned * 0.4),
          status: creditsEarned >= 90 ? 'complete' : 'in_progress',
          courses_applied: [
            { course_code: `${majorId.substring(0, 3).toUpperCase()}-101`, credits: 3 },
            { course_code: `${majorId.substring(0, 3).toUpperCase()}-201`, credits: 3 },
          ],
        },
        {
          category: 'Electives',
          requirement_id: 'ELEC-001',
          requirement_name: 'Free Electives',
          technical_description: 'Complete 15 credits of free electives',
          credits_required: 15,
          credits_completed: Math.max(0, creditsEarned - 75),
          status: creditsEarned >= 90 ? 'complete' : creditsEarned >= 75 ? 'in_progress' : 'not_started',
          courses_applied: [],
        },
      ],
    };

    return audit;
  } catch (error) {
    console.error("Error running degree audit:", error);
    return null;
  }
}

export const runDegreeAuditTool = tool({
  description: `Runs comprehensive degree audit for a student showing:
  - All degree requirements by category (General Ed, Major, Electives)
  - Credits required vs completed for each requirement
  - Status (complete, in_progress, not_started)
  - Specific courses applied to each requirement

  Use this to get complete picture of student's progress toward degree.`,
  inputSchema: z.object({
    student_id: z.string().describe("The student's unique identifier"),
  }),
  execute: async ({ student_id }) => {
    const audit = await runDegreeAudit(student_id);

    if (!audit) {
      return { success: false, error: "Student not found" };
    }

    const totals = {
      complete: audit.requirements.filter(r => r.status === 'complete').length,
      in_progress: audit.requirements.filter(r => r.status === 'in_progress').length,
      not_started: audit.requirements.filter(r => r.status === 'not_started').length,
    };

    const totalCreditsRequired = audit.requirements.reduce((sum, r) => sum + r.credits_required, 0);
    const totalCreditsCompleted = audit.requirements.reduce((sum, r) => sum + r.credits_completed, 0);
    const completionRate = Math.round((totalCreditsCompleted / totalCreditsRequired) * 100);

    return {
      success: true,
      audit_date: audit.audit_date,
      completion_rate: completionRate,
      message: `Degree audit complete. ${completionRate}% of requirements met. ${totals.complete} complete, ${totals.in_progress} in progress, ${totals.not_started} not started.`,
      audit,
      summary: totals,
    };
  },
});
