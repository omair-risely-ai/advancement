/**
 * Tool: search_student_by_name
 *
 * Searches for students by name (first name, last name, or full name).
 * Returns matching students with their basic profile information.
 *
 * Used by: All agents that need to look up students by name instead of ID
 */

import { tool } from 'ai';
import { z } from 'zod';
import { searchStudentsByName } from '../../shared/data-fetchers';

/**
 * Search result type for student search
 */
export interface StudentSearchResult {
  student_id: string;
  name_first: string;
  name_last: string;
  preferred_name?: string;
  email_primary: string;
  class_level: string;
  primary_major_id: string;
  cumulative_gpa: number;
  advisor_id: string;
  risk_flags: string[];
  student_status: string;
}

/**
 * Implementation function
 */
export async function searchStudentByName(
  searchTerm: string
): Promise<StudentSearchResult[]> {
  const students = searchStudentsByName(searchTerm);

  // Map to a simplified search result format
  return students.map((student) => ({
    student_id: student.student_id,
    name_first: student.name_first,
    name_last: student.name_last,
    preferred_name: student.preferred_name,
    email_primary: student.email_primary,
    class_level: student.class_level,
    primary_major_id: student.primary_major_id,
    cumulative_gpa: student.cumulative_gpa,
    advisor_id: student.advisor_id,
    risk_flags: student.risk_flags,
    student_status: student.student_status,
  }));
}

/**
 * AI SDK Tool Definition
 */
export const searchStudentByNameTool = tool({
  description:
    'Search for students by name. Use this when the user mentions a student by name (e.g., "Sarah Martinez", "Emily", "Rodriguez") instead of their student ID. Returns matching students with their basic profile information including student_id, which can then be used with other tools.',
  inputSchema: z.object({
    searchTerm: z
      .string()
      .describe(
        'The name to search for. Can be first name, last name, or full name (e.g., "Sarah", "Martinez", "Sarah Martinez")'
      ),
  }),
  execute: async (input) => {
    const results = await searchStudentByName(input.searchTerm);

    if (results.length === 0) {
      return {
        success: false,
        message: `No students found matching "${input.searchTerm}"`,
        results: [],
      };
    }

    return {
      success: true,
      message: `Found ${results.length} student(s) matching "${input.searchTerm}"`,
      results,
    };
  },
});
