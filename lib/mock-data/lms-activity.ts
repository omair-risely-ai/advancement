/**
 * Mock LMS Activity Data
 * Based on: Engagement/Activity from data_model.md
 * Canvas page views, logins, and engagement metrics
 */

export interface LMSActivity {
  engagement_id: string;
  student_id: string;
  source_system: 'Canvas' | 'Blackboard' | 'Moodle';
  event_type: 'page_view' | 'login' | 'assignment_submission' | 'discussion_post' | 'quiz_attempt' | 'file_download';
  timestamp: string;
  url?: string;
  session_id: string;
  user_agent: string;
  device: 'Desktop' | 'Mobile' | 'Tablet';
  interaction_seconds: number;
  course_id?: string;
}

export interface EngagementSummary {
  student_id: string;
  week_start: string;
  week_end: string;
  total_logins: number;
  total_page_views: number;
  total_time_seconds: number;
  assignments_submitted: number;
  discussions_posted: number;
  avg_session_duration_seconds: number;
  engagement_score: number; // 0-100
  at_risk: boolean;
}

export interface LoginHistory {
  student_id: string;
  login_id: string;
  login_timestamp: string;
  logout_timestamp?: string;
  session_duration_seconds?: number;
  device: 'Desktop' | 'Mobile' | 'Tablet';
  location_ip: string;
}

// Mock LMS Activity (last 7 days)
export const mockLMSActivity: LMSActivity[] = [
  // STU001 - Sarah Martinez (Low engagement - at risk)
  {
    engagement_id: 'ENG001',
    student_id: 'STU001',
    source_system: 'Canvas',
    event_type: 'login',
    timestamp: '2024-11-18T09:15:00Z',
    session_id: 'sess001',
    user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)',
    device: 'Mobile',
    interaction_seconds: 420,
  },
  {
    engagement_id: 'ENG002',
    student_id: 'STU001',
    source_system: 'Canvas',
    event_type: 'page_view',
    timestamp: '2024-11-18T09:20:00Z',
    url: '/courses/101/assignments',
    session_id: 'sess001',
    user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)',
    device: 'Mobile',
    interaction_seconds: 180,
    course_id: 'CO001',
  },
  {
    engagement_id: 'ENG003',
    student_id: 'STU001',
    source_system: 'Canvas',
    event_type: 'login',
    timestamp: '2024-11-20T14:30:00Z',
    session_id: 'sess002',
    user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)',
    device: 'Mobile',
    interaction_seconds: 300,
  },

  // STU002 - Marcus Johnson (High engagement)
  {
    engagement_id: 'ENG004',
    student_id: 'STU002',
    source_system: 'Canvas',
    event_type: 'login',
    timestamp: '2024-11-24T08:00:00Z',
    session_id: 'sess003',
    user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    device: 'Desktop',
    interaction_seconds: 3600,
  },
  {
    engagement_id: 'ENG005',
    student_id: 'STU002',
    source_system: 'Canvas',
    event_type: 'assignment_submission',
    timestamp: '2024-11-24T09:30:00Z',
    url: '/courses/102/assignments/15/submissions',
    session_id: 'sess003',
    user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    device: 'Desktop',
    interaction_seconds: 1800,
    course_id: 'CO003',
  },
  {
    engagement_id: 'ENG006',
    student_id: 'STU002',
    source_system: 'Canvas',
    event_type: 'discussion_post',
    timestamp: '2024-11-24T10:15:00Z',
    url: '/courses/103/discussion_topics/8',
    session_id: 'sess003',
    user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    device: 'Desktop',
    interaction_seconds: 900,
    course_id: 'CO006',
  },
  {
    engagement_id: 'ENG007',
    student_id: 'STU002',
    source_system: 'Canvas',
    event_type: 'login',
    timestamp: '2024-11-23T19:00:00Z',
    session_id: 'sess004',
    user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    device: 'Desktop',
    interaction_seconds: 2700,
  },

  // STU003 - Emily Chen (Moderate engagement)
  {
    engagement_id: 'ENG008',
    student_id: 'STU003',
    source_system: 'Canvas',
    event_type: 'login',
    timestamp: '2024-11-23T16:00:00Z',
    session_id: 'sess005',
    user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    device: 'Desktop',
    interaction_seconds: 2400,
  },
  {
    engagement_id: 'ENG009',
    student_id: 'STU003',
    source_system: 'Canvas',
    event_type: 'quiz_attempt',
    timestamp: '2024-11-23T17:00:00Z',
    url: '/courses/105/quizzes/12',
    session_id: 'sess005',
    user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    device: 'Desktop',
    interaction_seconds: 1200,
    course_id: 'CO005',
  },

  // STU004 - David Rodriguez (Very high engagement)
  {
    engagement_id: 'ENG010',
    student_id: 'STU004',
    source_system: 'Canvas',
    event_type: 'login',
    timestamp: '2024-11-24T12:00:00Z',
    session_id: 'sess006',
    user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    device: 'Desktop',
    interaction_seconds: 4200,
  },
  {
    engagement_id: 'ENG011',
    student_id: 'STU004',
    source_system: 'Canvas',
    event_type: 'assignment_submission',
    timestamp: '2024-11-24T13:15:00Z',
    url: '/courses/107/assignments/22/submissions',
    session_id: 'sess006',
    user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    device: 'Desktop',
    interaction_seconds: 2100,
    course_id: 'CO007',
  },

  // STU005 - Jessica Williams (Consistent engagement)
  {
    engagement_id: 'ENG012',
    student_id: 'STU005',
    source_system: 'Canvas',
    event_type: 'login',
    timestamp: '2024-11-24T18:00:00Z',
    session_id: 'sess007',
    user_agent: 'Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X)',
    device: 'Tablet',
    interaction_seconds: 1800,
  },

  // STU006 - Michael Thompson (Sporadic engagement)
  {
    engagement_id: 'ENG013',
    student_id: 'STU006',
    source_system: 'Canvas',
    event_type: 'login',
    timestamp: '2024-11-22T10:00:00Z',
    session_id: 'sess008',
    user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    device: 'Desktop',
    interaction_seconds: 1200,
  },

  // STU007 - Amanda Park (Graduate student - very engaged)
  {
    engagement_id: 'ENG014',
    student_id: 'STU007',
    source_system: 'Canvas',
    event_type: 'login',
    timestamp: '2024-11-24T20:00:00Z',
    session_id: 'sess009',
    user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    device: 'Desktop',
    interaction_seconds: 5400,
  },
  {
    engagement_id: 'ENG015',
    student_id: 'STU007',
    source_system: 'Canvas',
    event_type: 'discussion_post',
    timestamp: '2024-11-24T21:00:00Z',
    url: '/courses/110/discussion_topics/15',
    session_id: 'sess009',
    user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    device: 'Desktop',
    interaction_seconds: 1800,
    course_id: 'CO010',
  },

  // STU008 - Rajesh Patel (International - very engaged)
  {
    engagement_id: 'ENG016',
    student_id: 'STU008',
    source_system: 'Canvas',
    event_type: 'login',
    timestamp: '2024-11-24T22:30:00Z',
    session_id: 'sess010',
    user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    device: 'Desktop',
    interaction_seconds: 3900,
  },
];

// Weekly Engagement Summaries
export const mockEngagementSummaries: EngagementSummary[] = [
  {
    student_id: 'STU001',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 2,
    total_page_views: 5,
    total_time_seconds: 720,
    assignments_submitted: 0,
    discussions_posted: 0,
    avg_session_duration_seconds: 360,
    engagement_score: 28,
    at_risk: true,
  },
  {
    student_id: 'STU002',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 5,
    total_page_views: 35,
    total_time_seconds: 8100,
    assignments_submitted: 3,
    discussions_posted: 2,
    avg_session_duration_seconds: 1620,
    engagement_score: 82,
    at_risk: false,
  },
  {
    student_id: 'STU003',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 3,
    total_page_views: 18,
    total_time_seconds: 4800,
    assignments_submitted: 2,
    discussions_posted: 1,
    avg_session_duration_seconds: 1600,
    engagement_score: 65,
    at_risk: false,
  },
  {
    student_id: 'STU004',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 6,
    total_page_views: 42,
    total_time_seconds: 10800,
    assignments_submitted: 4,
    discussions_posted: 3,
    avg_session_duration_seconds: 1800,
    engagement_score: 88,
    at_risk: false,
  },
  {
    student_id: 'STU005',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 4,
    total_page_views: 28,
    total_time_seconds: 6300,
    assignments_submitted: 3,
    discussions_posted: 2,
    avg_session_duration_seconds: 1575,
    engagement_score: 92,
    at_risk: false,
  },
  {
    student_id: 'STU006',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 2,
    total_page_views: 12,
    total_time_seconds: 2400,
    assignments_submitted: 1,
    discussions_posted: 0,
    avg_session_duration_seconds: 1200,
    engagement_score: 58,
    at_risk: false,
  },
  {
    student_id: 'STU007',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 5,
    total_page_views: 45,
    total_time_seconds: 12600,
    assignments_submitted: 4,
    discussions_posted: 4,
    avg_session_duration_seconds: 2520,
    engagement_score: 96,
    at_risk: false,
  },
  {
    student_id: 'STU008',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 6,
    total_page_views: 40,
    total_time_seconds: 11400,
    assignments_submitted: 4,
    discussions_posted: 3,
    avg_session_duration_seconds: 1900,
    engagement_score: 94,
    at_risk: false,
  },
  {
    student_id: 'STU010',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 4,
    total_page_views: 22,
    total_time_seconds: 5400,
    assignments_submitted: 2,
    discussions_posted: 1,
    avg_session_duration_seconds: 1350,
    engagement_score: 75,
    at_risk: false,
  },

  // New students engagement summaries
  {
    student_id: 'STU011',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 0,
    total_page_views: 0,
    total_time_seconds: 0,
    assignments_submitted: 0,
    discussions_posted: 0,
    avg_session_duration_seconds: 0,
    engagement_score: 0,
    at_risk: true,
  },
  {
    student_id: 'STU012',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 6,
    total_page_views: 48,
    total_time_seconds: 12000,
    assignments_submitted: 5,
    discussions_posted: 3,
    avg_session_duration_seconds: 2000,
    engagement_score: 91,
    at_risk: false,
  },
  {
    student_id: 'STU013',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 3,
    total_page_views: 18,
    total_time_seconds: 3600,
    assignments_submitted: 2,
    discussions_posted: 0,
    avg_session_duration_seconds: 1200,
    engagement_score: 68,
    at_risk: true,
  },
  {
    student_id: 'STU014',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 5,
    total_page_views: 32,
    total_time_seconds: 7800,
    assignments_submitted: 4,
    discussions_posted: 2,
    avg_session_duration_seconds: 1560,
    engagement_score: 85,
    at_risk: false,
  },
  {
    student_id: 'STU015',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 7,
    total_page_views: 55,
    total_time_seconds: 14400,
    assignments_submitted: 5,
    discussions_posted: 4,
    avg_session_duration_seconds: 2057,
    engagement_score: 98,
    at_risk: false,
  },
  {
    student_id: 'STU016',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 3,
    total_page_views: 15,
    total_time_seconds: 3200,
    assignments_submitted: 2,
    discussions_posted: 0,
    avg_session_duration_seconds: 1067,
    engagement_score: 62,
    at_risk: false,
  },
  {
    student_id: 'STU017',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 4,
    total_page_views: 26,
    total_time_seconds: 5400,
    assignments_submitted: 3,
    discussions_posted: 1,
    avg_session_duration_seconds: 1350,
    engagement_score: 78,
    at_risk: false,
  },
  {
    student_id: 'STU018',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 5,
    total_page_views: 30,
    total_time_seconds: 6600,
    assignments_submitted: 3,
    discussions_posted: 2,
    avg_session_duration_seconds: 1320,
    engagement_score: 82,
    at_risk: false,
  },
  {
    student_id: 'STU019',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 3,
    total_page_views: 20,
    total_time_seconds: 4200,
    assignments_submitted: 2,
    discussions_posted: 1,
    avg_session_duration_seconds: 1400,
    engagement_score: 72,
    at_risk: true,
  },
  {
    student_id: 'STU020',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 6,
    total_page_views: 50,
    total_time_seconds: 13200,
    assignments_submitted: 4,
    discussions_posted: 4,
    avg_session_duration_seconds: 2200,
    engagement_score: 97,
    at_risk: false,
  },
  {
    student_id: 'STU021',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 5,
    total_page_views: 35,
    total_time_seconds: 7200,
    assignments_submitted: 3,
    discussions_posted: 2,
    avg_session_duration_seconds: 1440,
    engagement_score: 88,
    at_risk: false,
  },
  {
    student_id: 'STU022',
    week_start: '2024-11-18',
    week_end: '2024-11-24',
    total_logins: 4,
    total_page_views: 28,
    total_time_seconds: 5800,
    assignments_submitted: 3,
    discussions_posted: 1,
    avg_session_duration_seconds: 1450,
    engagement_score: 85,
    at_risk: false,
  },
];

// Login History
export const mockLoginHistory: LoginHistory[] = [
  {
    student_id: 'STU001',
    login_id: 'smartinez',
    login_timestamp: '2024-11-10T14:30:00Z',
    logout_timestamp: '2024-11-10T14:45:00Z',
    session_duration_seconds: 900,
    device: 'Mobile',
    location_ip: '192.168.1.100',
  },
  {
    student_id: 'STU002',
    login_id: 'mjohnson',
    login_timestamp: '2024-11-24T08:15:00Z',
    logout_timestamp: '2024-11-24T10:00:00Z',
    session_duration_seconds: 6300,
    device: 'Desktop',
    location_ip: '192.168.1.101',
  },
  {
    student_id: 'STU008',
    login_id: 'rpatel',
    login_timestamp: '2024-11-24T22:45:00Z',
    device: 'Desktop',
    location_ip: '192.168.1.108',
  },
];

// Helper functions
export function getActivityByStudent(studentId: string): LMSActivity[] {
  return mockLMSActivity.filter(a => a.student_id === studentId);
}

export function getEngagementSummary(studentId: string): EngagementSummary | undefined {
  return mockEngagementSummaries.find(e => e.student_id === studentId);
}

export function getLoginHistory(studentId: string): LoginHistory[] {
  return mockLoginHistory.filter(l => l.student_id === studentId);
}

export function getAtRiskStudents(): string[] {
  return mockEngagementSummaries
    .filter(e => e.at_risk)
    .map(e => e.student_id);
}
