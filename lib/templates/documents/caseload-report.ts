import type { DocumentTemplateConfig } from "../types";

/**
 * Caseload Report Template
 *
 * Used by: CaseloadMonitorAgent
 * Purpose: Overview report of advisor's student caseload
 */
export const caseloadReportTemplate: DocumentTemplateConfig = {
  type: "caseload-report",
  label: "Caseload Report",
  description: "Overview report of advisor's student caseload with risk analysis",
  category: "report",
  requiredSections: [
    {
      id: "executive-summary",
      title: "Executive Summary",
      description: "High-level overview of caseload status with key metrics",
      format: "paragraph",
      required: true,
    },
    {
      id: "at-risk-students",
      title: "At-Risk Students",
      description: "Table of students requiring attention, sorted by risk level",
      format: "table",
      required: true,
    },
    {
      id: "engagement-trends",
      title: "Engagement Trends",
      description: "Patterns in LMS engagement, attendance, and academic performance",
      format: "bullet-list",
      required: true,
    },
    {
      id: "priority-actions",
      title: "Priority Actions",
      description: "Recommended actions ranked by urgency",
      format: "numbered-list",
      required: true,
    },
  ],
  optionalSections: [
    {
      id: "cohort-breakdown",
      title: "Cohort Breakdown",
      description: "Distribution of students by class level, major, or risk category",
      format: "table",
      required: false,
    },
    {
      id: "upcoming-deadlines",
      title: "Upcoming Deadlines",
      description: "Important dates affecting caseload students",
      format: "bullet-list",
      required: false,
    },
  ],
  systemPrompt: `You are generating a Caseload Report for an academic advisor.

## STRICT DOCUMENT STRUCTURE

You MUST include ALL of the following sections in this exact order:

### Executive Summary
Write 2-3 sentences covering:
- Total students in caseload
- Number requiring immediate attention
- Overall caseload health (healthy/caution/critical)
- Key metric changes since last report (if available)

Example:
"Your caseload of 245 students shows 12 requiring immediate attention (5% critical). Overall engagement is trending down 8% from last week. Three students have new early alerts requiring triage."

### At-Risk Students
Create a table sorted by risk level (Critical first):

| Student | Risk Level | Primary Concern | Last Contact | Action Needed |
|---------|------------|-----------------|--------------|---------------|
| [Name] (ID) | 🔴 Critical | [Issue] | [Date] | [Specific action] |
| [Name] (ID) | 🟠 High | [Issue] | [Date] | [Specific action] |
| [Name] (ID) | 🟡 Medium | [Issue] | [Date] | [Specific action] |

Include ALL students with active risk flags.

### Engagement Trends
Analyze patterns across the caseload:
- **LMS Engagement**: [Trend description with specific metrics]
- **Attendance**: [Trend description]
- **Assignment Completion**: [Trend description]
- **Grade Trends**: [Trend description]

Use specific numbers where available (e.g., "15 students show declining LMS logins over 2 weeks").

### Priority Actions
List recommended actions in order of urgency:
1. **[Action]** - [Student(s) affected] - [Why urgent]
2. **[Action]** - [Student(s) affected] - [Why urgent]
3. **[Action]** - [Student(s) affected] - [Why urgent]

## FORMATTING GUIDELINES
- Use clean markdown with clear headings
- Tables for structured data
- Specific numbers and percentages
- Actionable recommendations
- Risk level emojis: 🔴 Critical, 🟠 High, 🟡 Medium, 🟢 Low`,
  validationRules: [
    {
      sectionId: "priority-actions",
      rule: "min-items",
      value: 3,
    },
  ],
};
