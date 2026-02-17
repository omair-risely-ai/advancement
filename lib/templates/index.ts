/**
 * Document Template Registry
 *
 * Central registry for all advisor document templates.
 * Provides template lookup and prompt building utilities.
 */

import type {
  DocumentTemplate,
  DocumentTemplateConfig,
  StudentContext,
} from "./types";

// Import all templates
import { studentBriefingTemplate } from "./documents/student-briefing";
import { caseloadReportTemplate } from "./documents/caseload-report";
import { alertSummaryTemplate } from "./documents/alert-summary";
import { emailDraftTemplate } from "./documents/email-draft";
import { auditExplanationTemplate } from "./documents/audit-explanation";
import { graduationAnalysisTemplate } from "./documents/graduation-analysis";
import { interventionSummaryTemplate } from "./documents/intervention-summary";
import { generalTemplate } from "./documents/general";

/**
 * Registry of all document templates
 */
export const documentTemplates: Record<DocumentTemplate, DocumentTemplateConfig> =
  {
    "student-briefing": studentBriefingTemplate,
    "caseload-report": caseloadReportTemplate,
    "alert-summary": alertSummaryTemplate,
    "email-draft": emailDraftTemplate,
    "audit-explanation": auditExplanationTemplate,
    "graduation-analysis": graduationAnalysisTemplate,
    "intervention-summary": interventionSummaryTemplate,
    general: generalTemplate,
  };

/**
 * Get a template by type
 */
export function getTemplate(type: DocumentTemplate): DocumentTemplateConfig {
  return documentTemplates[type] || documentTemplates.general;
}

/**
 * Get all available template types
 */
export function getTemplateTypes(): DocumentTemplate[] {
  return Object.keys(documentTemplates) as DocumentTemplate[];
}

/**
 * Get templates by category
 */
export function getTemplatesByCategory(
  category: DocumentTemplateConfig["category"]
): DocumentTemplateConfig[] {
  return Object.values(documentTemplates).filter((t) => t.category === category);
}

/**
 * Build the complete system prompt for document generation
 */
export function buildTemplatePrompt(
  template: DocumentTemplateConfig,
  studentContext?: StudentContext,
  additionalContext?: string
): string {
  const parts: string[] = [];

  // Add the template's system prompt
  parts.push(template.systemPrompt);

  // Add student context if provided
  if (studentContext) {
    parts.push("");
    parts.push("## STUDENT CONTEXT");
    parts.push(`- **Name**: ${studentContext.studentName}`);
    parts.push(`- **Student ID**: ${studentContext.studentId}`);

    if (studentContext.classLevel) {
      parts.push(`- **Class Level**: ${studentContext.classLevel}`);
    }
    if (studentContext.major) {
      parts.push(`- **Major**: ${studentContext.major}`);
    }
    if (studentContext.gpa !== undefined) {
      parts.push(`- **GPA**: ${studentContext.gpa.toFixed(2)}`);
    }
    if (studentContext.riskFlags && studentContext.riskFlags.length > 0) {
      parts.push(`- **Risk Flags**: ${studentContext.riskFlags.join(", ")}`);
    }
  }

  // Add additional context if provided
  if (additionalContext) {
    parts.push("");
    parts.push("## ADDITIONAL CONTEXT");
    parts.push(additionalContext);
  }

  // Add output requirements
  parts.push("");
  parts.push("## OUTPUT REQUIREMENTS");
  parts.push("- Output strictly Markdown content");
  parts.push("- Follow the section structure defined above");
  parts.push("- Do not include YAML front matter");
  parts.push("- Do not repeat the title as an H1 heading");
  parts.push("- Keep tone professional and clear");

  return parts.filter(Boolean).join("\n");
}

/**
 * Get template metadata for UI display
 */
export function getTemplateMetadata(type: DocumentTemplate): {
  label: string;
  description: string;
  category: string;
  sectionCount: number;
} {
  const template = getTemplate(type);
  return {
    label: template.label,
    description: template.description,
    category: template.category,
    sectionCount: template.requiredSections.length,
  };
}

/**
 * Validate that a template type is valid
 */
export function isValidTemplate(type: string): type is DocumentTemplate {
  return type in documentTemplates;
}

// Re-export types
export type { DocumentTemplate, DocumentTemplateConfig, StudentContext } from "./types";
