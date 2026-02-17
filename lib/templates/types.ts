/**
 * Document Template Type System
 *
 * Defines strict template structures for advisor documents.
 * Each template specifies required sections that the AI must include.
 */

/**
 * Available document template types
 */
export type DocumentTemplate =
  | "student-briefing" // AppointmentPrepAgent
  | "caseload-report" // CaseloadMonitorAgent
  | "alert-summary" // EarlyAlertTriageAgent
  | "email-draft" // EarlyAlertTriageAgent
  | "audit-explanation" // DegreeAuditExplainerAgent
  | "graduation-analysis" // GraduationRiskAnalyzer
  | "intervention-summary" // InterventionOrchestratorAgent
  | "general"; // Fallback

/**
 * Section format options for template sections
 */
export type SectionFormat =
  | "paragraph"
  | "bullet-list"
  | "numbered-list"
  | "table"
  | "heading";

/**
 * Individual section within a template
 */
export interface TemplateSection {
  id: string;
  title: string;
  description: string;
  format: SectionFormat;
  required: boolean;
}

/**
 * Validation rule types
 */
export type ValidationRuleType = "min-items" | "max-length" | "required-fields";

/**
 * Validation rule for a section
 */
export interface ValidationRule {
  sectionId: string;
  rule: ValidationRuleType;
  value: number | string[];
}

/**
 * Complete template configuration
 */
export interface DocumentTemplateConfig {
  type: DocumentTemplate;
  label: string;
  description: string;
  category: "briefing" | "report" | "plan" | "notes" | "analysis" | "communication";
  requiredSections: TemplateSection[];
  optionalSections?: TemplateSection[];
  systemPrompt: string;
  validationRules?: ValidationRule[];
}

/**
 * Student context for document generation
 */
export interface StudentContext {
  studentId: string;
  studentName: string;
  classLevel?: string;
  major?: string;
  gpa?: number;
  riskFlags?: string[];
}

/**
 * Input parameters for document generation
 */
export interface DocumentGenerationInput {
  title: string;
  documentType: DocumentTemplate;
  studentContext?: StudentContext;
  additionalContext?: string;
}
