import { tool } from "ai";
import { z } from "zod";
import type { MajorFitAnalysis } from "../../types";
import { mockStudents, mockTranscriptRecords } from "@/lib/mock-data";

export async function analyzeMajorFit(student_id: string): Promise<MajorFitAnalysis | null> {
  try {
    const student = mockStudents.find(s => s.student_id === student_id);
    if (!student) return null;

    const transcript = mockTranscriptRecords.filter(t => t.student_id === student_id);

    // Calculate major-specific GPA (courses in major)
    const majorCourses = transcript.filter(t =>
      t.course_code.startsWith(student.primary_major_id.substring(0, 3).toUpperCase())
    );

    const majorGPA = majorCourses.length > 0
      ? majorCourses.reduce((sum, c) => sum + (c.grade_points || 0), 0) / majorCourses.length
      : student.cumulative_gpa;

    const coursesPassed = majorCourses.filter(c => (c.grade_points || 0) >= 2.0).length;
    const coursesFailed = majorCourses.filter(c => (c.grade_points || 0) < 2.0).length;

    // Calculate fit score (0-100)
    let fitScore = 50; // baseline

    // GPA component (40 points)
    if (majorGPA >= 3.5) fitScore += 40;
    else if (majorGPA >= 3.0) fitScore += 25;
    else if (majorGPA >= 2.5) fitScore += 10;
    else if (majorGPA < 2.0) fitScore -= 20;

    // Progression component (20 points)
    const expectedCredits = student.class_level === 'FR' ? 15 : student.class_level === 'SO' ? 45 : 75;
    const onTrack = student.credits_completed >= expectedCredits;
    if (onTrack) fitScore += 20;
    else fitScore -= 10;

    // Success rate component (20 points)
    const successRate = majorCourses.length > 0 ? coursesPassed / majorCourses.length : 1;
    if (successRate >= 0.9) fitScore += 20;
    else if (successRate >= 0.75) fitScore += 10;
    else if (successRate < 0.6) fitScore -= 15;

    // Engagement component (20 points) - based on overall GPA trend
    if (student.term_gpa > student.cumulative_gpa) fitScore += 10; // Improving
    else if (student.term_gpa < student.cumulative_gpa - 0.3) fitScore -= 10; // Declining

    fitScore = Math.max(0, Math.min(100, fitScore));

    // Generate strengths
    const strengths: string[] = [];
    if (majorGPA >= 3.0) strengths.push(`Strong GPA in major courses (${majorGPA.toFixed(2)})`);
    if (onTrack) strengths.push('On track with credit progression');
    if (successRate >= 0.85) strengths.push(`High success rate in major courses (${Math.round(successRate * 100)}%)`);
    if (student.term_gpa > student.cumulative_gpa) strengths.push('Recent GPA shows improvement trend');

    // Generate concerns
    const concerns: string[] = [];
    if (majorGPA < 2.5) concerns.push(`Low GPA in major courses (${majorGPA.toFixed(2)})`);
    if (coursesFailed > 0) concerns.push(`Failed ${coursesFailed} major course(s)`);
    if (!onTrack) concerns.push(`Behind on credit progression (${student.credits_completed}/${expectedCredits} expected)`);
    if (student.term_gpa < student.cumulative_gpa - 0.3) concerns.push('Recent GPA shows declining trend');

    // Suggest alternatives if fit is poor
    const alternatives: Array<{
      major: string;
      fit_score: number;
      reasoning: string;
      credits_transferable: number;
    }> = [];

    if (fitScore < 60) {
      // Suggest related but less intensive majors
      if (student.primary_major_id === 'Computer Science') {
        alternatives.push({
          major: 'Information Systems',
          fit_score: 75,
          reasoning: 'Similar content with less theory, more practical focus. Better fit for applied learners.',
          credits_transferable: Math.round(student.credits_completed * 0.7),
        });
        alternatives.push({
          major: 'Information Technology',
          fit_score: 70,
          reasoning: 'Focuses on technical skills without heavy programming requirements.',
          credits_transferable: Math.round(student.credits_completed * 0.6),
        });
      } else if (student.primary_major_id === 'Biology') {
        alternatives.push({
          major: 'Environmental Science',
          fit_score: 72,
          reasoning: 'Related field with more field work, less lab-intensive coursework.',
          credits_transferable: Math.round(student.credits_completed * 0.75),
        });
      } else if (student.primary_major_id === 'Engineering') {
        alternatives.push({
          major: 'Engineering Technology',
          fit_score: 70,
          reasoning: 'More hands-on, less theoretical mathematics required.',
          credits_transferable: Math.round(student.credits_completed * 0.65),
        });
      }
    }

    return {
      student_id,
      current_major: student.primary_major_id,
      fit_score: Math.round(fitScore),
      strengths,
      concerns,
      performance_in_major_courses: {
        major_gpa: parseFloat(majorGPA.toFixed(2)),
        overall_gpa: student.cumulative_gpa,
        courses_passed: coursesPassed,
        courses_failed: coursesFailed,
      },
      alternative_majors: alternatives,
    };
  } catch (error) {
    console.error("Error analyzing major fit:", error);
    return null;
  }
}

export const analyzeMajorFitTool = tool({
  description: `Analyzes how well a student is performing in their current major.
  Evaluates:
  - GPA in major courses vs overall GPA
  - Credit progression and on-track status
  - Course success/failure rates
  - GPA trends (improving or declining)

  Generates fit score (0-100) with strengths and concerns.
  Suggests alternative majors if current fit is poor (<60).

  Use this when student questions their major choice or shows academic struggle.`,
  inputSchema: z.object({
    student_id: z.string().describe("The student's unique identifier"),
  }),
  execute: async ({ student_id }) => {
    const analysis = await analyzeMajorFit(student_id);

    if (!analysis) {
      return { success: false, error: "Student not found" };
    }

    let message = `Major fit score: ${analysis.fit_score}/100. `;
    if (analysis.fit_score >= 70) {
      message += "Student performing well in current major.";
    } else if (analysis.fit_score >= 50) {
      message += "Moderate fit - some concerns to address.";
    } else {
      message += "Poor fit - consider exploring alternatives.";
    }

    return {
      success: true,
      ...analysis,
      message,
    };
  },
});
