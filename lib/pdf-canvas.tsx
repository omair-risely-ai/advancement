"use client";

import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  pdf,
} from "@react-pdf/renderer";
import type {
  CanvasType,
  ScribeCanvasData,
  ComparisonCanvasData,
  DegreePlanningCanvasData,
  InterventionCanvasData,
  GPARecoveryCanvasData,
  ProgressAuditCanvasData,
} from "@/lib/types";

// Shared styles
const baseStyles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: "Helvetica",
    fontSize: 10,
    lineHeight: 1.5,
    color: "#1a1a1a",
  },
  header: {
    marginBottom: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
  },
  title: {
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    marginBottom: 4,
    color: "#111111",
  },
  subtitle: {
    fontSize: 9,
    color: "#666666",
  },
  badge: {
    fontSize: 8,
    backgroundColor: "#f3f4f6",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginTop: 8,
    alignSelf: "flex-start",
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    marginBottom: 8,
    color: "#222222",
  },
  text: {
    fontSize: 10,
    marginBottom: 4,
  },
  bold: {
    fontFamily: "Helvetica-Bold",
  },
  // Table styles
  table: {
    marginVertical: 8,
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  tableRowLast: {
    flexDirection: "row",
  },
  tableHeader: {
    backgroundColor: "#f9fafb",
  },
  tableCell: {
    flex: 1,
    padding: 6,
    fontSize: 9,
  },
  tableCellHeader: {
    flex: 1,
    padding: 6,
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
  },
  // List styles
  listItem: {
    flexDirection: "row",
    marginBottom: 4,
  },
  listBullet: {
    width: 12,
    fontSize: 10,
  },
  listContent: {
    flex: 1,
    fontSize: 10,
  },
  // Status colors
  statusComplete: { color: "#16a34a" },
  statusInProgress: { color: "#2563eb" },
  statusPending: { color: "#9ca3af" },
  statusAtRisk: { color: "#dc2626" },
  statusWarning: { color: "#d97706" },
  // Card style
  card: {
    backgroundColor: "#f9fafb",
    padding: 10,
    marginBottom: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
});

// ==================== SCRIBE CANVAS PDF ====================
function ScribePDF({ data, title }: { data: ScribeCanvasData; title: string }) {
  return (
    <Document>
      <Page size="A4" style={baseStyles.page}>
        <View style={baseStyles.header}>
          <Text style={baseStyles.title}>{title}</Text>
          <Text style={baseStyles.subtitle}>Meeting Notes • {data.meetingDate || new Date().toLocaleDateString()}</Text>
          <Text style={baseStyles.badge}>Scribe Canvas</Text>
        </View>

        {/* Meeting Info */}
        <View style={baseStyles.section}>
          <Text style={baseStyles.sectionTitle}>Meeting Information</Text>
          <View style={baseStyles.listItem}>
            <Text style={baseStyles.listBullet}>•</Text>
            <Text style={baseStyles.listContent}>
              <Text style={baseStyles.bold}>Student:</Text> {data.student?.name || "Unknown"}
            </Text>
          </View>
          <View style={baseStyles.listItem}>
            <Text style={baseStyles.listBullet}>•</Text>
            <Text style={baseStyles.listContent}>
              <Text style={baseStyles.bold}>Advisor:</Text> {data.advisor?.name || "Unknown"}
            </Text>
          </View>
          <View style={baseStyles.listItem}>
            <Text style={baseStyles.listBullet}>•</Text>
            <Text style={baseStyles.listContent}>
              <Text style={baseStyles.bold}>Type:</Text> {data.meetingType || "Scheduled"}
            </Text>
          </View>
        </View>

        {/* Summary */}
        {data.summary && (
          <View style={baseStyles.section}>
            <Text style={baseStyles.sectionTitle}>Summary</Text>
            <Text style={baseStyles.text}>{data.summary}</Text>
          </View>
        )}

        {/* Topics Discussed */}
        {data.topicsDiscussed && data.topicsDiscussed.length > 0 && (
          <View style={baseStyles.section}>
            <Text style={baseStyles.sectionTitle}>Topics Discussed</Text>
            {data.topicsDiscussed.map((topic, i) => (
              <View key={i} style={baseStyles.card}>
                <Text style={[baseStyles.text, baseStyles.bold]}>{topic.title}</Text>
                {topic.notes && <Text style={baseStyles.text}>{topic.notes}</Text>}
              </View>
            ))}
          </View>
        )}

        {/* Action Items */}
        {data.actionItems && data.actionItems.length > 0 && (
          <View style={baseStyles.section}>
            <Text style={baseStyles.sectionTitle}>Action Items</Text>
            <View style={baseStyles.table}>
              <View style={[baseStyles.tableRow, baseStyles.tableHeader]}>
                <Text style={[baseStyles.tableCellHeader, { flex: 2 }]}>Task</Text>
                <Text style={baseStyles.tableCellHeader}>Assignee</Text>
                <Text style={baseStyles.tableCellHeader}>Due</Text>
                <Text style={baseStyles.tableCellHeader}>Status</Text>
              </View>
              {data.actionItems.map((item, i) => (
                <View key={i} style={i === data.actionItems.length - 1 ? baseStyles.tableRowLast : baseStyles.tableRow}>
                  <Text style={[baseStyles.tableCell, { flex: 2 }]}>{item.description}</Text>
                  <Text style={baseStyles.tableCell}>{item.assignee || "-"}</Text>
                  <Text style={baseStyles.tableCell}>{item.dueDate || "-"}</Text>
                  <Text style={[baseStyles.tableCell, item.status === "completed" ? baseStyles.statusComplete : baseStyles.statusPending]}>
                    {item.status === "completed" ? "Done" : "Pending"}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Follow Ups */}
        {data.followUps && data.followUps.length > 0 && (
          <View style={baseStyles.section}>
            <Text style={baseStyles.sectionTitle}>Follow Ups</Text>
            {data.followUps.map((followUp, i) => (
              <View key={i} style={baseStyles.listItem}>
                <Text style={baseStyles.listBullet}>•</Text>
                <Text style={baseStyles.listContent}>
                  <Text style={baseStyles.bold}>[{followUp.type}]</Text> {followUp.description}
                  {followUp.scheduledDate && ` - ${followUp.scheduledDate}`}
                </Text>
              </View>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
}

// ==================== COMPARISON CANVAS PDF ====================
function ComparisonPDF({ data, title }: { data: ComparisonCanvasData; title: string }) {
  // Find dimension label by id
  const getDimensionLabel = (dimId: string) => {
    const dim = data.dimensions?.find(d => d.id === dimId);
    return dim?.label || dimId;
  };

  // Find recommended option
  const recommendedOption = data.options?.find(o => o.id === data.recommendedOptionId);

  return (
    <Document>
      <Page size="A4" style={baseStyles.page}>
        <View style={baseStyles.header}>
          <Text style={baseStyles.title}>{title}</Text>
          <Text style={baseStyles.subtitle}>Comparison Analysis • {new Date().toLocaleDateString()}</Text>
          <Text style={baseStyles.badge}>Comparison Canvas</Text>
        </View>

        {/* Entity Info */}
        {data.entityName && (
          <View style={baseStyles.section}>
            <Text style={baseStyles.text}>
              <Text style={baseStyles.bold}>Comparing:</Text> {data.entityName}
            </Text>
          </View>
        )}

        {/* Comparison Table */}
        {data.options && data.options.length > 0 && data.dimensions && data.dimensions.length > 0 && (
          <View style={baseStyles.section}>
            <Text style={baseStyles.sectionTitle}>Options Comparison</Text>
            <View style={baseStyles.table}>
              {/* Header row with option labels */}
              <View style={[baseStyles.tableRow, baseStyles.tableHeader]}>
                <Text style={[baseStyles.tableCellHeader, { flex: 1.5 }]}>Dimension</Text>
                {data.options.map((option, i) => (
                  <Text key={i} style={baseStyles.tableCellHeader}>
                    {option.label}
                    {option.id === data.recommendedOptionId ? " *" : ""}
                  </Text>
                ))}
              </View>
              {/* Data rows for each dimension */}
              {data.dimensions.map((dimension, dimIdx) => (
                <View key={dimIdx} style={dimIdx === data.dimensions.length - 1 ? baseStyles.tableRowLast : baseStyles.tableRow}>
                  <Text style={[baseStyles.tableCell, baseStyles.bold, { flex: 1.5 }]}>{dimension.label}</Text>
                  {data.options.map((option, optIdx) => {
                    const value = option.values?.find(v => v.dimensionId === dimension.id);
                    return (
                      <Text key={optIdx} style={baseStyles.tableCell}>
                        {value?.value ?? "-"}
                      </Text>
                    );
                  })}
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Recommendation */}
        {recommendedOption && (
          <View style={[baseStyles.section, baseStyles.card, { backgroundColor: "#eff6ff", borderColor: "#bfdbfe" }]}>
            <Text style={[baseStyles.sectionTitle, { color: "#1d4ed8" }]}>Recommendation</Text>
            <Text style={baseStyles.text}>
              <Text style={baseStyles.bold}>{recommendedOption.label}</Text>
              {recommendedOption.subtitle && ` - ${recommendedOption.subtitle}`}
            </Text>
          </View>
        )}
      </Page>
    </Document>
  );
}

// ==================== DEGREE PLANNING CANVAS PDF ====================
function DegreePlanningPDF({ data, title }: { data: DegreePlanningCanvasData; title: string }) {
  return (
    <Document>
      <Page size="A4" style={baseStyles.page}>
        <View style={baseStyles.header}>
          <Text style={baseStyles.title}>{title}</Text>
          <Text style={baseStyles.subtitle}>Degree Plan • {new Date().toLocaleDateString()}</Text>
          <Text style={baseStyles.badge}>Degree Planning Canvas</Text>
        </View>

        {/* Student Info */}
        <View style={baseStyles.section}>
          {data.student?.name && <Text style={baseStyles.text}><Text style={baseStyles.bold}>Student:</Text> {data.student.name}</Text>}
          {data.student?.major && <Text style={baseStyles.text}><Text style={baseStyles.bold}>Major:</Text> {data.student.major}</Text>}
          {data.targetGraduation && <Text style={baseStyles.text}><Text style={baseStyles.bold}>Target Graduation:</Text> {data.targetGraduation}</Text>}
        </View>

        {/* Credits Summary */}
        <View style={baseStyles.section}>
          <Text style={baseStyles.sectionTitle}>Credits Summary</Text>
          <View style={{ flexDirection: "row", gap: 20 }}>
            <Text style={baseStyles.text}><Text style={baseStyles.bold}>Completed:</Text> {data.completedCredits || 0}</Text>
            <Text style={baseStyles.text}><Text style={baseStyles.bold}>Remaining:</Text> {data.remainingCredits || 0}</Text>
            <Text style={baseStyles.text}><Text style={baseStyles.bold}>Total:</Text> {data.totalCredits || 0}</Text>
          </View>
        </View>

        {/* Semesters */}
        {data.semesters && data.semesters.map((semester, i) => (
          <View key={i} style={baseStyles.section}>
            <Text style={baseStyles.sectionTitle}>{semester.term} {semester.year}</Text>
            <Text style={[baseStyles.text, { marginBottom: 4 }]}>
              Status: {semester.status === "completed" ? "Completed" : semester.status === "in_progress" ? "In Progress" : "Planned"}
              {" • "}{semester.totalCredits} credits
            </Text>
            {semester.courses && semester.courses.length > 0 && (
              <View style={baseStyles.table}>
                <View style={[baseStyles.tableRow, baseStyles.tableHeader]}>
                  <Text style={[baseStyles.tableCellHeader, { flex: 2 }]}>Course</Text>
                  <Text style={baseStyles.tableCellHeader}>Credits</Text>
                  <Text style={baseStyles.tableCellHeader}>Required</Text>
                </View>
                {semester.courses.map((course, j) => (
                  <View key={j} style={j === semester.courses.length - 1 ? baseStyles.tableRowLast : baseStyles.tableRow}>
                    <Text style={[baseStyles.tableCell, { flex: 2 }]}>{course.code} - {course.name}</Text>
                    <Text style={baseStyles.tableCell}>{course.credits}</Text>
                    <Text style={baseStyles.tableCell}>{course.isRequired ? "Yes" : "Elective"}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}
      </Page>
    </Document>
  );
}

// ==================== INTERVENTION CANVAS PDF ====================
function InterventionPDF({ data, title }: { data: InterventionCanvasData; title: string }) {
  return (
    <Document>
      <Page size="A4" style={baseStyles.page}>
        <View style={baseStyles.header}>
          <Text style={baseStyles.title}>{title}</Text>
          <Text style={baseStyles.subtitle}>Intervention Case • {new Date().toLocaleDateString()}</Text>
          <View style={{ flexDirection: "row", marginTop: 8 }}>
            <Text style={baseStyles.badge}>Intervention Canvas</Text>
            {data.riskLevel && (
              <Text style={[baseStyles.badge, {
                marginLeft: 8,
                backgroundColor: data.riskLevel === "critical" ? "#fef2f2" :
                               data.riskLevel === "high" ? "#fffbeb" : "#f0fdf4",
                color: data.riskLevel === "critical" ? "#dc2626" :
                       data.riskLevel === "high" ? "#d97706" : "#16a34a"
              }]}>
                Risk: {data.riskLevel.toUpperCase()}
              </Text>
            )}
          </View>
        </View>

        {/* Student Info */}
        <View style={baseStyles.section}>
          <Text style={baseStyles.sectionTitle}>Case Information</Text>
          {data.student?.name && <Text style={baseStyles.text}><Text style={baseStyles.bold}>Student:</Text> {data.student.name}</Text>}
          {data.student?.major && <Text style={baseStyles.text}><Text style={baseStyles.bold}>Major:</Text> {data.student.major}</Text>}
          {data.student?.classYear && <Text style={baseStyles.text}><Text style={baseStyles.bold}>Class Year:</Text> {data.student.classYear}</Text>}
          {data.owner?.name && <Text style={baseStyles.text}><Text style={baseStyles.bold}>Case Owner:</Text> {data.owner.name} ({data.owner.role})</Text>}
          {data.status && <Text style={baseStyles.text}><Text style={baseStyles.bold}>Status:</Text> {data.status}</Text>}
        </View>

        {/* Touchpoints */}
        {data.touchpoints && data.touchpoints.length > 0 && (
          <View style={baseStyles.section}>
            <Text style={baseStyles.sectionTitle}>Touchpoints Timeline</Text>
            <View style={baseStyles.table}>
              <View style={[baseStyles.tableRow, baseStyles.tableHeader]}>
                <Text style={baseStyles.tableCellHeader}>Date</Text>
                <Text style={baseStyles.tableCellHeader}>Type</Text>
                <Text style={[baseStyles.tableCellHeader, { flex: 2 }]}>Title</Text>
                <Text style={baseStyles.tableCellHeader}>Status</Text>
              </View>
              {data.touchpoints.map((tp, i) => (
                <View key={i} style={i === data.touchpoints.length - 1 ? baseStyles.tableRowLast : baseStyles.tableRow}>
                  <Text style={baseStyles.tableCell}>{tp.scheduledDate || "-"}</Text>
                  <Text style={baseStyles.tableCell}>{tp.type}</Text>
                  <Text style={[baseStyles.tableCell, { flex: 2 }]}>{tp.title}</Text>
                  <Text style={[
                    baseStyles.tableCell,
                    tp.status === "completed" ? baseStyles.statusComplete :
                    tp.status === "scheduled" ? baseStyles.statusInProgress :
                    baseStyles.statusPending
                  ]}>
                    {tp.status}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Escalations */}
        {data.escalations && data.escalations.length > 0 && (
          <View style={baseStyles.section}>
            <Text style={baseStyles.sectionTitle}>Escalations</Text>
            {data.escalations.map((esc, i) => (
              <View key={i} style={baseStyles.card}>
                <Text style={baseStyles.text}><Text style={baseStyles.bold}>Reason:</Text> {esc.reason}</Text>
                <Text style={baseStyles.text}><Text style={baseStyles.bold}>Status:</Text> {esc.status}</Text>
                {esc.triggeredAt && <Text style={baseStyles.text}><Text style={baseStyles.bold}>Triggered:</Text> {esc.triggeredAt}</Text>}
                {esc.acknowledgedAt && <Text style={baseStyles.text}><Text style={baseStyles.bold}>Acknowledged:</Text> {esc.acknowledgedAt}</Text>}
                {esc.resolvedAt && <Text style={baseStyles.text}><Text style={baseStyles.bold}>Resolved:</Text> {esc.resolvedAt}</Text>}
              </View>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
}

// ==================== GPA RECOVERY CANVAS PDF ====================
function GPARecoveryPDF({ data, title }: { data: GPARecoveryCanvasData; title: string }) {
  return (
    <Document>
      <Page size="A4" style={baseStyles.page}>
        <View style={baseStyles.header}>
          <Text style={baseStyles.title}>{title}</Text>
          <Text style={baseStyles.subtitle}>GPA Recovery Plan • {new Date().toLocaleDateString()}</Text>
          <Text style={baseStyles.badge}>GPA Recovery Canvas</Text>
        </View>

        {/* Current Status */}
        <View style={baseStyles.section}>
          <View style={[baseStyles.card, { flexDirection: "row", justifyContent: "space-between" }]}>
            <View>
              <Text style={[baseStyles.text, baseStyles.bold]}>Current GPA</Text>
              <Text style={[baseStyles.text, { fontSize: 16 }]}>{data.currentGPA?.toFixed(2) || "N/A"}</Text>
            </View>
            <View>
              <Text style={[baseStyles.text, baseStyles.bold]}>Target GPA</Text>
              <Text style={[baseStyles.text, { fontSize: 16, color: "#16a34a" }]}>{data.targetGPA?.toFixed(2) || "N/A"}</Text>
            </View>
            <View>
              <Text style={[baseStyles.text, baseStyles.bold]}>Credits Completed</Text>
              <Text style={[baseStyles.text, { fontSize: 16 }]}>{data.creditsCompleted || "N/A"}</Text>
            </View>
          </View>
        </View>

        {/* Scenarios */}
        {data.scenarios && data.scenarios.map((scenario, i) => (
          <View key={i} style={baseStyles.section}>
            <Text style={baseStyles.sectionTitle}>{scenario.name}</Text>
            {scenario.description && <Text style={baseStyles.text}>{scenario.description}</Text>}

            <View style={[baseStyles.table, { marginTop: 8 }]}>
              <View style={[baseStyles.tableRow, baseStyles.tableHeader]}>
                <Text style={baseStyles.tableCellHeader}>Metric</Text>
                <Text style={baseStyles.tableCellHeader}>Value</Text>
              </View>
              <View style={baseStyles.tableRow}>
                <Text style={baseStyles.tableCell}>Projected GPA</Text>
                <Text style={baseStyles.tableCell}>{scenario.projectedGPA?.toFixed(2) || "N/A"}</Text>
              </View>
              <View style={baseStyles.tableRow}>
                <Text style={baseStyles.tableCell}>Required Credits</Text>
                <Text style={baseStyles.tableCell}>{scenario.requiredCredits || "N/A"}</Text>
              </View>
              <View style={baseStyles.tableRow}>
                <Text style={baseStyles.tableCell}>Timeframe</Text>
                <Text style={baseStyles.tableCell}>{scenario.timeframe || "N/A"}</Text>
              </View>
              <View style={baseStyles.tableRowLast}>
                <Text style={baseStyles.tableCell}>Feasibility</Text>
                <Text style={[
                  baseStyles.tableCell,
                  scenario.feasibility === "easy" ? baseStyles.statusComplete :
                  scenario.feasibility === "moderate" ? baseStyles.statusWarning :
                  baseStyles.statusAtRisk
                ]}>
                  {scenario.feasibility || "N/A"}
                </Text>
              </View>
            </View>
          </View>
        ))}

        {/* Recommendations */}
        {data.recommendations && data.recommendations.length > 0 && (
          <View style={baseStyles.section}>
            <Text style={baseStyles.sectionTitle}>Recommendations</Text>
            {data.recommendations.map((rec, i) => (
              <View key={i} style={baseStyles.listItem}>
                <Text style={baseStyles.listBullet}>{i + 1}.</Text>
                <Text style={baseStyles.listContent}>{rec}</Text>
              </View>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
}

// ==================== PROGRESS AUDIT CANVAS PDF ====================
function ProgressAuditPDF({ data, title }: { data: ProgressAuditCanvasData; title: string }) {
  return (
    <Document>
      <Page size="A4" style={baseStyles.page}>
        <View style={baseStyles.header}>
          <Text style={baseStyles.title}>{title}</Text>
          <Text style={baseStyles.subtitle}>Progress Audit • {new Date().toLocaleDateString()}</Text>
          <Text style={baseStyles.badge}>Progress Audit Canvas</Text>
        </View>

        {/* Student Info */}
        <View style={baseStyles.section}>
          {data.student?.name && <Text style={baseStyles.text}><Text style={baseStyles.bold}>Student:</Text> {data.student.name}</Text>}
          {data.major && <Text style={baseStyles.text}><Text style={baseStyles.bold}>Major:</Text> {data.major}</Text>}
          {data.catalogYear && <Text style={baseStyles.text}><Text style={baseStyles.bold}>Catalog Year:</Text> {data.catalogYear}</Text>}
          {data.expectedGraduation && <Text style={baseStyles.text}><Text style={baseStyles.bold}>Expected Graduation:</Text> {data.expectedGraduation}</Text>}
        </View>

        {/* Overall Progress */}
        {data.overallProgress && (
          <View style={baseStyles.section}>
            <Text style={baseStyles.sectionTitle}>Overall Progress</Text>
            <View style={baseStyles.card}>
              <Text style={[baseStyles.text, { fontSize: 14 }]}>
                <Text style={baseStyles.bold}>{data.overallProgress.percentComplete}%</Text> Complete
              </Text>
              <Text style={baseStyles.text}>
                {data.overallProgress.completed} completed / {data.overallProgress.inProgress} in progress / {data.overallProgress.remaining} remaining
              </Text>
              <Text style={baseStyles.text}>Total Required: {data.overallProgress.totalRequired} credits</Text>
            </View>
          </View>
        )}

        {/* Categories */}
        {data.categories && data.categories.map((category, i) => (
          <View key={i} style={baseStyles.section}>
            <Text style={baseStyles.sectionTitle}>{category.name}</Text>
            <Text style={baseStyles.text}>
              Progress: {category.completed}/{category.required} credits
              {category.inProgress > 0 && ` (${category.inProgress} in progress)`}
            </Text>

            {category.requirements && category.requirements.length > 0 && (
              <View style={[baseStyles.table, { marginTop: 6 }]}>
                <View style={[baseStyles.tableRow, baseStyles.tableHeader]}>
                  <Text style={[baseStyles.tableCellHeader, { flex: 2 }]}>Requirement</Text>
                  <Text style={baseStyles.tableCellHeader}>Credits</Text>
                  <Text style={baseStyles.tableCellHeader}>Status</Text>
                  <Text style={baseStyles.tableCellHeader}>Satisfied By</Text>
                </View>
                {category.requirements.map((req, j) => (
                  <View key={j} style={j === category.requirements!.length - 1 ? baseStyles.tableRowLast : baseStyles.tableRow}>
                    <Text style={[baseStyles.tableCell, { flex: 2 }]}>{req.name}</Text>
                    <Text style={baseStyles.tableCell}>{req.credits}</Text>
                    <Text style={[
                      baseStyles.tableCell,
                      req.status === "completed" ? baseStyles.statusComplete :
                      req.status === "in_progress" ? baseStyles.statusInProgress :
                      baseStyles.statusPending
                    ]}>
                      {req.status}
                    </Text>
                    <Text style={baseStyles.tableCell}>{req.satisfiedBy || "-"}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}

        {/* Alerts */}
        {data.alerts && data.alerts.length > 0 && (
          <View style={baseStyles.section}>
            <Text style={baseStyles.sectionTitle}>Alerts</Text>
            {data.alerts.map((alert, i) => (
              <View key={i} style={[baseStyles.card, {
                backgroundColor: alert.type === "error" ? "#fef2f2" :
                               alert.type === "warning" ? "#fffbeb" : "#eff6ff",
                borderColor: alert.type === "error" ? "#fecaca" :
                            alert.type === "warning" ? "#fde68a" : "#bfdbfe"
              }]}>
                <Text style={[baseStyles.text, baseStyles.bold, {
                  color: alert.type === "error" ? "#dc2626" :
                         alert.type === "warning" ? "#d97706" : "#2563eb"
                }]}>
                  {alert.type === "error" ? "[!] " : alert.type === "warning" ? "[!] " : "[i] "}
                  {alert.message}
                </Text>
                {alert.actionRequired && (
                  <Text style={baseStyles.text}>Action Required: {alert.actionRequired}</Text>
                )}
              </View>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
}

// ==================== EXPORT FUNCTIONS ====================

type CanvasData = ScribeCanvasData | ComparisonCanvasData | DegreePlanningCanvasData |
                  InterventionCanvasData | GPARecoveryCanvasData | ProgressAuditCanvasData;

/**
 * Download styled PDF for canvas
 */
export async function downloadCanvasPDFStyled(
  title: string,
  canvasType: CanvasType,
  data: CanvasData
): Promise<boolean> {
  try {
    const getDocument = () => {
      switch (canvasType) {
        case "scribe":
          return <ScribePDF data={data as ScribeCanvasData} title={title} />;
        case "comparison":
          return <ComparisonPDF data={data as ComparisonCanvasData} title={title} />;
        case "degree-planning":
          return <DegreePlanningPDF data={data as DegreePlanningCanvasData} title={title} />;
        case "intervention":
          return <InterventionPDF data={data as InterventionCanvasData} title={title} />;
        case "gpa-recovery":
          return <GPARecoveryPDF data={data as GPARecoveryCanvasData} title={title} />;
        case "progress-audit":
          return <ProgressAuditPDF data={data as ProgressAuditCanvasData} title={title} />;
        default:
          return null;
      }
    };

    const doc = getDocument();
    if (!doc) {
      console.error("Unknown canvas type:", canvasType);
      return false;
    }

    const blob = await pdf(doc).toBlob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${title.replace(/[^a-zA-Z0-9]/g, "_")}_styled.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return true;
  } catch (error) {
    console.error("Failed to generate styled PDF:", error);
    return false;
  }
}
