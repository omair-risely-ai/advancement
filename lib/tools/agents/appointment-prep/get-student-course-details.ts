/**
 * Tool: get_student_course_details
 *
 * Retrieves current course details including grades, assignment completion,
 * and engagement metrics from actual enrollment data.
 */

import { tool } from 'ai';
import { z } from 'zod';
import type { CourseDetails } from '../../types';
import { getStudentById, getStudentCourseData, getStudentLMSData } from '../../shared/data-fetchers';

export async function getStudentCourseDetails(
  student_id: string,
  term?: string
): Promise<CourseDetails | null> {
  const student = getStudentById(student_id);

  if (!student) {
    return null;
  }

  const courses = getStudentCourseData(student_id);
  const lmsData = getStudentLMSData(student_id);
  const currentTerm = term || getCurrentTerm();

  return {
    student_id: student.student_id,
    term: currentTerm,
    courses: courses.map((c) => ({
      course_id: c.enrollment_id,
      course_code: c.course_code,
      course_name: c.course_name,
      instructor: c.instructor_id,
      current_grade: c.current_grade,
      assignment_completion_rate: c.assignment_completion_rate,
      attendance_rate: c.attendance_rate,
      last_login: c.last_submission_date || student.last_login_at,
      engagement_score: lmsData?.overall_engagement_score || student.engagement_score,
    })),
  };
}

function getCurrentTerm(): string {
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();

  if (month >= 8) return `Fall ${year}`;
  if (month >= 5) return `Summer ${year}`;
  return `Spring ${year}`;
}

export const getStudentCourseDetailsTool = tool({
  description:
    'Get current course enrollment details including grades, assignment completion rates, attendance, and LMS engagement metrics for a student.',
  inputSchema: z.object({
    student_id: z.string().describe('The unique student ID'),
    term: z
      .string()
      .optional()
      .describe('Academic term (e.g., "Fall 2024"). Defaults to current term.'),
  }),
  execute: async ({ student_id, term }) => {
    const details = await getStudentCourseDetails(student_id, term);

    if (!details) {
      return {
        success: false,
        error: `Student with ID ${student_id} not found`,
      };
    }

    return {
      success: true,
      data: details,
    };
  },
});
