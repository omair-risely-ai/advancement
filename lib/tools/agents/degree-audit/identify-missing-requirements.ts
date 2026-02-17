import { tool } from "ai";
import { z } from "zod";
import { runDegreeAudit } from "./run-degree-audit";

export interface MissingRequirement {
  category: string;
  requirement: string;
  credits_needed: number;
  suggested_courses: string[];
  priority: 'required' | 'recommended';
  notes?: string;
}

export async function identifyMissingRequirements(student_id: string): Promise<MissingRequirement[]> {
  try {
    const audit = await runDegreeAudit(student_id);
    if (!audit) return [];

    const missing: MissingRequirement[] = [];

    audit.requirements.forEach(req => {
      const creditsNeeded = req.credits_required - req.credits_completed;

      if (creditsNeeded > 0) {
        const priority: MissingRequirement['priority'] =
          req.status === 'not_started' || req.category === 'Major Requirements'
            ? 'required'
            : 'recommended';

        // Generate suggested courses based on category
        const suggested: string[] = [];
        if (req.category === 'General Education') {
          suggested.push('Any GEN-ED approved course', 'Check catalog for options');
        } else if (req.category === 'Major Requirements') {
          const prefix = req.requirement_name.substring(0, 3).toUpperCase();
          suggested.push(`${prefix}-300 level courses`, `${prefix}-400 level courses`);
        } else {
          suggested.push('Any elective course');
        }

        missing.push({
          category: req.category,
          requirement: req.requirement_name,
          credits_needed: creditsNeeded,
          suggested_courses: suggested,
          priority,
          notes: req.status === 'not_started' ? 'Not yet started' : undefined,
        });
      }
    });

    // Sort by priority (required first) then by credits needed
    missing.sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority === 'required' ? -1 : 1;
      }
      return b.credits_needed - a.credits_needed;
    });

    return missing;
  } catch (error) {
    console.error("Error identifying missing requirements:", error);
    return [];
  }
}

export const identifyMissingRequirementsTool = tool({
  description: `Identifies all unfulfilled degree requirements for a student.
  Returns prioritized list with:
  - Requirement category and name
  - Credits still needed
  - Suggested courses to fulfill
  - Priority level (required vs recommended)

  Use this to create degree completion plan and registration recommendations.`,
  inputSchema: z.object({
    student_id: z.string().describe("The student's unique identifier"),
  }),
  execute: async ({ student_id }) => {
    const missing = await identifyMissingRequirements(student_id);

    const totalCreditsNeeded = missing.reduce((sum, m) => sum + m.credits_needed, 0);
    const requiredCount = missing.filter(m => m.priority === 'required').length;

    return {
      success: true,
      count: missing.length,
      total_credits_needed: totalCreditsNeeded,
      message: `Found ${missing.length} incomplete requirements (${requiredCount} required). Need ${totalCreditsNeeded} more credits.`,
      missing_requirements: missing,
    };
  },
});
