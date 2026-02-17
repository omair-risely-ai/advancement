/**
 * Agent 5: GraduationRiskAnalyzer Tools
 *
 * Tools for analyzing graduation risk and generating recovery scenarios.
 */

export * from './get-degree-requirements';
export * from './get-course-catalog';
export * from './calculate-graduation-timeline';
export * from './identify-blocking-courses';
export * from './check-credit-pace';
export * from './generate-recovery-scenarios';

// Re-export shared tools
export {
  getAdvisorCaseload,
  getAdvisorCaseloadTool,
} from '../caseload-monitor/get-advisor-caseload';
export {
  getStudentAcademicRecord,
  getStudentAcademicRecordTool,
} from '../appointment-prep/get-student-academic-record';
