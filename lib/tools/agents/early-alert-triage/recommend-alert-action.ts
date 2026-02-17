import { tool } from "ai";
import { z } from "zod";
import { mockStudentAlerts } from "@/lib/mock-data";

export interface AlertActionRecommendation {
  alert_id: string;
  action: string;
  priority: 'urgent' | 'high' | 'medium' | 'low';
  timeline: string;
  rationale: string;
  suggested_assignee?: string;
  additional_steps: string[];
}

/**
 * Recommends appropriate action for an alert based on type and severity
 */
export async function recommendAlertAction(alert_id: string): Promise<AlertActionRecommendation | null> {
  try {
    const alert = mockStudentAlerts.find(a => a.alert_id === alert_id);
    if (!alert) {
      console.error(`Alert ${alert_id} not found`);
      return null;
    }

    let action = "";
    let priority: AlertActionRecommendation['priority'] = 'medium';
    let timeline = "";
    let rationale = "";
    const additionalSteps: string[] = [];

    // Determine priority based on severity
    if (alert.severity === 'Critical') {
      priority = 'urgent';
    } else if (alert.severity === 'High') {
      priority = 'high';
    } else if (alert.severity === 'Medium') {
      priority = 'medium';
    } else {
      priority = 'low';
    }

    // Determine action based on alert type and severity
    switch (alert.alert_type) {
      case 'Academic':
        if (alert.severity === 'Critical' || alert.description.toLowerCase().includes('failing')) {
          action = "Schedule immediate academic intervention meeting";
          timeline = "Within 24-48 hours";
          rationale = "Student is failing courses and at risk of academic dismissal. Immediate support needed.";
          additionalSteps.push(
            "Connect student with tutoring services",
            "Discuss drop/withdrawal options if necessary",
            "Create academic recovery plan",
            "Schedule weekly check-ins for remainder of semester"
          );
        } else if (alert.severity === 'High') {
          action = "Schedule academic advising appointment";
          timeline = "Within 3-5 business days";
          rationale = "Student showing academic concerns that need proactive intervention.";
          additionalSteps.push(
            "Review current course performance",
            "Identify specific struggling areas",
            "Recommend appropriate resources (SI, tutoring, study groups)"
          );
        } else {
          action = "Send email reminder about academic resources";
          timeline = "Within 1 week";
          rationale = "Minor academic concern - monitor and provide resources.";
          additionalSteps.push("Follow up in 2 weeks", "Monitor grade changes");
        }
        break;

      case 'Financial':
        if (alert.severity === 'Critical') {
          action = "Immediate referral to Financial Aid office";
          timeline = "Same day";
          rationale = "Financial hold may block registration or result in withdrawal. Urgent resolution needed.";
          additionalSteps.push(
            "Check for emergency aid eligibility",
            "Discuss payment plan options",
            "Connect with student employment if applicable",
            "Review scholarship opportunities"
          );
        } else {
          action = "Send Financial Aid resources and contact information";
          timeline = "Within 2-3 business days";
          rationale = "Financial concern requires support but not immediately blocking.";
          additionalSteps.push(
            "Schedule Financial Aid appointment",
            "Review FAFSA completion status"
          );
        }
        break;

      case 'Attendance':
        if (alert.severity === 'Critical' || alert.description.toLowerCase().includes('consecutive')) {
          action = "Contact student immediately via phone/email";
          timeline = "Same day";
          rationale = "Extended absence may indicate emergency, health issue, or withdrawal risk.";
          additionalSteps.push(
            "Verify student wellbeing and safety",
            "Coordinate with professor on makeup work",
            "Assess if medical documentation needed",
            "Connect with Dean of Students if no response"
          );
        } else {
          action = "Send attendance concern notification";
          timeline = "Within 2 business days";
          rationale = "Attendance pattern affecting academic performance.";
          additionalSteps.push("Discuss barriers to attendance", "Review course policies");
        }
        break;

      case 'Engagement':
        if (alert.severity === 'Critical') {
          action = "Multi-channel outreach (email, phone, text)";
          timeline = "Within 24 hours";
          rationale = "Student has disengaged completely - risk of silent withdrawal.";
          additionalSteps.push(
            "Flag for academic advisor follow-up",
            "Check if student is on campus (housing, meal plan activity)",
            "Coordinate with professor for wellness check",
            "Escalate to Dean of Students if unreachable"
          );
        } else {
          action = "Send engagement reminder with check-in invitation";
          timeline = "Within 3 business days";
          rationale = "Declining engagement - early intervention can prevent escalation.";
          additionalSteps.push("Monitor LMS activity", "Offer virtual check-in option");
        }
        break;

      case 'Wellness':
        if (alert.severity === 'Critical') {
          action = "Immediate referral to Counseling Services";
          timeline = "Same day - walk-in or emergency appointment";
          rationale = "Mental health crisis or serious wellbeing concern requires immediate professional support.";
          additionalSteps.push(
            "Coordinate with Counseling Center for urgent appointment",
            "Provide crisis hotline numbers",
            "If safety concern, contact Campus Police/Dean of Students",
            "Follow up within 24 hours to confirm connection"
          );
        } else {
          action = "Send Counseling Services information and schedule check-in";
          timeline = "Within 1-2 business days";
          rationale = "Student expressing stress or wellbeing concerns.";
          additionalSteps.push(
            "Share wellness resources",
            "Offer to assist with Counseling Services referral",
            "Check in weekly"
          );
        }
        break;

      case 'Behavioral':
        action = "Referral to Dean of Students office";
        timeline = alert.severity === 'Critical' ? "Immediate" : "Within 1 business day";
        rationale = "Behavioral concerns require institutional conduct process.";
        additionalSteps.push(
          "Document incident details",
          "Coordinate with faculty if classroom-related",
          "Ensure student is aware of student conduct process"
        );
        break;

      default:
        action = "Review alert and assign to appropriate advisor";
        timeline = "Within 3 business days";
        rationale = "General alert requires advisor review for appropriate action.";
    }

    // Add days_open urgency if alert is stale
    const daysOpen = Math.floor((Date.now() - new Date(alert.created_at).getTime()) / (1000 * 60 * 60 * 24));
    if (daysOpen > 7 && priority !== 'urgent') {
      priority = 'high';
      rationale += ` Alert has been open for ${daysOpen} days - needs escalation.`;
    }

    return {
      alert_id,
      action,
      priority,
      timeline,
      rationale,
      suggested_assignee: alert.assigned_to_name || "Primary Academic Advisor",
      additional_steps: additionalSteps,
    };
  } catch (error) {
    console.error("Error recommending alert action:", error);
    return null;
  }
}

/**
 * AI SDK Tool Definition
 */
export const recommendAlertActionTool = tool({
  description: `Recommends specific action steps for an alert based on type, severity, and context.
  Use this to:
  - Determine appropriate intervention for each alert
  - Establish timeline urgency (same day, 24hrs, 3 days, etc.)
  - Identify next steps and resources
  - Suggest appropriate assignee or referral

  Provides actionable recommendations with rationale for advisors to triage alerts efficiently.`,
  inputSchema: z.object({
    alert_id: z.string().describe("The unique alert identifier to analyze"),
  }),
  execute: async ({ alert_id }) => {
    const recommendation = await recommendAlertAction(alert_id);

    if (!recommendation) {
      return {
        success: false,
        error: `Alert ${alert_id} not found in the system.`,
      };
    }

    return {
      success: true,
      ...recommendation,
      message: `Recommended action: ${recommendation.action}. Priority: ${recommendation.priority}. Timeline: ${recommendation.timeline}.`,
    };
  },
});
