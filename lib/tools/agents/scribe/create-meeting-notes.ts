import { tool } from "ai";
import { z } from "zod";
import type { MeetingNotes } from "../../types";
import { mockMeetingNotes, mockStudents, mockAdvisors } from "@/lib/mock-data";

/**
 * Creates structured meeting notes for an advising session
 */
export async function createMeetingNotes(
  student_id: string,
  advisor_id: string,
  topics: string[],
  summary: string,
  action_items: Array<{
    item: string;
    assignee: 'student' | 'advisor' | 'other';
    due_date?: string;
    priority: 'high' | 'medium' | 'low';
  }>
): Promise<MeetingNotes | null> {
  try {
    // Validate student and advisor exist
    const student = mockStudents.find(s => s.student_id === student_id);
    const advisor = mockAdvisors.find(a => a.faculty_id === advisor_id);

    if (!student || !advisor) {
      console.error("Student or advisor not found");
      return null;
    }

    // Generate meeting ID
    const meeting_id = `MTG${String(mockMeetingNotes.length + 1).padStart(3, '0')}`;
    const currentDate = new Date().toISOString();

    // Determine next follow-up date (default 2 weeks out)
    const hasUrgentActions = action_items.some(item => item.priority === 'high');
    const followUpDate = new Date();
    followUpDate.setDate(followUpDate.getDate() + (hasUrgentActions ? 7 : 14));

    const meetingNotes: MeetingNotes = {
      meeting_id,
      student_id,
      advisor_id,
      date: currentDate,
      topics,
      summary,
      action_items: action_items.map(item => ({
        item: item.item,
        assignee: item.assignee,
        due_date: item.due_date,
        priority: item.priority,
        status: 'pending' as const
      })),
      next_steps: `Follow up on ${action_items.length} action items. Next meeting scheduled for ${followUpDate.toISOString().split('T')[0]}.`,
      follow_up_date: followUpDate.toISOString(),
    };

    // In a real system, this would save to database
    // For now, we'll just return the created notes
    console.log(`Meeting notes created: ${meeting_id}`);

    return meetingNotes;
  } catch (error) {
    console.error("Error creating meeting notes:", error);
    return null;
  }
}

/**
 * AI SDK Tool Definition
 */
export const createMeetingNotesTool = tool({
  description: `Creates structured meeting notes for an advising session.
  Use this after completing a meeting with a student to document:
  - Topics discussed
  - Meeting summary
  - Action items with assignees and due dates
  - Follow-up requirements

  The tool automatically generates a meeting ID, sets timestamps, and schedules
  follow-up based on action item priorities.`,
  inputSchema: z.object({
    student_id: z.string().describe("The student's unique identifier"),
    advisor_id: z.string().describe("The advisor's unique identifier"),
    topics: z.array(z.string()).describe("List of topics discussed in the meeting (e.g., ['Academic Performance', 'Course Selection', 'Career Planning'])"),
    summary: z.string().describe("A brief summary of the meeting (1-3 sentences capturing key points and outcomes)"),
    action_items: z.array(
      z.object({
        item: z.string().describe("Description of the action item"),
        assignee: z.enum(['student', 'advisor', 'other']).describe("Who is responsible for this action"),
        due_date: z.string().optional().describe("Due date in YYYY-MM-DD format (optional)"),
        priority: z.enum(['high', 'medium', 'low']).describe("Priority level of this action item"),
      })
    ).describe("List of action items with assignees, due dates, and priorities"),
  }),
  execute: async ({ student_id, advisor_id, topics, summary, action_items }) => {
    const notes = await createMeetingNotes(student_id, advisor_id, topics, summary, action_items);

    if (!notes) {
      return {
        success: false,
        error: "Failed to create meeting notes. Please verify student and advisor IDs.",
      };
    }

    return {
      success: true,
      meeting_id: notes.meeting_id,
      meeting_date: notes.date,
      action_items_count: notes.action_items.length,
      follow_up_date: notes.follow_up_date,
      message: `Meeting notes created successfully. ${notes.action_items.length} action items documented. Follow-up scheduled for ${notes.follow_up_date?.split('T')[0]}.`,
      notes,
    };
  },
});
