/**
 * Mock Degree Data
 * Based on: Program, Degree, Major/Minor, Program Plan (PPP) from data_model.md
 * Degree requirements, program plans, and degree audit data
 */

export interface DegreeRequirement {
  degree_id: string;
  degree_name: string;
  degree_level: 'UG' | 'Grad' | 'Certificate';
  major_id: string;
  major_name: string;
  catalog_year: string;
  total_credits_required: number;

  // Requirement categories
  general_education_credits: number;
  major_core_credits: number;
  major_elective_credits: number;
  free_elective_credits: number;

  // Specific requirements
  general_education_courses: string[];
  major_core_courses: string[];
  major_elective_options: string[];

  // Additional requirements
  minimum_gpa: number;
  minimum_major_gpa: number;
  residency_requirement_credits: number;
  upper_division_requirement_credits: number;
}

export interface ProgramPlan {
  program_plan_id: string;
  student_id: string;
  program_id: string;
  degree_id: string;
  major_id: string;
  minor_id?: string;
  catalog_year: string;
  start_date: string;
  anticipated_grad_term_id: string;
  anticipated_grad_date: string;
  active_flag: boolean;

  // Progress tracking
  credits_required: number;
  credits_completed: number;
  credits_in_progress: number;
  credits_remaining: number;

  // GPA tracking
  cumulative_gpa: number;
  major_gpa: number;
  gpa_requirement_status: 'Met' | 'Not Met' | 'At Risk';

  // Milestones
  declared_major_date?: string;
  reached_60_credits_date?: string;
  reached_90_credits_date?: string;
}

export interface DegreeAudit {
  audit_id: string;
  student_id: string;
  program_plan_id: string;
  audit_date: string;

  // Overall status
  overall_completion_percentage: number;
  on_track_for_graduation: boolean;
  projected_graduation_date: string;
  expected_graduation_date: string;
  delay_semesters: number;

  // Requirements status
  general_education_status: RequirementStatus;
  major_core_status: RequirementStatus;
  major_elective_status: RequirementStatus;
  total_credits_status: RequirementStatus;
  gpa_status: RequirementStatus;
  residency_status: RequirementStatus;

  // Issues and warnings
  issues: AuditIssue[];
  warnings: AuditWarning[];
}

export interface RequirementStatus {
  category: string;
  required: number;
  completed: number;
  in_progress: number;
  remaining: number;
  percentage_complete: number;
  status: 'Complete' | 'In Progress' | 'Not Started' | 'At Risk';
  courses_completed: string[];
  courses_in_progress: string[];
  courses_needed: string[];
}

export interface AuditIssue {
  issue_id: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  category: 'Prerequisite' | 'GPA' | 'Credits' | 'Requirement' | 'Timeline';
  description: string;
  impact: string;
  resolution: string;
}

export interface AuditWarning {
  warning_id: string;
  category: string;
  description: string;
  recommendation: string;
}

// Mock Degree Requirements
export const mockDegreeRequirements: DegreeRequirement[] = [
  {
    degree_id: 'DEG001',
    degree_name: 'Bachelor of Science',
    degree_level: 'UG',
    major_id: 'MAJ002',
    major_name: 'Computer Science',
    catalog_year: '2024-2025',
    total_credits_required: 120,
    general_education_credits: 42,
    major_core_credits: 48,
    major_elective_credits: 18,
    free_elective_credits: 12,
    general_education_courses: ['ENG-101', 'MATH-151', 'PSY-101', 'HIST-101'],
    major_core_courses: ['CS-101', 'CS-201', 'CS-301', 'CS-401'],
    major_elective_options: ['CS-410', 'CS-420', 'CS-430', 'CS-440'],
    minimum_gpa: 2.0,
    minimum_major_gpa: 2.5,
    residency_requirement_credits: 30,
    upper_division_requirement_credits: 45,
  },
  {
    degree_id: 'DEG002',
    degree_name: 'Bachelor of Business Administration',
    degree_level: 'UG',
    major_id: 'MAJ003',
    major_name: 'Business Administration',
    catalog_year: '2022-2023',
    total_credits_required: 120,
    general_education_credits: 42,
    major_core_credits: 45,
    major_elective_credits: 21,
    free_elective_credits: 12,
    general_education_courses: ['ENG-101', 'MATH-151', 'PSY-101', 'HIST-101'],
    major_core_courses: ['BUS-101', 'ACC-201', 'MKT-301'],
    major_elective_options: ['BUS-310', 'BUS-320', 'BUS-330'],
    minimum_gpa: 2.0,
    minimum_major_gpa: 2.5,
    residency_requirement_credits: 30,
    upper_division_requirement_credits: 45,
  },
  {
    degree_id: 'DEG003',
    degree_name: 'Bachelor of Science',
    degree_level: 'UG',
    major_id: 'MAJ004',
    major_name: 'Biology',
    catalog_year: '2021-2022',
    total_credits_required: 120,
    general_education_credits: 42,
    major_core_credits: 50,
    major_elective_credits: 16,
    free_elective_credits: 12,
    general_education_courses: ['ENG-101', 'MATH-151', 'PSY-101', 'HIST-101'],
    major_core_courses: ['BIO-101', 'BIO-201', 'CHEM-101'],
    major_elective_options: ['BIO-310', 'BIO-320', 'BIO-330'],
    minimum_gpa: 2.0,
    minimum_major_gpa: 2.5,
    residency_requirement_credits: 30,
    upper_division_requirement_credits: 45,
  },
  {
    degree_id: 'DEG004',
    degree_name: 'Master of Science',
    degree_level: 'Grad',
    major_id: 'MAJ006',
    major_name: 'Computer Science',
    catalog_year: '2023-2024',
    total_credits_required: 30,
    general_education_credits: 0,
    major_core_credits: 18,
    major_elective_credits: 12,
    free_elective_credits: 0,
    general_education_courses: [],
    major_core_courses: ['CS-501', 'CS-502', 'CS-503'],
    major_elective_options: ['CS-510', 'CS-520', 'CS-530'],
    minimum_gpa: 3.0,
    minimum_major_gpa: 3.0,
    residency_requirement_credits: 24,
    upper_division_requirement_credits: 30,
  },
  // New Degree Programs
  {
    degree_id: 'DEG005',
    degree_name: 'Bachelor of Arts',
    degree_level: 'UG',
    major_id: 'MAJ007',
    major_name: 'Psychology',
    catalog_year: '2024-2025',
    total_credits_required: 120,
    general_education_credits: 42,
    major_core_credits: 36,
    major_elective_credits: 24,
    free_elective_credits: 18,
    general_education_courses: ['ENG-101', 'MATH-151', 'SOC-101', 'HIST-101'],
    major_core_courses: ['PSY-101', 'PSY-201', 'PSY-301', 'PSY-401', 'STAT-201'],
    major_elective_options: ['PSY-310', 'PSY-320', 'PSY-330', 'PSY-340'],
    minimum_gpa: 2.0,
    minimum_major_gpa: 2.5,
    residency_requirement_credits: 30,
    upper_division_requirement_credits: 45,
  },
  {
    degree_id: 'DEG006',
    degree_name: 'Bachelor of Social Work',
    degree_level: 'UG',
    major_id: 'MAJ008',
    major_name: 'Social Work',
    catalog_year: '2024-2025',
    total_credits_required: 120,
    general_education_credits: 42,
    major_core_credits: 48,
    major_elective_credits: 18,
    free_elective_credits: 12,
    general_education_courses: ['ENG-101', 'PSY-101', 'SOC-101', 'HIST-101'],
    major_core_courses: ['SW-101', 'SW-201', 'SW-301', 'SW-401', 'SW-450'],
    major_elective_options: ['SW-310', 'SW-320', 'PSY-301', 'SOC-301'],
    minimum_gpa: 2.5,
    minimum_major_gpa: 2.75,
    residency_requirement_credits: 30,
    upper_division_requirement_credits: 45,
  },
  {
    degree_id: 'DEG007',
    degree_name: 'Bachelor of Science',
    degree_level: 'UG',
    major_id: 'MAJ009',
    major_name: 'Engineering',
    catalog_year: '2024-2025',
    total_credits_required: 128,
    general_education_credits: 36,
    major_core_credits: 60,
    major_elective_credits: 20,
    free_elective_credits: 12,
    general_education_courses: ['ENG-101', 'MATH-151', 'PHYS-101', 'CHEM-101'],
    major_core_courses: ['ENGR-101', 'ENGR-201', 'ENGR-301', 'ENGR-401', 'MATH-152', 'MATH-251', 'PHYS-102'],
    major_elective_options: ['ENGR-410', 'ENGR-420', 'ENGR-430', 'CS-301'],
    minimum_gpa: 2.0,
    minimum_major_gpa: 2.5,
    residency_requirement_credits: 30,
    upper_division_requirement_credits: 48,
  },
  {
    degree_id: 'DEG008',
    degree_name: 'Bachelor of Arts',
    degree_level: 'UG',
    major_id: 'MAJ010',
    major_name: 'Communications',
    catalog_year: '2024-2025',
    total_credits_required: 120,
    general_education_credits: 42,
    major_core_credits: 36,
    major_elective_credits: 24,
    free_elective_credits: 18,
    general_education_courses: ['ENG-101', 'PSY-101', 'SOC-101', 'HIST-101'],
    major_core_courses: ['COMM-101', 'COMM-201', 'COMM-301', 'COMM-401'],
    major_elective_options: ['COMM-310', 'COMM-320', 'MKT-301', 'JOUR-201'],
    minimum_gpa: 2.0,
    minimum_major_gpa: 2.5,
    residency_requirement_credits: 30,
    upper_division_requirement_credits: 45,
  },
  {
    degree_id: 'DEG009',
    degree_name: 'Certificate',
    degree_level: 'Certificate',
    major_id: 'MAJ011',
    major_name: 'Data Analytics',
    catalog_year: '2024-2025',
    total_credits_required: 18,
    general_education_credits: 0,
    major_core_credits: 15,
    major_elective_credits: 3,
    free_elective_credits: 0,
    general_education_courses: [],
    major_core_courses: ['CS-101', 'STAT-201', 'CS-310', 'BUS-320', 'CS-320'],
    major_elective_options: ['CS-301', 'BUS-330', 'MKT-301'],
    minimum_gpa: 2.5,
    minimum_major_gpa: 2.5,
    residency_requirement_credits: 12,
    upper_division_requirement_credits: 9,
  },
  {
    degree_id: 'DEG010',
    degree_name: 'Bachelor of Science',
    degree_level: 'UG',
    major_id: 'MAJ012',
    major_name: 'Nursing',
    catalog_year: '2024-2025',
    total_credits_required: 124,
    general_education_credits: 36,
    major_core_credits: 64,
    major_elective_credits: 12,
    free_elective_credits: 12,
    general_education_courses: ['ENG-101', 'MATH-151', 'PSY-101', 'BIO-101', 'CHEM-101'],
    major_core_courses: ['NURS-101', 'NURS-201', 'NURS-301', 'NURS-401', 'NURS-450', 'BIO-201', 'CHEM-102'],
    major_elective_options: ['NURS-310', 'NURS-320', 'PSY-301', 'BIO-310'],
    minimum_gpa: 2.5,
    minimum_major_gpa: 2.75,
    residency_requirement_credits: 30,
    upper_division_requirement_credits: 48,
  },
];

// Mock Program Plans
export const mockProgramPlans: ProgramPlan[] = [
  {
    program_plan_id: 'PPP001',
    student_id: 'STU001',
    program_id: 'PROG001',
    degree_id: 'DEG999',
    major_id: 'MAJ001',
    catalog_year: '2024-2025',
    start_date: '2024-08-15',
    anticipated_grad_term_id: 'TERM-S29',
    anticipated_grad_date: '2029-05-15',
    active_flag: true,
    credits_required: 120,
    credits_completed: 12,
    credits_in_progress: 10,
    credits_remaining: 98,
    cumulative_gpa: 1.85,
    major_gpa: 0.0,
    gpa_requirement_status: 'Not Met',
    declared_major_date: undefined,
  },
  {
    program_plan_id: 'PPP002',
    student_id: 'STU002',
    program_id: 'PROG001',
    degree_id: 'DEG001',
    major_id: 'MAJ002',
    catalog_year: '2024-2025',
    start_date: '2024-08-15',
    anticipated_grad_term_id: 'TERM-S28',
    anticipated_grad_date: '2028-05-15',
    active_flag: true,
    credits_required: 120,
    credits_completed: 15,
    credits_in_progress: 10,
    credits_remaining: 95,
    cumulative_gpa: 2.15,
    major_gpa: 2.4,
    gpa_requirement_status: 'At Risk',
    declared_major_date: '2024-09-01',
  },
  {
    program_plan_id: 'PPP003',
    student_id: 'STU003',
    program_id: 'PROG001',
    degree_id: 'DEG999',
    major_id: 'MAJ999',
    catalog_year: '2023-2024',
    start_date: '2023-08-15',
    anticipated_grad_term_id: 'TERM-S27',
    anticipated_grad_date: '2027-05-15',
    active_flag: true,
    credits_required: 120,
    credits_completed: 45,
    credits_in_progress: 9,
    credits_remaining: 66,
    cumulative_gpa: 3.25,
    major_gpa: 0.0,
    gpa_requirement_status: 'Met',
    declared_major_date: undefined,
  },
  {
    program_plan_id: 'PPP004',
    student_id: 'STU004',
    program_id: 'PROG001',
    degree_id: 'DEG002',
    major_id: 'MAJ003',
    catalog_year: '2022-2023',
    start_date: '2022-08-15',
    anticipated_grad_term_id: 'TERM-S27',
    anticipated_grad_date: '2027-05-15',
    active_flag: true,
    credits_required: 120,
    credits_completed: 72,
    credits_in_progress: 7,
    credits_remaining: 41,
    cumulative_gpa: 3.65,
    major_gpa: 3.2,
    gpa_requirement_status: 'Met',
    declared_major_date: '2022-09-01',
  },
  {
    program_plan_id: 'PPP005',
    student_id: 'STU005',
    program_id: 'PROG001',
    degree_id: 'DEG003',
    major_id: 'MAJ004',
    minor_id: 'MIN001',
    catalog_year: '2021-2022',
    start_date: '2021-08-15',
    anticipated_grad_term_id: 'TERM-S25',
    anticipated_grad_date: '2025-05-15',
    active_flag: true,
    credits_required: 120,
    credits_completed: 108,
    credits_in_progress: 3,
    credits_remaining: 9,
    cumulative_gpa: 3.72,
    major_gpa: 3.68,
    gpa_requirement_status: 'Met',
    declared_major_date: '2021-09-01',
    reached_60_credits_date: '2023-05-15',
    reached_90_credits_date: '2024-05-15',
  },
  {
    program_plan_id: 'PPP007',
    student_id: 'STU007',
    program_id: 'PROG002',
    degree_id: 'DEG004',
    major_id: 'MAJ006',
    catalog_year: '2023-2024',
    start_date: '2023-08-15',
    anticipated_grad_term_id: 'TERM-S25',
    anticipated_grad_date: '2025-05-15',
    active_flag: true,
    credits_required: 30,
    credits_completed: 18,
    credits_in_progress: 3,
    credits_remaining: 9,
    cumulative_gpa: 3.92,
    major_gpa: 3.92,
    gpa_requirement_status: 'Met',
    declared_major_date: '2023-08-15',
  },

  // STU011 - Tyler Brooks (Suspended, CS major)
  {
    program_plan_id: 'PPP011',
    student_id: 'STU011',
    program_id: 'PROG001',
    degree_id: 'DEG001',
    major_id: 'MAJ002',
    catalog_year: '2022-2023',
    start_date: '2022-08-15',
    anticipated_grad_term_id: 'TBD',
    anticipated_grad_date: 'TBD',
    active_flag: false,
    credits_required: 120,
    credits_completed: 36,
    credits_in_progress: 0,
    credits_remaining: 84,
    cumulative_gpa: 1.45,
    major_gpa: 1.20,
    gpa_requirement_status: 'Not Met',
    declared_major_date: '2022-09-01',
  },

  // STU012 - Maya Patel (Dual Major CS + Business)
  {
    program_plan_id: 'PPP012',
    student_id: 'STU012',
    program_id: 'PROG001',
    degree_id: 'DEG001',
    major_id: 'MAJ002',
    minor_id: 'MAJ003',
    catalog_year: '2022-2023',
    start_date: '2022-08-15',
    anticipated_grad_term_id: 'TERM-F26',
    anticipated_grad_date: '2026-12-15',
    active_flag: true,
    credits_required: 150,
    credits_completed: 84,
    credits_in_progress: 15,
    credits_remaining: 51,
    cumulative_gpa: 3.78,
    major_gpa: 3.85,
    gpa_requirement_status: 'Met',
    declared_major_date: '2022-10-01',
    reached_60_credits_date: '2024-05-15',
  },

  // STU013 - Jordan Williams (Athlete, Communications)
  {
    program_plan_id: 'PPP013',
    student_id: 'STU013',
    program_id: 'PROG001',
    degree_id: 'DEG008',
    major_id: 'MAJ010',
    catalog_year: '2023-2024',
    start_date: '2023-08-15',
    anticipated_grad_term_id: 'TERM-S27',
    anticipated_grad_date: '2027-05-15',
    active_flag: true,
    credits_required: 120,
    credits_completed: 42,
    credits_in_progress: 12,
    credits_remaining: 66,
    cumulative_gpa: 2.95,
    major_gpa: 3.10,
    gpa_requirement_status: 'Met',
    declared_major_date: '2023-09-15',
  },

  // STU014 - Carlos Mendez (Veteran, Engineering)
  {
    program_plan_id: 'PPP014',
    student_id: 'STU014',
    program_id: 'PROG001',
    degree_id: 'DEG007',
    major_id: 'MAJ009',
    catalog_year: '2023-2024',
    start_date: '2023-08-15',
    anticipated_grad_term_id: 'TERM-S26',
    anticipated_grad_date: '2026-05-15',
    active_flag: true,
    credits_required: 128,
    credits_completed: 68,
    credits_in_progress: 15,
    credits_remaining: 45,
    cumulative_gpa: 3.68,
    major_gpa: 3.72,
    gpa_requirement_status: 'Met',
    declared_major_date: '2023-08-15',
    reached_60_credits_date: '2024-05-15',
  },

  // STU015 - Sophia Lee (Honors, Biology)
  {
    program_plan_id: 'PPP015',
    student_id: 'STU015',
    program_id: 'PROG001',
    degree_id: 'DEG003',
    major_id: 'MAJ001',
    minor_id: 'MIN002',
    catalog_year: '2023-2024',
    start_date: '2023-08-15',
    anticipated_grad_term_id: 'TERM-S27',
    anticipated_grad_date: '2027-05-15',
    active_flag: true,
    credits_required: 120,
    credits_completed: 51,
    credits_in_progress: 15,
    credits_remaining: 54,
    cumulative_gpa: 3.97,
    major_gpa: 4.0,
    gpa_requirement_status: 'Met',
    declared_major_date: '2023-09-01',
  },

  // STU016 - Brandon Taylor (Part-time, Business)
  {
    program_plan_id: 'PPP016',
    student_id: 'STU016',
    program_id: 'PROG001',
    degree_id: 'DEG002',
    major_id: 'MAJ003',
    catalog_year: '2021-2022',
    start_date: '2021-08-15',
    anticipated_grad_term_id: 'TERM-F25',
    anticipated_grad_date: '2025-12-15',
    active_flag: true,
    credits_required: 120,
    credits_completed: 99,
    credits_in_progress: 6,
    credits_remaining: 15,
    cumulative_gpa: 3.32,
    major_gpa: 3.45,
    gpa_requirement_status: 'Met',
    declared_major_date: '2021-09-01',
    reached_60_credits_date: '2023-05-15',
    reached_90_credits_date: '2024-05-15',
  },

  // STU017 - Nicole Foster (Readmitted, Psychology)
  {
    program_plan_id: 'PPP017',
    student_id: 'STU017',
    program_id: 'PROG001',
    degree_id: 'DEG005',
    major_id: 'MAJ007',
    catalog_year: '2024-2025',
    start_date: '2024-08-15',
    anticipated_grad_term_id: 'TERM-F26',
    anticipated_grad_date: '2026-12-15',
    active_flag: true,
    credits_required: 120,
    credits_completed: 54,
    credits_in_progress: 12,
    credits_remaining: 54,
    cumulative_gpa: 2.78,
    major_gpa: 3.05,
    gpa_requirement_status: 'Met',
    declared_major_date: '2024-08-15',
  },

  // STU018 - James Okonkwo (Study Abroad, Biology)
  {
    program_plan_id: 'PPP018',
    student_id: 'STU018',
    program_id: 'PROG001',
    degree_id: 'DEG003',
    major_id: 'MAJ004',
    minor_id: 'MIN003',
    catalog_year: '2022-2023',
    start_date: '2022-08-15',
    anticipated_grad_term_id: 'TERM-S26',
    anticipated_grad_date: '2026-05-15',
    active_flag: true,
    credits_required: 120,
    credits_completed: 72,
    credits_in_progress: 12,
    credits_remaining: 36,
    cumulative_gpa: 3.52,
    major_gpa: 3.48,
    gpa_requirement_status: 'Met',
    declared_major_date: '2022-09-01',
    reached_60_credits_date: '2024-01-15',
  },

  // STU019 - Ashley Martinez (Financial Crisis, Social Work)
  {
    program_plan_id: 'PPP019',
    student_id: 'STU019',
    program_id: 'PROG001',
    degree_id: 'DEG006',
    major_id: 'MAJ008',
    catalog_year: '2023-2024',
    start_date: '2023-08-15',
    anticipated_grad_term_id: 'TERM-S27',
    anticipated_grad_date: '2027-05-15',
    active_flag: true,
    credits_required: 120,
    credits_completed: 39,
    credits_in_progress: 12,
    credits_remaining: 69,
    cumulative_gpa: 3.15,
    major_gpa: 3.25,
    gpa_requirement_status: 'Met',
    declared_major_date: '2023-09-15',
  },

  // STU020 - Daniel Kim (Graduating with Honors, CS)
  {
    program_plan_id: 'PPP020',
    student_id: 'STU020',
    program_id: 'PROG001',
    degree_id: 'DEG001',
    major_id: 'MAJ002',
    minor_id: 'MIN001',
    catalog_year: '2021-2022',
    start_date: '2021-08-15',
    anticipated_grad_term_id: 'TERM-S25',
    anticipated_grad_date: '2025-05-15',
    active_flag: true,
    credits_required: 120,
    credits_completed: 111,
    credits_in_progress: 9,
    credits_remaining: 0,
    cumulative_gpa: 3.95,
    major_gpa: 3.98,
    gpa_requirement_status: 'Met',
    declared_major_date: '2021-09-01',
    reached_60_credits_date: '2023-05-15',
    reached_90_credits_date: '2024-05-15',
  },

  // STU021 - Rachel Thompson (Certificate, Data Analytics)
  {
    program_plan_id: 'PPP021',
    student_id: 'STU021',
    program_id: 'PROG003',
    degree_id: 'DEG009',
    major_id: 'MAJ011',
    catalog_year: '2024-2025',
    start_date: '2024-01-15',
    anticipated_grad_term_id: 'TERM-S25',
    anticipated_grad_date: '2025-05-15',
    active_flag: true,
    credits_required: 18,
    credits_completed: 12,
    credits_in_progress: 6,
    credits_remaining: 0,
    cumulative_gpa: 3.88,
    major_gpa: 3.88,
    gpa_requirement_status: 'Met',
    declared_major_date: '2024-01-15',
  },

  // STU022 - Kevin Chen (Dual Enrollment HS, Undecided)
  {
    program_plan_id: 'PPP022',
    student_id: 'STU022',
    program_id: 'PROG001',
    degree_id: 'DEG999',
    major_id: 'MAJ999',
    catalog_year: '2024-2025',
    start_date: '2024-08-15',
    anticipated_grad_term_id: 'TERM-S30',
    anticipated_grad_date: '2030-05-15',
    active_flag: true,
    credits_required: 120,
    credits_completed: 6,
    credits_in_progress: 6,
    credits_remaining: 108,
    cumulative_gpa: 3.75,
    major_gpa: 0.0,
    gpa_requirement_status: 'Met',
    declared_major_date: undefined,
  },
];

// Mock Degree Audits
export const mockDegreeAudits: DegreeAudit[] = [
  // STU001 - Sarah Martinez (At-risk, just started)
  {
    audit_id: 'AUDIT001',
    student_id: 'STU001',
    program_plan_id: 'PPP001',
    audit_date: '2024-11-20',
    overall_completion_percentage: 10,
    on_track_for_graduation: false,
    projected_graduation_date: '2030-05-15',
    expected_graduation_date: '2029-05-15',
    delay_semesters: 2,
    general_education_status: {
      category: 'General Education',
      required: 42,
      completed: 6,
      in_progress: 6,
      remaining: 30,
      percentage_complete: 14,
      status: 'In Progress',
      courses_completed: ['PSY-101', 'HIST-101'],
      courses_in_progress: ['ENG-101', 'MATH-151'],
      courses_needed: ['ENG-102', 'SCI-101', 'ART-101'],
    },
    major_core_status: {
      category: 'Major Core',
      required: 48,
      completed: 0,
      in_progress: 0,
      remaining: 48,
      percentage_complete: 0,
      status: 'Not Started',
      courses_completed: [],
      courses_in_progress: [],
      courses_needed: [],
    },
    major_elective_status: {
      category: 'Major Electives',
      required: 18,
      completed: 0,
      in_progress: 0,
      remaining: 18,
      percentage_complete: 0,
      status: 'Not Started',
      courses_completed: [],
      courses_in_progress: [],
      courses_needed: [],
    },
    total_credits_status: {
      category: 'Total Credits',
      required: 120,
      completed: 12,
      in_progress: 10,
      remaining: 98,
      percentage_complete: 10,
      status: 'In Progress',
      courses_completed: [],
      courses_in_progress: [],
      courses_needed: [],
    },
    gpa_status: {
      category: 'GPA Requirements',
      required: 2.0,
      completed: 1.85,
      in_progress: 0,
      remaining: 0.15,
      percentage_complete: 93,
      status: 'At Risk',
      courses_completed: [],
      courses_in_progress: [],
      courses_needed: [],
    },
    residency_status: {
      category: 'Residency Requirement',
      required: 30,
      completed: 12,
      in_progress: 10,
      remaining: 8,
      percentage_complete: 40,
      status: 'In Progress',
      courses_completed: [],
      courses_in_progress: [],
      courses_needed: [],
    },
    issues: [
      {
        issue_id: 'ISS001',
        severity: 'Critical',
        category: 'GPA',
        description: 'Current GPA (1.85) is below minimum requirement (2.0)',
        impact: 'Student is on academic probation and at risk of dismissal',
        resolution: 'Must achieve 2.5+ GPA this semester to avoid suspension',
      },
      {
        issue_id: 'ISS002',
        severity: 'High',
        category: 'Timeline',
        description: 'Current pace will delay graduation by 2 semesters',
        impact: 'Additional cost of ~$21,000 in tuition and lost income',
        resolution: 'Need to complete 15 credits per semester to graduate on time',
      },
    ],
    warnings: [
      {
        warning_id: 'WARN001',
        category: 'Engagement',
        description: 'Low LMS engagement (28/100) indicates risk of failure',
        recommendation: 'Increase study time and utilize tutoring services',
      },
    ],
  },

  // STU004 - David Rodriguez (Switching majors)
  {
    audit_id: 'AUDIT004',
    student_id: 'STU004',
    program_plan_id: 'PPP004',
    audit_date: '2024-11-20',
    overall_completion_percentage: 60,
    on_track_for_graduation: false,
    projected_graduation_date: '2027-05-15',
    expected_graduation_date: '2026-05-15',
    delay_semesters: 2,
    general_education_status: {
      category: 'General Education',
      required: 42,
      completed: 42,
      in_progress: 0,
      remaining: 0,
      percentage_complete: 100,
      status: 'Complete',
      courses_completed: ['ENG-101', 'MATH-151', 'PSY-101', 'HIST-101'],
      courses_in_progress: [],
      courses_needed: [],
    },
    major_core_status: {
      category: 'Major Core',
      required: 48,
      completed: 12,
      in_progress: 7,
      remaining: 29,
      percentage_complete: 25,
      status: 'In Progress',
      courses_completed: ['CS-101', 'CS-201'],
      courses_in_progress: ['CS-301'],
      courses_needed: ['CS-302', 'CS-401', 'CS-402'],
    },
    major_elective_status: {
      category: 'Major Electives',
      required: 18,
      completed: 0,
      in_progress: 0,
      remaining: 18,
      percentage_complete: 0,
      status: 'Not Started',
      courses_completed: [],
      courses_in_progress: [],
      courses_needed: ['CS-410', 'CS-420', 'CS-430'],
    },
    total_credits_status: {
      category: 'Total Credits',
      required: 120,
      completed: 72,
      in_progress: 7,
      remaining: 41,
      percentage_complete: 60,
      status: 'In Progress',
      courses_completed: [],
      courses_in_progress: [],
      courses_needed: [],
    },
    gpa_status: {
      category: 'GPA Requirements',
      required: 2.5,
      completed: 3.65,
      in_progress: 0,
      remaining: 0,
      percentage_complete: 100,
      status: 'Complete',
      courses_completed: [],
      courses_in_progress: [],
      courses_needed: [],
    },
    residency_status: {
      category: 'Residency Requirement',
      required: 30,
      completed: 30,
      in_progress: 0,
      remaining: 0,
      percentage_complete: 100,
      status: 'Complete',
      courses_completed: [],
      courses_in_progress: [],
      courses_needed: [],
    },
    issues: [
      {
        issue_id: 'ISS003',
        severity: 'Medium',
        category: 'Requirement',
        description: 'Major change from Business to CS requires additional courses',
        impact: 'Will delay graduation by 2 semesters (Fall 2026 → Spring 2027)',
        resolution: 'Created accelerated plan with summer courses to minimize delay',
      },
    ],
    warnings: [
      {
        warning_id: 'WARN002',
        category: 'Timeline',
        description: 'Major change will extend time to degree',
        recommendation: 'Consider summer courses to stay closer to original timeline',
      },
    ],
  },

  // STU005 - Jessica Williams (On-track senior)
  {
    audit_id: 'AUDIT005',
    student_id: 'STU005',
    program_plan_id: 'PPP005',
    audit_date: '2024-11-20',
    overall_completion_percentage: 93,
    on_track_for_graduation: true,
    projected_graduation_date: '2025-05-15',
    expected_graduation_date: '2025-05-15',
    delay_semesters: 0,
    general_education_status: {
      category: 'General Education',
      required: 42,
      completed: 42,
      in_progress: 0,
      remaining: 0,
      percentage_complete: 100,
      status: 'Complete',
      courses_completed: ['ENG-101', 'MATH-151', 'PSY-101', 'HIST-101'],
      courses_in_progress: [],
      courses_needed: [],
    },
    major_core_status: {
      category: 'Major Core',
      required: 50,
      completed: 50,
      in_progress: 0,
      remaining: 0,
      percentage_complete: 100,
      status: 'Complete',
      courses_completed: ['BIO-101', 'BIO-201', 'CHEM-101'],
      courses_in_progress: [],
      courses_needed: [],
    },
    major_elective_status: {
      category: 'Major Electives',
      required: 16,
      completed: 13,
      in_progress: 3,
      remaining: 0,
      percentage_complete: 81,
      status: 'In Progress',
      courses_completed: ['BIO-310', 'BIO-320'],
      courses_in_progress: ['BIO-330'],
      courses_needed: [],
    },
    total_credits_status: {
      category: 'Total Credits',
      required: 120,
      completed: 108,
      in_progress: 3,
      remaining: 9,
      percentage_complete: 90,
      status: 'In Progress',
      courses_completed: [],
      courses_in_progress: [],
      courses_needed: [],
    },
    gpa_status: {
      category: 'GPA Requirements',
      required: 2.5,
      completed: 3.72,
      in_progress: 0,
      remaining: 0,
      percentage_complete: 100,
      status: 'Complete',
      courses_completed: [],
      courses_in_progress: [],
      courses_needed: [],
    },
    residency_status: {
      category: 'Residency Requirement',
      required: 30,
      completed: 108,
      in_progress: 0,
      remaining: 0,
      percentage_complete: 100,
      status: 'Complete',
      courses_completed: [],
      courses_in_progress: [],
      courses_needed: [],
    },
    issues: [],
    warnings: [],
  },
];

// Helper functions
export function getDegreeRequirement(degreeId: string): DegreeRequirement | undefined {
  return mockDegreeRequirements.find(d => d.degree_id === degreeId);
}

export function getProgramPlan(studentId: string): ProgramPlan | undefined {
  return mockProgramPlans.find(p => p.student_id === studentId && p.active_flag);
}

export function getDegreeAudit(studentId: string): DegreeAudit | undefined {
  return mockDegreeAudits.find(a => a.student_id === studentId);
}
