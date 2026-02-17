/**
 * Agent 2: CaseloadMonitorAgent Tools
 *
 * Tools for monitoring advisor caseloads and identifying at-risk students.
 */

export * from './get-advisor-caseload';
export * from './get-student-lms-engagement';
export * from './calculate-risk-score';

// Re-export shared tools from Agent 1
export {
  getStudentAcademicRecord,
  getStudentAcademicRecordTool,
} from '../appointment-prep/get-student-academic-record';
export {
  getStudentCourseDetails,
  getStudentCourseDetailsTool,
} from '../appointment-prep/get-student-course-details';
export {
  getStudentAdvisingHistory,
  getStudentAdvisingHistoryTool,
} from '../appointment-prep/get-student-advising-history';
