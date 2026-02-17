/**
 * Tool: get_student_degree_status
 *
 * Retrieves degree completion status including requirements met,
 * in progress, and remaining.
 */

import { tool } from 'ai';
import { z } from 'zod';
import type { DegreeStatus } from '../../types';
import { getStudentById } from '../../shared/data-fetchers';

export async function getStudentDegreeStatus(
  student_id: string
): Promise<DegreeStatus | null> {
  const student = getStudentById(student_id);

  if (!student) {
    return null;
  }

  // Calculate degree completion based on credits
  const totalRequirements = 40; // Typical number of degree requirements
  const completionRate = student.credits_completed / 120; // Assuming 120 credit degree
  const completed = Math.floor(totalRequirements * completionRate);
  const inProgress = Math.min(5, totalRequirements - completed);
  const remaining = Math.max(0, totalRequirements - completed - inProgress);

  const status: DegreeStatus = {
    student_id: student.student_id,
    program_plan: student.primary_program_plan_id,
    major: student.primary_major_id,
    minor: student.primary_minor_id,
    total_requirements: totalRequirements,
    completed_requirements: completed,
    in_progress_requirements: inProgress,
    remaining_requirements: generateRemainingRequirements(student, remaining),
    on_track: student.credits_completed >= getExpectedCredits(student.class_level),
  };

  return status;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function generateRemainingRequirements(student: any, count: number) {
  const requirements = [];
  const categories = [
    'Core Curriculum',
    'Major Requirements',
    'General Education',
    'Electives',
    'Minor Requirements',
  ];

  for (let i = 0; i < Math.min(count, 5); i++) {
    requirements.push({
      category: categories[i % categories.length],
      requirement: `${categories[i % categories.length]} - Requirement ${i + 1}`,
      credits_needed: 3,
      courses_needed: [`COURSE-${300 + i}01`, `COURSE-${300 + i}02`],
    });
  }

  return requirements;
}

function getExpectedCredits(classLevel: string): number {
  switch (classLevel) {
    case 'FR':
      return 30;
    case 'SO':
      return 60;
    case 'JR':
      return 90;
    case 'SR':
      return 120;
    default:
      return 0;
  }
}

export const getStudentDegreeStatusTool = tool({
  description:
    'Get degree audit and completion status for a student including requirements completed, in progress, and remaining. Shows if student is on track for graduation.',
  inputSchema: z.object({
    student_id: z.string().describe('The unique student ID'),
  }),
  execute: async ({ student_id }) => {
    const status = await getStudentDegreeStatus(student_id);

    if (!status) {
      return {
        success: false,
        error: `Student with ID ${student_id} not found`,
      };
    }

    return {
      success: true,
      data: status,
    };
  },
});
