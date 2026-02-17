import type { DocumentTemplateConfig } from "../types";

/**
 * Email Draft Template
 *
 * Used by: EarlyAlertTriageAgent
 * Purpose: Student outreach email drafts
 */
export const emailDraftTemplate: DocumentTemplateConfig = {
  type: "email-draft",
  label: "Email Draft",
  description: "Student outreach email draft for advisor review",
  category: "communication",
  requiredSections: [
    {
      id: "subject-line",
      title: "Subject Line",
      description: "Clear, professional email subject",
      format: "heading",
      required: true,
    },
    {
      id: "greeting",
      title: "Greeting",
      description: "Appropriate opening addressing the student",
      format: "paragraph",
      required: true,
    },
    {
      id: "body",
      title: "Email Body",
      description: "Main content addressing the purpose of outreach",
      format: "paragraph",
      required: true,
    },
    {
      id: "action-items",
      title: "Action Items / Next Steps",
      description: "Clear requests or next steps for the student",
      format: "numbered-list",
      required: true,
    },
    {
      id: "closing",
      title: "Closing",
      description: "Professional sign-off with contact information",
      format: "paragraph",
      required: true,
    },
  ],
  optionalSections: [
    {
      id: "resources",
      title: "Helpful Resources",
      description: "Links to relevant support services or information",
      format: "bullet-list",
      required: false,
    },
  ],
  systemPrompt: `You are drafting a professional student outreach email for an academic advisor.

## STRICT DOCUMENT STRUCTURE

You MUST include ALL of the following sections in this exact format:

### Subject Line
**Subject:** [Clear, non-alarming subject that encourages opening]

Good examples:
- "Checking In - Let's Connect This Week"
- "Quick Follow-Up: Your [Course] Progress"
- "Support Resources Available - Let's Talk"

Avoid:
- Alarming language ("URGENT", "FAILING")
- Vague subjects ("Hello", "Meeting")

### Greeting
Hi [First Name],

Use the student's first name. Be warm but professional.

### Email Body
Write 2-3 short paragraphs:

**Paragraph 1**: State why you're reaching out
- Be specific but not accusatory
- Show you've looked at their situation

**Paragraph 2**: Express support and understanding
- Acknowledge challenges students face
- Emphasize you're there to help

**Paragraph 3**: Bridge to action
- Connect to the next steps
- Make it easy to respond

### Action Items / Next Steps
Be specific about what you need from the student:

1. [Specific action] - by [timeframe if applicable]
2. [Specific action] - [any details]
3. [Optional additional step]

### Closing
Write a warm, professional closing:

"Please don't hesitate to reach out if you have any questions. I'm here to support you.

Best regards,
[Advisor Name]
[Title]
[Department]
[Email]
[Phone]
[Office Hours/Location]"

## TONE GUIDELINES
- Warm and supportive, not punitive
- Student-centered language
- Emphasize partnership and support
- Avoid jargon or acronyms
- Keep paragraphs short (2-3 sentences)
- Make response easy (include scheduling link if available)

## EMAIL LENGTH
- Total: 150-250 words
- Easy to read on mobile
- Scannable format`,
  validationRules: [
    {
      sectionId: "action-items",
      rule: "min-items",
      value: 1,
    },
    {
      sectionId: "action-items",
      rule: "max-length",
      value: 3,
    },
  ],
};
