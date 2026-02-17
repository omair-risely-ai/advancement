import { tool } from "ai";
import { z } from "zod";
import type { InterventionRecommendation } from "../../types";
import { calculateRiskScore } from "../../shared/risk-calculator";
import { mockStudents, mockEngagementSummaries } from "@/lib/mock-data";

export async function recommendIntervention(student_id: string): Promise<InterventionRecommendation | null> {
  try {
    const student = mockStudents.find(s => s.student_id === student_id);
    const engagement = mockEngagementSummaries.find(e => e.student_id === student_id);

    if (!student) return null;

    // Calculate days since login estimate based on total_logins (lower = more days)
    const estimatedDaysSinceLogin = engagement ? (engagement.total_logins === 0 ? 14 : 7 - Math.min(engagement.total_logins, 7)) : undefined;

    const riskScore = calculateRiskScore(student, undefined, engagement ? {
      days_since_login: estimatedDaysSinceLogin ?? 0,
      engagement_score: engagement.engagement_score
    } : undefined);

    let intervention_type: InterventionRecommendation['intervention_type'];
    let priority: InterventionRecommendation['priority'];
    let timeline: string;
    let rationale: string;
    let expected_outcome: string;

    // Determine intervention based on risk factors
    if (riskScore.overall_risk_level === 'critical') {
      if (student.cumulative_gpa < 2.0) {
        intervention_type = 'academic_coaching';
        priority = 'urgent';
        timeline = 'Begin immediately - daily sessions for 2 weeks';
        rationale = `Student has ${student.cumulative_gpa} GPA and is at risk of dismissal. Intensive academic coaching needed.`;
        expected_outcome = 'Improve GPA to above 2.0 probation threshold, establish sustainable study habits';
      } else if (engagement && estimatedDaysSinceLogin && estimatedDaysSinceLogin > 10) {
        intervention_type = 'counseling';
        priority = 'urgent';
        timeline = 'Contact within 24 hours - may need wellness check';
        rationale = `Student has not logged into LMS in ${estimatedDaysSinceLogin} days. May indicate personal crisis or withdrawal intent.`;
        expected_outcome = 'Assess student wellbeing, identify barriers to engagement, connect with appropriate support';
      } else {
        intervention_type = 'advising';
        priority = 'urgent';
        timeline = 'Schedule meeting within 48 hours';
        rationale = 'Multiple critical risk factors require comprehensive advising intervention.';
        expected_outcome = 'Create recovery plan, connect with resources, prevent withdrawal';
      }
    } else if (riskScore.overall_risk_level === 'high') {
      if (student.cumulative_gpa < 2.5 && student.cumulative_gpa >= 2.0) {
        intervention_type = 'tutoring';
        priority = 'high';
        timeline = '2-3 sessions per week starting this week';
        rationale = `GPA of ${student.cumulative_gpa} indicates academic struggle. Tutoring can prevent probation.`;
        expected_outcome = 'Improve course performance, raise GPA above 2.5';
      } else {
        intervention_type = 'advising';
        priority = 'high';
        timeline = 'Schedule within 5 business days';
        rationale = 'Student showing concerning trends that need early intervention.';
        expected_outcome = 'Address emerging issues before they escalate';
      }
    } else if (riskScore.overall_risk_level === 'medium') {
      intervention_type = 'mentoring';
      priority = 'medium';
      timeline = 'Connect within 2 weeks';
      rationale = 'Student could benefit from peer mentoring or additional support.';
      expected_outcome = 'Provide proactive support, prevent issues from developing';
    } else {
      intervention_type = 'advising';
      priority = 'low';
      timeline = 'Regular scheduled advising appointment';
      rationale = 'Student on track - routine advising sufficient.';
      expected_outcome = 'Maintain progress, support goal achievement';
    }

    // Check for financial barriers
    if (student.risk_flags.includes('financial_hold')) {
      intervention_type = 'financial_aid';
      priority = 'urgent';
      timeline = 'Immediate referral';
      rationale = 'Financial hold will block registration and may force withdrawal.';
      expected_outcome = 'Resolve financial hold, ensure student can continue enrollment';
    }

    return {
      student_id,
      intervention_type,
      priority,
      timeline,
      rationale,
      expected_outcome,
    };
  } catch (error) {
    console.error("Error recommending intervention:", error);
    return null;
  }
}

export const recommendInterventionTool = tool({
  description: `Analyzes student risk profile and recommends appropriate intervention type and urgency.
  Uses comprehensive risk assessment to determine:
  - Type of intervention needed (tutoring, counseling, advising, etc.)
  - Priority level (urgent, high, medium, low)
  - Timeline for action
  - Expected outcomes

  Use this to triage students and determine what support services to deploy.`,
  inputSchema: z.object({
    student_id: z.string().describe("The student's unique identifier"),
  }),
  execute: async ({ student_id }) => {
    const recommendation = await recommendIntervention(student_id);

    if (!recommendation) {
      return { success: false, error: "Student not found" };
    }

    return {
      success: true,
      ...recommendation,
      message: `Recommended ${recommendation.intervention_type} intervention with ${recommendation.priority} priority.`,
    };
  },
});
