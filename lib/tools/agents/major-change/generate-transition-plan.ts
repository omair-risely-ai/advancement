import { tool } from "ai";
import { z } from "zod";
import type { TransitionPlan } from "../../types";
import { calculateMajorChangeImpact } from "./calculate-major-change-impact";
import { mockStudents } from "@/lib/mock-data";

export async function generateTransitionPlan(
  student_id: string,
  proposed_major: string,
  include_summer: boolean = false
): Promise<TransitionPlan | null> {
  try {
    const student = mockStudents.find(s => s.student_id === student_id);
    if (!student) return null;

    const impact = await calculateMajorChangeImpact(student_id, proposed_major);
    if (!impact) return null;

    const plan_id = `TRANS-${student_id}-${Date.now()}`;
    const currentDate = new Date();
    const creditsPerSemester = include_summer ? 12 : 15; // Lighter load if using summer

    // Calculate number of semesters needed
    const remainingCredits = impact.financial_impact.new_credits_needed;
    const semestersNeeded = Math.ceil(remainingCredits / creditsPerSemester);

    // Generate semester-by-semester plan
    const semesters: TransitionPlan['semesters'] = [];
    let creditCounter = 0;
    const semesterDate = new Date(currentDate);
    semesterDate.setMonth(semesterDate.getMonth() + 4); // Start next semester

    const majorPrefix = proposed_major.substring(0, 3).toUpperCase();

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

      const remainingInPlan = remainingCredits - creditCounter;
      const semesterCredits = Math.min(creditsPerSemester, remainingInPlan);

      // Generate courses for this semester
      const courses: TransitionPlan['semesters'][0]['courses'] = [];

      // First semester - foundational courses
      if (i === 0) {
        courses.push({
          course_code: `${majorPrefix}-101`,
          course_name: `Introduction to ${proposed_major}`,
          credits: 3,
          satisfies: 'Major Core Requirements',
        });
        courses.push({
          course_code: `${majorPrefix}-150`,
          course_name: `${proposed_major} Methods`,
          credits: 3,
          satisfies: 'Major Core Requirements',
        });

        // Add gen eds if needed
        if (semesterCredits > 6) {
          courses.push({
            course_code: 'GEN-201',
            course_name: 'General Education Elective',
            credits: 3,
            satisfies: 'General Education',
          });
        }
        if (semesterCredits > 9) {
          courses.push({
            course_code: 'GEN-202',
            course_name: 'General Education Elective',
            credits: 3,
            satisfies: 'General Education',
          });
        }
        if (semesterCredits > 12) {
          courses.push({
            course_code: `${majorPrefix}-200`,
            course_name: `${proposed_major} Seminar`,
            credits: 3,
            satisfies: 'Major Elective',
          });
        }
      }
      // Middle semesters - major requirements
      else if (i < semestersNeeded - 1) {
        const courseNum = 200 + (i * 50);
        courses.push({
          course_code: `${majorPrefix}-${courseNum}`,
          course_name: `${proposed_major} Core ${i + 1}`,
          credits: 3,
          satisfies: 'Major Core Requirements',
        });
        courses.push({
          course_code: `${majorPrefix}-${courseNum + 10}`,
          course_name: `${proposed_major} Application ${i + 1}`,
          credits: 3,
          satisfies: 'Major Core Requirements',
        });
        courses.push({
          course_code: `${majorPrefix}-${courseNum + 20}`,
          course_name: `${proposed_major} Lab`,
          credits: 3,
          satisfies: 'Major Lab Requirement',
        });

        if (semesterCredits > 9) {
          courses.push({
            course_code: `${majorPrefix}-${courseNum + 30}`,
            course_name: `${proposed_major} Elective`,
            credits: 3,
            satisfies: 'Major Elective',
          });
        }
        if (semesterCredits > 12) {
          courses.push({
            course_code: 'ELEC-300',
            course_name: 'Free Elective',
            credits: 3,
            satisfies: 'Free Elective',
          });
        }
      }
      // Final semester - capstone and remaining requirements
      else {
        courses.push({
          course_code: `${majorPrefix}-499`,
          course_name: `${proposed_major} Capstone`,
          credits: 3,
          satisfies: 'Capstone Requirement',
        });

        if (semesterCredits > 3) {
          courses.push({
            course_code: `${majorPrefix}-490`,
            course_name: `${proposed_major} Senior Seminar`,
            credits: 3,
            satisfies: 'Major Requirements',
          });
        }
        if (semesterCredits > 6) {
          courses.push({
            course_code: 'ELEC-400',
            course_name: 'Free Elective',
            credits: 3,
            satisfies: 'Free Elective',
          });
        }
      }

      const totalCreds = courses.reduce((sum, c) => sum + c.credits, 0);

      semesters.push({
        term,
        year,
        courses,
        total_credits: totalCreds,
      });

      creditCounter += totalCreds;

      // Advance to next semester
      if (include_summer) {
        semesterDate.setMonth(semesterDate.getMonth() + 4);
      } else {
        semesterDate.setMonth(semesterDate.getMonth() + (term === 'Fall' ? 5 : 7));
      }
    }

    const graduationTerm = semesters[semesters.length - 1];
    const graduationSemester = `${graduationTerm.term} ${graduationTerm.year}`;

    const notes: string[] = [];
    notes.push(`Complete major change form by ${new Date().toISOString().split('T')[0]}`);
    notes.push('Meet with new major advisor within 2 weeks of approval');
    if (include_summer) {
      notes.push('Plan includes summer sessions to accelerate timeline');
    }
    notes.push('Prioritize major core courses before electives');
    notes.push('Check course prerequisites before each registration');
    if (impact.timeline_impact.additional_semesters > 0) {
      notes.push(`Update financial aid for additional ${impact.timeline_impact.additional_semesters} semester(s)`);
    }

    return {
      student_id,
      from_major: student.primary_major_id,
      to_major: proposed_major,
      semesters,
      graduation_term: graduationSemester,
      notes,
    };
  } catch (error) {
    console.error("Error generating transition plan:", error);
    return null;
  }
}

export const generateTransitionPlanTool = tool({
  description: `Creates detailed semester-by-semester transition plan for major change.
  Includes:
  - Specific courses for each semester
  - Credit loads and requirements satisfied
  - Sequencing of prerequisites
  - Graduation timeline
  - Action items and notes

  Can include summer sessions to accelerate timeline if requested.`,
  inputSchema: z.object({
    student_id: z.string().describe("The student's unique identifier"),
    proposed_major: z.string().describe("The major to transition to"),
    include_summer: z.boolean().optional().describe("Whether to include summer sessions to accelerate timeline (default: false)"),
  }),
  execute: async ({ student_id, proposed_major, include_summer = false }) => {
    const plan = await generateTransitionPlan(student_id, proposed_major, include_summer);

    if (!plan) {
      return { success: false, error: "Unable to generate transition plan" };
    }

    const message = `Transition plan created: ${plan.semesters.length} semesters to complete ${proposed_major}. Graduate ${plan.graduation_term}.`;

    return {
      success: true,
      semesters_count: plan.semesters.length,
      graduation_term: plan.graduation_term,
      message,
      plan,
    };
  },
});
