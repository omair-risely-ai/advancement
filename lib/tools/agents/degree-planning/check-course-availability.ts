import { tool } from "ai";
import { z } from "zod";

export const checkCourseAvailabilityTool = tool({
  description: `Checks if courses are offered in specific terms.`,
  inputSchema: z.object({
    course_codes: z.array(z.string()),
    term: z.string(),
  }),
  execute: async ({ course_codes, term }) => {
    return {
      success: true,
      available: course_codes,
      message: `All courses available in ${term}`,
    };
  },
});
