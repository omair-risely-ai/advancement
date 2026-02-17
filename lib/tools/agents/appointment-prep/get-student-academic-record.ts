/**
 * Tool: get_student_academic_record
 *
 * Retrieves comprehensive academic record for a student including transcript,
 * GPA, credits, academic standing, and enrollment status.
 *
 * Used by: AppointmentPrepAgent, CaseloadMonitorAgent, GraduationRiskAnalyzer, etc.
 */

import { tool } from 'ai';
import { z } from 'zod';
import type { AcademicRecord } from '../../types';
import { getStudentById } from '../../shared/data-fetchers';

/**
 * Implementation function
 */
export async function getStudentAcademicRecord(
  student_id: string
): Promise<AcademicRecord | null> {
  // Fetch student from mock data
  const student = getStudentById(student_id);

  if (!student) {
    return null;
  }

  // Map student profile to academic record
  const academicRecord: AcademicRecord = {
    student_id: student.student_id,
    cumulative_gpa: student.cumulative_gpa,
    term_gpa: student.term_gpa,
    credits_completed: student.credits_completed,
    credits_remaining: student.credits_remaining,
    academic_standing:
      student.student_status === 'Probation'
        ? 'Probation'
        : student.cumulative_gpa < 2.0
          ? 'Warning'
          : 'Good Standing',
    enrollment_status: student.student_status as AcademicRecord['enrollment_status'],
    class_level: student.class_level,
    program_level: student.program_level,
    anticipated_grad_term: student.anticipated_grad_term,
  };

  return academicRecord;
}

/**
 * AI SDK Tool Definition
 */
export const getStudentAcademicRecordTool = tool({
  description:
    'Retrieve comprehensive academic record for a student including transcript, GPA, credits earned, academic standing, and enrollment status. Use this to get a complete picture of student academic performance.',
  inputSchema: z.object({
    student_id: z
      .string()
      .describe('The unique student ID (e.g., STU001, STU002)'),
  }),
  execute: async (input) => {
    const record = await getStudentAcademicRecord(input.student_id);

    if (!record) {
      return {
        success: false,
        error: `Student with ID ${input.student_id} not found`,
      };
    }

    return {
      success: true,
      data: record,
    };
  },
});
