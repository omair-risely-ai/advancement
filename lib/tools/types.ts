/**
 * Tool Types and Schemas for AI Advisor Tools
 *
 * This file defines all TypeScript interfaces and schemas for the 44 tools
 * used across 9 academic advising AI agents.
 */

import { z } from 'zod';

// ============================================================================
// Common Types
// ============================================================================

export interface StudentReference {
  student_id: string;
  name_first: string;
  name_last: string;
  email_primary: string;
}

export interface CourseReference {
  course_id: string;
  course_code: string;
  course_name: string;
  credits: number;
}

export interface StaffReference {
  staff_id: string;
  name: string;
  email: string;
  role: string;
}

// ============================================================================
// Agent 1: AppointmentPrepAgent Tools
// ============================================================================

export interface AcademicRecord {
  student_id: string;
  cumulative_gpa: number;
  term_gpa: number;
  credits_completed: number;
  credits_remaining: number;
  academic_standing: 'Good Standing' | 'Probation' | 'Warning' | 'Suspension';
  enrollment_status: 'Active' | 'Leave of Absence' | 'Withdrawn' | 'Graduated';
  class_level: 'FR' | 'SO' | 'JR' | 'SR' | 'GR';
  program_level: 'UG' | 'Grad' | 'Certificate';
  anticipated_grad_term: string;
}

export interface CourseDetails {
  student_id: string;
  term: string;
  courses: {
    course_id: string;
    course_code: string;
    course_name: string;
    instructor: string;
    current_grade?: string;
    assignment_completion_rate: number;
    attendance_rate: number;
    last_login?: string;
    engagement_score: number;
  }[];
}

export interface AdvisingHistory {
  student_id: string;
  meetings: {
    meeting_id: string;
    date: string;
    advisor: StaffReference;
    topics: string[];
    notes: string;
    action_items: {
      item: string;
      due_date?: string;
      status: 'pending' | 'completed' | 'overdue';
    }[];
  }[];
  alerts: {
    alert_id: string;
    created_date: string;
    priority: 'critical' | 'high' | 'medium' | 'low';
    description: string;
    status: 'open' | 'in_progress' | 'resolved';
  }[];
}

export interface FinancialAidData {
  student_id: string;
  outstanding_balance: number;
  holds: {
    hold_type: string;
    source: string;
    description: string;
    amount?: number;
  }[];
  aid_packages: {
    package_type: string;
    amount: number;
    status: 'awarded' | 'accepted' | 'disbursed' | 'pending';
  }[];
}

export interface DegreeStatus {
  student_id: string;
  program_plan: string;
  major: string;
  minor?: string;
  total_requirements: number;
  completed_requirements: number;
  in_progress_requirements: number;
  remaining_requirements: {
    category: string;
    requirement: string;
    credits_needed: number;
    courses_needed: string[];
  }[];
  on_track: boolean;
}

// ============================================================================
// Agent 2: CaseloadMonitorAgent Tools
// ============================================================================

export interface AdvisorCaseload {
  advisor_id: string;
  students: {
    student_id: string;
    name: string;
    class_level: string;
    major: string;
    risk_level?: 'critical' | 'high' | 'medium' | 'low';
    last_contact_date?: string;
    days_since_contact?: number;
  }[];
  total_students: number;
  at_risk_count: number;
  critical_count: number;
}

export interface LMSEngagement {
  student_id: string;
  term: string;
  overall_engagement_score: number;
  last_login: string;
  days_since_login: number;
  course_engagement: {
    course_id: string;
    course_code: string;
    logins_per_week: number;
    assignments_on_time: number;
    assignments_late: number;
    assignments_missing: number;
    discussion_posts: number;
    time_on_platform_hours: number;
  }[];
}

export interface RiskScore {
  student_id: string;
  overall_risk_level: 'critical' | 'high' | 'medium' | 'low';
  risk_score: number; // 0-100
  risk_factors: {
    factor: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    description: string;
    detected_date: string;
  }[];
  recommended_actions: string[];
}

// ============================================================================
// Agent 3: EarlyAlertTriageAgent Tools
// ============================================================================

export interface CoursePerformance {
  student_id: string;
  term: string;
  courses: {
    course_id: string;
    course_code: string;
    current_grade: string;
    grade_percentage: number;
    midterm_grade?: string;
    grade_trend: 'improving' | 'stable' | 'declining';
    assignments_missing: number;
    is_failing: boolean;
    is_required_for_major: boolean;
  }[];
}

export interface AttendanceData {
  student_id: string;
  term: string;
  courses: {
    course_id: string;
    course_code: string;
    classes_total: number;
    classes_attended: number;
    classes_absent: number;
    attendance_rate: number;
    consecutive_absences: number;
  }[];
}

export interface CoursePrerequisites {
  course_id: string;
  course_code: string;
  prerequisites: {
    prerequisite_id: string;
    prerequisite_code: string;
    type: 'required' | 'recommended' | 'corequisite';
  }[];
  blocks_courses: string[]; // courses that require this as prerequisite
}

export interface Alert {
  alert_id: string;
  student_id: string;
  alert_type: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  assigned_to: StaffReference;
  created_date: string;
  due_date?: string;
  status: 'open' | 'in_progress' | 'resolved';
}

// ============================================================================
// Agent 4: ScribeAgent Tools
// ============================================================================

export interface MeetingTranscript {
  transcript: string;
  parsed_sections: {
    topics_discussed: string[];
    decisions_made: string[];
    student_concerns: string[];
    advisor_recommendations: string[];
  };
}

export interface ActionItem {
  item: string;
  assignee: 'student' | 'advisor' | 'other';
  due_date?: string;
  priority: 'high' | 'medium' | 'low';
}

export interface MeetingNotes {
  meeting_id: string;
  student_id: string;
  advisor_id: string;
  date: string;
  topics: string[];
  summary: string;
  action_items: ActionItem[];
  next_steps: string;
  follow_up_date?: string;
}

// ============================================================================
// Agent 5: GraduationRiskAnalyzer Tools
// ============================================================================

export interface DegreeRequirements {
  program_id: string;
  major_id: string;
  minor_id?: string;
  total_credits_required: number;
  requirements: {
    category: string;
    requirement_name: string;
    credits_required: number;
    courses_that_satisfy: string[];
    is_completed: boolean;
  }[];
}

export interface CourseCatalog {
  course_id: string;
  course_code: string;
  course_name: string;
  credits: number;
  prerequisites: string[];
  corequisites?: string[];
  offered_terms: ('Fall' | 'Spring' | 'Summer' | 'All')[];
  is_fall_only: boolean;
  is_spring_only: boolean;
}

export interface GraduationTimeline {
  student_id: string;
  expected_graduation: string;
  projected_graduation: string;
  on_track: boolean;
  semesters_remaining: number;
  credits_per_semester_needed: number;
  blockers: {
    type: 'failed_prerequisite' | 'course_availability' | 'credit_pace' | 'requirement_missing';
    description: string;
    courses_affected: string[];
  }[];
}

export interface RecoveryScenario {
  scenario_name: string;
  description: string;
  projected_graduation: string;
  additional_cost: number;
  additional_credits: number;
  workload_per_semester: number;
  steps: {
    term: string;
    action: string;
    courses: string[];
  }[];
  feasibility: 'high' | 'medium' | 'low';
}

// ============================================================================
// Agent 6: MajorChangeCounselorAgent Tools
// ============================================================================

export interface MajorFitAnalysis {
  student_id: string;
  current_major: string;
  fit_score: number; // 0-100
  strengths: string[];
  concerns: string[];
  performance_in_major_courses: {
    major_gpa: number;
    overall_gpa: number;
    courses_passed: number;
    courses_failed: number;
  };
  alternative_majors: Array<{
    major: string;
    fit_score: number;
    reasoning: string;
    credits_transferable: number;
  }>;
}

export interface CourseOverlap {
  current_major: string;
  candidate_major: string;
  completed_courses_that_transfer: string[];
  courses_that_count_toward_both: number;
  additional_courses_needed: string[];
  wasted_credits: number;
}

export interface MajorChangeImpact {
  student_id: string;
  current_major: string;
  proposed_major: string;
  timeline_impact: {
    current_graduation_date: string;
    new_graduation_date: string;
    additional_semesters: number;
  };
  financial_impact: {
    additional_tuition_cost: number;
    lost_credits: number;
    new_credits_needed: number;
  };
  academic_impact: {
    courses_to_drop: string[];
    courses_to_add: string[];
    courses_to_retake: string[];
  };
}

export interface TransitionPlan {
  student_id: string;
  from_major: string;
  to_major: string;
  semesters: Array<{
    term: string;
    year: number;
    courses: Array<{
      course_code: string;
      course_name: string;
      credits: number;
      satisfies: string; // which requirement
    }>;
    total_credits: number;
  }>;
  graduation_term: string;
  notes: string[];
}

export interface CareerOutcomes {
  major: string;
  median_starting_salary: number;
  employment_rate: number;
  top_employers: string[];
  common_job_titles: string[];
  graduate_school_rate: number;
}

// ============================================================================
// Agent 7: DegreeAuditExplainerAgent Tools
// ============================================================================

export interface DegreeAudit {
  student_id: string;
  audit_date: string;
  requirements: {
    category: string;
    requirement_id: string;
    requirement_name: string;
    technical_description: string;
    credits_required: number;
    credits_completed: number;
    status: 'complete' | 'in_progress' | 'not_started';
    courses_applied: {
      course_code: string;
      credits: number;
    }[];
  }[];
}

export interface PlainLanguageExplanation {
  technical_term: string;
  plain_language: string;
  examples: string[];
  why_required: string;
}

export interface SubstitutionExplanation {
  course_code: string;
  requirement_name: string;
  was_counted: boolean;
  reason: string;
  alternative_courses?: string[];
}

// ============================================================================
// Agent 8: DegreePlanningAssistantAgent Tools
// ============================================================================

export interface DegreePlan {
  student_id: string;
  plan_id: string;
  created_date: string;
  target_graduation: string;
  semesters: Array<{
    term: string;
    year: number;
    courses: Array<{
      course_code: string;
      course_name: string;
      credits: number;
      satisfies: string[]; // requirements this course fulfills
      is_prerequisite_for: string[];
    }>;
    total_credits: number;
  }>;
  total_semesters: number;
  includes_summer: boolean;
}

export interface PrerequisiteValidation {
  course_code: string;
  student_id: string;
  is_eligible: boolean;
  missing_prerequisites: string[];
  prerequisites_in_progress: string[];
}

export interface CourseAvailability {
  course_code: string;
  term: string;
  is_offered: boolean;
  sections: {
    section_id: string;
    instructor: string;
    days: string;
    time: string;
    location: string;
    seats_available: number;
    seats_total: number;
  }[];
}

export interface OptimizedSequence {
  semesters: {
    term: string;
    courses: {
      course_code: string;
      course_name: string;
      credits: number;
      reason: string;
    }[];
    total_credits: number;
  }[];
}

export interface WorkloadCalculation {
  term: string;
  courses: string[];
  total_credits: number;
  estimated_difficulty: 'light' | 'moderate' | 'heavy' | 'very_heavy';
  difficulty_factors: string[];
}

export interface ElectiveRecommendation {
  course_code: string;
  course_name: string;
  credits: number;
  relevance_score: number; // 0-100
  reasoning: string;
  fulfills_requirements: string[];
}

export interface PlanFeasibility {
  student_id: string;
  is_feasible: boolean;
  issues: Array<{
    type: 'prerequisite_conflict' | 'course_availability' | 'overload' | 'underload' | 'missing_requirement';
    severity: 'blocking' | 'warning' | 'info';
    description: string;
    affected_courses: string[];
    suggested_fix?: string;
  }>;
  overall_assessment: string;
}

// ============================================================================
// Agent 9: AcademicInterventionOrchestratorAgent Tools
// ============================================================================

export interface StudentRiskProfile {
  student_id: string;
  risk_level: 'critical' | 'high' | 'medium' | 'low';
  risk_score: number;
  academic_factors: string[];
  engagement_factors: string[];
  financial_factors: string[];
  personal_factors?: string[];
}

export interface InterventionRecommendation {
  student_id: string;
  intervention_type: 'tutoring' | 'counseling' | 'advising' | 'financial_aid' | 'accessibility' | 'mentoring' | 'academic_coaching';
  priority: 'urgent' | 'high' | 'medium' | 'low';
  timeline: string;
  rationale: string;
  expected_outcome: string;
}

export interface InterventionCase {
  case_id: string;
  student_id: string;
  opened_date: string;
  opened_by: StaffReference;
  case_owner: StaffReference;
  intervention_type: string;
  status: 'active' | 'monitoring' | 'closed' | 'escalated';
  priority: 'urgent' | 'high' | 'medium' | 'low';
  interventions_provided: Array<{
    date: string;
    service: string;
    provider: string;
    notes: string;
  }>;
  next_review_date?: string;
}

export interface InterventionNeeds {
  student_id: string;
  recommended_services: {
    service_type: 'tutoring' | 'counseling' | 'advising' | 'financial_aid' | 'disability_services' | 'career_services';
    priority: 'immediate' | 'high' | 'medium';
    reason: string;
  }[];
}

export interface MultiDepartmentPlan {
  student_id: string;
  case_id: string;
  departments_involved: string[];
  coordinated_plan: Array<{
    department: string;
    action: string;
    timeline: string;
    owner: StaffReference;
    status: 'pending' | 'in_progress' | 'completed';
  }>;
  next_review_date: string;
  coordination_notes: string;
}

export interface OutreachSequence {
  student_id: string;
  touchpoints: {
    touchpoint_id: string;
    type: 'email' | 'phone' | 'sms' | 'meeting' | 'referral';
    scheduled_date: string;
    content: string;
    assigned_to: StaffReference;
  }[];
}

export interface InterventionProgress {
  intervention_id: string;
  student_id: string;
  start_date: string;
  current_status: 'engaged' | 'partially_engaged' | 'not_engaged' | 'completed';
  sessions_scheduled: number;
  sessions_attended: number;
  last_contact_date?: string;
  progress_notes: string[];
  next_steps: string[];
}

export interface InterventionOutcome {
  intervention_id: string;
  student_id: string;
  start_date: string;
  end_date: string;
  services_provided: string[];
  student_engaged: boolean;
  result: 'improved' | 'stable' | 'declined' | 'withdrew';
  metrics: {
    gpa_change?: number;
    attendance_change?: number;
    engagement_change?: number;
  };
  effectiveness_score: number; // 0-100
  recommendations_for_future: string[];
}

// ============================================================================
// Agent 10: AdvancementAgent Tools
// ============================================================================

export interface DonorProfile {
  donor_id: string;
  external_ids: {
    salesforce?: string;
    raiser_edge?: string;
  };
  // Person fields
  first_name?: string;
  last_name?: string;
  organization_name?: string;
  primary_email?: string;
  primary_phone?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  // Donor-specific fields
  constituency: 'alumni' | 'parent' | 'friend' | 'corporation' | 'foundation' | 'other';
  class_year?: string;
  graduation_year?: string;
  giving_level: 'Major Donor' | 'Leadership' | 'Mid-Level' | 'Annual' | 'First-Time' | 'Lapsed';
  // Giving metrics
  lifetime_giving: number;
  total_gift_count: number;
  avg_gift_size: number;
  largest_gift: number;
  first_gift_date: string;
  last_gift_date: string;
  last_gift_amount: number;
  // Fiscal year metrics
  cfy_giving: number; // Current fiscal year
  lfy_giving: number; // Last fiscal year
  cfy_gift_count: number;
  lfy_gift_count: number;
  number_of_fys_gave: number; // Number of fiscal years with gifts
  // Engagement metrics
  rfm_score: number; // Recency, Frequency, Monetary score (0-100)
  giving_frequency: 'monthly' | 'quarterly' | 'annual' | 'sporadic' | 'one-time';
  retention_pattern?: string; // e.g., "111101" (gave in FY1, FY2, FY3, FY4, not FY5, gave FY6)
  preferred_designation?: string;
  // Status flags
  is_lybunt: boolean; // Last Year But Unfortunately Not This Year
  is_sybunt: boolean; // Some Years But Unfortunately Not This Year
  is_major_donor: boolean;
  is_active: boolean;
  last_contact_date?: string;
  last_synced_at: string;
}

export interface DonationTransaction {
  transaction_id: string;
  donor_id: string;
  gift_date: string;
  amount: number;
  fiscal_year: string;
  // Designation
  designation: string;
  designation_text?: string;
  department?: string;
  fund_name?: string;
  // Gift type
  type: 'Cash' | 'Check' | 'Credit Card' | 'Stock' | 'In-Kind' | 'Planned Gift' | 'Pledge Payment' | 'Other';
  payment_method?: string;
  // Campaign/appeal
  campaign?: string;
  appeal?: string;
  solicitor?: string;
  // Pledge tracking
  is_pledge: boolean;
  original_amount?: number; // Pledge amount
  balance?: number; // Remaining pledge balance
  amount_paid?: number;
  last_payment_date?: string;
  last_payment_amount?: number;
  pledge_frequency?: 'monthly' | 'quarterly' | 'annual' | 'one-time';
  // Metadata
  notes?: string;
  acknowledgment_sent?: boolean;
  acknowledgment_date?: string;
  receipt_number?: string;
}

export interface DonorCapacity {
  donor_id: string;
  capacity_rating: 'A+' | 'A' | 'B' | 'C' | 'D' | 'Unknown';
  estimated_capacity: number;
  wealth_indicators: {
    type: 'real_estate' | 'business_affiliation' | 'board_membership' | 'philanthropy' | 'public_records';
    description: string;
    estimated_value?: string;
    confidence: 'verified' | 'likely' | 'possible';
    source: string;
  }[];
  capacity_score: number; // 0-100
  research_date?: string;
  next_review_date?: string;
}

export interface CultivationPlan {
  plan_id: string;
  donor_id: string;
  donor_name: string;
  status: 'active' | 'completed' | 'on_hold';
  stage: 'identification' | 'cultivation' | 'solicitation' | 'stewardship';
  priority: 'urgent' | 'high' | 'medium' | 'low';
  suggested_ask_amount: number;
  ask_timeline?: string;
  moves_management: {
    move_id: string;
    date: string;
    type: 'meeting' | 'call' | 'email' | 'event' | 'visit' | 'proposal';
    description: string;
    outcome?: string;
    assigned_to: string;
  }[];
  next_step: string;
  next_step_date?: string;
  notes?: string;
}

export interface EngagementOpportunity {
  opportunity_id: string;
  donor_id: string;
  type: 'event_invitation' | 'campus_visit' | 'student_meeting' | 'project_tour' | 'donor_reception' | 'other';
  event_name?: string;
  event_date?: string;
  location?: string;
  description: string;
  invitation_sent: boolean;
  rsvp_status?: 'yes' | 'no' | 'maybe' | 'pending';
  attended?: boolean;
}

export interface CampaignProgress {
  campaign_id: string;
  campaign_name: string;
  goal: number;
  raised: number;
  donor_count: number;
  progress_percentage: number;
  start_date: string;
  end_date: string;
  status: 'planning' | 'active' | 'completed' | 'on_hold';
  top_gifts: {
    donor_name: string;
    amount: number;
    date: string;
  }[];
  milestones: {
    milestone: string;
    target_amount: number;
    achieved: boolean;
    date_achieved?: string;
  }[];
}

export interface LapsedDonorProfile {
  donor_id: string;
  donor_name: string;
  email?: string;
  constituency: string;
  lifetime_giving: number;
  last_gift_amount: number;
  last_gift_date: string;
  years_lapsed: number;
  days_lapsed: number;
  years_of_giving: number;
  reactivation_priority: 'high' | 'medium' | 'low';
  reactivation_strategy: string;
}

export interface OverduePledge {
  pledge_id: string;
  donor_id: string;
  donor_name: string;
  email?: string;
  phone?: string;
  original_amount: number;
  balance: number;
  amount_paid: number;
  last_payment_date?: string;
  days_overdue: number;
  designation: string;
  fiscal_year: string;
  donor_tier: 'Major' | 'Mid-Level' | 'Annual';
  notes?: string;
}

export interface PatternDeviation {
  donor_id: string;
  donor_name: string;
  last_gift_amount: number;
  months_since_last_gift: number;
  years_of_giving: number;
  risk_score: number;
  retention_pattern?: string;
  deviation_type: 'LYBUNT' | 'giving_decrease' | 'frequency_change';
  recommended_action: string;
}

export interface ProspectResearch {
  prospect_name: string;
  company_name?: string;
  location?: string;
  search_results: {
    title: string;
    url: string;
    snippet: string;
    source: string;
    relevance: 'high' | 'medium' | 'low';
  }[];
  wealth_indicators: {
    type: 'real_estate' | 'business_affiliation' | 'board_membership' | 'philanthropy' | 'public_records';
    description: string;
    estimated_value?: string;
    confidence: 'verified' | 'likely' | 'possible';
    source: string;
  }[];
  capacity_score: number;
  suggested_ask_range: {
    min: number;
    max: number;
    label: string;
  };
  research_date: string;
  next_steps: string[];
}

export interface EmailDraft {
  subject: string;
  body: string;
  recipients: string[];
  email_type: 'thank_you' | 'solicitation' | 'lapsed_reengagement' | 'event_invitation' | 'follow_up';
  personalization_notes: string[];
  tone: string;
}

// ============================================================================
// Zod Schemas for Runtime Validation (for AI SDK tools)
// ============================================================================

export const studentIdSchema = z.object({
  student_id: z.string().describe('The student ID'),
});

export const advisorIdSchema = z.object({
  advisor_id: z.string().describe('The advisor ID'),
});

export const courseIdSchema = z.object({
  course_id: z.string().describe('The course ID'),
});

export const termSchema = z.object({
  term: z.string().describe('The academic term (e.g., Fall 2024, Spring 2025)'),
});

export const majorComparisonSchema = z.object({
  student_id: z.string().describe('The student ID'),
  current_major: z.string().describe('Current major code'),
  candidate_major: z.string().describe('Candidate major code to compare'),
});

export const degreeAuditSchema = z.object({
  student_id: z.string().describe('The student ID'),
  requirement_id: z.string().optional().describe('Specific requirement ID to explain'),
});

export const coursePlanningSchema = z.object({
  student_id: z.string().describe('The student ID'),
  target_graduation: z.string().describe('Target graduation date'),
  include_summer: z.boolean().optional().describe('Whether to include summer terms'),
});
