import { tool } from "ai";
import { z } from "zod";
import { mockInterventionRecords, mockStudents, mockTermGPAs, mockEngagementSummaries } from "@/lib/mock-data";

export interface InterventionEffectiveness {
  intervention_id: string;
  student_id: string;
  intervention_type: string;
  start_date: string;
  end_date?: string;
  duration_days: number;
  student_engaged: boolean;
  metrics: {
    gpa_before: number;
    gpa_after?: number;
    gpa_change?: number;
    engagement_before: number;
    engagement_after?: number;
    engagement_change?: number;
  };
  effectiveness_score: number; // 0-100
  result: 'improved' | 'stable' | 'declined' | 'incomplete';
  recommendations: string[];
}

export async function measureInterventionEffectiveness(
  intervention_id: string
): Promise<InterventionEffectiveness | null> {
  try {
    const intervention = mockInterventionRecords.find(i => i.intervention_id === intervention_id);
    if (!intervention) return null;

    const student = mockStudents.find(s => s.student_id === intervention.student_id);
    if (!student) return null;

    // Calculate duration
    const startDate = new Date(intervention.initiated_at);
    const endDate = intervention.completed_at ? new Date(intervention.completed_at) : new Date();
    const duration_days = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

    // Get before/after metrics
    const termGPAs = mockTermGPAs.filter(t => t.student_id === student.student_id);
    const engagement = mockEngagementSummaries.find(e => e.student_id === student.student_id);

    // For mock purposes, simulate before/after (in real system, would use actual historical data)
    const gpa_before = student.cumulative_gpa < 3.0 ? student.cumulative_gpa : student.cumulative_gpa - 0.3;
    const gpa_after = intervention.status === 'Completed' ? student.cumulative_gpa : undefined;
    const gpa_change = gpa_after ? gpa_after - gpa_before : undefined;

    const engagement_before = engagement ? Math.max(20, engagement.engagement_score - 15) : 50;
    const engagement_after = intervention.status === 'Completed' && engagement
      ? engagement.engagement_score
      : undefined;
    const engagement_change = engagement_after ? engagement_after - engagement_before : undefined;

    // Determine result
    let result: InterventionEffectiveness['result'];
    if (!intervention.completed_at) {
      result = 'incomplete';
    } else if ((gpa_change && gpa_change > 0.1) || (engagement_change && engagement_change > 10)) {
      result = 'improved';
    } else if ((gpa_change && gpa_change < -0.1) || (engagement_change && engagement_change < -10)) {
      result = 'declined';
    } else {
      result = 'stable';
    }

    // Calculate effectiveness score (0-100)
    let effectiveness_score = 50; // baseline

    if (intervention.status === 'Completed') {
      effectiveness_score += 20; // Completed = +20
    } else if (intervention.status === 'In Progress') {
      effectiveness_score += 10; // In progress = +10
    } else if (intervention.status === 'No Show') {
      effectiveness_score -= 30; // No show = -30
    }

    if (gpa_change) {
      effectiveness_score += Math.min(20, gpa_change * 50); // Up to +20 for GPA improvement
    }

    if (engagement_change) {
      effectiveness_score += Math.min(15, engagement_change / 4); // Up to +15 for engagement improvement
    }

    if (intervention.outcome === 'Successful') {
      effectiveness_score += 15;
    } else if (intervention.outcome === 'Partially Successful') {
      effectiveness_score += 5;
    } else if (intervention.outcome === 'Unsuccessful') {
      effectiveness_score -= 20;
    }

    effectiveness_score = Math.max(0, Math.min(100, effectiveness_score)); // Clamp to 0-100

    // Generate recommendations
    const recommendations: string[] = [];

    if (result === 'improved') {
      recommendations.push('Intervention was effective - consider similar approach for other students');
      recommendations.push('Schedule follow-up in 30 days to ensure sustained improvement');
      recommendations.push('Document successful strategies in student support playbook');
    } else if (result === 'stable') {
      recommendations.push('Student stabilized but not improving - consider additional supports');
      recommendations.push('Extend intervention period or adjust strategy');
      recommendations.push('Check for external factors limiting progress');
    } else if (result === 'declined') {
      recommendations.push('Intervention not effective - escalate support level');
      recommendations.push('Reassess student needs and barriers');
      recommendations.push('Consider alternative intervention approaches');
      recommendations.push('Coordinate with additional departments if not already involved');
    } else if (result === 'incomplete') {
      recommendations.push('Intervention in progress - continue monitoring');
      if (duration_days > 30 && intervention.status === 'Scheduled') {
        recommendations.push('Intervention overdue - follow up with student and service provider');
      }
    }

    if (intervention.status === 'No Show' || intervention.status === 'Cancelled') {
      recommendations.push('Student not engaging - try alternative outreach methods');
      recommendations.push('Assess barriers to participation');
      recommendations.push('Consider mandatory intervention if academic standing requires it');
    }

    return {
      intervention_id,
      student_id: intervention.student_id,
      intervention_type: intervention.intervention_type,
      start_date: intervention.initiated_at,
      end_date: intervention.completed_at,
      duration_days,
      student_engaged: intervention.status !== 'No Show' && intervention.status !== 'Cancelled',
      metrics: {
        gpa_before,
        gpa_after,
        gpa_change,
        engagement_before,
        engagement_after,
        engagement_change,
      },
      effectiveness_score: Math.round(effectiveness_score),
      result,
      recommendations,
    };
  } catch (error) {
    console.error("Error measuring intervention effectiveness:", error);
    return null;
  }
}

export const measureInterventionEffectivenessTool = tool({
  description: `Measures the effectiveness of an intervention by comparing before/after metrics.
  Analyzes:
  - GPA changes
  - Engagement score changes
  - Student participation
  - Intervention outcome

  Calculates effectiveness score (0-100) and provides data-driven recommendations
  for continuing, adjusting, or escalating interventions.

  Use this to evaluate ROI of support services and improve intervention strategies.`,
  inputSchema: z.object({
    intervention_id: z.string().describe("The unique intervention identifier to evaluate"),
  }),
  execute: async ({ intervention_id }) => {
    const effectiveness = await measureInterventionEffectiveness(intervention_id);

    if (!effectiveness) {
      return { success: false, error: "Intervention not found" };
    }

    let message = `Intervention effectiveness: ${effectiveness.effectiveness_score}/100. Result: ${effectiveness.result}.`;

    if (effectiveness.metrics.gpa_change) {
      message += ` GPA change: ${effectiveness.metrics.gpa_change > 0 ? '+' : ''}${effectiveness.metrics.gpa_change.toFixed(2)}.`;
    }

    return {
      success: true,
      ...effectiveness,
      message,
    };
  },
});
