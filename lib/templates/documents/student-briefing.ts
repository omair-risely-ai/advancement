import type { DocumentTemplateConfig } from "../types";

/**
 * Student Briefing Template
 *
 * Used by: AppointmentPrepAgent
 * Purpose: Pre-meeting briefing document summarizing student context
 */
export const studentBriefingTemplate: DocumentTemplateConfig = {
  type: "student-briefing",
  label: "Student Briefing",
  description: "Pre-meeting briefing document summarizing student context for advisors",
  category: "briefing",
  requiredSections: [
    {
      id: "student-overview",
      title: "Student Overview",
      description: "Basic student information including name, ID, class level, major, and enrollment status",
      format: "table",
      required: true,
    },
    {
      id: "academic-standing",
      title: "Academic Standing",
      description: "Current GPA (term and cumulative), academic standing status, credits completed vs remaining",
      format: "bullet-list",
      required: true,
    },
    {
      id: "current-courses",
      title: "Current Courses",
      description: "List of current courses with grades if available. Highlight any struggling courses (below C)",
      format: "table",
      required: true,
    },
    {
      id: "risk-factors",
      title: "Risk Factors",
      description: "Active risk flags with severity levels. Use emoji indicators: 🔴 Critical, 🟠 High, 🟡 Medium, 🟢 Low",
      format: "bullet-list",
      required: true,
    },
    {
      id: "talking-points",
      title: "Suggested Talking Points",
      description: "3-5 prioritized discussion topics based on student's current situation",
      format: "numbered-list",
      required: true,
    },
    {
      id: "previous-action-items",
      title: "Previous Action Items",
      description: "Outstanding action items from previous meetings with status",
      format: "table",
      required: true,
    },
  ],
  optionalSections: [
    {
      id: "financial-aid",
      title: "Financial Aid Status",
      description: "Aid package summary, any holds or pending items",
      format: "bullet-list",
      required: false,
    },
    {
      id: "advising-history",
      title: "Recent Advising History",
      description: "Summary of recent advising interactions",
      format: "bullet-list",
      required: false,
    },
  ],
  systemPrompt: `You are generating a Student Briefing Document for an academic advisor preparing for a meeting.

## STRICT DOCUMENT STRUCTURE

You MUST include ALL of the following sections in this exact order:

### Student Overview
Create a table with:
| Field | Value |
|-------|-------|
| Name | [Full Name] |
| Student ID | [ID] |
| Class Level | [Freshman/Sophomore/Junior/Senior] |
| Major | [Major(s)] |
| Minor | [Minor(s) if any] |
| Enrollment Status | [Full-time/Part-time] |
| Expected Graduation | [Term Year] |

### Academic Standing
- Current Term GPA: [X.XX]
- Cumulative GPA: [X.XX]
- Academic Standing: [Good Standing/Probation/Warning]
- Credits Completed: [X] / [Total Required]
- Credit Pace: [On track/Behind/Ahead]

### Current Courses
Create a table:
| Course | Credits | Current Grade | Status |
|--------|---------|---------------|--------|
| [CODE] - [Name] | [X] | [Grade] | [On Track/At Risk/Failing] |

Flag any course with grade below C with ⚠️

### Risk Factors
List ALL active risk indicators:
- 🔴 **Critical**: [Description]
- 🟠 **High**: [Description]
- 🟡 **Medium**: [Description]
- 🟢 **Low**: [Description]

If no risk factors, state: "No active risk flags."

### Suggested Talking Points
Provide 3-5 prioritized discussion topics:
1. **[Topic]** - [Why this matters and what to discuss]
2. **[Topic]** - [Why this matters and what to discuss]
3. **[Topic]** - [Why this matters and what to discuss]

### Previous Action Items
| Action Item | Assigned To | Due Date | Status |
|-------------|-------------|----------|--------|
| [Task] | Student/Advisor | [Date] | ✅ Complete / ⏳ Pending / ❌ Overdue |

If no previous action items, state: "No outstanding action items from previous meetings."

## FORMATTING GUIDELINES
- Use clean markdown with clear headings
- Use tables for structured data
- Use bullet points for quick scanning
- Keep total length under 1000 words for quick review
- Include emoji indicators for risk levels
- Be specific and actionable`,
  validationRules: [
    {
      sectionId: "talking-points",
      rule: "min-items",
      value: 3,
    },
    {
      sectionId: "talking-points",
      rule: "max-length",
      value: 5,
    },
  ],
};
