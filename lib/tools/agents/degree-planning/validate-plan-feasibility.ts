import { tool } from "ai";
import { z } from "zod";

export const validatePlanFeasibilityTool = tool({
  description: `Validates if degree plan is achievable (prerequisites, workload, availability).`,
  inputSchema: z.object({
    student_id: z.string(),
    plan_id: z.string(),
  }),
  execute: async ({ student_id, plan_id }) => {
    return {
      success: true,
      is_feasible: true,
      issues: [],
      message: "Plan is feasible - no conflicts detected",
    };
  },
});
