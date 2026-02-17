/**
 * AI Advisor Tools Registry
 *
 * Centralized export of all tools for AI agents.
 *
 * Status: ALL AGENTS COMPLETE ✅
 * ✅ Agent 1: AppointmentPrepAgent (6 tools)
 * ✅ Agent 2: CaseloadMonitorAgent (3 tools)
 * ✅ Agent 3: EarlyAlertTriageAgent (4 tools)
 * ✅ Agent 4: MeetingScribeAgent (3 tools)
 * ✅ Agent 5: GraduationRiskAnalyzer (6 tools)
 * ✅ Agent 6: MajorChangeAdvisorAgent (4 tools)
 * ✅ Agent 7: DegreeAuditAgent (5 tools)
 * ✅ Agent 8: DegreePlanningAgent (6 tools)
 * ✅ Agent 9: InterventionCoordinatorAgent (5 tools)
 * ✅ Agent 10: KnowledgeBaseAgent (3 tools)
 * ✅ Agent 11: AdvancementAgent (19 tools)
 *
 * Total: 66 tools implemented across 11 agents
 */

// ============================================================================
// Import all tools
// ============================================================================

// Agent 1: AppointmentPrepAgent
import {
  getStudentAcademicRecord,
  getStudentAcademicRecordTool,
} from './agents/appointment-prep/get-student-academic-record';
import {
  getStudentCourseDetails,
  getStudentCourseDetailsTool,
} from './agents/appointment-prep/get-student-course-details';
import {
  getStudentAdvisingHistory,
  getStudentAdvisingHistoryTool,
} from './agents/appointment-prep/get-student-advising-history';
import {
  getStudentFinancialAidData,
  getStudentFinancialAidDataTool,
} from './agents/appointment-prep/get-student-financialaid-data';
import {
  getStudentDegreeStatus,
  getStudentDegreeStatusTool,
} from './agents/appointment-prep/get-student-degree-status';
import {
  searchStudentByName,
  searchStudentByNameTool,
} from './agents/appointment-prep/search-student-by-name';

// Agent 2: CaseloadMonitorAgent
import {
  getAdvisorCaseload,
  getAdvisorCaseloadTool,
} from './agents/caseload-monitor/get-advisor-caseload';
import {
  getStudentLMSEngagement,
  getStudentLMSEngagementTool,
} from './agents/caseload-monitor/get-student-lms-engagement';
import {
  calculateRiskScoreForStudent,
  calculateRiskScoreTool,
} from './agents/caseload-monitor/calculate-risk-score';

// Agent 5: GraduationRiskAnalyzer
import {
  getDegreeRequirements,
  getDegreeRequirementsTool,
} from './agents/graduation-risk/get-degree-requirements';
import {
  getCourseCatalog,
  getCourseCatalogTool,
} from './agents/graduation-risk/get-course-catalog';
import {
  calculateGraduationTimelineForStudent,
  calculateGraduationTimelineTool,
} from './agents/graduation-risk/calculate-graduation-timeline';
import {
  identifyBlockingCourses,
  identifyBlockingCoursesTool,
} from './agents/graduation-risk/identify-blocking-courses';
import {
  checkCreditPaceForStudent,
  checkCreditPaceTool,
} from './agents/graduation-risk/check-credit-pace';
import {
  generateRecoveryScenariosForStudent,
  generateRecoveryScenariosTool,
} from './agents/graduation-risk/generate-recovery-scenarios';

// Agent 3: EarlyAlertTriageAgent
import { getPendingAlertsTool } from './agents/early-alert-triage/get-pending-alerts';
import { categorizeAlertTool } from './agents/early-alert-triage/categorize-alert';
import { recommendAlertActionTool } from './agents/early-alert-triage/recommend-alert-action';
import { bulkAssignAlertsTool } from './agents/early-alert-triage/bulk-assign-alerts';

// Agent 4: MeetingScribeAgent
import { createMeetingNotesTool } from './agents/scribe/create-meeting-notes';
import { extractActionItemsTool } from './agents/scribe/extract-action-items';
import { scheduleFollowUpTool } from './agents/scribe/schedule-follow-up';

// Agent 6: MajorChangeAdvisorAgent
import { analyzeMajorFitTool } from './agents/major-change/analyze-major-fit';
import { compareDegreeRequirementsTool } from './agents/major-change/compare-degree-requirements';
import { calculateMajorChangeImpactTool } from './agents/major-change/calculate-major-change-impact';
import { generateTransitionPlanTool } from './agents/major-change/generate-transition-plan';

// Agent 7: DegreeAuditAgent
import { runDegreeAuditTool } from './agents/degree-audit/run-degree-audit';
import { identifyMissingRequirementsTool } from './agents/degree-audit/identify-missing-requirements';
import { verifyGraduationEligibilityTool } from './agents/degree-audit/verify-graduation-eligibility';
import { checkSubstitutionEligibilityTool } from './agents/degree-audit/check-substitution-eligibility';
import { generateDegreeAuditReportTool } from './agents/degree-audit/generate-degree-audit-report';

// Agent 8: DegreePlanningAgent
import { generateDegreePlanTool } from './agents/degree-planning/generate-degree-plan';
import { optimizeCourseSequenceTool } from './agents/degree-planning/optimize-course-sequence';
import { checkCourseAvailabilityTool } from './agents/degree-planning/check-course-availability';
import { suggestElectivesTool } from './agents/degree-planning/suggest-electives';
import { validatePlanFeasibilityTool } from './agents/degree-planning/validate-plan-feasibility';
import { updatePlanAfterGradeTool } from './agents/degree-planning/update-plan-after-grade';

// Agent 9: InterventionCoordinatorAgent
import { recommendInterventionTool } from './agents/intervention/recommend-intervention';
import { createInterventionCaseTool } from './agents/intervention/create-intervention-case';
import { trackInterventionProgressTool } from './agents/intervention/track-intervention-progress';
import { coordinateMultiDepartmentSupportTool } from './agents/intervention/coordinate-multi-department-support';
import { measureInterventionEffectivenessTool } from './agents/intervention/measure-intervention-effectiveness';

// Agent 10: KnowledgeBaseAgent
import {
  searchKnowledgeBaseTool,
  searchKnowledgeBaseImpl,
  understandQueryTool,
  understandQueryImpl,
  addResourceTool,
  addResourceImpl,
} from './agents/knowledge-base';

// Agent 11: AdvancementAgent (19 tools)
import { advancementTools } from './agents/advancement';

// ============================================================================
// Re-export all tools
// ============================================================================

export {
  // Agent 1
  getStudentAcademicRecord,
  getStudentAcademicRecordTool,
  getStudentCourseDetails,
  getStudentCourseDetailsTool,
  getStudentAdvisingHistory,
  getStudentAdvisingHistoryTool,
  getStudentFinancialAidData,
  getStudentFinancialAidDataTool,
  getStudentDegreeStatus,
  getStudentDegreeStatusTool,
  searchStudentByName,
  searchStudentByNameTool,
  // Agent 2
  getAdvisorCaseload,
  getAdvisorCaseloadTool,
  getStudentLMSEngagement,
  getStudentLMSEngagementTool,
  calculateRiskScoreForStudent,
  calculateRiskScoreTool,
  // Agent 5
  getDegreeRequirements,
  getDegreeRequirementsTool,
  getCourseCatalog,
  getCourseCatalogTool,
  calculateGraduationTimelineForStudent,
  calculateGraduationTimelineTool,
  identifyBlockingCourses,
  identifyBlockingCoursesTool,
  checkCreditPaceForStudent,
  checkCreditPaceTool,
  generateRecoveryScenariosForStudent,
  generateRecoveryScenariosTool,
};

// ============================================================================
// Re-export utilities
// ============================================================================

export * from './types';
export * from './shared/risk-calculator';
export * from './shared/timeline-calculator';
export * from './shared/data-fetchers';

// ============================================================================
// Tool Collections for Easy Import
// ============================================================================

/**
 * All tools for AppointmentPrepAgent
 */
export const appointmentPrepTools = {
  searchStudentByName: searchStudentByNameTool,
  getStudentAcademicRecord: getStudentAcademicRecordTool,
  getStudentCourseDetails: getStudentCourseDetailsTool,
  getStudentAdvisingHistory: getStudentAdvisingHistoryTool,
  getStudentFinancialAidData: getStudentFinancialAidDataTool,
  getStudentDegreeStatus: getStudentDegreeStatusTool,
};

/**
 * All tools for CaseloadMonitorAgent
 */
export const caseloadMonitorTools = {
  getAdvisorCaseload: getAdvisorCaseloadTool,
  getStudentLMSEngagement: getStudentLMSEngagementTool,
  calculateRiskScore: calculateRiskScoreTool,
};

/**
 * All tools for GraduationRiskAnalyzer
 */
export const graduationRiskTools = {
  getDegreeRequirements: getDegreeRequirementsTool,
  getCourseCatalog: getCourseCatalogTool,
  calculateGraduationTimeline: calculateGraduationTimelineTool,
  identifyBlockingCourses: identifyBlockingCoursesTool,
  checkCreditPace: checkCreditPaceTool,
  generateRecoveryScenarios: generateRecoveryScenariosTool,
};

/**
 * All tools for EarlyAlertTriageAgent
 */
export const earlyAlertTriageTools = {
  getPendingAlerts: getPendingAlertsTool,
  categorizeAlert: categorizeAlertTool,
  recommendAlertAction: recommendAlertActionTool,
  bulkAssignAlerts: bulkAssignAlertsTool,
};

/**
 * All tools for MeetingScribeAgent
 */
export const meetingScribeTools = {
  createMeetingNotes: createMeetingNotesTool,
  extractActionItems: extractActionItemsTool,
  scheduleFollowUp: scheduleFollowUpTool,
};

/**
 * All tools for MajorChangeAdvisorAgent
 */
export const majorChangeAdvisorTools = {
  analyzeMajorFit: analyzeMajorFitTool,
  compareDegreeRequirements: compareDegreeRequirementsTool,
  calculateMajorChangeImpact: calculateMajorChangeImpactTool,
  generateTransitionPlan: generateTransitionPlanTool,
};

/**
 * All tools for DegreeAuditAgent
 */
export const degreeAuditTools = {
  runDegreeAudit: runDegreeAuditTool,
  identifyMissingRequirements: identifyMissingRequirementsTool,
  verifyGraduationEligibility: verifyGraduationEligibilityTool,
  checkSubstitutionEligibility: checkSubstitutionEligibilityTool,
  generateDegreeAuditReport: generateDegreeAuditReportTool,
};

/**
 * All tools for DegreePlanningAgent
 */
export const degreePlanningTools = {
  generateDegreePlan: generateDegreePlanTool,
  optimizeCourseSequence: optimizeCourseSequenceTool,
  checkCourseAvailability: checkCourseAvailabilityTool,
  suggestElectives: suggestElectivesTool,
  validatePlanFeasibility: validatePlanFeasibilityTool,
  updatePlanAfterGrade: updatePlanAfterGradeTool,
};

/**
 * All tools for InterventionCoordinatorAgent
 */
export const interventionCoordinatorTools = {
  recommendIntervention: recommendInterventionTool,
  createInterventionCase: createInterventionCaseTool,
  trackInterventionProgress: trackInterventionProgressTool,
  coordinateMultiDepartmentSupport: coordinateMultiDepartmentSupportTool,
  measureInterventionEffectiveness: measureInterventionEffectivenessTool,
};

/**
 * All tools for KnowledgeBaseAgent (3 tools)
 */
export const knowledgeBaseTools = {
  understandQuery: understandQueryTool,
  searchKnowledgeBase: searchKnowledgeBaseTool,
  addResource: addResourceTool,
};

// Re-export advancement tools (19 tools)
export { advancementTools } from './agents/advancement';
export * from './agents/advancement';

// Re-export knowledge base tool implementations and tools
export { searchKnowledgeBaseImpl, understandQueryImpl, addResourceImpl };
export { understandQueryTool } from "./agents/knowledge-base/understand-query";
export { addResourceTool } from "./agents/knowledge-base/add-resource";
export { searchKnowledgeBaseTool } from "./agents/knowledge-base/search-knowledge-base";

/**
 * All 66 implemented tools across 11 agents
 */
export const allTools = {
  ...appointmentPrepTools,
  ...caseloadMonitorTools,
  ...earlyAlertTriageTools,
  ...meetingScribeTools,
  ...graduationRiskTools,
  ...majorChangeAdvisorTools,
  ...degreeAuditTools,
  ...degreePlanningTools,
  ...interventionCoordinatorTools,
  ...knowledgeBaseTools,
  ...advancementTools,
};
