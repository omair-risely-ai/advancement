/**
 * Tool: get_student_lms_engagement
 *
 * Retrieves LMS engagement metrics including login frequency, assignment
 * completion, and time on platform from actual mock data.
 */

import { tool } from 'ai';
import { z } from 'zod';
import type { LMSEngagement } from '../../types';
import { getStudentById, getStudentLMSData, getStudentCourseData } from '../../shared/data-fetchers';

export async function getStudentLMSEngagement(
  student_id: string,
  term?: string
): Promise<LMSEngagement | null> {
  const student = getStudentById(student_id);

  if (!student) {
    return null;
  }

  const lmsData = getStudentLMSData(student_id);
  const courses = getStudentCourseData(student_id);
  const currentTerm = term || getCurrentTerm();

  const engagement: LMSEngagement = {
    student_id: student.student_id,
    term: currentTerm,
    overall_engagement_score: lmsData?.overall_engagement_score || student.engagement_score,
    last_login: lmsData?.last_login || student.last_login_at,
    days_since_login: lmsData?.days_since_login || 0,
    course_engagement: courses.map((course) => ({
      course_id: course.enrollment_id,
      course_code: course.course_code,
      logins_per_week: lmsData?.total_logins || Math.max(1, Math.floor(student.engagement_score / 20)),
      assignments_on_time: course.assignments_completed,
      assignments_late: 0, // Would need more detailed data
      assignments_missing: course.assignments_total - course.assignments_completed,
      discussion_posts: lmsData?.discussions_posted || 0,
      time_on_platform_hours: lmsData?.total_time_hours || Math.floor(student.engagement_score / 10),
    })),
  };

  return engagement;
}

function getCurrentTerm(): string {
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();

  if (month >= 8) return `Fall ${year}`;
  if (month >= 5) return `Summer ${year}`;
  return `Spring ${year}`;
}

export const getStudentLMSEngagementTool = tool({
  description:
    'Get Learning Management System (LMS) engagement data for a student including login frequency, assignment completion rates, discussion participation, and time on platform. Critical for detecting disengagement early.',
  inputSchema: z.object({
    student_id: z.string().describe('The unique student ID'),
    term: z
      .string()
      .optional()
      .describe('Academic term (e.g., "Fall 2024"). Defaults to current term.'),
  }),
  execute: async ({ student_id, term }) => {
    const engagement = await getStudentLMSEngagement(student_id, term);

    if (!engagement) {
      return {
        success: false,
        error: `Student with ID ${student_id} not found`,
      };
    }

    return {
      success: true,
      data: engagement,
    };
  },
});
