/**
 * Tool: check_credit_pace
 *
 * Checks if student is on pace for their class level by comparing
 * credits completed vs. expected credits.
 */

import { tool } from 'ai';
import { z } from 'zod';
import { getStudentById } from '../../shared/data-fetchers';
import { checkCreditPace as checkPace } from '../../shared/timeline-calculator';

export async function checkCreditPaceForStudent(student_id: string) {
  const student = getStudentById(student_id);

  if (!student) {
    return null;
  }

  const paceCheck = checkPace(student);

  return {
    student_id: student.student_id,
    class_level: student.class_level,
    ...paceCheck,
    recommendation: paceCheck.is_on_pace
      ? 'Student is on pace for expected graduation'
      : `Student needs ${paceCheck.deficit} additional credits to be on pace. Consider summer sessions or increased course load.`,
  };
}

export const checkCreditPaceTool = tool({
  description:
    'Check if student is on pace for their class level by comparing credits completed vs. expected credits. Identifies credit deficits and recommends recovery actions.',
  inputSchema: z.object({
    student_id: z.string().describe('The unique student ID'),
  }),
  execute: async ({ student_id }) => {
    const result = await checkCreditPaceForStudent(student_id);

    if (!result) {
      return {
        success: false,
        error: `Student with ID ${student_id} not found`,
      };
    }

    return {
      success: true,
      data: result,
    };
  },
});
