import { tool } from "ai";
import { z } from "zod";
import type { MajorChangeImpact } from "../../types";
import { compareDegreeRequirements } from "./compare-degree-requirements";
import { mockStudents } from "@/lib/mock-data";

export async function calculateMajorChangeImpact(
  student_id: string,
  proposed_major: string
): Promise<MajorChangeImpact | null> {
  try {
    const student = mockStudents.find(s => s.student_id === student_id);
    if (!student) return null;

    // Get degree comparison
    const comparison = await compareDegreeRequirements(student_id, proposed_major);
    if (!comparison) return null;

    // Calculate timeline impact
    const creditsPerSemester = 15; // Standard full-time load
    const semestersRemaining = Math.ceil(comparison.current_requirements.remaining / creditsPerSemester);
    const additionalSemestersNeeded = Math.ceil(comparison.additional_credits_needed / creditsPerSemester);

    // Calculate graduation dates
    const currentDate = new Date();
    const currentGradDate = new Date(currentDate);
    currentGradDate.setMonth(currentGradDate.getMonth() + (semestersRemaining * 4));

    const newGradDate = new Date(currentDate);
    newGradDate.setMonth(newGradDate.getMonth() + ((semestersRemaining + additionalSemestersNeeded) * 4));

    // Format as YYYY-MM (semester)
    const formatSemester = (date: Date) => {
      const month = date.getMonth();
      const year = date.getFullYear();
      const semester = month < 6 ? 'Spring' : month < 9 ? 'Summer' : 'Fall';
      return `${semester} ${year}`;
    };

    // Calculate financial impact (estimate $500/credit + fees)
    const tuitionPerCredit = 500;
    const semesterFees = 1200;
    const additionalTuition = comparison.additional_credits_needed * tuitionPerCredit;
    const additionalFees = additionalSemestersNeeded * semesterFees;
    const totalAdditionalCost = additionalTuition + additionalFees;

    const lostCredits = comparison.courses_wasted.length * 3; // Estimate 3 credits per course

    // Determine academic impact - what needs to change
    const coursesToDrop: string[] = [];
    const coursesToAdd: string[] = [];
    const coursesToRetake: string[] = [];

    // Mock course changes (in real system, would analyze actual course requirements)
    if (student.primary_major_id === 'Computer Science' && proposed_major.toLowerCase().includes('information')) {
      coursesToDrop.push('CS-301 Data Structures', 'CS-401 Algorithms');
      coursesToAdd.push('IS-310 Database Management', 'IS-320 Systems Analysis');
    } else if (student.primary_major_id === 'Biology' && proposed_major.toLowerCase().includes('environmental')) {
      coursesToDrop.push('BIO-310 Molecular Biology');
      coursesToAdd.push('ENV-315 Environmental Policy', 'ENV-320 Field Methods');
    } else {
      // Generic changes
      coursesToAdd.push(`${proposed_major.substring(0, 3).toUpperCase()}-301 Core Course I`);
      coursesToAdd.push(`${proposed_major.substring(0, 3).toUpperCase()}-302 Core Course II`);
    }

    return {
      student_id,
      current_major: student.primary_major_id,
      proposed_major,
      timeline_impact: {
        current_graduation_date: formatSemester(currentGradDate),
        new_graduation_date: formatSemester(newGradDate),
        additional_semesters: additionalSemestersNeeded,
      },
      financial_impact: {
        additional_tuition_cost: totalAdditionalCost,
        lost_credits: lostCredits,
        new_credits_needed: comparison.additional_credits_needed,
      },
      academic_impact: {
        courses_to_drop: coursesToDrop,
        courses_to_add: coursesToAdd,
        courses_to_retake: coursesToRetake,
      },
    };
  } catch (error) {
    console.error("Error calculating major change impact:", error);
    return null;
  }
}

export const calculateMajorChangeImpactTool = tool({
  description: `Calculates comprehensive impact of changing majors including:
  - Timeline: How many extra semesters needed, new graduation date
  - Financial: Additional tuition costs, lost credits investment
  - Academic: Which courses to drop/add/retake

  Provides complete picture of major change consequences for informed decision-making.`,
  inputSchema: z.object({
    student_id: z.string().describe("The student's unique identifier"),
    proposed_major: z.string().describe("The major being considered"),
  }),
  execute: async ({ student_id, proposed_major }) => {
    const impact = await calculateMajorChangeImpact(student_id, proposed_major);

    if (!impact) {
      return { success: false, error: "Unable to calculate impact" };
    }

    let message = `Changing to ${proposed_major}: `;
    if (impact.timeline_impact.additional_semesters === 0) {
      message += "No delay in graduation. ";
    } else {
      message += `${impact.timeline_impact.additional_semesters} extra semester(s), graduate ${impact.timeline_impact.new_graduation_date}. `;
    }
    message += `Additional cost: $${impact.financial_impact.additional_tuition_cost.toLocaleString()}.`;

    return {
      success: true,
      ...impact,
      message,
    };
  },
});
