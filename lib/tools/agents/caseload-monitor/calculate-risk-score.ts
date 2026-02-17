/**
 * Tool: calculate_risk_score
 *
 * Calculates comprehensive risk score for a student based on academic
 * performance, engagement, and other factors from actual mock data.
 */

import { tool } from 'ai';
import { z } from 'zod';
import type { RiskScore } from '../../types';
import { getStudentById, getStudentCourseData, getStudentLMSData } from '../../shared/data-fetchers';
import { calculateRiskScore as calculateRisk } from '../../shared/risk-calculator';

export async function calculateRiskScoreForStudent(
  student_id: string
): Promise<RiskScore | null> {
  const student = getStudentById(student_id);

  if (!student) {
    return null;
  }

  // Get course and engagement data from actual mock data
  const courses = getStudentCourseData(student_id);
  const lmsData = getStudentLMSData(student_id);

  // Count failing courses (grade < 60%)
  const failingCount = courses.filter((c) => {
    const grade = c.grade_percentage || 0;
    return grade < 60;
  }).length;

  // Calculate average attendance
  const avgAttendance = courses.length > 0
    ? courses.reduce((sum, c) => sum + (c.attendance_rate || 0), 0) / courses.length
    : student.engagement_score;

  // Prepare course data for risk calculation
  const courseData = {
    failing_count: failingCount,
    missing_assignments: courses.reduce((sum, c) => sum + (c.assignments_total - c.assignments_completed), 0),
    attendance_rate: avgAttendance,
  };

  const engagementData = {
    days_since_login: lmsData?.days_since_login || 0,
    engagement_score: lmsData?.overall_engagement_score || student.engagement_score,
  };

  // Calculate comprehensive risk score
  const riskScore = calculateRisk(student, courseData, engagementData);

  return riskScore;
}

export const calculateRiskScoreTool = tool({
  description:
    'Calculate comprehensive risk score for a student based on academic performance (GPA, failing courses), engagement (attendance, LMS activity), and other factors. Returns risk level (critical/high/medium/low), specific risk factors, and recommended interventions.',
  inputSchema: z.object({
    student_id: z.string().describe('The unique student ID'),
  }),
  execute: async ({ student_id }) => {
    const riskScore = await calculateRiskScoreForStudent(student_id);

    if (!riskScore) {
      return {
        success: false,
        error: `Student with ID ${student_id} not found`,
      };
    }

    return {
      success: true,
      data: riskScore,
    };
  },
});
