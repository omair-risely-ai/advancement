/**
 * Tool: get_advisor_caseload
 *
 * Retrieves complete list of students assigned to an advisor with basic
 * information and risk indicators.
 */

import { tool } from 'ai';
import { z } from 'zod';
import type { AdvisorCaseload } from '../../types';
import { getStudentsByAdvisor } from '../../shared/data-fetchers';
import { calculateRiskScore } from '../../shared/risk-calculator';

export async function getAdvisorCaseload(
  advisor_id: string
): Promise<AdvisorCaseload | null> {
  const students = getStudentsByAdvisor(advisor_id);

  if (students.length === 0) {
    return null;
  }

  // Calculate risk for each student
  const studentsWithRisk = students.map((student) => {
    const riskScore = calculateRiskScore(student);
    const daysSinceContact = calculateDaysSince(student.last_advisor_contact);

    return {
      student_id: student.student_id,
      name: `${student.name_first} ${student.name_last}`,
      class_level: student.class_level,
      major: student.primary_major_id,
      risk_level: riskScore.overall_risk_level,
      last_contact_date: student.last_advisor_contact,
      days_since_contact: daysSinceContact,
    };
  });

  // Sort by risk level (critical first)
  const riskOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  studentsWithRisk.sort((a, b) => {
    const aRisk = riskOrder[a.risk_level || 'low'];
    const bRisk = riskOrder[b.risk_level || 'low'];
    return aRisk - bRisk;
  });

  const caseload: AdvisorCaseload = {
    advisor_id,
    students: studentsWithRisk,
    total_students: students.length,
    at_risk_count: studentsWithRisk.filter(
      (s) => s.risk_level === 'high' || s.risk_level === 'critical'
    ).length,
    critical_count: studentsWithRisk.filter((s) => s.risk_level === 'critical')
      .length,
  };

  return caseload;
}

function calculateDaysSince(dateString: string): number {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

export const getAdvisorCaseloadTool = tool({
  description:
    'Get complete caseload for an advisor including all assigned students with risk levels and last contact dates. Essential for daily caseload monitoring and prioritizing interventions.',
  inputSchema: z.object({
    advisor_id: z.string().describe('The unique advisor/staff ID (e.g., ADV001)'),
  }),
  execute: async ({ advisor_id }) => {
    const caseload = await getAdvisorCaseload(advisor_id);

    if (!caseload) {
      return {
        success: false,
        error: `No students found for advisor ${advisor_id}`,
      };
    }

    return {
      success: true,
      data: caseload,
    };
  },
});
