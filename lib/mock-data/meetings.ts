/**
 * Mock Meeting Data
 * Meeting notes, transcripts, and action items for advising sessions
 */

export interface MeetingNote {
  meeting_id: string;
  student_id: string;
  advisor_id: string;
  advisor_name: string;
  meeting_date: string;
  meeting_type: 'Initial Advising' | 'Check-In' | 'Academic Planning' | 'Crisis Intervention' | 'Graduation Planning' | 'Major Change' | 'General';
  duration_minutes: number;
  topics_discussed: string[];
  summary: string;
  student_concerns: string[];
  advisor_recommendations: string[];
  action_items: Array<{
    item: string;
    assignee: 'student' | 'advisor' | 'other';
    due_date?: string;
    priority: 'high' | 'medium' | 'low';
    status: 'pending' | 'completed' | 'overdue';
  }>;
  next_meeting_scheduled?: string;
  follow_up_required: boolean;
  created_at: string;
  updated_at: string;
}

export interface MeetingTranscriptSegment {
  transcript_id: string;
  meeting_id: string;
  student_id: string;
  raw_transcript: string;
  parsed_sections: {
    topics_discussed: string[];
    decisions_made: string[];
    student_concerns: string[];
    advisor_recommendations: string[];
    commitments: string[];
  };
  confidence_score: number; // AI parsing confidence 0-100
  created_at: string;
}

// Mock Meeting Notes
export const mockMeetingNotes: MeetingNote[] = [
  // STU001 - Sarah Martinez
  {
    meeting_id: 'MTG001',
    student_id: 'STU001',
    advisor_id: 'ADV001',
    advisor_name: 'Jennifer Smith',
    meeting_date: '2024-11-18T14:00:00Z',
    meeting_type: 'Crisis Intervention',
    duration_minutes: 45,
    topics_discussed: ['Academic Performance', 'Time Management', 'Study Strategies', 'Tutoring Resources'],
    summary: 'Met with Sarah to discuss current academic challenges. She is struggling in ENG-101 and MATH-151. Identified time management issues and lack of study strategies as primary concerns. Created action plan including tutoring sessions and weekly check-ins.',
    student_concerns: [
      'Difficulty understanding essay structure in ENG-101',
      'Math concepts moving too quickly in MATH-151',
      'Feeling overwhelmed with workload',
      'Considering dropping a course'
    ],
    advisor_recommendations: [
      'Enroll in Writing Center tutoring (2x per week)',
      'Attend MATH-151 supplemental instruction sessions',
      'Create weekly schedule with dedicated study blocks',
      'Do NOT drop courses yet - let\'s try interventions first',
      'Schedule weekly check-ins for next 4 weeks'
    ],
    action_items: [
      {
        item: 'Schedule appointment with Writing Center',
        assignee: 'student',
        due_date: '2024-11-22',
        priority: 'high',
        status: 'completed'
      },
      {
        item: 'Attend next MATH-151 SI session',
        assignee: 'student',
        due_date: '2024-11-20',
        priority: 'high',
        status: 'completed'
      },
      {
        item: 'Create weekly study schedule and share with advisor',
        assignee: 'student',
        due_date: '2024-11-25',
        priority: 'medium',
        status: 'pending'
      },
      {
        item: 'Send resources on time management and study strategies',
        assignee: 'advisor',
        due_date: '2024-11-19',
        priority: 'medium',
        status: 'completed'
      }
    ],
    next_meeting_scheduled: '2024-11-25T14:00:00Z',
    follow_up_required: true,
    created_at: '2024-11-18T14:45:00Z',
    updated_at: '2024-11-22T10:00:00Z'
  },
  {
    meeting_id: 'MTG002',
    student_id: 'STU001',
    advisor_id: 'ADV001',
    advisor_name: 'Jennifer Smith',
    meeting_date: '2024-10-15T10:00:00Z',
    meeting_type: 'Initial Advising',
    duration_minutes: 30,
    topics_discussed: ['Degree Requirements', 'Course Selection', 'Campus Resources'],
    summary: 'Initial advising session for fall semester. Reviewed degree requirements for Biology major, discussed course selection for spring semester. Student expressed interest in pre-med track.',
    student_concerns: [
      'Want to ensure staying on track for pre-med',
      'Concerned about balancing science courses with gen ed requirements'
    ],
    advisor_recommendations: [
      'Focus on strong foundation in biology and chemistry first two years',
      'Consider lighter course load if working part-time',
      'Join pre-health professions club for peer support'
    ],
    action_items: [
      {
        item: 'Research spring course options',
        assignee: 'student',
        due_date: '2024-10-22',
        priority: 'medium',
        status: 'completed'
      },
      {
        item: 'Attend pre-health info session',
        assignee: 'student',
        due_date: '2024-10-20',
        priority: 'low',
        status: 'completed'
      }
    ],
    next_meeting_scheduled: '2024-11-18T14:00:00Z',
    follow_up_required: false,
    created_at: '2024-10-15T10:30:00Z',
    updated_at: '2024-10-15T10:30:00Z'
  },

  // STU002 - Marcus Johnson
  {
    meeting_id: 'MTG003',
    student_id: 'STU002',
    advisor_id: 'ADV001',
    advisor_name: 'Jennifer Smith',
    meeting_date: '2024-11-10T11:00:00Z',
    meeting_type: 'Academic Planning',
    duration_minutes: 30,
    topics_discussed: ['Spring Registration', 'Degree Progress', 'Internship Planning'],
    summary: 'Registration planning for spring 2025. Marcus is on track for graduation in Spring 2026. Discussed junior year internship opportunities in computer science.',
    student_concerns: [
      'Want to find internship for summer 2025',
      'Unsure about which electives to take'
    ],
    advisor_recommendations: [
      'Apply to Career Services internship database',
      'Consider taking Cloud Computing or Machine Learning as technical electives',
      'Attend CS department career fair in February',
      'Start building portfolio on GitHub'
    ],
    action_items: [
      {
        item: 'Register for spring courses',
        assignee: 'student',
        due_date: '2024-11-15',
        priority: 'high',
        status: 'completed'
      },
      {
        item: 'Make appointment with Career Services',
        assignee: 'student',
        due_date: '2024-11-20',
        priority: 'medium',
        status: 'completed'
      },
      {
        item: 'Update resume and LinkedIn profile',
        assignee: 'student',
        due_date: '2024-12-01',
        priority: 'medium',
        status: 'pending'
      }
    ],
    follow_up_required: false,
    created_at: '2024-11-10T11:30:00Z',
    updated_at: '2024-11-15T09:00:00Z'
  },

  // STU003 - Emily Chen
  {
    meeting_id: 'MTG004',
    student_id: 'STU003',
    advisor_id: 'ADV002',
    advisor_name: 'Robert Johnson',
    meeting_date: '2024-11-12T15:00:00Z',
    meeting_type: 'Major Change',
    duration_minutes: 60,
    topics_discussed: ['Major Change Analysis', 'Psychology to Social Work', 'Timeline Impact', 'Career Goals'],
    summary: 'In-depth discussion about changing major from Psychology to Social Work. Analyzed course overlap, graduation timeline impact, and career alignment. Emily is passionate about direct service work and social work aligns better with career goals.',
    student_concerns: [
      'Will changing major delay graduation?',
      'Will psychology courses count toward new major?',
      'Financial impact of extra semester?'
    ],
    advisor_recommendations: [
      'Good news: 18 credits will transfer to Social Work major',
      'Will need 1 additional semester (graduate Fall 2026 instead of Spring 2026)',
      'Psychology minor is option to preserve completed coursework',
      'Social Work has better job placement for your career goals',
      'Start field placement applications early (required for SW major)'
    ],
    action_items: [
      {
        item: 'Submit major change form to Registrar',
        assignee: 'student',
        due_date: '2024-11-20',
        priority: 'high',
        status: 'pending'
      },
      {
        item: 'Meet with Social Work department chair',
        assignee: 'student',
        due_date: '2024-11-25',
        priority: 'high',
        status: 'pending'
      },
      {
        item: 'Research field placement sites',
        assignee: 'student',
        due_date: '2024-12-01',
        priority: 'medium',
        status: 'pending'
      },
      {
        item: 'Discuss financial impact with Financial Aid office',
        assignee: 'student',
        due_date: '2024-11-30',
        priority: 'medium',
        status: 'pending'
      },
      {
        item: 'Send revised degree plan to student',
        assignee: 'advisor',
        due_date: '2024-11-15',
        priority: 'high',
        status: 'completed'
      }
    ],
    next_meeting_scheduled: '2024-12-02T15:00:00Z',
    follow_up_required: true,
    created_at: '2024-11-12T16:00:00Z',
    updated_at: '2024-11-15T14:00:00Z'
  },

  // STU005 - Jessica Williams
  {
    meeting_id: 'MTG005',
    student_id: 'STU005',
    advisor_id: 'ADV003',
    advisor_name: 'Maria Garcia',
    meeting_date: '2024-11-20T09:00:00Z',
    meeting_type: 'Graduation Planning',
    duration_minutes: 45,
    topics_discussed: ['Graduation Requirements', 'Degree Audit', 'Application Deadlines', 'Commencement'],
    summary: 'Graduation planning meeting for Spring 2025. Reviewed degree audit - Jessica is on track to complete all requirements. Discussed graduation application process, commencement details, and post-graduation plans.',
    student_concerns: [
      'Making sure all requirements are met',
      'When to apply for graduation',
      'Job search timeline'
    ],
    advisor_recommendations: [
      'Apply for graduation by December 1st deadline',
      'Complete exit survey for Business School',
      'Attend senior seminar in spring semester',
      'Network with alumni through LinkedIn',
      'Start job applications now - many companies hire 3-6 months ahead'
    ],
    action_items: [
      {
        item: 'Submit graduation application',
        assignee: 'student',
        due_date: '2024-12-01',
        priority: 'high',
        status: 'pending'
      },
      {
        item: 'Register for BUS-499 Senior Seminar',
        assignee: 'student',
        due_date: '2024-11-25',
        priority: 'high',
        status: 'pending'
      },
      {
        item: 'Complete exit survey',
        assignee: 'student',
        due_date: '2024-12-15',
        priority: 'medium',
        status: 'pending'
      },
      {
        item: 'Order cap and gown',
        assignee: 'student',
        due_date: '2025-01-15',
        priority: 'low',
        status: 'pending'
      }
    ],
    follow_up_required: true,
    created_at: '2024-11-20T09:45:00Z',
    updated_at: '2024-11-20T09:45:00Z'
  },

  // STU007 - Amanda Park
  {
    meeting_id: 'MTG006',
    student_id: 'STU007',
    advisor_id: 'ADV004',
    advisor_name: 'Michael Chen',
    meeting_date: '2024-11-08T13:00:00Z',
    meeting_type: 'Check-In',
    duration_minutes: 20,
    topics_discussed: ['Academic Progress', 'Campus Involvement', 'Research Opportunities'],
    summary: 'Quick check-in with Amanda. Doing well academically (4.0 GPA this term). Expressed interest in research opportunities for her thesis. Discussed timeline and faculty advisor options.',
    student_concerns: [
      'How to find a thesis advisor',
      'What research topics align with career goals',
      'Timeline for thesis completion'
    ],
    advisor_recommendations: [
      'Review faculty research profiles on department website',
      'Attend CS department research colloquium',
      'Schedule meetings with 2-3 potential thesis advisors',
      'Start thesis proposal outline by end of semester',
      'Plan for Spring 2025 thesis completion'
    ],
    action_items: [
      {
        item: 'Review faculty research profiles',
        assignee: 'student',
        due_date: '2024-11-15',
        priority: 'high',
        status: 'completed'
      },
      {
        item: 'Schedule meeting with Dr. Wilson about ML research',
        assignee: 'student',
        due_date: '2024-11-22',
        priority: 'medium',
        status: 'pending'
      },
      {
        item: 'Draft initial thesis topic ideas',
        assignee: 'student',
        due_date: '2024-11-30',
        priority: 'medium',
        status: 'pending'
      }
    ],
    follow_up_required: false,
    created_at: '2024-11-08T13:20:00Z',
    updated_at: '2024-11-15T16:00:00Z'
  },

  // STU010 - Robert Anderson
  {
    meeting_id: 'MTG007',
    student_id: 'STU010',
    advisor_id: 'ADV004',
    advisor_name: 'Michael Chen',
    meeting_date: '2024-11-05T10:30:00Z',
    meeting_type: 'General',
    duration_minutes: 25,
    topics_discussed: ['Course Selection', 'Add/Drop Deadline', 'Workload Management'],
    summary: 'Robert wanted to discuss potentially dropping CHEM-102. Feeling overwhelmed with 17 credits plus full-time work. Discussed pros/cons of dropping vs. getting support.',
    student_concerns: [
      'Falling behind in Chemistry',
      'Working full-time (40 hours/week) making it hard to study',
      'Worried about GPA impact'
    ],
    advisor_recommendations: [
      'Try tutoring before dropping - still have 2 weeks',
      'Talk to Chemistry professor about extra help',
      'If drop, take CHEM-102 in spring with lighter course load',
      'Dropping won\'t affect graduation timeline',
      'Consider online tutoring options that fit work schedule'
    ],
    action_items: [
      {
        item: 'Meet with Chemistry professor for help',
        assignee: 'student',
        due_date: '2024-11-08',
        priority: 'high',
        status: 'completed'
      },
      {
        item: 'Attend Chemistry tutoring session',
        assignee: 'student',
        due_date: '2024-11-10',
        priority: 'high',
        status: 'completed'
      },
      {
        item: 'Make decision on dropping by add/drop deadline',
        assignee: 'student',
        due_date: '2024-11-12',
        priority: 'high',
        status: 'completed'
      }
    ],
    next_meeting_scheduled: '2024-11-13T10:30:00Z',
    follow_up_required: true,
    created_at: '2024-11-05T11:00:00Z',
    updated_at: '2024-11-13T09:00:00Z'
  },

  // STU011 - Tyler Brooks (Suspended Student)
  {
    meeting_id: 'MTG011',
    student_id: 'STU011',
    advisor_id: 'ADV001',
    advisor_name: 'Jennifer Smith',
    meeting_date: '2024-10-28T14:00:00Z',
    meeting_type: 'Crisis Intervention',
    duration_minutes: 60,
    topics_discussed: ['Academic Suspension', 'Appeal Process', 'Recovery Plan'],
    summary: 'Met with Tyler to discuss academic suspension and appeal options. Student failed 12 credits in Spring 2024 due to personal issues including family emergency and untreated depression. Helped draft appeal letter emphasizing changed circumstances and concrete recovery plan.',
    student_concerns: [
      'Fear of not being readmitted',
      'Embarrassment about academic failure',
      'Not sure how to demonstrate changed circumstances',
      'Financial aid implications'
    ],
    advisor_recommendations: [
      'Submit appeal with strong documentation of family emergency',
      'Include letter from counselor documenting treatment',
      'Propose reduced course load (9 credits) if readmitted',
      'Commit to weekly advising check-ins',
      'Explore late withdrawal petitions for Spring courses'
    ],
    action_items: [
      {
        item: 'Submit appeal with supporting documentation',
        assignee: 'student',
        due_date: '2024-11-05',
        priority: 'high',
        status: 'completed'
      },
      {
        item: 'Get counselor letter for appeal',
        assignee: 'student',
        due_date: '2024-11-01',
        priority: 'high',
        status: 'completed'
      },
      {
        item: 'Follow up with Appeals Committee on status',
        assignee: 'advisor',
        due_date: '2024-11-20',
        priority: 'medium',
        status: 'pending'
      }
    ],
    follow_up_required: true,
    created_at: '2024-10-28T15:00:00Z',
    updated_at: '2024-11-05T10:00:00Z'
  },

  // STU013 - Jordan Williams (Student Athlete)
  {
    meeting_id: 'MTG013',
    student_id: 'STU013',
    advisor_id: 'ADV002',
    advisor_name: 'Robert Johnson',
    meeting_date: '2024-11-22T09:30:00Z',
    meeting_type: 'Academic Planning',
    duration_minutes: 30,
    topics_discussed: ['NCAA Eligibility', 'Attendance Issues', 'Spring Schedule'],
    summary: 'Meeting to address missed classes due to basketball travel schedule. Current GPA of 2.80 is near eligibility threshold. Worked on balancing athletic demands with academic requirements.',
    student_concerns: [
      'Missing too many classes for away games',
      'Worried about eligibility if GPA drops',
      'Hard to catch up after travel',
      'Professors not always accommodating'
    ],
    advisor_recommendations: [
      'Enroll in mandatory study hall for athletes',
      'Communicate proactively with professors about travel',
      'Use travel time for reading and assignments',
      'Consider lighter spring course load during season',
      'Connect with athletic academic support staff'
    ],
    action_items: [
      {
        item: 'Email professors about upcoming travel dates',
        assignee: 'student',
        due_date: '2024-11-25',
        priority: 'high',
        status: 'pending'
      },
      {
        item: 'Attend study hall 3x per week',
        assignee: 'student',
        due_date: '2024-11-29',
        priority: 'high',
        status: 'pending'
      },
      {
        item: 'Notify coaches about academic concerns',
        assignee: 'advisor',
        due_date: '2024-11-25',
        priority: 'medium',
        status: 'completed'
      }
    ],
    next_meeting_scheduled: '2024-12-06T09:30:00Z',
    follow_up_required: true,
    created_at: '2024-11-22T10:00:00Z',
    updated_at: '2024-11-22T10:00:00Z'
  },

  // STU019 - Ashley Martinez (Financial Crisis)
  {
    meeting_id: 'MTG019',
    student_id: 'STU019',
    advisor_id: 'ADV002',
    advisor_name: 'Robert Johnson',
    meeting_date: '2024-11-19T14:30:00Z',
    meeting_type: 'Crisis Intervention',
    duration_minutes: 50,
    topics_discussed: ['Financial Emergency', 'Aid Options', 'Academic Impact', 'Emotional Support'],
    summary: 'Emergency meeting after student disclosed severe financial distress. Parent lost job, family can\'t make tuition payment. Student considering withdrawing. Explored emergency aid options and created plan to address immediate crisis.',
    student_concerns: [
      'Can\'t pay $8,000 balance',
      'May have to withdraw',
      'Grades slipping due to stress',
      'Don\'t want to burden family',
      'Ashamed to ask for help'
    ],
    advisor_recommendations: [
      'Apply for emergency aid grant immediately',
      'Submit financial aid verification documents ASAP',
      'Schedule Financial Aid appointment',
      'Connect with Dean of Students emergency fund',
      'Counseling referral for stress management',
      'Do NOT make any withdrawal decisions yet'
    ],
    action_items: [
      {
        item: 'Complete emergency aid application',
        assignee: 'student',
        due_date: '2024-11-22',
        priority: 'high',
        status: 'completed'
      },
      {
        item: 'Submit verification documents to Financial Aid',
        assignee: 'student',
        due_date: '2024-11-25',
        priority: 'high',
        status: 'pending'
      },
      {
        item: 'Schedule counseling appointment',
        assignee: 'student',
        due_date: '2024-11-22',
        priority: 'high',
        status: 'pending'
      },
      {
        item: 'Submit Dean of Students emergency fund request',
        assignee: 'advisor',
        due_date: '2024-11-20',
        priority: 'high',
        status: 'completed'
      }
    ],
    next_meeting_scheduled: '2024-11-26T14:00:00Z',
    follow_up_required: true,
    created_at: '2024-11-19T15:20:00Z',
    updated_at: '2024-11-22T09:00:00Z'
  },

  // STU020 - Daniel Kim (Graduating with Honors)
  {
    meeting_id: 'MTG020',
    student_id: 'STU020',
    advisor_id: 'ADV003',
    advisor_name: 'Maria Garcia',
    meeting_date: '2024-11-14T11:30:00Z',
    meeting_type: 'Graduation Planning',
    duration_minutes: 35,
    topics_discussed: ['Graduation Requirements', 'Final Transcript', 'Honors Status', 'Career Plans'],
    summary: 'Final graduation planning meeting for Daniel. On track for summa cum laude (3.95 GPA). Reviewed remaining requirements, discussed commencement procedures, and career plans. Student accepted full-time offer at Google.',
    student_concerns: [
      'Want to make sure nothing blocks graduation',
      'Confirming honors status',
      'Transcript timing for employer'
    ],
    advisor_recommendations: [
      'Submit graduation application by Dec 1',
      'Order official transcripts for Google by Dec 15',
      'Attend senior capstone presentation Dec 10',
      'Attend honors convocation'
    ],
    action_items: [
      {
        item: 'Submit graduation application',
        assignee: 'student',
        due_date: '2024-12-01',
        priority: 'high',
        status: 'pending'
      },
      {
        item: 'Order official transcripts',
        assignee: 'student',
        due_date: '2024-12-15',
        priority: 'medium',
        status: 'pending'
      },
      {
        item: 'Final degree audit verification',
        assignee: 'advisor',
        due_date: '2024-12-05',
        priority: 'high',
        status: 'pending'
      }
    ],
    follow_up_required: false,
    created_at: '2024-11-14T12:05:00Z',
    updated_at: '2024-11-14T12:05:00Z'
  }
];

// Mock Meeting Transcripts (for AI parsing practice)
export const mockMeetingTranscripts: MeetingTranscriptSegment[] = [
  {
    transcript_id: 'TRANS001',
    meeting_id: 'MTG001',
    student_id: 'STU001',
    raw_transcript: `Advisor: Hi Sarah, thanks for coming in today. I wanted to touch base about your midterm grades. How are you feeling about this semester?

Student: Honestly, not great. I'm really struggling in English and Math. I feel like I'm putting in the effort but not seeing results.

Advisor: I can see you're currently at 58% in ENG-101 and 62% in MATH-151. Let's talk about what's been challenging. What specifically are you finding difficult in English?

Student: The essays. I don't really understand what the professor wants. Like, I write what I think is good but then get a C or D. It's frustrating.

Advisor: That makes sense. Essay structure can be tricky. Have you visited the Writing Center? They're excellent at helping with organization and clarity.

Student: No, I didn't know that was a thing.

Advisor: Definitely check them out. I'm going to recommend you go at least twice a week. For math, how about the supplemental instruction sessions?

Student: I went to one but it was confusing too. Maybe I'm just not good at math.

Advisor: I don't think that's true. Math builds on itself, so if you missed something early, it snowballs. Let's get you consistent help. Here's my plan: Writing Center twice a week, MATH SI sessions, and let's create a weekly study schedule together. Can you commit to this for the next four weeks?

Student: Yeah, I can try. I really don't want to fail these classes.

Advisor: You won't. We're going to turn this around. I'm also going to schedule weekly check-ins with you so we can track your progress. Don't drop anything yet - let's see what these interventions do first.

Student: Okay. Thank you.`,
    parsed_sections: {
      topics_discussed: ['Midterm grades', 'English essay challenges', 'Math difficulties', 'Campus resources'],
      decisions_made: ['Student will attend Writing Center twice weekly', 'Student will attend MATH SI sessions', 'Weekly check-ins scheduled', 'Student will not drop courses yet'],
      student_concerns: ['Struggling with essay structure in ENG-101', 'Not understanding what professor wants', 'Difficulty with math concepts', 'Fear of failing courses'],
      advisor_recommendations: ['Visit Writing Center 2x per week', 'Attend MATH-151 supplemental instruction', 'Create weekly study schedule', 'Schedule weekly check-ins', 'Do not drop courses at this time'],
      commitments: ['Student commits to Writing Center', 'Student commits to SI sessions', 'Student commits to four-week intervention period', 'Advisor commits to weekly check-ins']
    },
    confidence_score: 95,
    created_at: '2024-11-18T14:45:00Z'
  },
  {
    transcript_id: 'TRANS002',
    meeting_id: 'MTG004',
    student_id: 'STU003',
    raw_transcript: `Advisor: Emily, I'm glad you scheduled this meeting. Changing majors is a big decision. Tell me what's driving this interest in Social Work?

Student: I've been volunteering at the crisis hotline and I love it. I realized I want to do direct service work, not research. Psychology is interesting but it feels too theoretical for what I want to do career-wise.

Advisor: That's valuable self-awareness. Social Work is definitely more applied and clinical. Let's look at the practical side. You've completed 54 credits so far, 24 of which are Psychology major courses. Let me pull up the Social Work requirements...

Student: My biggest concern is how much longer it will take. I can't afford an extra year.

Advisor: Understandable. Good news - 18 of your Psychology credits will count toward the Social Work major. Things like Developmental Psych, Abnormal Psych, and Statistics all transfer. You'll need... looks like 36 new credits for the Social Work major, plus field placement.

Student: So that's like... an extra semester?

Advisor: One extra semester, yes. You'd graduate Fall 2026 instead of Spring 2026. I know that's not ideal financially, but consider this: Social Work has a 94% job placement rate versus Psychology's 67%. For what you want to do, the extra semester is worth it.

Student: What about my Psychology classes? Did I waste all that time?

Advisor: Not at all. You could actually minor in Psychology - you're only 6 credits short. That would make you a stronger Social Work candidate actually.

Student: Okay, that makes me feel better. What do I need to do next?

Advisor: Submit the major change form by November 20th. Meet with the SW department chair to get assigned an advisor. And start researching field placement sites - that's required for the major and very competitive.

Student: This is a lot. But I think it's the right move.

Advisor: I think so too. You lit up talking about that crisis hotline work. That's your calling. Let's make it happen.`,
    parsed_sections: {
      topics_discussed: ['Major change motivation', 'Career goals alignment', 'Credit transfer analysis', 'Graduation timeline impact', 'Financial considerations', 'Psychology minor option'],
      decisions_made: ['Student will change major to Social Work', 'Will pursue Psychology minor', 'Will graduate Fall 2026', 'Student will submit major change form'],
      student_concerns: ['Timeline delay', 'Financial cost of extra semester', 'Wasted Psychology credits'],
      advisor_recommendations: ['Change major to Social Work', 'Add Psychology minor', 'Submit major change form by Nov 20', 'Meet with SW department chair', 'Research field placement sites early'],
      commitments: ['Student will submit major change form', 'Student will meet with SW chair', 'Student will research field placements', 'Advisor will send revised degree plan']
    },
    confidence_score: 98,
    created_at: '2024-11-12T16:00:00Z'
  }
];

/**
 * Helper function to get meetings by student
 */
export function getMeetingsByStudent(studentId: string): MeetingNote[] {
  return mockMeetingNotes.filter(m => m.student_id === studentId)
    .sort((a, b) => new Date(b.meeting_date).getTime() - new Date(a.meeting_date).getTime());
}

/**
 * Helper function to get meetings by advisor
 */
export function getMeetingsByAdvisor(advisorId: string): MeetingNote[] {
  return mockMeetingNotes.filter(m => m.advisor_id === advisorId)
    .sort((a, b) => new Date(b.meeting_date).getTime() - new Date(a.meeting_date).getTime());
}

/**
 * Helper function to get pending action items
 */
export function getPendingActionItems(studentId?: string) {
  const meetings = studentId
    ? mockMeetingNotes.filter(m => m.student_id === studentId)
    : mockMeetingNotes;

  const pendingItems: Array<{
    meeting_id: string;
    student_id: string;
    item: string;
    assignee: string;
    due_date?: string;
    priority: string;
    meeting_date: string;
  }> = [];

  meetings.forEach(meeting => {
    meeting.action_items
      .filter(item => item.status === 'pending' || item.status === 'overdue')
      .forEach(item => {
        pendingItems.push({
          meeting_id: meeting.meeting_id,
          student_id: meeting.student_id,
          item: item.item,
          assignee: item.assignee,
          due_date: item.due_date,
          priority: item.priority,
          meeting_date: meeting.meeting_date
        });
      });
  });

  return pendingItems;
}

/**
 * Helper function to get meetings requiring follow-up
 */
export function getMeetingsRequiringFollowUp(advisorId?: string): MeetingNote[] {
  const meetings = advisorId
    ? mockMeetingNotes.filter(m => m.advisor_id === advisorId)
    : mockMeetingNotes;

  return meetings.filter(m => m.follow_up_required)
    .sort((a, b) => {
      const aDate = a.next_meeting_scheduled || a.meeting_date;
      const bDate = b.next_meeting_scheduled || b.meeting_date;
      return new Date(aDate).getTime() - new Date(bDate).getTime();
    });
}
