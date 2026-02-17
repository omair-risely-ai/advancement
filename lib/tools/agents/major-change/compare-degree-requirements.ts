import { tool } from "ai";
import { z } from "zod";
import { mockDegreeRequirements, mockStudents, mockTranscriptRecords } from "@/lib/mock-data";

export interface DegreeComparison {
  student_id: string;
  current_major: string;
  proposed_major: string;
  current_requirements: {
    total_credits: number;
    completed: number;
    in_progress: number;
    remaining: number;
  };
  proposed_requirements: {
    total_credits: number;
    completed_applicable: number;
    remaining: number;
  };
  overlapping_credits: number;
  additional_credits_needed: number;
  courses_that_transfer: string[];
  courses_wasted: string[];
}

export async function compareDegreeRequirements(
  student_id: string,
  proposed_major: string
): Promise<DegreeComparison | null> {
  try {
    const student = mockStudents.find(s => s.student_id === student_id);
    if (!student) return null;

    // Find degree requirements for both majors
    const currentDegree = mockDegreeRequirements.find(d =>
      d.major_name.toLowerCase() === student.primary_major_id.toLowerCase()
    );
    const proposedDegree = mockDegreeRequirements.find(d =>
      d.major_name.toLowerCase() === proposed_major.toLowerCase()
    );

    if (!currentDegree || !proposedDegree) {
      console.error("Degree requirements not found for one or both majors");
      return null;
    }

    // Get student's transcript
    const transcript = mockTranscriptRecords.filter(t => t.student_id === student_id);
    const completedCourses = transcript.filter(t => (t.grade_points || 0) >= 2.0);

    // Calculate current major progress
    const currentTotalCredits = currentDegree.total_credits_required;
    const completedCredits = student.credits_completed;
    const inProgressCredits = 15; // Mock - would calculate from current enrollment
    const remainingCurrentCredits = Math.max(0, currentTotalCredits - completedCredits);

    // Determine which completed courses apply to proposed major
    const coursesApplicableToProposed = completedCourses.filter(course => {
      // Check if course is in general education (applies to all majors)
      const isGenEd = course.course_code.startsWith('ENG') ||
                      course.course_code.startsWith('MATH') ||
                      course.course_code.startsWith('HIST') ||
                      course.course_code.startsWith('SCI') ||
                      course.course_code.includes('GEN');

      // Check if course is for proposed major
      const majorPrefix = proposed_major.substring(0, 3).toUpperCase();
      const isMajorCourse = course.course_code.startsWith(majorPrefix);

      return isGenEd || isMajorCourse;
    });

    const overlappingCredits = coursesApplicableToProposed.reduce(
      (sum, c) => sum + (c.credits || 3),
      0
    );

    // Calculate proposed major requirements
    const proposedTotalCredits = proposedDegree.total_credits_required;
    const remainingProposedCredits = proposedTotalCredits - overlappingCredits;
    const additionalCreditsNeeded = Math.max(0, remainingProposedCredits - remainingCurrentCredits);

    // Identify courses that transfer vs wasted
    const transferCourses = coursesApplicableToProposed.map(c =>
      `${c.course_code}: ${c.course_title}`
    );

    const wastedCourses = completedCourses
      .filter(c => !coursesApplicableToProposed.includes(c))
      .map(c => `${c.course_code}: ${c.course_title}`)
      .slice(0, 10); // Limit to 10 for display

    return {
      student_id,
      current_major: student.primary_major_id,
      proposed_major,
      current_requirements: {
        total_credits: currentTotalCredits,
        completed: completedCredits,
        in_progress: inProgressCredits,
        remaining: remainingCurrentCredits,
      },
      proposed_requirements: {
        total_credits: proposedTotalCredits,
        completed_applicable: overlappingCredits,
        remaining: remainingProposedCredits,
      },
      overlapping_credits: overlappingCredits,
      additional_credits_needed: additionalCreditsNeeded,
      courses_that_transfer: transferCourses,
      courses_wasted: wastedCourses,
    };
  } catch (error) {
    console.error("Error comparing degree requirements:", error);
    return null;
  }
}

export const compareDegreeRequirementsTool = tool({
  description: `Compares degree requirements between student's current major and a proposed major.
  Shows:
  - Total credits required for each major
  - How many completed credits transfer
  - Additional credits needed
  - Specific courses that transfer vs courses that won't count

  Essential for helping students understand the academic impact of changing majors.`,
  inputSchema: z.object({
    student_id: z.string().describe("The student's unique identifier"),
    proposed_major: z.string().describe("The major being considered (e.g., 'Information Systems', 'Psychology', 'Biology')"),
  }),
  execute: async ({ student_id, proposed_major }) => {
    const comparison = await compareDegreeRequirements(student_id, proposed_major);

    if (!comparison) {
      return { success: false, error: "Unable to compare requirements. Check that both majors exist." };
    }

    const transferRate = comparison.current_requirements.completed > 0
      ? Math.round((comparison.overlapping_credits / comparison.current_requirements.completed) * 100)
      : 0;

    let message = `${comparison.overlapping_credits} of ${comparison.current_requirements.completed} completed credits transfer (${transferRate}%). `;
    message += `Need ${comparison.additional_credits_needed} additional credits beyond current plan.`;

    return {
      success: true,
      ...comparison,
      transfer_rate: transferRate,
      message,
    };
  },
});
