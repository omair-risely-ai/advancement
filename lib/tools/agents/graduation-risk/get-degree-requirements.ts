/**
 * Tool: get_degree_requirements
 *
 * Retrieves degree requirements for a program including major, minor,
 * and general education requirements.
 */

import { tool } from 'ai';
import { z } from 'zod';
import type { DegreeRequirements } from '../../types';

export async function getDegreeRequirements(
  program_id: string,
  major_id: string,
  minor_id?: string
): Promise<DegreeRequirements> {
  // Mock degree requirements
  const requirements: DegreeRequirements = {
    program_id,
    major_id,
    minor_id,
    total_credits_required: 120,
    requirements: [
      {
        category: 'General Education',
        requirement_name: 'Core Curriculum',
        credits_required: 42,
        courses_that_satisfy: ['ENGL-101', 'ENGL-102', 'MATH-201', 'HIST-110'],
        is_completed: true,
      },
      {
        category: 'Major Requirements',
        requirement_name: 'Core Major Courses',
        credits_required: 45,
        courses_that_satisfy: ['CS-101', 'CS-201', 'CS-210', 'CS-220'],
        is_completed: false,
      },
      {
        category: 'Major Requirements',
        requirement_name: 'Advanced Major Courses',
        credits_required: 18,
        courses_that_satisfy: ['CS-410', 'CS-420', 'CS-425', 'CS-430'],
        is_completed: false,
      },
      {
        category: 'Electives',
        requirement_name: 'Free Electives',
        credits_required: 15,
        courses_that_satisfy: ['Any course'],
        is_completed: false,
      },
    ],
  };

  if (minor_id) {
    requirements.requirements.push({
      category: 'Minor Requirements',
      requirement_name: 'Minor Core Courses',
      credits_required: 18,
      courses_that_satisfy: ['MATH-301', 'MATH-302', 'STAT-301'],
      is_completed: false,
    });
  }

  return requirements;
}

export const getDegreeRequirementsTool = tool({
  description:
    'Get complete degree requirements for a program including major, minor, and general education requirements. Shows which requirements are completed and which remain.',
  inputSchema: z.object({
    program_id: z.string().describe('The program plan ID'),
    major_id: z.string().describe('The major ID'),
    minor_id: z.string().optional().describe('The minor ID (if applicable)'),
  }),
  execute: async ({ program_id, major_id, minor_id }) => {
    const requirements = await getDegreeRequirements(program_id, major_id, minor_id);

    return {
      success: true,
      data: requirements,
    };
  },
});
