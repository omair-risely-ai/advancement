/**
 * Tool: get_student_advising_history
 *
 * Retrieves complete advising history including meeting notes, action items,
 * and early alerts for a student.
 */

import { tool } from 'ai';
import { z } from 'zod';
import type { AdvisingHistory } from '../../types';
import { getStudentById } from '../../shared/data-fetchers';

export async function getStudentAdvisingHistory(
  student_id: string
): Promise<AdvisingHistory | null> {
  const student = getStudentById(student_id);

  if (!student) {
    return null;
  }

  // Generate mock advising history based on student profile
  const history: AdvisingHistory = {
    student_id: student.student_id,
    meetings: generateMockMeetings(student),
    alerts: generateMockAlerts(student),
  };

  return history;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function generateMockMeetings(student: any): AdvisingHistory['meetings'] {
  const meetingCount = student.engagement_score > 70 ? 3 : 1;
  const meetings: AdvisingHistory['meetings'] = [];

  for (let i = 0; i < meetingCount; i++) {
    const daysAgo = 30 * (i + 1);
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);

    meetings.push({
      meeting_id: `MTG${i + 1}`,
      date: date.toISOString(),
      advisor: {
        staff_id: student.advisor_id,
        name: 'Academic Advisor',
        email: 'advisor@university.edu',
        role: 'Academic Advisor',
      },
      topics: ['Course selection', 'Academic progress', 'Career planning'],
      notes: `Met with ${student.name_first} to discuss academic progress and course planning.`,
      action_items: [
        {
          item: 'Register for Spring courses',
          due_date: new Date(date.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          status: i === 0 ? 'pending' : 'completed',
        },
      ],
    });
  }

  return meetings;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function generateMockAlerts(student: any): AdvisingHistory['alerts'] {
  const alerts: AdvisingHistory['alerts'] = [];

  if (student.risk_flags.length > 0) {
    student.risk_flags.slice(0, 3).forEach((flag: string, index: number) => {
      alerts.push({
        alert_id: `ALR${index + 1}`,
        created_date: new Date(Date.now() - (10 - index) * 24 * 60 * 60 * 1000).toISOString(),
        priority: student.cumulative_gpa < 2.0 ? 'critical' : 'high',
        description: getRiskFlagDescription(flag),
        status: index === 0 ? 'open' : 'in_progress',
      });
    });
  }

  return alerts;
}

function getRiskFlagDescription(flag: string): string {
  const descriptions: Record<string, string> = {
    low_gpa: 'Student GPA has fallen below 2.5',
    poor_engagement: 'Low engagement in LMS and class attendance',
    missing_assignments: 'Multiple missing assignments detected',
    probation: 'Student placed on academic probation',
    financial_hold: 'Financial hold preventing registration',
    delayed_graduation: 'Student is off track for expected graduation',
  };

  return descriptions[flag] || `Risk flag: ${flag}`;
}

export const getStudentAdvisingHistoryTool = tool({
  description:
    'Retrieve complete advising history for a student including past meetings, notes, action items, and early alerts. Essential for understanding previous interventions and ongoing issues.',
  inputSchema: z.object({
    student_id: z.string().describe('The unique student ID'),
  }),
  execute: async ({ student_id }) => {
    const history = await getStudentAdvisingHistory(student_id);

    if (!history) {
      return {
        success: false,
        error: `Student with ID ${student_id} not found`,
      };
    }

    return {
      success: true,
      data: history,
    };
  },
});
