/**
 * Risk Calculator Utilities
 *
 * Shared utilities for calculating student risk scores across multiple agents.
 */

import type { RiskScore } from '../types';
import type { StudentProfile } from '@/lib/mock-data/students';

/**
 * Calculate comprehensive risk score for a student
 *
 * Risk factors include:
 * - Academic performance (GPA, failing courses)
 * - Engagement (attendance, LMS activity)
 * - Financial (holds, outstanding balance)
 * - Progression (credits on pace, major changes)
 */
export function calculateRiskScore(
  student: StudentProfile,
  courseData?: {
    failing_count: number;
    missing_assignments: number;
    attendance_rate: number;
  },
  engagementData?: {
    days_since_login: number;
    engagement_score: number;
  }
): RiskScore {
  const riskFactors: RiskScore['risk_factors'] = [];
  let riskScore = 0;

  // Academic Performance Risk (40 points max)
  if (student.cumulative_gpa < 2.0) {
    riskFactors.push({
      factor: 'low_gpa',
      severity: 'critical',
      description: `GPA of ${student.cumulative_gpa} is below 2.0`,
      detected_date: new Date().toISOString(),
    });
    riskScore += 25;
  } else if (student.cumulative_gpa < 2.5) {
    riskFactors.push({
      factor: 'low_gpa',
      severity: 'high',
      description: `GPA of ${student.cumulative_gpa} is below 2.5`,
      detected_date: new Date().toISOString(),
    });
    riskScore += 15;
  }

  if (courseData && courseData.failing_count > 0) {
    riskFactors.push({
      factor: 'failing_courses',
      severity: courseData.failing_count >= 2 ? 'critical' : 'high',
      description: `Failing ${courseData.failing_count} course(s)`,
      detected_date: new Date().toISOString(),
    });
    riskScore += courseData.failing_count * 10;
  }

  // Engagement Risk (30 points max)
  if (student.engagement_score < 30) {
    riskFactors.push({
      factor: 'poor_engagement',
      severity: 'critical',
      description: `Engagement score of ${student.engagement_score} is critically low`,
      detected_date: new Date().toISOString(),
    });
    riskScore += 20;
  } else if (student.engagement_score < 50) {
    riskFactors.push({
      factor: 'low_engagement',
      severity: 'high',
      description: `Engagement score of ${student.engagement_score} is below average`,
      detected_date: new Date().toISOString(),
    });
    riskScore += 10;
  }

  if (courseData && courseData.attendance_rate < 70) {
    riskFactors.push({
      factor: 'poor_attendance',
      severity: 'high',
      description: `Attendance rate of ${courseData.attendance_rate}% is concerning`,
      detected_date: new Date().toISOString(),
    });
    riskScore += 10;
  }

  // Progression Risk (20 points max)
  if (student.student_status === 'Probation') {
    riskFactors.push({
      factor: 'probation',
      severity: 'critical',
      description: 'Student is on academic probation',
      detected_date: new Date().toISOString(),
    });
    riskScore += 20;
  }

  if (student.risk_flags.includes('delayed_graduation')) {
    riskFactors.push({
      factor: 'delayed_graduation',
      severity: 'medium',
      description: 'Student is behind expected graduation timeline',
      detected_date: new Date().toISOString(),
    });
    riskScore += 10;
  }

  // Financial Risk (10 points max)
  if (student.risk_flags.includes('financial_hold')) {
    riskFactors.push({
      factor: 'financial_hold',
      severity: 'high',
      description: 'Student has financial hold on account',
      detected_date: new Date().toISOString(),
    });
    riskScore += 10;
  }

  // Determine overall risk level
  let overall_risk_level: RiskScore['overall_risk_level'];
  if (riskScore >= 60) {
    overall_risk_level = 'critical';
  } else if (riskScore >= 40) {
    overall_risk_level = 'high';
  } else if (riskScore >= 20) {
    overall_risk_level = 'medium';
  } else {
    overall_risk_level = 'low';
  }

  // Generate recommended actions
  const recommended_actions = generateRecommendedActions(riskFactors);

  return {
    student_id: student.student_id,
    overall_risk_level,
    risk_score: Math.min(riskScore, 100),
    risk_factors: riskFactors,
    recommended_actions,
  };
}

/**
 * Generate recommended interventions based on risk factors
 */
function generateRecommendedActions(
  riskFactors: RiskScore['risk_factors']
): string[] {
  const actions: string[] = [];

  const factorTypes = riskFactors.map((f) => f.factor);

  if (factorTypes.includes('low_gpa') || factorTypes.includes('failing_courses')) {
    actions.push('Schedule urgent advising meeting');
    actions.push('Refer to Academic Success Center for tutoring');
  }

  if (factorTypes.includes('poor_attendance') || factorTypes.includes('poor_engagement')) {
    actions.push('Send outreach email to check on student wellbeing');
    actions.push('Consider referral to counseling services');
  }

  if (factorTypes.includes('probation')) {
    actions.push('Develop academic recovery plan');
    actions.push('Weekly check-ins for remainder of semester');
  }

  if (factorTypes.includes('financial_hold')) {
    actions.push('Refer to Financial Aid office');
    actions.push('Explore emergency fund options');
  }

  if (factorTypes.includes('delayed_graduation')) {
    actions.push('Review graduation timeline and create recovery plan');
    actions.push('Explore summer session options');
  }

  return actions;
}

/**
 * Calculate risk severity based on numeric thresholds
 */
export function getRiskSeverity(
  score: number
): 'critical' | 'high' | 'medium' | 'low' {
  if (score >= 80) return 'critical';
  if (score >= 60) return 'high';
  if (score >= 40) return 'medium';
  return 'low';
}
