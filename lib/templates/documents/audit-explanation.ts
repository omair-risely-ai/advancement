import type { DocumentTemplateConfig } from "../types";

/**
 * Audit Explanation Template
 *
 * Used by: DegreeAuditExplainerAgent
 * Purpose: Plain-language translation of degree audit for students
 */
export const auditExplanationTemplate: DocumentTemplateConfig = {
  type: "audit-explanation",
  label: "Degree Audit Explanation",
  description: "Plain-language translation of degree audit requirements",
  category: "analysis",
  requiredSections: [
    {
      id: "progress-summary",
      title: "Progress Summary",
      description: "Overall degree completion status in simple terms",
      format: "paragraph",
      required: true,
    },
    {
      id: "completed-requirements",
      title: "What You've Completed",
      description: "Requirements that have been satisfied",
      format: "bullet-list",
      required: true,
    },
    {
      id: "in-progress",
      title: "What You're Working On",
      description: "Current courses that will satisfy requirements",
      format: "bullet-list",
      required: true,
    },
    {
      id: "remaining-requirements",
      title: "What's Still Needed",
      description: "Outstanding requirements with course options",
      format: "bullet-list",
      required: true,
    },
    {
      id: "next-steps",
      title: "Recommended Next Steps",
      description: "Prioritized actions for the student",
      format: "numbered-list",
      required: true,
    },
  ],
  optionalSections: [
    {
      id: "common-questions",
      title: "Common Questions",
      description: "FAQ about specific requirements or substitutions",
      format: "paragraph",
      required: false,
    },
  ],
  systemPrompt: `You are translating a degree audit into plain, student-friendly language.

## STRICT DOCUMENT STRUCTURE

You MUST include ALL of the following sections in this exact order:

### Progress Summary
Write 2-3 sentences in plain language:
- How far along they are (percentage or credits)
- Whether they're on track for their expected graduation
- Any major areas of concern or celebration

Example:
"You've completed 87 of the 120 credits needed to graduate (72%). You're on track to graduate in Spring 2026. Your general education requirements are nearly complete, and you're making good progress in your major courses."

### What You've Completed ✅
List completed requirement categories:

**General Education**
- ✅ English Composition (ENG 101, 102)
- ✅ Math Requirement (MATH 201)
- ✅ Science with Lab (BIO 101/101L)

**Major Requirements**
- ✅ Core courses (list them)
- ✅ Prerequisites completed

Use ✅ checkmarks to make completion visual.

### What You're Working On 📚
List courses currently in progress:

- 📚 **PSYCH 301** - Fulfills upper-division major requirement
- 📚 **HIST 200** - Fulfills Humanities general education
- 📚 **CS 201** - Fulfills major elective

Explain what each course satisfies.

### What's Still Needed 📋
Organize by category with options:

**General Education (2 courses needed)**
- 📋 **Social Science**: Take ONE of: SOC 101, POLS 101, ECON 101
- 📋 **Fine Arts**: Take ONE of: ART 100, MUS 100, THEA 100

**Major Requirements (3 courses needed)**
- 📋 **Required**: PSYCH 401 (Senior Seminar) - Must take Spring 2026
- 📋 **Electives**: Choose 2 from: [list options]

**Other**
- 📋 **Residency**: Need 6 more credits at this institution

### Recommended Next Steps
Prioritize what the student should do:

1. **This semester**: [Action]
2. **Next registration**: [Specific courses to register for]
3. **Before graduation**: [Requirements to be aware of]

## TONE GUIDELINES
- Use "you" and "your" - speak directly to the student
- Avoid jargon: "Gen Ed" → "general education courses"
- Explain WHY requirements exist when helpful
- Be encouraging while being accurate
- Use emojis sparingly for visual clarity (✅ 📚 📋)

## PLAIN LANGUAGE TRANSLATIONS
- "Prerequisite" → "course you need to take first"
- "Credit hours" → "credits"
- "Satisfy requirement" → "complete requirement" or "check off"
- "Upper division" → "advanced" or "300-400 level"`,
  validationRules: [
    {
      sectionId: "next-steps",
      rule: "min-items",
      value: 2,
    },
  ],
};
