/**
 * Mock Advisor Data
 * Based on: Faculty/Advisor from data_model.md
 * Advisor information and caseload management
 */

export interface Advisor {
  faculty_id: string;
  person_id: string;
  role: 'Academic Advisor' | 'Faculty Advisor' | 'Department Chair' | 'Dean';
  department_id: string;
  department_name: string;
  title: string;
  name_first: string;
  name_last: string;
  email: string;
  phone: string;
  active_status: boolean;
  specializations: string[];
  max_caseload: number;
  current_caseload: number;
  office_location: string;
  office_hours: string;
  profile_picture?: string;
}

export interface AdvisorCaseload {
  advisor_id: string;
  student_id: string;
  assigned_date: string;
  primary_advisor: boolean;
  last_contact_date: string;
  last_contact_type: 'In-Person' | 'Virtual' | 'Email' | 'Phone';
  next_scheduled_meeting?: string;
  notes_count: number;
  alerts_count: number;
  student_status: 'Active' | 'At-Risk' | 'On-Track' | 'Probation' | 'Leave';
}

export interface AdvisingNote {
  note_id: string;
  student_id: string;
  advisor_id: string;
  created_at: string;
  note_type: 'General' | 'Academic Plan' | 'Intervention' | 'Major Change' | 'Graduation Plan' | 'Alert';
  subject: string;
  content: string;
  follow_up_required: boolean;
  follow_up_date?: string;
  tags: string[];
  visibility: 'Private' | 'Shared' | 'Student-Visible';
}

// Risely Team Advisors
export const mockAdvisors: Advisor[] = [
  {
    faculty_id: 'ADV001',
    person_id: 'P1001',
    role: 'Academic Advisor',
    department_id: 'DEPT_RISELY',
    department_name: 'Risely University',
    title: 'Academic Advisor',
    name_first: 'Ahmed',
    name_last: 'Allem',
    email: 'ahmed@risely.ai',
    phone: '555-0001',
    active_status: true,
    specializations: ['Student Success', 'Academic Planning', 'Career Guidance'],
    max_caseload: 200,
    current_caseload: 22,
    office_location: 'Risely Hall, Room 101',
    office_hours: 'M-F 9:00 AM - 5:00 PM',
    profile_picture: '/team/ahmed.jpg',
  },
  {
    faculty_id: 'ADV002',
    person_id: 'P1002',
    role: 'Academic Advisor',
    department_id: 'DEPT_RISELY',
    department_name: 'Risely University',
    title: 'Academic Advisor',
    name_first: 'Sadia',
    name_last: 'Saifuddin',
    email: 'sadia@risely.ai',
    phone: '555-0002',
    active_status: true,
    specializations: ['Student Success', 'Academic Planning', 'Career Guidance'],
    max_caseload: 200,
    current_caseload: 22,
    office_location: 'Risely Hall, Room 102',
    office_hours: 'M-F 9:00 AM - 5:00 PM',
    profile_picture: '/team/sadia.jpg',
  },
  {
    faculty_id: 'ADV003',
    person_id: 'P1003',
    role: 'Academic Advisor',
    department_id: 'DEPT_RISELY',
    department_name: 'Risely University',
    title: 'Academic Advisor',
    name_first: 'Safee',
    name_last: 'Saifuddin',
    email: 'safee@risely.ai',
    phone: '555-0003',
    active_status: true,
    specializations: ['Student Success', 'Academic Planning', 'Career Guidance'],
    max_caseload: 200,
    current_caseload: 22,
    office_location: 'Risely Hall, Room 103',
    office_hours: 'M-F 9:00 AM - 5:00 PM',
    profile_picture: '/team/safee.jpg',
  },
  {
    faculty_id: 'ADV004',
    person_id: 'P1004',
    role: 'Academic Advisor',
    department_id: 'DEPT_RISELY',
    department_name: 'Risely University',
    title: 'Academic Advisor',
    name_first: 'Shahryar',
    name_last: 'Abbasi',
    email: 'shahryar@risely.ai',
    phone: '555-0004',
    active_status: true,
    specializations: ['Student Success', 'Academic Planning', 'Career Guidance'],
    max_caseload: 200,
    current_caseload: 22,
    office_location: 'Risely Hall, Room 104',
    office_hours: 'M-F 9:00 AM - 5:00 PM',
    profile_picture: '/team/shahryar.jpg',
  },
  {
    faculty_id: 'ADV005',
    person_id: 'P1005',
    role: 'Academic Advisor',
    department_id: 'DEPT_RISELY',
    department_name: 'Risely University',
    title: 'Academic Advisor',
    name_first: 'Omair',
    name_last: 'Nasri',
    email: 'omair@risely.ai',
    phone: '555-0005',
    active_status: true,
    specializations: ['Student Success', 'Academic Planning', 'Career Guidance'],
    max_caseload: 200,
    current_caseload: 22,
    office_location: 'Risely Hall, Room 105',
    office_hours: 'M-F 9:00 AM - 5:00 PM',
    profile_picture: '/team/omair.jpg',
  },
  {
    faculty_id: 'ADV006',
    person_id: 'P1006',
    role: 'Academic Advisor',
    department_id: 'DEPT_RISELY',
    department_name: 'Risely University',
    title: 'Academic Advisor',
    name_first: 'Hamzah',
    name_last: 'Sarwari',
    email: 'hamzah@risely.ai',
    phone: '555-0006',
    active_status: true,
    specializations: ['Student Success', 'Academic Planning', 'Career Guidance'],
    max_caseload: 200,
    current_caseload: 22,
    office_location: 'Risely Hall, Room 106',
    office_hours: 'M-F 9:00 AM - 5:00 PM',
    profile_picture: '/team/hamzah.jpg',
  },
];

// All 22 student IDs
const allStudentIds = [
  'STU001', 'STU002', 'STU003', 'STU004', 'STU005', 'STU006', 'STU007', 'STU008',
  'STU009', 'STU010', 'STU011', 'STU012', 'STU013', 'STU014', 'STU015', 'STU016',
  'STU017', 'STU018', 'STU019', 'STU020', 'STU021', 'STU022',
];

// Student status mapping for realistic data
const studentStatuses: Record<string, 'Active' | 'At-Risk' | 'On-Track' | 'Probation' | 'Leave'> = {
  STU001: 'At-Risk', STU002: 'At-Risk', STU003: 'Active', STU004: 'Active',
  STU005: 'On-Track', STU006: 'Active', STU007: 'On-Track', STU008: 'On-Track',
  STU009: 'Leave', STU010: 'Active', STU011: 'At-Risk', STU012: 'On-Track',
  STU013: 'At-Risk', STU014: 'Active', STU015: 'On-Track', STU016: 'Active',
  STU017: 'Active', STU018: 'Active', STU019: 'At-Risk', STU020: 'On-Track',
  STU021: 'On-Track', STU022: 'Active',
};

// Generate caseload entries for all 6 advisors with all 22 students
function generateCaseloads(): AdvisorCaseload[] {
  const advisorIds = ['ADV001', 'ADV002', 'ADV003', 'ADV004', 'ADV005', 'ADV006'];
  const contactTypes: ('In-Person' | 'Virtual' | 'Email' | 'Phone')[] = ['In-Person', 'Virtual', 'Email', 'Phone'];
  const caseloads: AdvisorCaseload[] = [];

  for (const advisorId of advisorIds) {
    for (const studentId of allStudentIds) {
      caseloads.push({
        advisor_id: advisorId,
        student_id: studentId,
        assigned_date: '2024-08-15',
        primary_advisor: true,
        last_contact_date: '2024-11-15',
        last_contact_type: contactTypes[Math.floor(Math.random() * contactTypes.length)],
        notes_count: Math.floor(Math.random() * 8) + 1,
        alerts_count: studentStatuses[studentId] === 'At-Risk' ? Math.floor(Math.random() * 4) + 1 : 0,
        student_status: studentStatuses[studentId],
      });
    }
  }

  return caseloads;
}

// Mock Advisor Caseloads - All advisors have access to all students
export const mockAdvisorCaseloads: AdvisorCaseload[] = generateCaseloads();

// Mock Advising Notes - Using Risely team advisor IDs
export const mockAdvisingNotes: AdvisingNote[] = [
  // STU001 - Sarah Martinez (At-risk freshman)
  {
    note_id: 'NOTE001',
    student_id: 'STU001',
    advisor_id: 'ADV001', // Ahmed Allem
    created_at: '2024-10-15T10:00:00Z',
    note_type: 'Intervention',
    subject: 'Academic Probation Discussion',
    content: 'Met with Sarah to discuss her current academic standing. She is struggling with time management and feeling overwhelmed. Recommended tutoring services for Math 151 and referred to campus counseling. She committed to attending study hall 3x/week.',
    follow_up_required: true,
    follow_up_date: '2024-11-15',
    tags: ['probation', 'tutoring', 'time-management'],
    visibility: 'Private',
  },
  {
    note_id: 'NOTE002',
    student_id: 'STU001',
    advisor_id: 'ADV002', // Sadia Saifuddin
    created_at: '2024-09-20T14:30:00Z',
    note_type: 'Alert',
    subject: 'Early Alert - Missing Assignments',
    content: 'Received early alert from Prof. Anderson (ENG 101) - Sarah has missed 3 assignments. Sent email to schedule meeting.',
    follow_up_required: true,
    follow_up_date: '2024-09-25',
    tags: ['early-alert', 'missing-work'],
    visibility: 'Shared',
  },

  // STU002 - Marcus Johnson
  {
    note_id: 'NOTE003',
    student_id: 'STU002',
    advisor_id: 'ADV003', // Safee Saifuddin
    created_at: '2024-11-18T14:00:00Z',
    note_type: 'Academic Plan',
    subject: 'Math Tutoring Plan',
    content: 'Marcus is doing well overall but struggling with Calculus. Connected him with peer tutor program. He has strong work ethic and high engagement. Will monitor progress and check in after next exam.',
    follow_up_required: true,
    follow_up_date: '2024-12-02',
    tags: ['tutoring', 'stem-support', 'calculus'],
    visibility: 'Private',
  },

  // STU003 - Emily Chen (Undecided)
  {
    note_id: 'NOTE004',
    student_id: 'STU003',
    advisor_id: 'ADV004', // Shahryar Abbasi
    created_at: '2024-11-01T11:30:00Z',
    note_type: 'Major Change',
    subject: 'Major Exploration Discussion',
    content: 'Emily is interested in both CS and Business but unsure which path to pursue. She has strong grades in both areas. Recommended taking intro courses in both fields this semester to help decide. Referred to career services for interest assessment.',
    follow_up_required: true,
    follow_up_date: '2024-12-15',
    tags: ['major-exploration', 'career-services', 'undecided'],
    visibility: 'Student-Visible',
  },

  // STU004 - David Rodriguez (Major change)
  {
    note_id: 'NOTE005',
    student_id: 'STU004',
    advisor_id: 'ADV005', // Omair Nasri
    created_at: '2024-11-20T09:00:00Z',
    note_type: 'Major Change',
    subject: 'Business to CS Major Change Request',
    content: 'David wants to switch from Business to Computer Science. He has taken CS 101, CS 201, and is excelling (3.95 GPA in CS courses). Discussed impact on graduation timeline - will need additional semester but he is prepared for this. Submitted major change request. Will create new degree plan.',
    follow_up_required: true,
    follow_up_date: '2024-12-01',
    tags: ['major-change', 'business-to-cs', 'graduation-delay'],
    visibility: 'Student-Visible',
  },

  // STU005 - Jessica Williams (Senior)
  {
    note_id: 'NOTE006',
    student_id: 'STU005',
    advisor_id: 'ADV006', // Hamzah Sarwari
    created_at: '2024-11-10T15:30:00Z',
    note_type: 'Graduation Plan',
    subject: 'Spring 2025 Graduation Check',
    content: 'Reviewed degree audit with Jessica. She is on track to graduate Spring 2025. Needs to complete 12 remaining credits (all electives). Discussed graduate school options and recommended GRE prep course. Will submit graduation application in January.',
    follow_up_required: false,
    tags: ['graduation', 'on-track', 'graduate-school'],
    visibility: 'Student-Visible',
  },

  // STU006 - Michael Thompson (Transfer student behind)
  {
    note_id: 'NOTE007',
    student_id: 'STU006',
    advisor_id: 'ADV001', // Ahmed Allem
    created_at: '2024-11-05T13:00:00Z',
    note_type: 'Academic Plan',
    subject: 'Credit Recovery Plan',
    content: 'Michael is behind on credits due to transfer issues. Some community college credits did not transfer as expected. Created accelerated plan including summer courses. He may need to take 18 credits in spring to stay on track for Fall 2025 graduation.',
    follow_up_required: true,
    follow_up_date: '2024-12-01',
    tags: ['transfer', 'credit-recovery', 'summer-courses'],
    visibility: 'Student-Visible',
  },

  // STU009 - Olivia Garcia (Leave of absence)
  {
    note_id: 'NOTE008',
    student_id: 'STU009',
    advisor_id: 'ADV002', // Sadia Saifuddin
    created_at: '2024-10-20T16:00:00Z',
    note_type: 'Intervention',
    subject: 'Return from Leave Planning',
    content: 'Met with Olivia to plan return from medical leave for Spring 2025. She is feeling much better and ready to return. Discussed reduced course load (12 credits) for first semester back. Connected her with disability services for accommodations. Will check in during first week of classes.',
    follow_up_required: true,
    follow_up_date: '2025-01-15',
    tags: ['leave-of-absence', 'return-planning', 'accommodations'],
    visibility: 'Private',
  },
];

// Helper functions
export function getAdvisorById(advisorId: string): Advisor | undefined {
  return mockAdvisors.find(a => a.faculty_id === advisorId);
}

export function getCaseloadByAdvisor(advisorId: string): AdvisorCaseload[] {
  return mockAdvisorCaseloads.filter(c => c.advisor_id === advisorId);
}

export function getAtRiskStudentsForAdvisor(advisorId: string): AdvisorCaseload[] {
  return mockAdvisorCaseloads.filter(
    c => c.advisor_id === advisorId && c.student_status === 'At-Risk'
  );
}

export function getNotesByStudent(studentId: string): AdvisingNote[] {
  return mockAdvisingNotes.filter(n => n.student_id === studentId);
}

export function getNotesByAdvisor(advisorId: string): AdvisingNote[] {
  return mockAdvisingNotes.filter(n => n.advisor_id === advisorId);
}

export function getStudentAdvisor(studentId: string): string | undefined {
  const caseload = mockAdvisorCaseloads.find(
    c => c.student_id === studentId && c.primary_advisor
  );
  return caseload?.advisor_id;
}
