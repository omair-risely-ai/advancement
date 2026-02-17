/**
 * Data Fetchers
 *
 * Utility functions to fetch data from mock data sources.
 * In production, these would query actual university systems (SIS, LMS, etc.)
 */

import { mockStudents } from '@/lib/mock-data/students';
import type { StudentProfile } from '@/lib/mock-data/students';
import { mockEnrollments } from '@/lib/mock-data/enrollments';
import { mockCatalogCourses, mockCourseOfferings } from '@/lib/mock-data/courses';
import { mockEngagementSummaries } from '@/lib/mock-data/lms-activity';
import { mockInvoices, mockFinancialAidPackages, mockFinancialHolds } from '@/lib/mock-data/financial';

/**
 * Get student by ID
 */
export function getStudentById(student_id: string): StudentProfile | null {
  return mockStudents.find((s) => s.student_id === student_id) || null;
}

/**
 * Search students by name (first name, last name, or full name)
 * Returns all students whose name contains the search term (case-insensitive)
 */
export function searchStudentsByName(searchTerm: string): StudentProfile[] {
  const normalizedSearch = searchTerm.toLowerCase().trim();

  if (!normalizedSearch) {
    return [];
  }

  return mockStudents.filter((student) => {
    const fullName = `${student.name_first} ${student.name_last}`.toLowerCase();
    const preferredFullName = student.preferred_name
      ? `${student.preferred_name} ${student.name_last}`.toLowerCase()
      : null;

    // Match against first name, last name, full name, or preferred name
    return (
      student.name_first.toLowerCase().includes(normalizedSearch) ||
      student.name_last.toLowerCase().includes(normalizedSearch) ||
      fullName.includes(normalizedSearch) ||
      (preferredFullName && preferredFullName.includes(normalizedSearch))
    );
  });
}

/**
 * Get students by advisor ID
 */
export function getStudentsByAdvisor(advisor_id: string): StudentProfile[] {
  return mockStudents.filter((s) => s.advisor_id === advisor_id);
}

/**
 * Get students by major
 */
export function getStudentsByMajor(major_id: string): StudentProfile[] {
  return mockStudents.filter((s) => s.primary_major_id === major_id);
}

/**
 * Get students by class level
 */
export function getStudentsByClassLevel(class_level: string): StudentProfile[] {
  return mockStudents.filter((s) => s.class_level === class_level);
}

/**
 * Get students by risk flags
 */
export function getStudentsByRiskFlag(risk_flag: string): StudentProfile[] {
  return mockStudents.filter((s) => s.risk_flags.includes(risk_flag));
}

/**
 * Get students with multiple filters
 */
export function getStudentsWithFilters(filters: {
  advisor_id?: string;
  major_id?: string;
  class_level?: string;
  risk_flags?: string[];
  min_gpa?: number;
  max_gpa?: number;
  student_status?: string;
}): StudentProfile[] {
  let results = [...mockStudents];

  if (filters.advisor_id) {
    results = results.filter((s) => s.advisor_id === filters.advisor_id);
  }

  if (filters.major_id) {
    results = results.filter((s) => s.primary_major_id === filters.major_id);
  }

  if (filters.class_level) {
    results = results.filter((s) => s.class_level === filters.class_level);
  }

  if (filters.risk_flags && filters.risk_flags.length > 0) {
    results = results.filter((s) =>
      filters.risk_flags!.some((flag) => s.risk_flags.includes(flag))
    );
  }

  if (filters.min_gpa !== undefined) {
    results = results.filter((s) => s.cumulative_gpa >= filters.min_gpa!);
  }

  if (filters.max_gpa !== undefined) {
    results = results.filter((s) => s.cumulative_gpa <= filters.max_gpa!);
  }

  if (filters.student_status) {
    results = results.filter((s) => s.student_status === filters.student_status);
  }

  return results;
}

/**
 * Get course data for a student from actual mock enrollments
 * This queries enrollments, course offerings, and catalog courses
 */
export function getStudentCourseData(studentId: string) {
  const studentEnrollments = mockEnrollments.filter(
    (e) => e.student_id === studentId && e.status === 'Active'
  );

  return studentEnrollments.map((enrollment) => {
    const offering = mockCourseOfferings.find(
      (o) => o.course_offering_id === enrollment.course_offering_id
    );
    const catalogCourse = offering
      ? mockCatalogCourses.find((c) => c.catalog_course_id === offering.catalog_course_id)
      : null;

    return {
      enrollment_id: enrollment.enrollment_id,
      course_offering_id: enrollment.course_offering_id,
      course_code: catalogCourse ? `${catalogCourse.subject}-${catalogCourse.number}` : 'Unknown',
      course_name: catalogCourse?.title || 'Unknown Course',
      credits: enrollment.credits,
      current_grade: enrollment.current_letter_grade || 'N/A',
      grade_percentage: enrollment.current_grade || 0,
      assignments_completed: enrollment.assignments_completed,
      assignments_total: enrollment.assignments_total,
      assignment_completion_rate: enrollment.assignments_total > 0
        ? (enrollment.assignments_completed / enrollment.assignments_total) * 100
        : 0,
      attendance_rate: enrollment.attendance_rate || 0,
      last_submission_date: enrollment.last_submission_date || null,
      at_risk: enrollment.at_risk,
      schedule: offering?.schedule || 'TBD',
      location: offering?.location || 'TBD',
      instructor_id: offering?.primary_instructor_id || 'Unknown',
    };
  });
}

/**
 * @deprecated Use getStudentCourseData instead - this generates fake data
 */
export function generateMockCourseData(student: StudentProfile) {
  // Prefer actual data if available
  const actualData = getStudentCourseData(student.student_id);
  if (actualData.length > 0) {
    return actualData;
  }

  // Fallback to generated data for students without enrollments
  const courseCount = student.class_level === 'FR' ? 4 : 5;
  const courses = [];

  for (let i = 0; i < courseCount; i++) {
    const baseGrade = student.cumulative_gpa * 25; // Convert GPA to percentage
    const variance = (Math.random() - 0.5) * 10;
    const gradePercentage = Math.max(0, Math.min(100, baseGrade + variance));

    courses.push({
      course_id: `CRS00${i + 1}`,
      course_code: `SUBJ-${100 + i * 100}`,
      course_name: `Course ${i + 1}`,
      instructor: `Professor ${i + 1}`,
      current_grade: getLetterGrade(gradePercentage),
      grade_percentage: gradePercentage,
      assignment_completion_rate: student.engagement_score + Math.random() * 10,
      attendance_rate: student.engagement_score + Math.random() * 5,
      last_login: getRecentDate(student.last_login_at),
      engagement_score: student.engagement_score,
    });
  }

  return courses;
}

/**
 * Get LMS engagement data from actual mock engagement summaries
 */
export function getStudentLMSData(studentId: string) {
  const engagement = mockEngagementSummaries.find((e) => e.student_id === studentId);
  const student = mockStudents.find((s) => s.student_id === studentId);

  if (engagement) {
    return {
      student_id: studentId,
      week_start: engagement.week_start,
      week_end: engagement.week_end,
      overall_engagement_score: engagement.engagement_score,
      total_logins: engagement.total_logins,
      total_page_views: engagement.total_page_views,
      total_time_hours: Math.round(engagement.total_time_seconds / 3600 * 10) / 10,
      assignments_submitted: engagement.assignments_submitted,
      discussions_posted: engagement.discussions_posted,
      avg_session_minutes: Math.round(engagement.avg_session_duration_seconds / 60),
      at_risk: engagement.at_risk,
      last_login: student?.last_login_at || null,
      days_since_login: student ? calculateDaysSince(student.last_login_at) : null,
    };
  }

  // Return null if no engagement data found
  return null;
}

/**
 * @deprecated Use getStudentLMSData instead - this generates fake data
 */
export function generateMockLMSData(student: StudentProfile) {
  // Prefer actual data if available
  const actualData = getStudentLMSData(student.student_id);
  if (actualData) {
    return actualData;
  }

  // Fallback to generated data for students without engagement records
  const daysSinceLogin = calculateDaysSince(student.last_login_at);

  return {
    overall_engagement_score: student.engagement_score,
    last_login: student.last_login_at,
    days_since_login: daysSinceLogin,
    logins_per_week: Math.max(0, 7 - Math.floor(daysSinceLogin / 2)),
    assignments_on_time: Math.floor((student.engagement_score / 100) * 10),
    assignments_late: Math.floor(((100 - student.engagement_score) / 100) * 3),
    assignments_missing: Math.floor(((100 - student.engagement_score) / 100) * 2),
    time_on_platform_hours: Math.max(1, Math.floor(student.engagement_score / 10)),
  };
}

/**
 * Get financial data from actual mock financial records
 */
export function getStudentFinancialData(studentId: string) {
  const invoice = mockInvoices.find((i) => i.student_id === studentId);
  const aidPackage = mockFinancialAidPackages.find((a) => a.student_id === studentId);
  const holds = mockFinancialHolds.filter(
    (h) => h.student_id === studentId && h.status === 'Active'
  );
  const financialHolds = holds.filter((h) => h.category === 'Financial');

  return {
    student_id: studentId,
    // Invoice data
    outstanding_balance: invoice?.balance || 0,
    invoice_status: invoice?.status || 'N/A',
    payment_due_date: invoice?.payment_due_date || null,
    total_charges: invoice?.total_charges || 0,
    total_credits: invoice?.total_credits || 0,
    // Financial aid
    has_financial_aid: !!aidPackage,
    total_aid_offered: aidPackage?.total_aid_offered || 0,
    total_aid_accepted: aidPackage?.total_aid_accepted || 0,
    total_aid_disbursed: aidPackage?.total_aid_disbursed || 0,
    aid_disbursement_status: aidPackage?.disbursement_status || 'N/A',
    aid_verification_status: aidPackage?.verification_status || 'N/A',
    // Holds
    has_holds: holds.length > 0,
    has_financial_holds: financialHolds.length > 0,
    hold_count: holds.length,
    financial_hold_count: financialHolds.length,
    total_amount_owed: holds.reduce((sum, h) => sum + (h.amount_owed || 0), 0),
    blocks_registration: holds.some((h) => h.blocks_registration),
    blocks_transcripts: holds.some((h) => h.blocks_transcripts),
    blocks_graduation: holds.some((h) => h.blocks_graduation),
    hold_details: holds.map((h) => ({
      hold_id: h.hold_id,
      category: h.category,
      reason: h.reason,
      amount_owed: h.amount_owed,
    })),
  };
}

/**
 * @deprecated Use getStudentFinancialData instead - this generates fake data
 */
export function generateMockFinancialData(student: StudentProfile) {
  // Prefer actual data if available
  const actualData = getStudentFinancialData(student.student_id);
  if (actualData.has_holds || actualData.outstanding_balance > 0 || actualData.has_financial_aid) {
    return actualData;
  }

  // Fallback to generated data for students without financial records
  const hasFinancialHold = student.risk_flags.includes('financial_hold');

  return {
    outstanding_balance: hasFinancialHold ? Math.random() * 5000 + 1000 : 0,
    has_holds: hasFinancialHold,
    financial_aid_status: student.risk_flags.includes('aid_issues')
      ? 'pending'
      : 'active',
  };
}

/**
 * Helper: Convert percentage to letter grade
 */
function getLetterGrade(percentage: number): string {
  if (percentage >= 93) return 'A';
  if (percentage >= 90) return 'A-';
  if (percentage >= 87) return 'B+';
  if (percentage >= 83) return 'B';
  if (percentage >= 80) return 'B-';
  if (percentage >= 77) return 'C+';
  if (percentage >= 73) return 'C';
  if (percentage >= 70) return 'C-';
  if (percentage >= 67) return 'D+';
  if (percentage >= 63) return 'D';
  if (percentage >= 60) return 'D-';
  return 'F';
}

/**
 * Helper: Get a recent date string
 */
function getRecentDate(baseDate: string): string {
  const date = new Date(baseDate);
  date.setDate(date.getDate() + Math.floor(Math.random() * 7));
  return date.toISOString();
}

/**
 * Helper: Calculate days since a date
 */
function calculateDaysSince(dateString: string): number {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}
