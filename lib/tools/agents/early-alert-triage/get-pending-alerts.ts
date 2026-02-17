import { tool } from "ai";
import { z } from "zod";
import { mockStudentAlerts } from "@/lib/mock-data";

export interface AlertSummary {
  alert_id: string;
  student_id: string;
  student_name?: string;
  alert_type: string;
  severity: string;
  title: string;
  description: string;
  created_at: string;
  days_open: number;
  assigned_to?: string;
  status: string;
}

/**
 * Retrieves all pending alerts for an advisor or department
 */
export async function getPendingAlerts(
  advisor_id?: string,
  severity_filter?: 'Critical' | 'High' | 'Medium' | 'Low',
  alert_type_filter?: string
): Promise<AlertSummary[]> {
  try {
    let alerts = mockStudentAlerts.filter(alert =>
      alert.status === 'Open' || alert.status === 'In Progress'
    );

    // Filter by advisor if provided
    if (advisor_id) {
      alerts = alerts.filter(alert =>
        alert.assigned_to_id === advisor_id || !alert.assigned_to_id // Include unassigned
      );
    }

    // Filter by severity if provided
    if (severity_filter) {
      alerts = alerts.filter(alert => alert.severity === severity_filter);
    }

    // Filter by alert type if provided
    if (alert_type_filter) {
      alerts = alerts.filter(alert => alert.alert_type === alert_type_filter);
    }

    // Sort by severity (Critical first), then by created date
    const severityOrder = { 'Critical': 0, 'High': 1, 'Medium': 2, 'Low': 3 };
    alerts.sort((a, b) => {
      const severityDiff = severityOrder[a.severity as keyof typeof severityOrder] -
                           severityOrder[b.severity as keyof typeof severityOrder];
      if (severityDiff !== 0) return severityDiff;

      // If same severity, sort by date (oldest first)
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    });

    // Transform to AlertSummary with calculated fields
    const alertSummaries: AlertSummary[] = alerts.map(alert => {
      const createdDate = new Date(alert.created_at);
      const now = new Date();
      const daysOpen = Math.floor((now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));

      return {
        alert_id: alert.alert_id,
        student_id: alert.student_id,
        alert_type: alert.alert_type,
        severity: alert.severity,
        title: alert.title,
        description: alert.description,
        created_at: alert.created_at,
        days_open: daysOpen,
        assigned_to: alert.assigned_to_name,
        status: alert.status,
      };
    });

    return alertSummaries;
  } catch (error) {
    console.error("Error retrieving pending alerts:", error);
    return [];
  }
}

/**
 * AI SDK Tool Definition
 */
export const getPendingAlertsTool = tool({
  description: `Retrieves all pending alerts (Open or In Progress status) for triage.
  Use this to:
  - View unresolved alerts requiring attention
  - Filter by advisor to see assigned caseload
  - Filter by severity to prioritize critical cases
  - Filter by alert type to handle specific categories

  Alerts are automatically sorted by severity (Critical first) and age (oldest first).
  Includes days_open field to identify stale alerts.`,
  inputSchema: z.object({
    advisor_id: z.string().optional().describe("Filter alerts assigned to this advisor (or unassigned). If omitted, returns all pending alerts."),
    severity_filter: z.enum(['Critical', 'High', 'Medium', 'Low']).optional().describe("Filter by severity level. If omitted, returns all severities."),
    alert_type_filter: z.string().optional().describe("Filter by alert type (e.g., 'Academic', 'Financial', 'Attendance', 'Engagement'). If omitted, returns all types."),
  }),
  execute: async ({ advisor_id, severity_filter, alert_type_filter }) => {
    const alerts = await getPendingAlerts(advisor_id, severity_filter, alert_type_filter);

    if (alerts.length === 0) {
      return {
        success: true,
        count: 0,
        message: "No pending alerts found matching the specified criteria.",
        alerts: [],
      };
    }

    // Summarize by severity
    const bySeverity = {
      Critical: alerts.filter(a => a.severity === 'Critical').length,
      High: alerts.filter(a => a.severity === 'High').length,
      Medium: alerts.filter(a => a.severity === 'Medium').length,
      Low: alerts.filter(a => a.severity === 'Low').length,
    };

    // Summarize by type
    const byType: { [key: string]: number } = {};
    alerts.forEach(alert => {
      byType[alert.alert_type] = (byType[alert.alert_type] || 0) + 1;
    });

    // Identify stale alerts (open > 7 days)
    const staleAlerts = alerts.filter(a => a.days_open > 7).length;

    return {
      success: true,
      count: alerts.length,
      message: `Found ${alerts.length} pending alerts. ${bySeverity.Critical} Critical, ${bySeverity.High} High priority.`,
      alerts: alerts.slice(0, 50), // Limit to 50 for performance
      summary: {
        by_severity: bySeverity,
        by_type: byType,
        stale_alerts: staleAlerts,
        oldest_alert_days: alerts.length > 0 ? Math.max(...alerts.map(a => a.days_open)) : 0,
      },
    };
  },
});
