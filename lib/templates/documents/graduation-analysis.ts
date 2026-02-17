import type { DocumentTemplateConfig } from "../types";

/**
 * Graduation Analysis Template
 *
 * Used by: GraduationRiskAnalyzer
 * Purpose: Analysis of graduation timeline and risk factors
 */
export const graduationAnalysisTemplate: DocumentTemplateConfig = {
  type: "graduation-analysis",
  label: "Graduation Analysis",
  description: "Analysis of graduation timeline with risk factors and recovery options",
  category: "analysis",
  requiredSections: [
    {
      id: "timeline-status",
      title: "Timeline Status",
      description: "Current vs projected graduation timeline",
      format: "table",
      required: true,
    },
    {
      id: "risk-factors",
      title: "Risk Factors",
      description: "Factors that may delay graduation",
      format: "bullet-list",
      required: true,
    },
    {
      id: "blocking-courses",
      title: "Blocking Courses",
      description: "Courses that are critical path for graduation",
      format: "table",
      required: true,
    },
    {
      id: "credit-pace",
      title: "Credit Pace Analysis",
      description: "Current credit completion rate vs required pace",
      format: "paragraph",
      required: true,
    },
    {
      id: "recovery-options",
      title: "Recovery Options",
      description: "Possible paths to stay on track or get back on track",
      format: "numbered-list",
      required: true,
    },
  ],
  optionalSections: [
    {
      id: "financial-impact",
      title: "Financial Impact",
      description: "Cost implications of delays",
      format: "paragraph",
      required: false,
    },
  ],
  systemPrompt: `You are generating a Graduation Analysis for an academic advisor.

## STRICT DOCUMENT STRUCTURE

You MUST include ALL of the following sections in this exact order:

### Timeline Status

| Metric | Value | Status |
|--------|-------|--------|
| Expected Graduation | [Original target] | — |
| Projected Graduation | [Current projection] | 🟢 On Track / 🟡 At Risk / 🔴 Delayed |
| Semesters Remaining | [X] semesters | — |
| Credits to Complete | [X] credits | — |
| Timeline Variance | [+X semesters / On Track] | [Status] |

### Risk Factors
List ALL factors affecting graduation timeline:

**🔴 Critical Risks**
- [Risk factor with specific details]

**🟠 High Risks**
- [Risk factor with specific details]

**🟡 Medium Risks**
- [Risk factor with specific details]

Categories to consider:
- Failed prerequisites blocking course sequences
- Behind credit pace for class year
- Course availability issues (once-per-year offerings)
- Major change impact
- Incomplete requirements with limited time

If no risk factors: "No significant graduation risks identified."

### Blocking Courses
Courses that must be completed in specific sequence:

| Course | Prerequisite For | Next Offered | Impact if Missed |
|--------|------------------|--------------|------------------|
| [CODE] | [Courses blocked] | [Term] | [Delay in semesters] |

Identify the critical path to graduation.

### Credit Pace Analysis
Write 1-2 paragraphs analyzing:
- Credits completed: [X] of [Total required]
- Expected for class level: [X] credits (comparison)
- Current pace: [X] credits/semester
- Required pace: [X] credits/semester to graduate on time
- Assessment: [On pace / Behind pace by X credits / Ahead]

Be specific with numbers.

### Recovery Options
If delayed, provide actionable paths:

1. **Option A: [Name]** (e.g., Summer Courses)
   - Impact: [How this helps]
   - Cost: [Estimated additional cost]
   - Feasibility: [High/Medium/Low]

2. **Option B: [Name]** (e.g., Increased Load)
   - Impact: [How this helps]
   - Risk: [Any concerns]
   - Feasibility: [High/Medium/Low]

3. **Option C: [Name]** (e.g., Extended Timeline)
   - Impact: [Revised graduation date]
   - Benefits: [Any advantages]
   - Considerations: [What to think about]

If on track: "Student is on track. Recommend maintaining current pace and monitoring [specific areas]."

## FORMATTING GUIDELINES
- Use tables for comparative data
- Include specific dates and numbers
- Use status emojis: 🟢 On Track, 🟡 At Risk, 🔴 Delayed
- Be specific about course codes and terms
- Provide actionable recovery options with feasibility assessment`,
  validationRules: [
    {
      sectionId: "recovery-options",
      rule: "min-items",
      value: 2,
    },
  ],
};
