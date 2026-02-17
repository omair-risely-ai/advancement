import { tool } from "ai";
import { z } from "zod";

/**
 * Schedules a follow-up appointment or reminder based on meeting outcomes
 */
export async function scheduleFollowUp(
  student_id: string,
  advisor_id: string,
  follow_up_type: 'meeting' | 'reminder' | 'check-in' | 'urgent',
  days_from_now?: number,
  reason?: string
): Promise<{
  follow_up_id: string;
  student_id: string;
  advisor_id: string;
  scheduled_date: string;
  follow_up_type: string;
  reason?: string;
  notification_sent: boolean;
} | null> {
  try {
    // Calculate follow-up date
    const followUpDate = new Date();

    // Default days based on follow-up type
    let defaultDays = 14; // Default 2 weeks
    switch (follow_up_type) {
      case 'urgent':
        defaultDays = 3; // 3 days for urgent
        break;
      case 'reminder':
        defaultDays = 7; // 1 week for reminders
        break;
      case 'check-in':
        defaultDays = 10; // 10 days for check-ins
        break;
      case 'meeting':
        defaultDays = 14; // 2 weeks for meetings
        break;
    }

    const daysToAdd = days_from_now !== undefined ? days_from_now : defaultDays;
    followUpDate.setDate(followUpDate.getDate() + daysToAdd);

    // Generate follow-up ID
    const timestamp = Date.now();
    const follow_up_id = `FUP-${student_id}-${timestamp}`;

    const followUp = {
      follow_up_id,
      student_id,
      advisor_id,
      scheduled_date: followUpDate.toISOString(),
      follow_up_type,
      reason: reason || `Scheduled ${follow_up_type} based on recent meeting`,
      notification_sent: true, // In real system, would send email/SMS
    };

    // In a real system, this would:
    // 1. Create calendar event
    // 2. Send email notification to student
    // 3. Add reminder to advisor's calendar
    // 4. Update student record with scheduled follow-up

    console.log(`Follow-up scheduled: ${follow_up_id} for ${followUpDate.toISOString().split('T')[0]}`);

    return followUp;
  } catch (error) {
    console.error("Error scheduling follow-up:", error);
    return null;
  }
}

/**
 * AI SDK Tool Definition
 */
export const scheduleFollowUpTool = tool({
  description: `Schedules a follow-up appointment or reminder with a student.
  Use this after a meeting to:
  - Schedule next advising appointment
  - Set reminder for action item due dates
  - Create check-in for at-risk students
  - Schedule urgent follow-up for critical situations

  The tool automatically calculates appropriate timeframes based on follow-up type:
  - Urgent: 3 days
  - Reminder: 7 days
  - Check-in: 10 days
  - Meeting: 14 days

  You can override with custom days_from_now if needed.`,
  inputSchema: z.object({
    student_id: z.string().describe("The student's unique identifier"),
    advisor_id: z.string().describe("The advisor's unique identifier"),
    follow_up_type: z.enum(['meeting', 'reminder', 'check-in', 'urgent']).describe(`Type of follow-up:
    - meeting: Full advising appointment
    - reminder: Quick reminder about action items
    - check-in: Brief progress check
    - urgent: Immediate follow-up needed`),
    days_from_now: z.number().optional().describe("Number of days from today to schedule follow-up (optional - defaults based on type)"),
    reason: z.string().optional().describe("Reason for follow-up (e.g., 'Review midterm grades', 'Check on tutoring progress', 'Discuss major change')"),
  }),
  execute: async ({ student_id, advisor_id, follow_up_type, days_from_now, reason }) => {
    const followUp = await scheduleFollowUp(student_id, advisor_id, follow_up_type, days_from_now, reason);

    if (!followUp) {
      return {
        success: false,
        error: "Failed to schedule follow-up. Please verify student and advisor IDs.",
      };
    }

    return {
      success: true,
      follow_up_id: followUp.follow_up_id,
      scheduled_date: followUp.scheduled_date.split('T')[0],
      follow_up_type: followUp.follow_up_type,
      message: `${follow_up_type.charAt(0).toUpperCase() + follow_up_type.slice(1)} scheduled for ${followUp.scheduled_date.split('T')[0]}. Student and advisor will receive notifications.`,
      details: followUp,
    };
  },
});
