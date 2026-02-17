/**
 * Tool: calculate_graduation_timeline
 *
 * Projects graduation timeline based on current progress, credit pace,
 * and remaining requirements. Identifies if student is on track.
 */

import { tool } from 'ai';
import { z } from 'zod';
import type { GraduationTimeline } from '../../types';
import { getStudentById } from '../../shared/data-fetchers';
import { calculateGraduationTimeline as calculateTimeline } from '../../shared/timeline-calculator';

export async function calculateGraduationTimelineForStudent(
  student_id: string
): Promise<GraduationTimeline | null> {
  const student = getStudentById(student_id);

  if (!student) {
    return null;
  }

  const degreeReqs = { total_credits: 120 };
  const timeline = calculateTimeline(student, degreeReqs);

  return timeline;
}

export const calculateGraduationTimelineTool = tool({
  description:
    'Calculate projected graduation timeline for a student based on current credit progress, pace, and remaining requirements. Shows if student is on track, how many semesters remain, and what blockers exist (failed prerequisites, course availability, credit pace).',
  inputSchema: z.object({
    student_id: z.string().describe('The unique student ID'),
  }),
  execute: async ({ student_id }) => {
    const timeline = await calculateGraduationTimelineForStudent(student_id);

    if (!timeline) {
      return {
        success: false,
        error: `Student with ID ${student_id} not found`,
      };
    }

    return {
      success: true,
      data: timeline,
    };
  },
});
