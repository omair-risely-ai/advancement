/**
 * Tool: get_course_catalog
 *
 * Retrieves course catalog information including prerequisites, offerings,
 * and availability by term.
 */

import { tool } from 'ai';
import { z } from 'zod';
import type { CourseCatalog } from '../../types';

export async function getCourseCatalog(
  course_code?: string
): Promise<CourseCatalog[]> {
  // Mock course catalog data
  const catalog: CourseCatalog[] = [
    {
      course_id: 'CRS001',
      course_code: 'CS-101',
      course_name: 'Introduction to Computer Science',
      credits: 3,
      prerequisites: [],
      offered_terms: ['Fall', 'Spring'],
      is_fall_only: false,
      is_spring_only: false,
    },
    {
      course_id: 'CRS002',
      course_code: 'CS-201',
      course_name: 'Data Structures',
      credits: 3,
      prerequisites: ['CS-101'],
      offered_terms: ['Fall', 'Spring'],
      is_fall_only: false,
      is_spring_only: false,
    },
    {
      course_id: 'CRS003',
      course_code: 'CS-301',
      course_name: 'Algorithms',
      credits: 3,
      prerequisites: ['CS-201', 'MATH-201'],
      offered_terms: ['Fall'],
      is_fall_only: true,
      is_spring_only: false,
    },
    {
      course_id: 'CRS004',
      course_code: 'CS-410',
      course_name: 'Software Engineering',
      credits: 3,
      prerequisites: ['CS-301'],
      offered_terms: ['Spring'],
      is_fall_only: false,
      is_spring_only: true,
    },
    {
      course_id: 'CRS005',
      course_code: 'MATH-301',
      course_name: 'Calculus III',
      credits: 4,
      prerequisites: ['MATH-202'],
      offered_terms: ['Spring'],
      is_fall_only: false,
      is_spring_only: true,
    },
  ];

  if (course_code) {
    return catalog.filter((c) => c.course_code === course_code);
  }

  return catalog;
}

export const getCourseCatalogTool = tool({
  description:
    'Get course catalog information including prerequisites, corequisites, and term availability (Fall/Spring/Summer only). Essential for planning course sequences and identifying blockers.',
  inputSchema: z.object({
    course_code: z
      .string()
      .optional()
      .describe('Specific course code to look up (e.g., "CS-301"). If omitted, returns full catalog.'),
  }),
  execute: async ({ course_code }) => {
    const catalog = await getCourseCatalog(course_code);

    if (catalog.length === 0) {
      return {
        success: false,
        error: course_code
          ? `Course ${course_code} not found in catalog`
          : 'No courses found',
      };
    }

    return {
      success: true,
      data: catalog,
    };
  },
});
