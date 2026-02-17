import {
  UIMessage
} from "ai";

// Re-export DocumentTemplate from templates module for convenience
export type { DocumentTemplate } from "./templates/types";

/**
 * Document creation part with template support
 */
export type CreateDocumentPart = {
  status: "processing" | "streaming" | "success" | "error";
  content: string | undefined;
  title: string | undefined;
  /** Template type used for this document */
  template?: import("./templates/types").DocumentTemplate;
  /** Additional metadata for the document */
  metadata?: {
    studentId?: string;
    studentName?: string;
    agentSource?: string;
    sections?: string[];
  };
};

// ============================================================================
// Canvas Types
// ============================================================================

/**
 * Canvas type identifiers
 */
export type CanvasType = "scribe" | "comparison" | "degree-planning" | "intervention" | "gpa-recovery" | "progress-audit";

/**
 * Canvas creation part for streaming canvas data
 */
export type CreateCanvasPart = {
  status: "processing" | "ready" | "editing" | "error";
  canvasType: CanvasType;
  title: string;
  data:
    | ScribeCanvasData
    | ComparisonCanvasData
    | DegreePlanningCanvasData
    | InterventionCanvasData
    | GPARecoveryCanvasData
    | ProgressAuditCanvasData
    | undefined;
};

// ----------------------------------------------------------------------------
// Scribe Canvas (Meeting Documentation)
// ----------------------------------------------------------------------------

export interface ScribeCanvasData {
  id: string;
  meetingId: string;
  student: { id: string; name: string };
  advisor: { id: string; name: string };
  meetingDate: string;
  meetingType: "scheduled" | "drop_in" | "virtual";

  summary: string;
  topicsDiscussed: TopicItem[];
  actionItems: ActionItem[];
  followUps: FollowUp[];

  status: "draft" | "in_progress" | "completed";
}

export interface TopicItem {
  id: string;
  title: string;
  notes: string;
}

export interface ActionItem {
  id: string;
  description: string;
  assignee: "student" | "advisor";
  dueDate?: string;
  priority: "high" | "medium" | "low";
  status: "pending" | "completed";
}

export interface FollowUp {
  id: string;
  type: "meeting" | "email" | "task";
  description: string;
  scheduledDate?: string;
}

// ----------------------------------------------------------------------------
// Comparison Canvas (Major Comparison, Recovery Scenarios)
// ----------------------------------------------------------------------------

export interface ComparisonCanvasData {
  id: string;
  title: string;
  entityType: "student" | "major" | "scenario";
  entityId: string;
  entityName: string;
  options: ComparisonOption[];
  dimensions: ComparisonDimension[];
  selectedOptionId?: string;
  recommendedOptionId?: string;
}

export interface ComparisonOption {
  id: string;
  label: string;
  subtitle?: string;
  values: DimensionValue[];
}

export interface ComparisonDimension {
  id: string;
  label: string;
  type: "text" | "number" | "date" | "currency" | "percentage";
  comparator: "lower_better" | "higher_better" | "neutral";
}

export interface DimensionValue {
  dimensionId: string;
  value: string | number;
  sentiment: "positive" | "negative" | "neutral" | "warning";
}

// ----------------------------------------------------------------------------
// Degree Planning Canvas (Semester-by-Semester Planning)
// ----------------------------------------------------------------------------

export interface DegreePlanningCanvasData {
  id: string;
  student: { id: string; name: string; major: string };
  targetGraduation: string;

  semesters: PlanSemester[];
  availableCourses: AvailableCourse[];

  totalCredits: number;
  completedCredits: number;
  remainingCredits: number;
}

export interface PlanSemester {
  id: string;
  term: "Fall" | "Spring" | "Summer";
  year: number;
  status: "completed" | "in_progress" | "planned";
  courses: PlannedCourse[];
  totalCredits: number;
}

export interface PlannedCourse {
  id: string;
  code: string;
  name: string;
  credits: number;
  satisfies: string[];
  prerequisitesMet: boolean;
  isRequired: boolean;
}

export interface AvailableCourse {
  id: string;
  code: string;
  name: string;
  credits: number;
  satisfies: string[];
  prerequisites: string[];
  availableTerms: ("Fall" | "Spring" | "Summer")[];
}

// ----------------------------------------------------------------------------
// Intervention Canvas (Multi-Department Coordination)
// ----------------------------------------------------------------------------

export interface InterventionCanvasData {
  id: string;
  caseId: string;
  student: { id: string; name: string; major: string; classYear: string };
  riskLevel: "low" | "medium" | "high" | "critical";
  status: "planned" | "in_progress" | "waiting" | "escalated" | "resolved";
  owner: { id: string; name: string; role: string };
  touchpoints: Touchpoint[];
  escalations: Escalation[];
  createdAt: string;
  updatedAt: string;
}

export interface Touchpoint {
  id: string;
  type: "meeting" | "email" | "referral" | "call" | "follow_up";
  department: "advising" | "tutoring" | "counseling" | "faculty" | "financial_aid";
  title: string;
  description?: string;
  assignedTo: { id: string; name: string };
  scheduledDate: string;
  completedDate?: string;
  status: "scheduled" | "pending" | "completed" | "no_response" | "escalated";
  notes?: string;
}

export interface Escalation {
  id: string;
  touchpointId: string;
  reason: string;
  triggeredAt: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
  status: "pending" | "acknowledged" | "resolved";
}

// ----------------------------------------------------------------------------
// GPA Recovery Canvas (GPA Improvement Planning)
// ----------------------------------------------------------------------------

export interface GPARecoveryCanvasData {
  id: string;
  student: { id: string; name: string; major: string };
  currentGPA: number;
  targetGPA: number;
  creditsCompleted: number;

  scenarios: GPARecoveryScenario[];
  recommendations: string[];

  createdAt: string;
  updatedAt: string;
}

export interface GPARecoveryScenario {
  id: string;
  name: string;
  description: string;
  requiredCredits: number;
  requiredGradeAverage: number;
  projectedGPA: number;
  semesterPlan: GPASemesterPlan[];
  feasibility: "easy" | "moderate" | "challenging" | "very_challenging";
  timeframe: string;
}

export interface GPASemesterPlan {
  term: string;
  credits: number;
  targetGPA: number;
  courses: GPARecoveryCourse[];
}

export interface GPARecoveryCourse {
  code: string;
  name: string;
  credits: number;
  targetGrade: string;
  difficulty: "low" | "medium" | "high";
}

// ----------------------------------------------------------------------------
// Progress Audit Canvas (Degree Progress Tracking)
// ----------------------------------------------------------------------------

export interface ProgressAuditCanvasData {
  id: string;
  student: { id: string; name: string };
  major: string;
  catalogYear: string;
  expectedGraduation: string;

  overallProgress: {
    totalRequired: number;
    completed: number;
    inProgress: number;
    remaining: number;
    percentComplete: number;
  };

  categories: ProgressCategory[];
  milestones: ProgressMilestone[];
  alerts: ProgressAlert[];

  lastUpdated: string;
}

export interface ProgressCategory {
  id: string;
  name: string;
  type: "core" | "major" | "elective" | "general_ed" | "minor";
  required: number;
  completed: number;
  inProgress: number;
  requirements: ProgressRequirement[];
}

export interface ProgressRequirement {
  id: string;
  name: string;
  description?: string;
  credits: number;
  status: "completed" | "in_progress" | "not_started" | "waived";
  satisfiedBy?: string; // Course code that satisfied this
  grade?: string;
  alternatives?: string[]; // Alternative courses that could satisfy
}

export interface ProgressMilestone {
  id: string;
  name: string;
  dueDate?: string;
  status: "completed" | "upcoming" | "overdue" | "at_risk";
  description: string;
}

export interface ProgressAlert {
  id: string;
  type: "warning" | "error" | "info";
  message: string;
  category?: string;
  actionRequired?: string;
}

// ============================================================================
// Thinking Level Configuration
// ============================================================================

/**
 * Thinking level for Gemini extended reasoning
 */
export type ThinkingLevel = 'off' | 'fast' | 'balanced' | 'deep';

// ============================================================================
// ChainOfThought Types
// ============================================================================

/**
 * Step status for ChainOfThought timeline
 */
export type ChainOfThoughtStepStatus = 'pending' | 'active' | 'complete' | 'error';

/**
 * Step type determines the icon displayed
 */
export type ChainOfThoughtStepType = 'thinking' | 'search' | 'tool' | 'retrieve' | 'generate' | 'verify';

/**
 * Individual step in the ChainOfThought timeline
 */
export interface ChainOfThoughtStep {
  id: string;
  type: 'reasoning' | 'tool' | 'text';
  timestamp: number;
  // Reasoning-specific
  text?: string;
  isStreaming?: boolean;
  duration?: number;
  // Tool-specific
  toolName?: string;
  state?: 'input-available' | 'output-available' | 'output-error';
  input?: unknown;
  output?: unknown;
  errorText?: string;
}

/**
 * Aggregated steps for a message
 */
export interface AggregatedSteps {
  steps: ChainOfThoughtStep[];
  isStreaming: boolean;
  status: 'thinking' | 'executing' | 'complete' | 'error';
}

/**
 * Result of analyzing message complexity for auto-detection
 */
export interface MessageComplexityResult {
  shouldUseChainOfThought: boolean;
  hasReasoning: boolean;
  toolCount: number;
  reasoningPartCount: number;
}

// ============================================================================
// Knowledge Base Sources
// ============================================================================

export interface KBSourcePart {
  sources: KBSource[];
}

export interface KBSource {
  title: string;
  filename: string;
  documentId: string;
  pageNumber?: number;
  sectionTitle?: string;
}

// ============================================================================
// Data Types Registry
// ============================================================================

export type MyDataTypes = {
  createDocument: CreateDocumentPart;
  createCanvas: CreateCanvasPart;
  kbSources: KBSourcePart;
};

export type MyUiMessage = UIMessage<
  { documentId?: string; canvasId?: string; mentionedStudents?: MentionedStudent[]; mentionedDonors?: MentionedDonor[]; mentionedFiles?: MentionedFile[] },
  MyDataTypes
>;

/**
 * Mentionable student type for @mentions feature
 */
export interface MentionableStudent {
  student_id: string;
  name_first: string;
  name_last: string;
  preferred_name?: string;
  email_primary: string;
  class_level: string;
  primary_major_id: string;
  risk_flags: string[];
}

/**
 * Mentioned student in a message
 */
export interface MentionedStudent {
  student_id: string;
  display_name: string;
}

/**
 * Mentionable donor for @ mention autocomplete
 */
export interface MentionableDonor {
  donor_id: string;
  first_name?: string;
  last_name?: string;
  organization_name?: string;
  primary_email?: string;
  constituency: string;
  giving_level: string;
  lifetime_giving: number;
}

/**
 * Mentioned donor in a message
 */
export interface MentionedDonor {
  donor_id: string;
  display_name: string;
}

/**
 * Mentionable file/document type for #mentions feature
 */
export interface MentionableFile {
  id: string;
  title: string;
  filename: string;
  fileType: string;
  totalChunks: number;
  status: "pending" | "processing" | "ready" | "error";
}

/**
 * Mentioned file in a message
 */
export interface MentionedFile {
  file_id: string;
  display_name: string;
}
