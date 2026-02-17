/**
 * Mock Intervention Data
 * Based on: Note/Tag/Intervention, Service Case/Request, Hold from data_model.md
 * Student alerts, interventions, and support services
 */

export interface StudentAlert {
  alert_id: string;
  student_id: string;
  alert_type: 'Academic' | 'Financial' | 'Attendance' | 'Engagement' | 'Wellness' | 'Behavioral';
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  title: string;
  description: string;
  created_at: string;
  created_by_id: string;
  created_by_name: string;
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  assigned_to_id?: string;
  assigned_to_name?: string;
  resolution?: string;
  resolved_at?: string;
  follow_up_required: boolean;
  follow_up_date?: string;
}

export interface InterventionRecord {
  intervention_id: string;
  student_id: string;
  intervention_type: 'Academic Support' | 'Financial Counseling' | 'Mental Health' | 'Career Guidance' | 'Tutoring' | 'Advising' | 'Other';
  title: string;
  description: string;
  initiated_by_id: string;
  initiated_by_name: string;
  initiated_at: string;

  // Outcome tracking
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled' | 'No Show';
  outcome?: 'Successful' | 'Partially Successful' | 'Unsuccessful' | 'Ongoing';
  outcome_notes?: string;
  completed_at?: string;

  // Follow-up
  follow_up_required: boolean;
  next_follow_up_date?: string;
  referrals?: string[];
}

export interface StudentTag {
  tag_id: string;
  student_id: string;
  tag_type: 'Risk' | 'Support' | 'Achievement' | 'Program' | 'Demographic' | 'Custom';
  tag_name: string;
  tag_value?: string;
  created_at: string;
  created_by_id: string;
  expires_at?: string;
  active: boolean;
}

export interface SupportServiceCase {
  case_id: string;
  student_id: string;
  contact_id?: string;
  case_type: 'Academic' | 'Financial' | 'Technical' | 'Administrative' | 'Wellness' | 'Housing' | 'Other';
  subject: string;
  description: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Pending Student' | 'Resolved' | 'Closed';
  opened_at: string;
  opened_by_id: string;
  assigned_to_id?: string;
  assigned_to_department?: string;
  closed_at?: string;
  resolution?: string;
  satisfaction_rating?: number; // 1-5
}

// Mock Student Alerts
export const mockStudentAlerts: StudentAlert[] = [
  // STU001 - Sarah Martinez (Multiple critical alerts)
  {
    alert_id: 'ALERT001',
    student_id: 'STU001',
    alert_type: 'Academic',
    severity: 'Critical',
    title: 'Failing Multiple Courses',
    description: 'Student is currently failing ENG-101 (58%) and MATH-151 (62%). At risk of academic dismissal.',
    created_at: '2024-11-15T10:00:00Z',
    created_by_id: 'SYSTEM',
    created_by_name: 'Early Alert System',
    status: 'Open',
    assigned_to_id: 'ADV001',
    assigned_to_name: 'Jennifer Smith',
    follow_up_required: true,
    follow_up_date: '2024-11-25',
  },
  {
    alert_id: 'ALERT002',
    student_id: 'STU001',
    alert_type: 'Engagement',
    severity: 'High',
    title: 'Low LMS Engagement',
    description: 'Engagement score of 28/100. Last login was 4 days ago. Multiple missing assignments.',
    created_at: '2024-11-18T14:30:00Z',
    created_by_id: 'SYSTEM',
    created_by_name: 'Engagement Monitor',
    status: 'In Progress',
    assigned_to_id: 'ADV001',
    assigned_to_name: 'Jennifer Smith',
    follow_up_required: true,
    follow_up_date: '2024-11-22',
  },
  {
    alert_id: 'ALERT003',
    student_id: 'STU001',
    alert_type: 'Financial',
    severity: 'High',
    title: 'Outstanding Balance',
    description: 'Student has $3,500 outstanding balance. Payment plan established but at risk of hold.',
    created_at: '2024-11-01T09:00:00Z',
    created_by_id: 'BURSAR',
    created_by_name: 'Bursar Office',
    status: 'In Progress',
    follow_up_required: true,
    follow_up_date: '2024-12-01',
  },

  // STU002 - Marcus Johnson (Academic support needed)
  {
    alert_id: 'ALERT004',
    student_id: 'STU002',
    alert_type: 'Academic',
    severity: 'Medium',
    title: 'Struggling in MATH-151',
    description: 'Current grade of 65% (D) in Calculus I. High engagement but needs academic support.',
    created_at: '2024-11-20T11:00:00Z',
    created_by_id: 'INST003',
    created_by_name: 'Prof. Anderson',
    status: 'In Progress',
    assigned_to_id: 'ADV001',
    assigned_to_name: 'Jennifer Smith',
    resolution: 'Connected with peer tutor program. Next exam on 12/5.',
    follow_up_required: true,
    follow_up_date: '2024-12-06',
  },

  // STU004 - David Rodriguez (Major change process)
  {
    alert_id: 'ALERT005',
    student_id: 'STU004',
    alert_type: 'Academic',
    severity: 'Medium',
    title: 'Major Change Request Pending',
    description: 'Student has requested major change from Business to CS. Awaiting approval.',
    created_at: '2024-11-20T09:00:00Z',
    created_by_id: 'ADV003',
    created_by_name: 'Maria Garcia',
    status: 'In Progress',
    assigned_to_id: 'ADV003',
    assigned_to_name: 'Maria Garcia',
    follow_up_required: true,
    follow_up_date: '2024-12-01',
  },

  // STU006 - Michael Thompson (Multiple issues)
  {
    alert_id: 'ALERT006',
    student_id: 'STU006',
    alert_type: 'Financial',
    severity: 'Critical',
    title: 'Overdue Payment',
    description: 'Payment of $6,000 overdue since 11/15. Payment plan in default.',
    created_at: '2024-11-16T08:00:00Z',
    created_by_id: 'BURSAR',
    created_by_name: 'Bursar Office',
    status: 'Open',
    assigned_to_id: 'FINAID',
    assigned_to_name: 'Financial Aid Office',
    follow_up_required: true,
    follow_up_date: '2024-11-30',
  },
  {
    alert_id: 'ALERT007',
    student_id: 'STU006',
    alert_type: 'Academic',
    severity: 'Medium',
    title: 'Transfer Credit Issues',
    description: 'Several community college credits did not transfer. Behind on graduation timeline.',
    created_at: '2024-11-05T13:00:00Z',
    created_by_id: 'ADV002',
    created_by_name: 'Robert Johnson',
    status: 'In Progress',
    assigned_to_id: 'ADV002',
    assigned_to_name: 'Robert Johnson',
    resolution: 'Created accelerated plan with summer courses.',
    follow_up_required: true,
    follow_up_date: '2024-12-01',
  },

  // STU009 - Olivia Garcia (Return from leave)
  {
    alert_id: 'ALERT008',
    student_id: 'STU009',
    alert_type: 'Wellness',
    severity: 'Medium',
    title: 'Returning from Medical Leave',
    description: 'Student returning Spring 2025 after medical leave. May need accommodations.',
    created_at: '2024-10-20T16:00:00Z',
    created_by_id: 'ADV002',
    created_by_name: 'Robert Johnson',
    status: 'In Progress',
    assigned_to_id: 'WELLNESS',
    assigned_to_name: 'Wellness Center',
    follow_up_required: true,
    follow_up_date: '2025-01-15',
  },

  // STU011 - Tyler Brooks (Suspended Student)
  {
    alert_id: 'ALERT011A',
    student_id: 'STU011',
    alert_type: 'Academic',
    severity: 'Critical',
    title: 'Academic Suspension',
    description: 'Student placed on academic suspension due to GPA below 1.5 for two consecutive terms. Appeal pending.',
    created_at: '2024-05-20T10:00:00Z',
    created_by_id: 'SYSTEM',
    created_by_name: 'Academic Standing System',
    status: 'Open',
    assigned_to_id: 'ADV001',
    assigned_to_name: 'Jennifer Smith',
    follow_up_required: true,
    follow_up_date: '2024-12-01',
  },
  {
    alert_id: 'ALERT011B',
    student_id: 'STU011',
    alert_type: 'Engagement',
    severity: 'Critical',
    title: 'No System Activity',
    description: 'Student has not logged into any university systems since suspension. No response to outreach.',
    created_at: '2024-10-15T14:00:00Z',
    created_by_id: 'SYSTEM',
    created_by_name: 'Engagement Monitor',
    status: 'Open',
    assigned_to_id: 'ADV001',
    assigned_to_name: 'Jennifer Smith',
    follow_up_required: true,
    follow_up_date: '2024-11-30',
  },

  // STU013 - Jordan Williams (Student Athlete)
  {
    alert_id: 'ALERT013A',
    student_id: 'STU013',
    alert_type: 'Attendance',
    severity: 'High',
    title: 'Excessive Absences Due to Travel',
    description: 'Student has missed 8 class sessions due to away games. At risk of failing attendance requirements in ENG-101.',
    created_at: '2024-11-18T09:00:00Z',
    created_by_id: 'INST001',
    created_by_name: 'Prof. Davis',
    status: 'In Progress',
    assigned_to_id: 'ADV002',
    assigned_to_name: 'Robert Johnson',
    follow_up_required: true,
    follow_up_date: '2024-12-02',
  },
  {
    alert_id: 'ALERT013B',
    student_id: 'STU013',
    alert_type: 'Academic',
    severity: 'Medium',
    title: 'NCAA Eligibility Warning',
    description: 'Current GPA of 2.80 is close to NCAA eligibility threshold. Need to maintain 2.5 GPA minimum.',
    created_at: '2024-11-20T11:00:00Z',
    created_by_id: 'ATHLETICS',
    created_by_name: 'Athletic Academic Services',
    status: 'In Progress',
    assigned_to_id: 'ADV002',
    assigned_to_name: 'Robert Johnson',
    follow_up_required: true,
    follow_up_date: '2024-12-15',
  },

  // STU019 - Ashley Martinez (Financial Crisis)
  {
    alert_id: 'ALERT019A',
    student_id: 'STU019',
    alert_type: 'Financial',
    severity: 'Critical',
    title: 'Severe Financial Hold',
    description: 'Student has $8,000 overdue balance. Registration blocked for Spring 2025. At risk of having to withdraw.',
    created_at: '2024-11-21T08:00:00Z',
    created_by_id: 'BURSAR',
    created_by_name: 'Bursar Office',
    status: 'Open',
    assigned_to_id: 'FINAID',
    assigned_to_name: 'Financial Aid Office',
    follow_up_required: true,
    follow_up_date: '2024-11-28',
  },
  {
    alert_id: 'ALERT019B',
    student_id: 'STU019',
    alert_type: 'Academic',
    severity: 'Medium',
    title: 'Declining Academic Performance',
    description: 'Current grades declining due to financial stress. Missing assignments in 2 courses.',
    created_at: '2024-11-22T15:00:00Z',
    created_by_id: 'SYSTEM',
    created_by_name: 'Early Alert System',
    status: 'In Progress',
    assigned_to_id: 'ADV002',
    assigned_to_name: 'Robert Johnson',
    follow_up_required: true,
    follow_up_date: '2024-12-01',
  },
  {
    alert_id: 'ALERT019C',
    student_id: 'STU019',
    alert_type: 'Wellness',
    severity: 'Medium',
    title: 'Student Distress Report',
    description: 'Student reported feeling overwhelmed due to financial situation. May need counseling support.',
    created_at: '2024-11-20T13:00:00Z',
    created_by_id: 'ADV002',
    created_by_name: 'Robert Johnson',
    status: 'In Progress',
    assigned_to_id: 'WELLNESS',
    assigned_to_name: 'Wellness Center',
    follow_up_required: true,
    follow_up_date: '2024-11-29',
  },
];

// Mock Intervention Records
export const mockInterventionRecords: InterventionRecord[] = [
  // STU001 - Sarah Martinez interventions
  {
    intervention_id: 'INT001',
    student_id: 'STU001',
    intervention_type: 'Tutoring',
    title: 'Math Tutoring Referral',
    description: 'Referred to peer tutoring program for MATH-151. Scheduled 3 sessions per week.',
    initiated_by_id: 'ADV001',
    initiated_by_name: 'Jennifer Smith',
    initiated_at: '2024-10-15T10:30:00Z',
    status: 'In Progress',
    outcome: 'Ongoing',
    outcome_notes: 'Student attended 2/3 sessions in first week. Showing slight improvement.',
    follow_up_required: true,
    next_follow_up_date: '2024-11-30',
    referrals: ['Peer Tutoring Program', 'Academic Success Center'],
  },
  {
    intervention_id: 'INT002',
    student_id: 'STU001',
    intervention_type: 'Mental Health',
    title: 'Counseling Referral',
    description: 'Student expressed feeling overwhelmed. Referred to campus counseling services.',
    initiated_by_id: 'ADV001',
    initiated_by_name: 'Jennifer Smith',
    initiated_at: '2024-10-15T11:00:00Z',
    status: 'Completed',
    outcome: 'Successful',
    outcome_notes: 'Student attended intake appointment. Scheduled ongoing sessions.',
    completed_at: '2024-10-22T00:00:00Z',
    follow_up_required: false,
    referrals: ['Counseling Center'],
  },
  {
    intervention_id: 'INT003',
    student_id: 'STU001',
    intervention_type: 'Academic Support',
    title: 'Study Skills Workshop',
    description: 'Enrolled in time management and study skills workshop series.',
    initiated_by_id: 'ADV001',
    initiated_by_name: 'Jennifer Smith',
    initiated_at: '2024-10-20T09:00:00Z',
    status: 'In Progress',
    outcome: 'Ongoing',
    outcome_notes: 'Attended 2 of 4 workshops. Learning organization techniques.',
    follow_up_required: true,
    next_follow_up_date: '2024-12-05',
    referrals: ['Academic Success Center'],
  },

  // STU002 - Marcus Johnson
  {
    intervention_id: 'INT004',
    student_id: 'STU002',
    intervention_type: 'Tutoring',
    title: 'Calculus Peer Tutor',
    description: 'Matched with peer tutor for MATH-151. Meeting twice weekly.',
    initiated_by_id: 'ADV001',
    initiated_by_name: 'Jennifer Smith',
    initiated_at: '2024-11-18T14:00:00Z',
    status: 'In Progress',
    outcome: 'Ongoing',
    outcome_notes: 'First session went well. Student is engaged and motivated.',
    follow_up_required: true,
    next_follow_up_date: '2024-12-02',
    referrals: ['Peer Tutoring Program'],
  },

  // STU006 - Michael Thompson
  {
    intervention_id: 'INT005',
    student_id: 'STU006',
    intervention_type: 'Financial Counseling',
    title: 'Payment Plan Restructuring',
    description: 'Met with financial aid to restructure payment plan and explore additional aid options.',
    initiated_by_id: 'ADV002',
    initiated_by_name: 'Robert Johnson',
    initiated_at: '2024-11-05T15:00:00Z',
    status: 'In Progress',
    outcome: 'Partially Successful',
    outcome_notes: 'New payment plan created but student still struggling to meet payments.',
    follow_up_required: true,
    next_follow_up_date: '2024-12-01',
    referrals: ['Financial Aid Office', 'Bursar'],
  },

  // STU009 - Olivia Garcia
  {
    intervention_id: 'INT006',
    student_id: 'STU009',
    intervention_type: 'Advising',
    title: 'Return from Leave Planning',
    description: 'Created re-entry plan with reduced course load and support services.',
    initiated_by_id: 'ADV002',
    initiated_by_name: 'Robert Johnson',
    initiated_at: '2024-10-20T16:00:00Z',
    status: 'Completed',
    outcome: 'Successful',
    outcome_notes: 'Student has clear plan for spring return. Connected with disability services.',
    completed_at: '2024-10-28T00:00:00Z',
    follow_up_required: true,
    next_follow_up_date: '2025-01-15',
    referrals: ['Disability Services', 'Wellness Center', 'Academic Success Center'],
  },

  // STU011 - Tyler Brooks (Suspended)
  {
    intervention_id: 'INT011',
    student_id: 'STU011',
    intervention_type: 'Advising',
    title: 'Suspension Appeal Support',
    description: 'Advisor meeting to prepare suspension appeal documentation and academic recovery plan.',
    initiated_by_id: 'ADV001',
    initiated_by_name: 'Jennifer Smith',
    initiated_at: '2024-10-28T14:00:00Z',
    status: 'In Progress',
    outcome: 'Ongoing',
    outcome_notes: 'Appeal submitted. Student not responding to follow-up communications.',
    follow_up_required: true,
    next_follow_up_date: '2024-12-05',
    referrals: ['Academic Appeals Committee', 'Academic Success Center'],
  },

  // STU013 - Jordan Williams (Athlete)
  {
    intervention_id: 'INT013',
    student_id: 'STU013',
    intervention_type: 'Academic Support',
    title: 'Athlete Study Hall Enrollment',
    description: 'Enrolled student in mandatory study hall for athletes with GPA below 3.0.',
    initiated_by_id: 'ADV002',
    initiated_by_name: 'Robert Johnson',
    initiated_at: '2024-11-19T10:00:00Z',
    status: 'In Progress',
    outcome: 'Ongoing',
    outcome_notes: 'Student attending study hall but struggling with time management due to practice schedule.',
    follow_up_required: true,
    next_follow_up_date: '2024-12-10',
    referrals: ['Athletic Academic Services', 'Peer Tutoring Program'],
  },

  // STU019 - Ashley Martinez (Financial Crisis)
  {
    intervention_id: 'INT019A',
    student_id: 'STU019',
    intervention_type: 'Financial Counseling',
    title: 'Emergency Financial Aid Consultation',
    description: 'Exploring emergency aid options and payment plan alternatives.',
    initiated_by_id: 'ADV002',
    initiated_by_name: 'Robert Johnson',
    initiated_at: '2024-11-19T14:30:00Z',
    status: 'In Progress',
    outcome: 'Ongoing',
    outcome_notes: 'Applied for emergency grant. Awaiting verification documents from student.',
    follow_up_required: true,
    next_follow_up_date: '2024-11-30',
    referrals: ['Financial Aid Office', 'Bursar', 'Dean of Students Emergency Fund'],
  },
  {
    intervention_id: 'INT019B',
    student_id: 'STU019',
    intervention_type: 'Mental Health',
    title: 'Counseling Referral',
    description: 'Referred student to counseling services for stress and anxiety related to financial situation.',
    initiated_by_id: 'ADV002',
    initiated_by_name: 'Robert Johnson',
    initiated_at: '2024-11-20T13:30:00Z',
    status: 'Scheduled',
    follow_up_required: true,
    next_follow_up_date: '2024-12-02',
    referrals: ['Counseling Center'],
  },
];

// Mock Student Tags
export const mockStudentTags: StudentTag[] = [
  // STU001 tags
  { tag_id: 'TAG001', student_id: 'STU001', tag_type: 'Risk', tag_name: 'At-Risk', created_at: '2024-10-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },
  { tag_id: 'TAG002', student_id: 'STU001', tag_type: 'Risk', tag_name: 'Academic Probation', created_at: '2024-11-01T00:00:00Z', created_by_id: 'SYSTEM', active: true },
  { tag_id: 'TAG003', student_id: 'STU001', tag_type: 'Support', tag_name: 'Tutoring', tag_value: 'Math', created_at: '2024-10-15T00:00:00Z', created_by_id: 'ADV001', active: true },
  { tag_id: 'TAG004', student_id: 'STU001', tag_type: 'Support', tag_name: 'Counseling', created_at: '2024-10-15T00:00:00Z', created_by_id: 'ADV001', active: true },
  { tag_id: 'TAG005', student_id: 'STU001', tag_type: 'Demographic', tag_name: 'First Generation', created_at: '2024-08-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },

  // STU002 tags
  { tag_id: 'TAG006', student_id: 'STU002', tag_type: 'Support', tag_name: 'Tutoring', tag_value: 'Math', created_at: '2024-11-18T00:00:00Z', created_by_id: 'ADV001', active: true },
  { tag_id: 'TAG007', student_id: 'STU002', tag_type: 'Program', tag_name: 'STEM Support', created_at: '2024-08-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },

  // STU003 tags
  { tag_id: 'TAG008', student_id: 'STU003', tag_type: 'Risk', tag_name: 'Undecided Major', created_at: '2023-08-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },
  { tag_id: 'TAG009', student_id: 'STU003', tag_type: 'Achievement', tag_name: 'Good Standing', created_at: '2024-05-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },

  // STU005 tags
  { tag_id: 'TAG010', student_id: 'STU005', tag_type: 'Achievement', tag_name: "Dean's List", created_at: '2024-05-15T00:00:00Z', created_by_id: 'SYSTEM', expires_at: '2024-12-31T00:00:00Z', active: true },
  { tag_id: 'TAG011', student_id: 'STU005', tag_type: 'Program', tag_name: 'Graduation Candidate', tag_value: 'Spring 2025', created_at: '2024-09-01T00:00:00Z', created_by_id: 'SYSTEM', active: true },

  // STU006 tags
  { tag_id: 'TAG012', student_id: 'STU006', tag_type: 'Risk', tag_name: 'Financial Hold', created_at: '2024-10-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },
  { tag_id: 'TAG013', student_id: 'STU006', tag_type: 'Demographic', tag_name: 'Transfer Student', created_at: '2021-08-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },

  // STU008 tags
  { tag_id: 'TAG014', student_id: 'STU008', tag_type: 'Demographic', tag_name: 'International Student', created_at: '2023-08-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },
  { tag_id: 'TAG015', student_id: 'STU008', tag_type: 'Achievement', tag_name: 'High Performer', created_at: '2024-05-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },

  // STU009 tags
  { tag_id: 'TAG016', student_id: 'STU009', tag_type: 'Risk', tag_name: 'Leave of Absence', created_at: '2024-09-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },
  { tag_id: 'TAG017', student_id: 'STU009', tag_type: 'Support', tag_name: 'Accommodations', created_at: '2024-10-20T00:00:00Z', created_by_id: 'WELLNESS', active: true },

  // STU011 - Tyler Brooks (Suspended)
  { tag_id: 'TAG018', student_id: 'STU011', tag_type: 'Risk', tag_name: 'Academic Suspension', created_at: '2024-05-20T00:00:00Z', created_by_id: 'SYSTEM', active: true },
  { tag_id: 'TAG019', student_id: 'STU011', tag_type: 'Risk', tag_name: 'Appeal Pending', created_at: '2024-10-28T00:00:00Z', created_by_id: 'ADV001', active: true },

  // STU012 - Maya Patel (Dual Major)
  { tag_id: 'TAG020', student_id: 'STU012', tag_type: 'Program', tag_name: 'Dual Major', tag_value: 'CS + Business', created_at: '2023-08-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },
  { tag_id: 'TAG021', student_id: 'STU012', tag_type: 'Achievement', tag_name: "Dean's List", created_at: '2024-05-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },

  // STU013 - Jordan Williams (Athlete)
  { tag_id: 'TAG022', student_id: 'STU013', tag_type: 'Demographic', tag_name: 'Student Athlete', tag_value: 'Basketball', created_at: '2023-08-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },
  { tag_id: 'TAG023', student_id: 'STU013', tag_type: 'Risk', tag_name: 'NCAA Eligibility Watch', created_at: '2024-11-20T00:00:00Z', created_by_id: 'ATHLETICS', active: true },

  // STU014 - Carlos Mendez (Veteran)
  { tag_id: 'TAG024', student_id: 'STU014', tag_type: 'Demographic', tag_name: 'Veteran', created_at: '2023-08-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },
  { tag_id: 'TAG025', student_id: 'STU014', tag_type: 'Program', tag_name: 'GI Bill', created_at: '2023-08-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },

  // STU015 - Sophia Lee (Honors)
  { tag_id: 'TAG026', student_id: 'STU015', tag_type: 'Program', tag_name: 'Honors Program', created_at: '2023-08-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },
  { tag_id: 'TAG027', student_id: 'STU015', tag_type: 'Achievement', tag_name: "Dean's List", created_at: '2024-05-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },

  // STU016 - Brandon Taylor (Part-time)
  { tag_id: 'TAG028', student_id: 'STU016', tag_type: 'Program', tag_name: 'Part-Time Student', created_at: '2021-08-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },
  { tag_id: 'TAG029', student_id: 'STU016', tag_type: 'Demographic', tag_name: 'Non-Traditional', created_at: '2021-08-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },

  // STU017 - Nicole Foster (Readmitted)
  { tag_id: 'TAG030', student_id: 'STU017', tag_type: 'Risk', tag_name: 'Readmitted Student', created_at: '2024-08-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },
  { tag_id: 'TAG031', student_id: 'STU017', tag_type: 'Support', tag_name: 'Academic Recovery', created_at: '2024-08-15T00:00:00Z', created_by_id: 'ADV002', active: true },

  // STU018 - James Okonkwo (Study Abroad)
  { tag_id: 'TAG032', student_id: 'STU018', tag_type: 'Program', tag_name: 'Study Abroad', tag_value: 'Fall 2024 - London', created_at: '2024-01-15T00:00:00Z', created_by_id: 'SYSTEM', expires_at: '2024-12-31T00:00:00Z', active: true },
  { tag_id: 'TAG033', student_id: 'STU018', tag_type: 'Risk', tag_name: 'Credits Pending Review', created_at: '2024-11-01T00:00:00Z', created_by_id: 'REGISTRAR', active: true },

  // STU019 - Ashley Martinez (Financial Crisis)
  { tag_id: 'TAG034', student_id: 'STU019', tag_type: 'Risk', tag_name: 'Financial Hold', created_at: '2024-11-21T00:00:00Z', created_by_id: 'SYSTEM', active: true },
  { tag_id: 'TAG035', student_id: 'STU019', tag_type: 'Risk', tag_name: 'SAP Warning', created_at: '2024-11-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },
  { tag_id: 'TAG036', student_id: 'STU019', tag_type: 'Support', tag_name: 'Emergency Aid Applied', created_at: '2024-11-19T00:00:00Z', created_by_id: 'ADV002', active: true },

  // STU020 - Daniel Kim (Graduating with Honors)
  { tag_id: 'TAG037', student_id: 'STU020', tag_type: 'Program', tag_name: 'Graduation Candidate', tag_value: 'Spring 2025', created_at: '2024-09-01T00:00:00Z', created_by_id: 'SYSTEM', active: true },
  { tag_id: 'TAG038', student_id: 'STU020', tag_type: 'Achievement', tag_name: 'Summa Cum Laude Track', created_at: '2024-05-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },

  // STU021 - Rachel Thompson (Certificate)
  { tag_id: 'TAG039', student_id: 'STU021', tag_type: 'Program', tag_name: 'Certificate Student', tag_value: 'Data Analytics', created_at: '2024-01-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },
  { tag_id: 'TAG040', student_id: 'STU021', tag_type: 'Demographic', tag_name: 'Non-Traditional', created_at: '2024-01-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },

  // STU022 - Kevin Chen (Dual Enrollment)
  { tag_id: 'TAG041', student_id: 'STU022', tag_type: 'Program', tag_name: 'Dual Enrollment', created_at: '2024-08-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },
  { tag_id: 'TAG042', student_id: 'STU022', tag_type: 'Demographic', tag_name: 'High School Student', created_at: '2024-08-15T00:00:00Z', created_by_id: 'SYSTEM', active: true },
];

// Mock Support Service Cases
export const mockSupportCases: SupportServiceCase[] = [
  {
    case_id: 'CASE001',
    student_id: 'STU001',
    case_type: 'Academic',
    subject: 'Academic Probation Support Request',
    description: 'Student on probation needs academic support plan and tutoring services.',
    priority: 'High',
    status: 'In Progress',
    opened_at: '2024-10-15T10:00:00Z',
    opened_by_id: 'ADV001',
    assigned_to_id: 'ASC001',
    assigned_to_department: 'Academic Success Center',
  },
  {
    case_id: 'CASE002',
    student_id: 'STU006',
    case_type: 'Financial',
    subject: 'Financial Aid Verification Assistance',
    description: 'Student needs help completing financial aid verification documents.',
    priority: 'High',
    status: 'Pending Student',
    opened_at: '2024-11-01T14:00:00Z',
    opened_by_id: 'STU006',
    assigned_to_id: 'FA001',
    assigned_to_department: 'Financial Aid Office',
  },
  {
    case_id: 'CASE003',
    student_id: 'STU002',
    case_type: 'Academic',
    subject: 'Tutoring Request - Calculus',
    description: 'Student requesting peer tutor for MATH-151.',
    priority: 'Medium',
    status: 'Resolved',
    opened_at: '2024-11-18T09:00:00Z',
    opened_by_id: 'STU002',
    assigned_to_id: 'TUT001',
    assigned_to_department: 'Peer Tutoring Program',
    closed_at: '2024-11-19T00:00:00Z',
    resolution: 'Student matched with peer tutor. First session scheduled.',
    satisfaction_rating: 5,
  },
  {
    case_id: 'CASE004',
    student_id: 'STU009',
    case_type: 'Wellness',
    subject: 'Accommodation Request',
    description: 'Student returning from medical leave requesting academic accommodations.',
    priority: 'Medium',
    status: 'Resolved',
    opened_at: '2024-10-20T16:00:00Z',
    opened_by_id: 'ADV002',
    assigned_to_id: 'DS001',
    assigned_to_department: 'Disability Services',
    closed_at: '2024-10-28T00:00:00Z',
    resolution: 'Accommodations approved and communicated to instructors.',
    satisfaction_rating: 5,
  },
];

// Helper functions
export function getAlertsByStudent(studentId: string): StudentAlert[] {
  return mockStudentAlerts.filter(a => a.student_id === studentId);
}

export function getOpenAlerts(studentId: string): StudentAlert[] {
  return mockStudentAlerts.filter(
    a => a.student_id === studentId && (a.status === 'Open' || a.status === 'In Progress')
  );
}

export function getCriticalAlerts(studentId: string): StudentAlert[] {
  return mockStudentAlerts.filter(
    a => a.student_id === studentId && a.severity === 'Critical' && a.status !== 'Closed'
  );
}

export function getInterventionsByStudent(studentId: string): InterventionRecord[] {
  return mockInterventionRecords.filter(i => i.student_id === studentId);
}

export function getActiveInterventions(studentId: string): InterventionRecord[] {
  return mockInterventionRecords.filter(
    i => i.student_id === studentId && (i.status === 'Scheduled' || i.status === 'In Progress')
  );
}

export function getTagsByStudent(studentId: string): StudentTag[] {
  return mockStudentTags.filter(t => t.student_id === studentId && t.active);
}

export function hasTag(studentId: string, tagName: string): boolean {
  return mockStudentTags.some(
    t => t.student_id === studentId && t.tag_name === tagName && t.active
  );
}

export function getCasesByStudent(studentId: string): SupportServiceCase[] {
  return mockSupportCases.filter(c => c.student_id === studentId);
}

export function getOpenCases(studentId: string): SupportServiceCase[] {
  return mockSupportCases.filter(
    c => c.student_id === studentId && (c.status === 'Open' || c.status === 'In Progress')
  );
}
