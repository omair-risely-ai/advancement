import { tool } from "ai";
import { z } from "zod";
import { mockStudentAlerts, mockStudents, mockEngagementSummaries } from "@/lib/mock-data";

export interface AlertCategorization {
  alert_id: string;
  original_type?: string;
  recommended_type: 'Academic' | 'Financial' | 'Attendance' | 'Engagement' | 'Wellness' | 'Behavioral';
  confidence_score: number; // 0-100
  reasoning: string;
  suggested_severity?: 'Critical' | 'High' | 'Medium' | 'Low';
  related_factors: string[];
}

/**
 * Categorizes an alert based on description and student context
 */
export async function categorizeAlert(alert_id: string): Promise<AlertCategorization | null> {
  try {
    // Find the alert
    const alert = mockStudentAlerts.find(a => a.alert_id === alert_id);
    if (!alert) {
      console.error(`Alert ${alert_id} not found`);
      return null;
    }

    // Get student context
    const student = mockStudents.find(s => s.student_id === alert.student_id);
    const engagement = mockEngagementSummaries.find(e => e.student_id === alert.student_id);

    // Analyze alert description for keywords
    const description = `${alert.title} ${alert.description}`.toLowerCase();

    // Category keywords
    const categoryKeywords = {
      Academic: ['failing', 'grade', 'gpa', 'course', 'midterm', 'exam', 'assignment', 'academic', 'probation', 'dismissal'],
      Financial: ['tuition', 'payment', 'financial aid', 'balance', 'hold', 'debt', 'loan', 'scholarship', 'work-study'],
      Attendance: ['absent', 'attendance', 'missing class', 'not attending', 'skipping', 'classes missed'],
      Engagement: ['login', 'lms', 'canvas', 'not participating', 'engagement', 'inactive', 'not responding'],
      Wellness: ['mental health', 'counseling', 'stress', 'anxiety', 'depression', 'crisis', 'wellness', 'health'],
      Behavioral: ['conduct', 'behavior', 'incident', 'violation', 'disruptive', 'academic integrity', 'plagiarism'],
    };

    // Score each category
    const categoryScores: { [key: string]: number } = {};
    let maxScore = 0;
    let recommendedType: AlertCategorization['recommended_type'] = alert.alert_type as AlertCategorization['recommended_type'];

    Object.entries(categoryKeywords).forEach(([category, keywords]) => {
      const score = keywords.filter(keyword => description.includes(keyword)).length;
      categoryScores[category] = score;
      if (score > maxScore) {
        maxScore = score;
        recommendedType = category as AlertCategorization['recommended_type'];
      }
    });

    // If no strong keyword match, use existing type
    if (maxScore === 0) {
      recommendedType = alert.alert_type as AlertCategorization['recommended_type'];
    }

    // Calculate confidence score (0-100)
    const totalKeywords = Object.values(categoryKeywords).flat().length;
    const matchedKeywords = Object.values(categoryScores).reduce((sum, score) => sum + score, 0);
    const confidence = Math.min(100, Math.round((matchedKeywords / 5) * 100)); // Normalize to 0-100

    // Identify related factors from student data
    const relatedFactors: string[] = [];

    if (student) {
      if (student.cumulative_gpa < 2.0) relatedFactors.push('Low GPA (< 2.0)');
      if (student.student_status === 'Probation') relatedFactors.push('Academic Probation');
      if (student.risk_flags.includes('low_gpa')) relatedFactors.push('Low GPA Risk Flag');
      if (student.risk_flags.includes('poor_attendance')) relatedFactors.push('Poor Attendance Flag');
    }

    if (engagement) {
      if (engagement.at_risk) relatedFactors.push('Engagement At-Risk');
      if (engagement.total_logins === 0) relatedFactors.push('No recent LMS logins');
    }

    // Generate reasoning
    let reasoning = `Based on analysis of alert description`;
    if (maxScore > 0) {
      reasoning += `, identified ${maxScore} ${recommendedType.toLowerCase()} keywords`;
    }
    if (relatedFactors.length > 0) {
      reasoning += `. Student also has ${relatedFactors.length} related risk factors`;
    }
    reasoning += '.';

    // Suggest severity adjustment if needed
    let suggestedSeverity: AlertCategorization['suggested_severity'] | undefined;

    if (relatedFactors.length >= 3 && alert.severity !== 'Critical') {
      suggestedSeverity = 'Critical'; // Multiple risk factors = escalate
    } else if (relatedFactors.length >= 2 && alert.severity === 'Low') {
      suggestedSeverity = 'High'; // Multiple factors + low severity = increase
    }

    return {
      alert_id,
      original_type: alert.alert_type,
      recommended_type: recommendedType,
      confidence_score: confidence,
      reasoning,
      suggested_severity: suggestedSeverity,
      related_factors: relatedFactors,
    };
  } catch (error) {
    console.error("Error categorizing alert:", error);
    return null;
  }
}

/**
 * AI SDK Tool Definition
 */
export const categorizeAlertTool = tool({
  description: `Analyzes an alert's content and student context to recommend proper categorization.
  Use this to:
  - Validate or correct alert category
  - Assess categorization confidence
  - Identify related risk factors
  - Suggest severity adjustments based on student data

  The tool analyzes alert description keywords and cross-references student academic,
  engagement, and risk data to provide intelligent categorization recommendations.`,
  inputSchema: z.object({
    alert_id: z.string().describe("The unique alert identifier to categorize"),
  }),
  execute: async ({ alert_id }) => {
    const categorization = await categorizeAlert(alert_id);

    if (!categorization) {
      return {
        success: false,
        error: `Alert ${alert_id} not found in the system.`,
      };
    }

    const typeChanged = categorization.original_type !== categorization.recommended_type;
    const severityChanged = categorization.suggested_severity && categorization.suggested_severity !== undefined;

    let message = `Alert categorized as ${categorization.recommended_type}`;
    if (typeChanged) {
      message += ` (changed from ${categorization.original_type})`;
    }
    message += `. Confidence: ${categorization.confidence_score}%`;

    return {
      success: true,
      ...categorization,
      message,
      recommendations: {
        update_category: typeChanged,
        update_severity: severityChanged,
        review_student: categorization.related_factors.length > 0,
      },
    };
  },
});
