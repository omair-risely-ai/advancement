import { tool } from "ai";
import { z } from "zod";

export const suggestElectivesTool = tool({
  description: `Recommends electives based on student interests and requirements.`,
  inputSchema: z.object({
    student_id: z.string(),
    credits_needed: z.number(),
  }),
  execute: async ({ student_id, credits_needed }) => {
    const numElectives = Math.ceil(credits_needed / 3);
    return {
      success: true,
      recommendations: [
        { course_code: "ELEC-301", relevance_score: 85, reasoning: "Aligns with career goals" },
        { course_code: "ELEC-302", relevance_score: 78, reasoning: "Complements major" }
      ],
      message: `Found ${numElectives} elective recommendations`,
    };
  },
});
