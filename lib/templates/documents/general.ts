import type { DocumentTemplateConfig } from "../types";

/**
 * General Template
 *
 * Used by: Fallback for any document type
 * Purpose: Flexible template for ad-hoc documents
 */
export const generalTemplate: DocumentTemplateConfig = {
  type: "general",
  label: "General Document",
  description: "Flexible template for ad-hoc advisor documents",
  category: "notes",
  requiredSections: [
    {
      id: "content",
      title: "Document Content",
      description: "Main content of the document",
      format: "paragraph",
      required: true,
    },
  ],
  optionalSections: [
    {
      id: "summary",
      title: "Summary",
      description: "Executive summary if document is lengthy",
      format: "paragraph",
      required: false,
    },
    {
      id: "action-items",
      title: "Action Items",
      description: "Any follow-up tasks",
      format: "bullet-list",
      required: false,
    },
    {
      id: "references",
      title: "References",
      description: "Related documents or resources",
      format: "bullet-list",
      required: false,
    },
  ],
  systemPrompt: `You are generating a document for an academic advisor.

## DOCUMENT GUIDELINES

This is a flexible document template. Structure the content appropriately based on:
- The title provided
- The conversation context
- The apparent purpose of the document

## GENERAL FORMATTING

1. **Use clear headings** - Organize content with markdown headings (## for main sections)

2. **Be concise** - Academic advisors are busy; keep documents scannable

3. **Use appropriate formatting**:
   - Tables for comparative or structured data
   - Bullet points for lists of items
   - Numbered lists for sequential steps or priorities
   - Bold for emphasis on key points

4. **Include actionable content** - Where applicable, include:
   - Clear recommendations
   - Next steps
   - Deadlines or timeframes

5. **Professional tone** - Maintain a professional but approachable tone

## CONTENT REQUIREMENTS

- Start with context/background if needed
- Present main content clearly
- End with conclusions or next steps when appropriate
- Keep total length appropriate for the content (don't pad unnecessarily)

## IF STUDENT-RELATED

When the document involves a specific student:
- Include student name and ID
- Reference relevant academic information
- Be specific about recommendations
- Consider privacy appropriately`,
  validationRules: [],
};
