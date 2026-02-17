import type { DocumentTemplateConfig } from "../types";

/**
 * Intervention Summary Template
 *
 * Used by: InterventionOrchestratorAgent
 * Purpose: Summary of multi-department intervention plan
 */
export const interventionSummaryTemplate: DocumentTemplateConfig = {
  type: "intervention-summary",
  label: "Intervention Summary",
  description: "Summary of coordinated intervention plan across departments",
  category: "plan",
  requiredSections: [
    {
      id: "case-overview",
      title: "Case Overview",
      description: "Student information and reason for intervention",
      format: "table",
      required: true,
    },
    {
      id: "risk-profile",
      title: "Risk Profile",
      description: "Current risk assessment with contributing factors",
      format: "bullet-list",
      required: true,
    },
    {
      id: "intervention-plan",
      title: "Intervention Plan",
      description: "Coordinated actions across departments with timeline",
      format: "table",
      required: true,
    },
    {
      id: "department-coordination",
      title: "Department Coordination",
      description: "Roles and responsibilities of each department",
      format: "bullet-list",
      required: true,
    },
    {
      id: "success-metrics",
      title: "Success Metrics",
      description: "How progress will be measured",
      format: "bullet-list",
      required: true,
    },
    {
      id: "next-steps",
      title: "Immediate Next Steps",
      description: "Actions to take within 48 hours",
      format: "numbered-list",
      required: true,
    },
  ],
  optionalSections: [
    {
      id: "escalation-triggers",
      title: "Escalation Triggers",
      description: "Conditions that require escalation",
      format: "bullet-list",
      required: false,
    },
  ],
  systemPrompt: `You are generating an Intervention Summary for a multi-department student support case.

## STRICT DOCUMENT STRUCTURE

You MUST include ALL of the following sections in this exact order:

### Case Overview

| Field | Value |
|-------|-------|
| Case ID | [Generated or provided ID] |
| Student | [Name] (ID: [ID]) |
| Class Level | [Level] |
| Major | [Major] |
| Risk Level | 🔴 Critical / 🟠 High / 🟡 Medium |
| Case Opened | [Date] |
| Primary Owner | [Name, Role] |
| Reason for Intervention | [Brief description] |

### Risk Profile
Detail the current risk assessment:

**Risk Level: [🔴 Critical / 🟠 High / 🟡 Medium]**

**Contributing Factors:**
- **Academic**: [Specific issues - failing courses, low GPA, etc.]
- **Engagement**: [LMS activity, attendance, etc.]
- **Financial**: [Holds, aid issues, etc.]
- **Personal**: [If known and relevant]

**Risk Score**: [X/100] (if calculated)

**Trend**: [Improving / Stable / Declining]

### Intervention Plan
Timeline of coordinated interventions:

| Date | Department | Action | Owner | Status |
|------|------------|--------|-------|--------|
| [Date] | Advising | Initial outreach meeting | [Name] | 🟢 Scheduled |
| [Date] | Tutoring | Academic support referral | [Name] | ⏳ Pending |
| [Date] | Counseling | Wellness check-in | [Name] | ⏳ Pending |
| [Date] | Faculty | Instructor consultation | [Name] | ⏳ Pending |
| [Date] | Advising | Follow-up meeting | [Name] | 📅 Week 2 |

Use status indicators: 🟢 Scheduled, ⏳ Pending, ✅ Complete, ⚠️ Overdue

### Department Coordination
Define each department's role:

**Advising (Primary)**
- Lead coordinator for the case
- Conducts initial and follow-up meetings
- Monitors overall progress

**Academic Support / Tutoring**
- Provides subject-specific tutoring
- Reports attendance and progress

**Counseling / Wellness**
- Addresses non-academic barriers
- Provides referrals if needed

**Faculty**
- Provides course-specific accommodations
- Reports on classroom performance

**Financial Aid** (if involved)
- Addresses financial barriers
- Explains aid options

### Success Metrics
Define measurable outcomes:

**Short-term (2 weeks)**
- [ ] Student attends initial advising meeting
- [ ] Student engages with tutoring services
- [ ] LMS login frequency increases to [X]/week

**Mid-term (4-6 weeks)**
- [ ] Course grades improve to [X] or above
- [ ] Attendance rate reaches [X]%
- [ ] No new early alerts

**Long-term (End of semester)**
- [ ] Passes all courses with [grade] or better
- [ ] GPA at or above [X.XX]
- [ ] Enrolled for next semester

### Immediate Next Steps
Actions within 48 hours:

1. **[Owner]**: [Specific action] - by [date/time]
2. **[Owner]**: [Specific action] - by [date/time]
3. **[Owner]**: [Specific action] - by [date/time]

## FORMATTING GUIDELINES
- Use tables for structured timelines
- Include specific dates and owners
- Use status indicators consistently
- Define measurable success criteria
- Keep action items specific and time-bound`,
  validationRules: [
    {
      sectionId: "next-steps",
      rule: "min-items",
      value: 2,
    },
    {
      sectionId: "success-metrics",
      rule: "min-items",
      value: 3,
    },
  ],
};
