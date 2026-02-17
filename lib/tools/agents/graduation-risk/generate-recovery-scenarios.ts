/**
 * Tool: generate_recovery_scenarios
 *
 * Generates alternative paths to graduation including summer sessions,
 * overload semesters, and timeline extensions with cost/workload analysis.
 */

import { tool } from 'ai';
import { z } from 'zod';
import type { RecoveryScenario } from '../../types';
import { getStudentById } from '../../shared/data-fetchers';
import {
  calculateGraduationTimeline,
  generateRecoveryScenarios as generateScenarios,
} from '../../shared/timeline-calculator';

export async function generateRecoveryScenariosForStudent(
  student_id: string
): Promise<RecoveryScenario[] | null> {
  const student = getStudentById(student_id);

  if (!student) {
    return null;
  }

  const timeline = calculateGraduationTimeline(student, { total_credits: 120 });
  const scenarios = generateScenarios(student, timeline);

  return scenarios;
}

export const generateRecoveryScenariosTool = tool({
  description:
    'Generate alternative recovery scenarios for students off-track for graduation. Shows different paths (summer sessions, overload semesters, timeline extension) with cost, workload, and feasibility analysis.',
  inputSchema: z.object({
    student_id: z.string().describe('The unique student ID'),
  }),
  execute: async ({ student_id }) => {
    const scenarios = await generateRecoveryScenariosForStudent(student_id);

    if (!scenarios) {
      return {
        success: false,
        error: `Student with ID ${student_id} not found`,
      };
    }

    return {
      success: true,
      data: {
        scenarios,
        count: scenarios.length,
      },
    };
  },
});
