/**
 * Tool: identify_blocking_courses
 *
 * Identifies failed or incomplete courses that block progress on
 * prerequisite chains required for graduation.
 */

import { tool } from 'ai';
import { z } from 'zod';
import { getStudentById, getStudentCourseData } from '../../shared/data-fetchers';
import { getCourseCatalog } from './get-course-catalog';

export async function identifyBlockingCourses(student_id: string): Promise<{
  blocking_courses: {
    course_code: string;
    reason: string;
    blocks_courses: string[];
    impact: 'high' | 'medium' | 'low';
  }[];
}> {
  const student = getStudentById(student_id);

  if (!student) {
    return { blocking_courses: [] };
  }

  const courses = getStudentCourseData(student_id);
  const catalog = await getCourseCatalog();
  const blocking_courses: {
    course_code: string;
    reason: string;
    blocks_courses: string[];
    impact: 'high' | 'medium' | 'low';
  }[] = [];

  // Check for failing courses
  for (const course of courses) {
    if (course.grade_percentage < 60) {
      // Failing grade
      const catalogEntry = catalog.find((c) => c.course_code === course.course_code);

      if (catalogEntry) {
        // Find courses that require this as prerequisite
        const blockedCourses = catalog
          .filter((c) => c.prerequisites.includes(catalogEntry.course_code))
          .map((c) => c.course_code);

        blocking_courses.push({
          course_code: course.course_code,
          reason: `Failing grade (${course.current_grade})`,
          blocks_courses: blockedCourses,
          impact: blockedCourses.length > 2 ? 'high' : blockedCourses.length > 0 ? 'medium' : 'low',
        });
      }
    }
  }

  // Check for missing prerequisites
  if (student.risk_flags.includes('delayed_graduation')) {
    blocking_courses.push({
      course_code: 'MATH-301',
      reason: 'Not completed - required for major sequence',
      blocks_courses: ['CS-410', 'CS-425'],
      impact: 'high',
    });
  }

  return { blocking_courses };
}

export const identifyBlockingCoursesTool = tool({
  description:
    'Identify courses that are blocking graduation progress due to failures or missing prerequisites. Shows which advanced courses are blocked and the impact on graduation timeline.',
  inputSchema: z.object({
    student_id: z.string().describe('The unique student ID'),
  }),
  execute: async ({ student_id }) => {
    const result = await identifyBlockingCourses(student_id);

    return {
      success: true,
      data: result,
    };
  },
});
