/**
 * Mock Transcript Data
 * Based on: Gradebook/Performance, Transfer/Equivalency from data_model.md
 * Historical academic records for degree audit and progress tracking
 */

export interface TranscriptRecord {
  transcript_id: string;
  student_id: string;
  term_id: string;
  course_offering_id: string;
  catalog_course_id: string;
  course_code: string;
  course_title: string;
  credits: number;
  grade: string;
  grade_points: number;
  quality_points: number;
  grading_basis: 'Letter' | 'Pass/Fail' | 'Audit' | 'Transfer';
  repeat_flag: boolean;
  include_in_gpa: boolean;
  term_name: string;
}

export interface TermGPA {
  student_id: string;
  term_id: string;
  term_name: string;
  credits_attempted: number;
  credits_earned: number;
  quality_points: number;
  term_gpa: number;
  cumulative_credits_attempted: number;
  cumulative_credits_earned: number;
  cumulative_quality_points: number;
  cumulative_gpa: number;
  academic_standing: 'Good Standing' | 'Probation' | 'Warning' | 'Suspension' | 'Dean\'s List';
}

export interface TransferCredit {
  equivalency_id: string;
  student_id: string;
  external_course: string;
  external_institution: string;
  internal_course_id: string;
  internal_course_code: string;
  credit_type: 'Transfer' | 'AP' | 'CLEP' | 'IB';
  credits_awarded: number;
  grade: string;
  applied_term_id: string;
  applied_on: string;
}

// Mock Transcript Records
export const mockTranscriptRecords: TranscriptRecord[] = [
  // STU001 - Sarah Martinez (Freshman Fall 2024) - Struggling
  {
    transcript_id: 'TR001',
    student_id: 'STU001',
    term_id: 'TERM000',
    course_offering_id: 'CO-PAST-001',
    catalog_course_id: 'CC001',
    course_code: 'ENG-101',
    course_title: 'Composition I',
    credits: 3,
    grade: 'C-',
    grade_points: 1.7,
    quality_points: 5.1,
    grading_basis: 'Letter',
    repeat_flag: false,
    include_in_gpa: true,
    term_name: 'Fall 2024',
  },

  // STU002 - Marcus Johnson (Freshman year)
  {
    transcript_id: 'TR002',
    student_id: 'STU002',
    term_id: 'TERM000',
    course_offering_id: 'CO-PAST-002',
    catalog_course_id: 'CC001',
    course_code: 'ENG-101',
    course_title: 'Composition I',
    credits: 3,
    grade: 'B',
    grade_points: 3.0,
    quality_points: 9.0,
    grading_basis: 'Letter',
    repeat_flag: false,
    include_in_gpa: true,
    term_name: 'Fall 2024',
  },
  {
    transcript_id: 'TR003',
    student_id: 'STU002',
    term_id: 'TERM000',
    course_offering_id: 'CO-PAST-003',
    catalog_course_id: 'CC004',
    course_code: 'PSY-101',
    course_title: 'Introduction to Psychology',
    credits: 3,
    grade: 'A-',
    grade_points: 3.7,
    quality_points: 11.1,
    grading_basis: 'Letter',
    repeat_flag: false,
    include_in_gpa: true,
    term_name: 'Fall 2024',
  },

  // STU003 - Emily Chen (2 years of history)
  {
    transcript_id: 'TR004',
    student_id: 'STU003',
    term_id: 'TERM-F23',
    course_offering_id: 'CO-PAST-010',
    catalog_course_id: 'CC001',
    course_code: 'ENG-101',
    course_title: 'Composition I',
    credits: 3,
    grade: 'B+',
    grade_points: 3.3,
    quality_points: 9.9,
    grading_basis: 'Letter',
    repeat_flag: false,
    include_in_gpa: true,
    term_name: 'Fall 2023',
  },
  {
    transcript_id: 'TR005',
    student_id: 'STU003',
    term_id: 'TERM-F23',
    course_offering_id: 'CO-PAST-011',
    catalog_course_id: 'CC002',
    course_code: 'MATH-151',
    course_title: 'Calculus I',
    credits: 4,
    grade: 'A-',
    grade_points: 3.7,
    quality_points: 14.8,
    grading_basis: 'Letter',
    repeat_flag: false,
    include_in_gpa: true,
    term_name: 'Fall 2023',
  },
  {
    transcript_id: 'TR006',
    student_id: 'STU003',
    term_id: 'TERM-S24',
    course_offering_id: 'CO-PAST-012',
    catalog_course_id: 'CC006',
    course_code: 'CS-101',
    course_title: 'Introduction to Computer Science',
    credits: 3,
    grade: 'A',
    grade_points: 4.0,
    quality_points: 12.0,
    grading_basis: 'Letter',
    repeat_flag: false,
    include_in_gpa: true,
    term_name: 'Spring 2024',
  },

  // STU004 - David Rodriguez (Junior, 3 years of Business courses before switching)
  {
    transcript_id: 'TR007',
    student_id: 'STU004',
    term_id: 'TERM-F22',
    course_offering_id: 'CO-PAST-020',
    catalog_course_id: 'CC010',
    course_code: 'BUS-101',
    course_title: 'Introduction to Business',
    credits: 3,
    grade: 'B+',
    grade_points: 3.3,
    quality_points: 9.9,
    grading_basis: 'Letter',
    repeat_flag: false,
    include_in_gpa: true,
    term_name: 'Fall 2022',
  },
  {
    transcript_id: 'TR008',
    student_id: 'STU004',
    term_id: 'TERM-S23',
    course_offering_id: 'CO-PAST-021',
    catalog_course_id: 'CC011',
    course_code: 'ACC-201',
    course_title: 'Financial Accounting',
    credits: 3,
    grade: 'B',
    grade_points: 3.0,
    quality_points: 9.0,
    grading_basis: 'Letter',
    repeat_flag: false,
    include_in_gpa: true,
    term_name: 'Spring 2023',
  },
  {
    transcript_id: 'TR009',
    student_id: 'STU004',
    term_id: 'TERM-F23',
    course_offering_id: 'CO-PAST-022',
    catalog_course_id: 'CC006',
    course_code: 'CS-101',
    course_title: 'Introduction to Computer Science',
    credits: 3,
    grade: 'A',
    grade_points: 4.0,
    quality_points: 12.0,
    grading_basis: 'Letter',
    repeat_flag: false,
    include_in_gpa: true,
    term_name: 'Fall 2023',
  },
  {
    transcript_id: 'TR010',
    student_id: 'STU004',
    term_id: 'TERM-S24',
    course_offering_id: 'CO-PAST-023',
    catalog_course_id: 'CC007',
    course_code: 'CS-201',
    course_title: 'Data Structures',
    credits: 4,
    grade: 'A',
    grade_points: 4.0,
    quality_points: 16.0,
    grading_basis: 'Letter',
    repeat_flag: false,
    include_in_gpa: true,
    term_name: 'Spring 2024',
  },

  // STU005 - Jessica Williams (Senior, 4 years of strong performance)
  {
    transcript_id: 'TR011',
    student_id: 'STU005',
    term_id: 'TERM-F21',
    course_offering_id: 'CO-PAST-030',
    catalog_course_id: 'CC013',
    course_code: 'BIO-101',
    course_title: 'General Biology I',
    credits: 4,
    grade: 'A-',
    grade_points: 3.7,
    quality_points: 14.8,
    grading_basis: 'Letter',
    repeat_flag: false,
    include_in_gpa: true,
    term_name: 'Fall 2021',
  },

  // STU006 - Michael Thompson (Transfer student with mixed performance)
  {
    transcript_id: 'TR012',
    student_id: 'STU006',
    term_id: 'TERM-F23',
    course_offering_id: 'CO-PAST-040',
    catalog_course_id: 'CC010',
    course_code: 'BUS-101',
    course_title: 'Introduction to Business',
    credits: 3,
    grade: 'C+',
    grade_points: 2.3,
    quality_points: 6.9,
    grading_basis: 'Letter',
    repeat_flag: false,
    include_in_gpa: true,
    term_name: 'Fall 2023',
  },
  {
    transcript_id: 'TR013',
    student_id: 'STU006',
    term_id: 'TERM-S24',
    course_offering_id: 'CO-PAST-041',
    catalog_course_id: 'CC012',
    course_code: 'MKT-301',
    course_title: 'Marketing Principles',
    credits: 3,
    grade: 'B-',
    grade_points: 2.7,
    quality_points: 8.1,
    grading_basis: 'Letter',
    repeat_flag: false,
    include_in_gpa: true,
    term_name: 'Spring 2024',
  },

  // STU007 - Amanda Park (Graduate student)
  {
    transcript_id: 'TR014',
    student_id: 'STU007',
    term_id: 'TERM-F23',
    course_offering_id: 'CO-PAST-050',
    catalog_course_id: 'CC015',
    course_code: 'CS-501',
    course_title: 'Advanced Machine Learning',
    credits: 3,
    grade: 'A',
    grade_points: 4.0,
    quality_points: 12.0,
    grading_basis: 'Letter',
    repeat_flag: false,
    include_in_gpa: true,
    term_name: 'Fall 2023',
  },
];

// Mock Term GPA Records
export const mockTermGPAs: TermGPA[] = [
  {
    student_id: 'STU001',
    term_id: 'TERM000',
    term_name: 'Fall 2024',
    credits_attempted: 12,
    credits_earned: 12,
    quality_points: 22.2,
    term_gpa: 1.85,
    cumulative_credits_attempted: 12,
    cumulative_credits_earned: 12,
    cumulative_quality_points: 22.2,
    cumulative_gpa: 1.85,
    academic_standing: 'Probation',
  },
  {
    student_id: 'STU002',
    term_id: 'TERM000',
    term_name: 'Fall 2024',
    credits_attempted: 15,
    credits_earned: 15,
    quality_points: 32.25,
    term_gpa: 2.15,
    cumulative_credits_attempted: 15,
    cumulative_credits_earned: 15,
    cumulative_quality_points: 32.25,
    cumulative_gpa: 2.15,
    academic_standing: 'Warning',
  },
  {
    student_id: 'STU003',
    term_id: 'TERM-F23',
    term_name: 'Fall 2023',
    credits_attempted: 15,
    credits_earned: 15,
    quality_points: 49.5,
    term_gpa: 3.30,
    cumulative_credits_attempted: 15,
    cumulative_credits_earned: 15,
    cumulative_quality_points: 49.5,
    cumulative_gpa: 3.30,
    academic_standing: 'Good Standing',
  },
  {
    student_id: 'STU003',
    term_id: 'TERM-S24',
    term_name: 'Spring 2024',
    credits_attempted: 15,
    credits_earned: 15,
    quality_points: 48.0,
    term_gpa: 3.20,
    cumulative_credits_attempted: 30,
    cumulative_credits_earned: 30,
    cumulative_quality_points: 97.5,
    cumulative_gpa: 3.25,
    academic_standing: 'Good Standing',
  },
  {
    student_id: 'STU004',
    term_id: 'TERM-F23',
    term_name: 'Fall 2023',
    credits_attempted: 15,
    credits_earned: 15,
    quality_points: 55.5,
    term_gpa: 3.70,
    cumulative_credits_attempted: 60,
    cumulative_credits_earned: 60,
    cumulative_quality_points: 219.0,
    cumulative_gpa: 3.65,
    academic_standing: 'Dean\'s List',
  },
  {
    student_id: 'STU005',
    term_id: 'TERM-S24',
    term_name: 'Spring 2024',
    credits_attempted: 15,
    credits_earned: 15,
    quality_points: 57.0,
    term_gpa: 3.80,
    cumulative_credits_attempted: 105,
    cumulative_credits_earned: 105,
    cumulative_quality_points: 390.6,
    cumulative_gpa: 3.72,
    academic_standing: 'Dean\'s List',
  },
  {
    student_id: 'STU006',
    term_id: 'TERM-S24',
    term_name: 'Spring 2024',
    credits_attempted: 12,
    credits_earned: 12,
    quality_points: 34.2,
    term_gpa: 2.85,
    cumulative_credits_attempted: 96,
    cumulative_credits_earned: 96,
    cumulative_quality_points: 273.6,
    cumulative_gpa: 2.85,
    academic_standing: 'Good Standing',
  },

  // New students term GPAs
  {
    student_id: 'STU011',
    term_id: 'TERM-S24',
    term_name: 'Spring 2024',
    credits_attempted: 12,
    credits_earned: 0,
    quality_points: 10.2,
    term_gpa: 0.85,
    cumulative_credits_attempted: 48,
    cumulative_credits_earned: 36,
    cumulative_quality_points: 52.2,
    cumulative_gpa: 1.45,
    academic_standing: 'Suspension',
  },
  {
    student_id: 'STU012',
    term_id: 'TERM000',
    term_name: 'Fall 2024',
    credits_attempted: 15,
    credits_earned: 15,
    quality_points: 57.3,
    term_gpa: 3.82,
    cumulative_credits_attempted: 84,
    cumulative_credits_earned: 84,
    cumulative_quality_points: 317.52,
    cumulative_gpa: 3.78,
    academic_standing: 'Dean\'s List',
  },
  {
    student_id: 'STU013',
    term_id: 'TERM000',
    term_name: 'Fall 2024',
    credits_attempted: 12,
    credits_earned: 12,
    quality_points: 33.6,
    term_gpa: 2.80,
    cumulative_credits_attempted: 42,
    cumulative_credits_earned: 42,
    cumulative_quality_points: 123.9,
    cumulative_gpa: 2.95,
    academic_standing: 'Good Standing',
  },
  {
    student_id: 'STU014',
    term_id: 'TERM000',
    term_name: 'Fall 2024',
    credits_attempted: 15,
    credits_earned: 15,
    quality_points: 56.25,
    term_gpa: 3.75,
    cumulative_credits_attempted: 68,
    cumulative_credits_earned: 68,
    cumulative_quality_points: 250.24,
    cumulative_gpa: 3.68,
    academic_standing: 'Good Standing',
  },
  {
    student_id: 'STU015',
    term_id: 'TERM000',
    term_name: 'Fall 2024',
    credits_attempted: 15,
    credits_earned: 15,
    quality_points: 60.0,
    term_gpa: 4.0,
    cumulative_credits_attempted: 51,
    cumulative_credits_earned: 51,
    cumulative_quality_points: 202.47,
    cumulative_gpa: 3.97,
    academic_standing: 'Dean\'s List',
  },
  {
    student_id: 'STU016',
    term_id: 'TERM000',
    term_name: 'Fall 2024',
    credits_attempted: 6,
    credits_earned: 6,
    quality_points: 20.7,
    term_gpa: 3.45,
    cumulative_credits_attempted: 99,
    cumulative_credits_earned: 99,
    cumulative_quality_points: 328.68,
    cumulative_gpa: 3.32,
    academic_standing: 'Good Standing',
  },
  {
    student_id: 'STU017',
    term_id: 'TERM000',
    term_name: 'Fall 2024',
    credits_attempted: 12,
    credits_earned: 12,
    quality_points: 39.0,
    term_gpa: 3.25,
    cumulative_credits_attempted: 54,
    cumulative_credits_earned: 54,
    cumulative_quality_points: 150.12,
    cumulative_gpa: 2.78,
    academic_standing: 'Good Standing',
  },
  {
    student_id: 'STU018',
    term_id: 'TERM000',
    term_name: 'Fall 2024',
    credits_attempted: 12,
    credits_earned: 12,
    quality_points: 40.8,
    term_gpa: 3.40,
    cumulative_credits_attempted: 72,
    cumulative_credits_earned: 72,
    cumulative_quality_points: 253.44,
    cumulative_gpa: 3.52,
    academic_standing: 'Good Standing',
  },
  {
    student_id: 'STU019',
    term_id: 'TERM000',
    term_name: 'Fall 2024',
    credits_attempted: 12,
    credits_earned: 12,
    quality_points: 35.4,
    term_gpa: 2.95,
    cumulative_credits_attempted: 39,
    cumulative_credits_earned: 39,
    cumulative_quality_points: 122.85,
    cumulative_gpa: 3.15,
    academic_standing: 'Warning',
  },
  {
    student_id: 'STU020',
    term_id: 'TERM000',
    term_name: 'Fall 2024',
    credits_attempted: 9,
    credits_earned: 9,
    quality_points: 36.0,
    term_gpa: 4.0,
    cumulative_credits_attempted: 111,
    cumulative_credits_earned: 111,
    cumulative_quality_points: 438.45,
    cumulative_gpa: 3.95,
    academic_standing: 'Dean\'s List',
  },
  {
    student_id: 'STU021',
    term_id: 'TERM000',
    term_name: 'Fall 2024',
    credits_attempted: 6,
    credits_earned: 6,
    quality_points: 23.4,
    term_gpa: 3.90,
    cumulative_credits_attempted: 12,
    cumulative_credits_earned: 12,
    cumulative_quality_points: 46.56,
    cumulative_gpa: 3.88,
    academic_standing: 'Good Standing',
  },
  {
    student_id: 'STU022',
    term_id: 'TERM000',
    term_name: 'Fall 2024',
    credits_attempted: 6,
    credits_earned: 6,
    quality_points: 22.5,
    term_gpa: 3.75,
    cumulative_credits_attempted: 6,
    cumulative_credits_earned: 6,
    cumulative_quality_points: 22.5,
    cumulative_gpa: 3.75,
    academic_standing: 'Good Standing',
  },
];

// Mock Transfer Credits
export const mockTransferCredits: TransferCredit[] = [
  {
    equivalency_id: 'EQ001',
    student_id: 'STU006',
    external_course: 'ENG 1301',
    external_institution: 'Austin Community College',
    internal_course_id: 'CC001',
    internal_course_code: 'ENG-101',
    credit_type: 'Transfer',
    credits_awarded: 3,
    grade: 'B',
    applied_term_id: 'TERM-F21',
    applied_on: '2021-08-01',
  },
  {
    equivalency_id: 'EQ002',
    student_id: 'STU006',
    external_course: 'MATH 1314',
    external_institution: 'Austin Community College',
    internal_course_id: 'CC002',
    internal_course_code: 'MATH-151',
    credit_type: 'Transfer',
    credits_awarded: 4,
    grade: 'C+',
    applied_term_id: 'TERM-F21',
    applied_on: '2021-08-01',
  },
  {
    equivalency_id: 'EQ003',
    student_id: 'STU004',
    external_course: 'AP Calculus AB',
    external_institution: 'College Board',
    internal_course_id: 'CC002',
    internal_course_code: 'MATH-151',
    credit_type: 'AP',
    credits_awarded: 4,
    grade: 'P',
    applied_term_id: 'TERM-F22',
    applied_on: '2022-08-01',
  },
];

// Helper functions
export function getTranscriptByStudent(studentId: string): TranscriptRecord[] {
  return mockTranscriptRecords.filter(t => t.student_id === studentId);
}

export function getTermGPAsByStudent(studentId: string): TermGPA[] {
  return mockTermGPAs.filter(t => t.student_id === studentId);
}

export function getTransferCreditsByStudent(studentId: string): TransferCredit[] {
  return mockTransferCredits.filter(t => t.student_id === studentId);
}

export function getCurrentGPA(studentId: string): number {
  const termGPAs = getTermGPAsByStudent(studentId);
  if (termGPAs.length === 0) return 0;
  return termGPAs[termGPAs.length - 1].cumulative_gpa;
}
