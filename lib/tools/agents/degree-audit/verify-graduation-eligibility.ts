import { tool } from "ai";
import { z } from "zod";
import { runDegreeAudit } from "./run-degree-audit";
import { identifyMissingRequirements } from "./identify-missing-requirements";
import { mockStudents, mockFinancialHolds } from "@/lib/mock-data";

export interface GraduationEligibility {
  student_id: string;
  is_eligible: boolean;
  blockers: Array<{
    type: 'academic' | 'financial' | 'administrative';
    description: string;
    resolution_steps: string[];
  }>;
  checks: {
    minimum_credits: { required: number; completed: number; passes: boolean };
    minimum_gpa: { required: number; current: number; passes: boolean };
    major_requirements: { passes: boolean; missing_count: number };
    financial_clearance: { passes: boolean };
    administrative_clearance: { passes: boolean };
  };
}

export async function verifyGraduationEligibility(student_id: string): Promise<GraduationEligibility | null> {
  try {
    const student = mockStudents.find(s => s.student_id === student_id);
    if (!student) return null;

    const audit = await runDegreeAudit(student_id);
    const missing = await identifyMissingRequirements(student_id);
    const holds = mockFinancialHolds.filter(h =>
      h.student_id === student_id && h.status === 'Active'
    );

    const blockers: GraduationEligibility['blockers'] = [];

    // Check minimum credits (120 for bachelor's)
    const minCredits = 120;
    const creditsPass = student.credits_completed >= minCredits;
    if (!creditsPass) {
      blockers.push({
        type: 'academic',
        description: `Insufficient credits: ${student.credits_completed}/${minCredits}`,
        resolution_steps: [
          `Complete ${minCredits - student.credits_completed} more credits`,
          'Register for remaining required courses',
        ],
      });
    }

    // Check minimum GPA (2.0 cumulative)
    const minGPA = 2.0;
    const gpaPass = student.cumulative_gpa >= minGPA;
    if (!gpaPass) {
      blockers.push({
        type: 'academic',
        description: `GPA below minimum: ${student.cumulative_gpa}/${minGPA}`,
        resolution_steps: [
          'Meet with academic advisor for GPA recovery plan',
          'Retake failed courses to replace grades',
          'Consider grade forgiveness policy if eligible',
        ],
      });
    }

    // Check major requirements
    const majorMissing = missing.filter(m => m.category === 'Major Requirements');
    const majorPass = majorMissing.length === 0;
    if (!majorPass) {
      blockers.push({
        type: 'academic',
        description: `${majorMissing.length} major requirements incomplete`,
        resolution_steps: majorMissing.map(m =>
          `Complete ${m.requirement}: ${m.credits_needed} credits needed`
        ),
      });
    }

    // Check financial clearance
    const financialPass = holds.filter(h => h.category === 'Financial').length === 0;
    if (!financialPass) {
      blockers.push({
        type: 'financial',
        description: 'Financial hold(s) on account',
        resolution_steps: [
          'Contact Financial Aid office',
          'Resolve outstanding balance or set up payment plan',
          'Cannot participate in commencement with financial hold',
        ],
      });
    }

    // Check administrative clearance (library fines, immunizations, etc.)
    const adminHolds = holds.filter(h =>
      h.category !== 'Financial' && h.category !== 'Academic'
    );
    const adminPass = adminHolds.length === 0;
    if (!adminPass) {
      blockers.push({
        type: 'administrative',
        description: `${adminHolds.length} administrative hold(s)`,
        resolution_steps: adminHolds.map(h =>
          `Resolve ${h.category}: ${h.reason}`
        ),
      });
    }

    const is_eligible = blockers.length === 0;

    return {
      student_id,
      is_eligible,
      blockers,
      checks: {
        minimum_credits: {
          required: minCredits,
          completed: student.credits_completed,
          passes: creditsPass,
        },
        minimum_gpa: {
          required: minGPA,
          current: student.cumulative_gpa,
          passes: gpaPass,
        },
        major_requirements: {
          passes: majorPass,
          missing_count: majorMissing.length,
        },
        financial_clearance: { passes: financialPass },
        administrative_clearance: { passes: adminPass },
      },
    };
  } catch (error) {
    console.error("Error verifying graduation eligibility:", error);
    return null;
  }
}

export const verifyGraduationEligibilityTool = tool({
  description: `Verifies if student meets all graduation requirements including:
  - Minimum credits (120)
  - Minimum GPA (2.0)
  - All major requirements completed
  - No financial holds
  - No administrative holds

  Returns pass/fail for each check and specific blockers with resolution steps.
  Use this before student applies for graduation.`,
  inputSchema: z.object({
    student_id: z.string().describe("The student's unique identifier"),
  }),
  execute: async ({ student_id }) => {
    const eligibility = await verifyGraduationEligibility(student_id);

    if (!eligibility) {
      return { success: false, error: "Student not found" };
    }

    const message = eligibility.is_eligible
      ? "Student is eligible to graduate!"
      : `Student has ${eligibility.blockers.length} blocker(s) preventing graduation.`;

    return {
      success: true,
      ...eligibility,
      message,
    };
  },
});
