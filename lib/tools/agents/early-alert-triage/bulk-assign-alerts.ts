import { tool } from "ai";
import { z } from "zod";
import { mockStudentAlerts, mockAdvisors, mockAdvisorCaseloads } from "@/lib/mock-data";

export interface BulkAssignmentResult {
  total_alerts: number;
  assigned: number;
  failed: number;
  assignments: Array<{
    alert_id: string;
    student_id: string;
    assigned_to: string;
    assigned_to_name: string;
    reason: string;
  }>;
  unassigned: Array<{
    alert_id: string;
    student_id: string;
    reason: string;
  }>;
}

/**
 * Bulk assigns alerts to advisors based on criteria (caseload, specialty, availability)
 */
export async function bulkAssignAlerts(
  alert_ids: string[],
  assignment_strategy: 'caseload' | 'specialty' | 'equal_distribution' | 'manual',
  manual_advisor_id?: string
): Promise<BulkAssignmentResult> {
  try {
    const result: BulkAssignmentResult = {
      total_alerts: alert_ids.length,
      assigned: 0,
      failed: 0,
      assignments: [],
      unassigned: [],
    };

    // Get alerts to assign
    const alertsToAssign = mockStudentAlerts.filter(alert =>
      alert_ids.includes(alert.alert_id) && !alert.assigned_to_id
    );

    if (assignment_strategy === 'manual' && manual_advisor_id) {
      // Manual assignment - assign all to specified advisor
      const advisor = mockAdvisors.find(a => a.faculty_id === manual_advisor_id);

      if (!advisor) {
        result.failed = alertsToAssign.length;
        alertsToAssign.forEach(alert => {
          result.unassigned.push({
            alert_id: alert.alert_id,
            student_id: alert.student_id,
            reason: `Advisor ${manual_advisor_id} not found`,
          });
        });
        return result;
      }

      alertsToAssign.forEach(alert => {
        result.assigned++;
        result.assignments.push({
          alert_id: alert.alert_id,
          student_id: alert.student_id,
          assigned_to: advisor.faculty_id,
          assigned_to_name: `${advisor.name_first} ${advisor.name_last}`,
          reason: 'Manual assignment',
        });
      });

      return result;
    }

    if (assignment_strategy === 'caseload') {
      // Assign to student's primary advisor
      alertsToAssign.forEach(alert => {
        const caseload = mockAdvisorCaseloads.find(
          c => c.student_id === alert.student_id && c.primary_advisor
        );

        if (caseload) {
          const advisor = mockAdvisors.find(a => a.faculty_id === caseload.advisor_id);

          if (advisor) {
            result.assigned++;
            result.assignments.push({
              alert_id: alert.alert_id,
              student_id: alert.student_id,
              assigned_to: advisor.faculty_id,
              assigned_to_name: `${advisor.name_first} ${advisor.name_last}`,
              reason: 'Assigned to primary academic advisor',
            });
          } else {
            result.failed++;
            result.unassigned.push({
              alert_id: alert.alert_id,
              student_id: alert.student_id,
              reason: 'Primary advisor not found',
            });
          }
        } else {
          result.failed++;
          result.unassigned.push({
            alert_id: alert.alert_id,
            student_id: alert.student_id,
            reason: 'No primary advisor assigned',
          });
        }
      });

      return result;
    }

    if (assignment_strategy === 'specialty') {
      // Assign based on alert type specialty
      const specialtyMap: { [key: string]: string[] } = {
        'Financial': mockAdvisors.filter(a => a.specializations?.some(s => s.toLowerCase().includes('financial'))).map(a => a.faculty_id),
        'Wellness': mockAdvisors.filter(a => a.department_name === 'Student Affairs' || a.specializations?.some(s => s.toLowerCase().includes('wellness'))).map(a => a.faculty_id),
        'Academic': mockAdvisors.filter(a => a.department_name === 'Academic Affairs').map(a => a.faculty_id),
      };

      alertsToAssign.forEach(alert => {
        const specialists = specialtyMap[alert.alert_type] || [];

        if (specialists.length > 0) {
          // Assign to first available specialist (in real system, would check workload)
          const advisorId = specialists[0];
          const advisor = mockAdvisors.find(a => a.faculty_id === advisorId);

          if (advisor) {
            result.assigned++;
            result.assignments.push({
              alert_id: alert.alert_id,
              student_id: alert.student_id,
              assigned_to: advisor.faculty_id,
              assigned_to_name: `${advisor.name_first} ${advisor.name_last}`,
              reason: `${alert.alert_type} specialist`,
            });
          } else {
            result.failed++;
            result.unassigned.push({
              alert_id: alert.alert_id,
              student_id: alert.student_id,
              reason: 'Specialist advisor not found',
            });
          }
        } else {
          // No specialist available - assign to primary advisor
          const caseload = mockAdvisorCaseloads.find(
            c => c.student_id === alert.student_id && c.primary_advisor
          );

          if (caseload) {
            const advisor = mockAdvisors.find(a => a.faculty_id === caseload.advisor_id);

            if (advisor) {
              result.assigned++;
              result.assignments.push({
                alert_id: alert.alert_id,
                student_id: alert.student_id,
                assigned_to: advisor.faculty_id,
                assigned_to_name: `${advisor.name_first} ${advisor.name_last}`,
                reason: 'No specialist available - assigned to primary advisor',
              });
            } else {
              result.failed++;
              result.unassigned.push({
                alert_id: alert.alert_id,
                student_id: alert.student_id,
                reason: 'No specialist or primary advisor found',
              });
            }
          }
        }
      });

      return result;
    }

    if (assignment_strategy === 'equal_distribution') {
      // Distribute evenly across active advisors
      const activeAdvisors = mockAdvisors.filter(a => a.active_status === true);

      if (activeAdvisors.length === 0) {
        result.failed = alertsToAssign.length;
        alertsToAssign.forEach(alert => {
          result.unassigned.push({
            alert_id: alert.alert_id,
            student_id: alert.student_id,
            reason: 'No active advisors available',
          });
        });
        return result;
      }

      alertsToAssign.forEach((alert, index) => {
        // Round-robin assignment
        const advisor = activeAdvisors[index % activeAdvisors.length];

        result.assigned++;
        result.assignments.push({
          alert_id: alert.alert_id,
          student_id: alert.student_id,
          assigned_to: advisor.faculty_id,
          assigned_to_name: `${advisor.name_first} ${advisor.name_last}`,
          reason: 'Equal distribution across active advisors',
        });
      });

      return result;
    }

    // Default - shouldn't reach here
    result.failed = alertsToAssign.length;
    return result;
  } catch (error) {
    console.error("Error bulk assigning alerts:", error);
    return {
      total_alerts: alert_ids.length,
      assigned: 0,
      failed: alert_ids.length,
      assignments: [],
      unassigned: alert_ids.map(id => ({
        alert_id: id,
        student_id: 'unknown',
        reason: 'System error during assignment',
      })),
    };
  }
}

/**
 * AI SDK Tool Definition
 */
export const bulkAssignAlertsTool = tool({
  description: `Assigns multiple alerts to advisors at once using different strategies:

  - caseload: Assign each alert to the student's primary academic advisor
  - specialty: Assign based on alert type (Financial alerts → Financial Aid advisors, etc.)
  - equal_distribution: Distribute evenly across all active advisors
  - manual: Assign all alerts to a specific advisor (requires manual_advisor_id)

  Use this to efficiently triage large volumes of alerts and ensure appropriate
  advisor assignment. Returns detailed results including successful assignments
  and any failures with reasons.`,
  inputSchema: z.object({
    alert_ids: z.array(z.string()).describe("Array of alert IDs to assign"),
    assignment_strategy: z.enum(['caseload', 'specialty', 'equal_distribution', 'manual']).describe(`Assignment strategy:
    - caseload: Assign to primary advisor
    - specialty: Match alert type to advisor specialty
    - equal_distribution: Round-robin across active advisors
    - manual: Assign all to specific advisor`),
    manual_advisor_id: z.string().optional().describe("Required if assignment_strategy is 'manual'. Advisor ID to assign all alerts to."),
  }),
  execute: async ({ alert_ids, assignment_strategy, manual_advisor_id }) => {
    if (assignment_strategy === 'manual' && !manual_advisor_id) {
      return {
        success: false,
        error: "manual_advisor_id is required when using 'manual' assignment strategy.",
      };
    }

    const result = await bulkAssignAlerts(alert_ids, assignment_strategy, manual_advisor_id);

    const successRate = result.total_alerts > 0
      ? Math.round((result.assigned / result.total_alerts) * 100)
      : 0;

    return {
      success: true,
      ...result,
      message: `Assigned ${result.assigned} of ${result.total_alerts} alerts (${successRate}% success rate) using ${assignment_strategy} strategy.`,
      success_rate: successRate,
    };
  },
});
