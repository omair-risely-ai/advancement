import { tool } from "ai";
import { z } from "zod";
import type { InterventionProgress } from "../../types";
import { mockInterventionRecords, mockStudents } from "@/lib/mock-data";

export async function trackInterventionProgress(
  student_id: string
): Promise<InterventionProgress[]> {
  try {
    const student = mockStudents.find(s => s.student_id === student_id);
    if (!student) return [];

    const interventions = mockInterventionRecords.filter(
      i => i.student_id === student_id && i.status !== 'Cancelled'
    );

    const progressReports: InterventionProgress[] = interventions.map(intervention => {
      // Calculate engagement metrics
      const isEngaged = intervention.status === 'In Progress' || intervention.status === 'Completed';
      const sessionsScheduled = 4; // Mock - would come from actual scheduling data
      const sessionsAttended = intervention.status === 'No Show' ? 0 : 3; // Mock

      const current_status: InterventionProgress['current_status'] =
        intervention.status === 'Completed' ? 'completed' :
        intervention.status === 'No Show' ? 'not_engaged' :
        sessionsAttended >= sessionsScheduled * 0.8 ? 'engaged' :
        'partially_engaged';

      // Generate progress notes based on status
      const progress_notes: string[] = [];
      const next_steps: string[] = [];

      if (intervention.status === 'In Progress') {
        progress_notes.push('Student actively participating in intervention');
        progress_notes.push(`Attended ${sessionsAttended}/${sessionsScheduled} scheduled sessions`);

        if (intervention.outcome === 'Successful' || intervention.outcome === 'Ongoing') {
          progress_notes.push('Showing positive progress toward goals');
          next_steps.push('Continue current intervention plan');
          next_steps.push('Monitor metrics for sustained improvement');
        } else if (intervention.outcome === 'Partially Successful') {
          progress_notes.push('Some progress but additional support needed');
          next_steps.push('Adjust intervention strategy');
          next_steps.push('Consider additional resources or referrals');
        }
      } else if (intervention.status === 'Completed') {
        progress_notes.push('Intervention successfully completed');
        if (intervention.outcome_notes) {
          progress_notes.push(intervention.outcome_notes);
        }
        next_steps.push('Monitor student for sustained progress');
        next_steps.push('Schedule follow-up check-in in 30 days');
      } else if (intervention.status === 'No Show') {
        progress_notes.push('Student not engaging with intervention');
        next_steps.push('Attempt re-outreach via multiple channels');
        next_steps.push('Escalate to case manager if no response');
      } else if (intervention.status === 'Scheduled') {
        progress_notes.push('Intervention scheduled but not yet started');
        next_steps.push('Send reminder before first session');
        next_steps.push('Confirm student commitment');
      }

      return {
        intervention_id: intervention.intervention_id,
        student_id: intervention.student_id,
        start_date: intervention.initiated_at,
        current_status,
        sessions_scheduled: sessionsScheduled,
        sessions_attended: sessionsAttended,
        last_contact_date: intervention.completed_at || intervention.initiated_at,
        progress_notes,
        next_steps,
      };
    });

    return progressReports;
  } catch (error) {
    console.error("Error tracking intervention progress:", error);
    return [];
  }
}

export const trackInterventionProgressTool = tool({
  description: `Retrieves progress tracking for all active interventions for a student.
  Shows:
  - Engagement status (engaged, partially engaged, not engaged)
  - Session attendance metrics
  - Progress notes
  - Recommended next steps

  Use this to monitor intervention effectiveness and identify students who
  need follow-up or strategy adjustments.`,
  inputSchema: z.object({
    student_id: z.string().describe("The student's unique identifier"),
  }),
  execute: async ({ student_id }) => {
    const progressReports = await trackInterventionProgress(student_id);

    if (progressReports.length === 0) {
      return {
        success: true,
        count: 0,
        message: "No active interventions found for this student.",
        interventions: [],
      };
    }

    // Summarize engagement
    const engagementSummary = {
      engaged: progressReports.filter(p => p.current_status === 'engaged').length,
      partially_engaged: progressReports.filter(p => p.current_status === 'partially_engaged').length,
      not_engaged: progressReports.filter(p => p.current_status === 'not_engaged').length,
      completed: progressReports.filter(p => p.current_status === 'completed').length,
    };

    const totalAttendance = progressReports.reduce((sum, p) => sum + p.sessions_attended, 0);
    const totalScheduled = progressReports.reduce((sum, p) => sum + p.sessions_scheduled, 0);
    const attendanceRate = totalScheduled > 0 ? Math.round((totalAttendance / totalScheduled) * 100) : 0;

    return {
      success: true,
      count: progressReports.length,
      message: `Tracking ${progressReports.length} interventions. Overall attendance: ${attendanceRate}%.`,
      interventions: progressReports,
      summary: {
        engagement: engagementSummary,
        attendance_rate: attendanceRate,
        needs_attention: engagementSummary.not_engaged + engagementSummary.partially_engaged,
      },
    };
  },
});
