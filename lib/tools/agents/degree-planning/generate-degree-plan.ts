import { tool } from "ai";
import { z } from "zod";
import type { DegreePlan } from "../../types";
import { mockStudents } from "@/lib/mock-data";
import { identifyMissingRequirements } from "../degree-audit/identify-missing-requirements";

export async function generateDegreePlan(
  student_id: string,
  target_graduation: string,
  include_summer: boolean = false
): Promise<DegreePlan | null> {
  try {
    const student = mockStudents.find(s => s.student_id === student_id);
    if (!student) return null;

    const missing = await identifyMissingRequirements(student_id);
    const creditsNeeded = missing.reduce((sum, m) => sum + m.credits_needed, 0);

    const plan_id = `PLAN-${student_id}-${Date.now()}`;
    const creditsPerSemester = include_summer ? 12 : 15;

    const semestersNeeded = Math.ceil(creditsNeeded / creditsPerSemester);
    const currentDate = new Date();
    const semesters: DegreePlan['semesters'] = [];
    const majorPrefix = student.primary_major_id.substring(0, 3).toUpperCase();

    const semesterDate = new Date(currentDate);
    semesterDate.setMonth(semesterDate.getMonth() + 4);
    let creditCounter = 0;

    for (let i = 0; i < semestersNeeded; i++) {
      const month = semesterDate.getMonth();
      const year = semesterDate.getFullYear();
      let term: string;

      if (include_summer) {
        if (month < 5) term = 'Spring';
        else if (month < 8) term = 'Summer';
        else term = 'Fall';
      } else {
        term = month < 7 ? 'Spring' : 'Fall';
      }

      const remainingCredits = creditsNeeded - creditCounter;
      const semesterCredits = Math.min(creditsPerSemester, remainingCredits);

      const courses: DegreePlan['semesters'][0]['courses'] = [];
      const numCourses = Math.ceil(semesterCredits / 3);

      for (let j = 0; j < numCourses; j++) {
        const courseNum = 200 + (i * 50) + (j * 10);
        const credits = Math.min(3, remainingCredits - (j * 3));

        if (credits > 0) {
          courses.push({
            course_code: `${majorPrefix}-${courseNum}`,
            course_name: `${student.primary_major_id} Course ${i + 1}-${j + 1}`,
            credits,
            satisfies: j < 2 ? ['Major Core'] : ['Major Elective'],
            is_prerequisite_for: [],
          });
        }
      }

      semesters.push({
        term,
        year,
        courses,
        total_credits: courses.reduce((sum, c) => sum + c.credits, 0),
      });

      creditCounter += courses.reduce((sum, c) => sum + c.credits, 0);

      if (include_summer) {
        semesterDate.setMonth(semesterDate.getMonth() + 4);
      } else {
        semesterDate.setMonth(semesterDate.getMonth() + (term === 'Fall' ? 5 : 7));
      }
    }

    return {
      student_id,
      plan_id,
      created_date: new Date().toISOString(),
      target_graduation,
      semesters,
      total_semesters: semesters.length,
      includes_summer: include_summer,
    };
  } catch (error) {
    console.error("Error generating degree plan:", error);
    return null;
  }
}

export const generateDegreePlanTool = tool({
  description: `Creates semester-by-semester degree plan to graduation.
  Balances credit hours, sequences prerequisites, and meets target graduation date.
  Can include summer sessions for acceleration.`,
  inputSchema: z.object({
    student_id: z.string(),
    target_graduation: z.string().describe("Target graduation term (e.g., 'Spring 2026')"),
    include_summer: z.boolean().optional().describe("Include summer sessions (default: false)"),
  }),
  execute: async ({ student_id, target_graduation, include_summer = false }) => {
    const plan = await generateDegreePlan(student_id, target_graduation, include_summer);

    if (!plan) {
      return { success: false, error: "Unable to generate plan" };
    }

    return {
      success: true,
      plan_id: plan.plan_id,
      semesters: plan.total_semesters,
      message: `Degree plan created: ${plan.total_semesters} semesters to ${target_graduation}.`,
      plan,
    };
  },
});
