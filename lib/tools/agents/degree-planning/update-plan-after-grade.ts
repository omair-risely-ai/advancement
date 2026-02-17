import { tool } from "ai";
import { z } from "zod";

export const updatePlanAfterGradeTool = tool({
  description: `Updates degree plan after failed/withdrawn course.`,
  inputSchema: z.object({
    student_id: z.string(),
    course_code: z.string(),
    outcome: z.enum(['failed', 'withdrew', 'incomplete']),
  }),
  execute: async ({ student_id, course_code, outcome }) => {
    return {
      success: true,
      new_graduation_date: "Spring 2026",
      recovery_options: [`Retake ${course_code} in next available term`, "Consider summer session"],
      message: `Plan updated after ${outcome} grade in ${course_code}`,
    };
  },
});
