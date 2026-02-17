import type { DocumentTemplateConfig } from "../types";

/**
 * Alert Summary Template
 *
 * Used by: EarlyAlertTriageAgent
 * Purpose: Documentation of early alerts for student records
 */
export const alertSummaryTemplate: DocumentTemplateConfig = {
  type: "alert-summary",
  label: "Alert Summary",
  description: "Documentation of early alerts with context and recommended actions",
  category: "report",
  requiredSections: [
    {
      id: "alert-details",
      title: "Alert Details",
      description: "Type, severity, source, and date of the alert",
      format: "table",
      required: true,
    },
    {
      id: "student-context",
      title: "Student Context",
      description: "Relevant student information for understanding the alert",
      format: "bullet-list",
      required: true,
    },
    {
      id: "root-cause",
      title: "Root Cause Analysis",
      description: "Investigation into the underlying factors contributing to the alert",
      format: "paragraph",
      required: true,
    },
    {
      id: "recommended-actions",
      title: "Recommended Actions",
      description: "Specific interventions and support resources",
      format: "numbered-list",
      required: true,
    },
    {
      id: "escalation-path",
      title: "Escalation Path",
      description: "When and how to escalate if initial interventions don't work",
      format: "bullet-list",
      required: true,
    },
  ],
  optionalSections: [
    {
      id: "related-alerts",
      title: "Related Alerts",
      description: "Other alerts for this student or pattern alerts",
      format: "bullet-list",
      required: false,
    },
  ],
  systemPrompt: `You are generating an Alert Summary document for early alert triage.

## STRICT DOCUMENT STRUCTURE

You MUST include ALL of the following sections in this exact order:

### Alert Details
Create a table with alert information:

| Field | Value |
|-------|-------|
| Alert Type | [Academic Performance/Attendance/Engagement/Financial/Other] |
| Severity | [🔴 Critical / 🟠 High / 🟡 Medium / 🟢 Low] |
| Source | [Faculty Report/System Generated/Staff Referral] |
| Date Created | [Date] |
| Reporting Party | [Name if applicable] |
| Course(s) Affected | [Course codes] |

### Student Context
Provide relevant background:
- **Current GPA**: [X.XX] (Term) / [X.XX] (Cumulative)
- **Class Level**: [Level]
- **Major**: [Major]
- **Recent Performance**: [Brief description]
- **Prior Alerts**: [Number and types if any]
- **Support Services Used**: [List any current support]

### Root Cause Analysis
Write 2-3 paragraphs analyzing:
1. What triggered this alert specifically
2. Contributing factors (academic, personal, financial, etc.)
3. Timeline of warning signs leading to this alert

Be specific and evidence-based.

### Recommended Actions
Provide specific, actionable interventions:

1. **Immediate (within 24-48 hours)**
   - [Specific action with responsible party]

2. **Short-term (within 1 week)**
   - [Specific action with responsible party]

3. **Ongoing Support**
   - [Resources or services to engage]

### Escalation Path
Define when to escalate:
- **Escalate to [Role/Department] if**: [Condition]
- **Escalate to [Role/Department] if**: [Condition]
- **Emergency protocols**: [When to invoke]

## FORMATTING GUIDELINES
- Use tables for structured information
- Be specific with timelines and responsible parties
- Include severity indicators with emojis
- Focus on actionable recommendations
- Document evidence-based root cause analysis`,
  validationRules: [
    {
      sectionId: "recommended-actions",
      rule: "min-items",
      value: 3,
    },
  ],
};
