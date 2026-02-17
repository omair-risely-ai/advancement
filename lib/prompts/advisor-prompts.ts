/**
 * AI Advisor Prompt Library
 *
 * Pre-defined prompts organized by category for the AI Advisor agent.
 * These prompts help advisors quickly access common workflows.
 */

export interface PromptItem {
  id: string;
  title: string;
  description: string;
  prompt: string;
  category: string;
  tags: string[];
  hasCanvas?: boolean;
}

export interface PromptCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export const advisorPromptCategories: PromptCategory[] = [
  {
    id: "caseload",
    name: "Caseload Management",
    icon: "users",
    description: "Monitor and manage your assigned students",
  },
  {
    id: "student-lookup",
    name: "Student Lookup",
    icon: "search",
    description: "Find and review student information",
  },
  {
    id: "risk-alerts",
    name: "Risk & Alerts",
    icon: "alert-triangle",
    description: "Identify at-risk students and triage alerts",
  },
  {
    id: "graduation",
    name: "Graduation Planning",
    icon: "graduation-cap",
    description: "Degree audits and graduation timelines",
  },
  {
    id: "course-planning",
    name: "Course Planning",
    icon: "book-open",
    description: "Course selection, availability, and optimization",
  },
  {
    id: "major-change",
    name: "Major Changes",
    icon: "shuffle",
    description: "Explore major/minor changes and transitions",
  },
  {
    id: "meetings",
    name: "Meeting Prep",
    icon: "calendar",
    description: "Prepare for and document advising sessions",
  },
  {
    id: "interventions",
    name: "Interventions",
    icon: "life-buoy",
    description: "Coordinate student support and interventions",
  },
  {
    id: "financial",
    name: "Financial Aid",
    icon: "dollar-sign",
    description: "Financial aid status, holds, and balances",
  },
  {
    id: "email",
    name: "Email & Communication",
    icon: "mail",
    description: "Send emails, drafts, and student outreach via Gmail/Outlook",
  },
  {
    id: "calendar",
    name: "Calendar & Scheduling",
    icon: "calendar-plus",
    description: "Schedule meetings and find available times via Google Calendar",
  },
  {
    id: "files",
    name: "Files & Documents",
    icon: "folder",
    description: "Upload, search, and share files via Google Drive",
  },
  {
    id: "team",
    name: "Team Notifications",
    icon: "message-square",
    description: "Send alerts and messages to team via Slack",
  },
  {
    id: "donor-lookup",
    name: "Donor Lookup",
    icon: "search",
    description: "Find and review donor information",
  },
  {
    id: "gift-analysis",
    name: "Gift Analysis",
    icon: "trending-up",
    description: "Analyze giving patterns and trends",
  },
  {
    id: "major-gifts",
    name: "Major Gift Pipeline",
    icon: "target",
    description: "Track and qualify major gift prospects",
  },
  {
    id: "campaign-tracking",
    name: "Campaign Performance",
    icon: "bar-chart",
    description: "Monitor campaign progress and metrics",
  },
  {
    id: "stewardship",
    name: "Donor Stewardship",
    icon: "heart",
    description: "Acknowledge gifts and maintain relationships",
  },
  {
    id: "portfolio-management",
    name: "Portfolio Management",
    icon: "briefcase",
    description: "Manage donor portfolios and assignments",
  },
  {
    id: "revenue-assurance",
    name: "Revenue Assurance",
    icon: "shield-alert",
    description: "Identify risks and overdue pledges",
  },
  {
    id: "prospect-research",
    name: "Prospect Research",
    icon: "binoculars",
    description: "Research wealth indicators and capacity",
  },
  {
    id: "email-outreach",
    name: "Email & Outreach",
    icon: "mail",
    description: "Draft donor communications",
  },
  {
    id: "reporting",
    name: "Reports & Analytics",
    icon: "file-text",
    description: "Generate fundraising reports",
  },
  {
    id: "board-alumni",
    name: "Board & Alumni",
    icon: "graduation-cap",
    description: "Engage board members and alumni",
  },
  {
    id: "data-management",
    name: "Data Management",
    icon: "database",
    description: "Clean and update donor records",
  },
  {
    id: "special-queries",
    name: "Advanced Queries",
    icon: "sparkles",
    description: "Complex multi-tool workflows",
  },
  {
    id: "quick-actions",
    name: "Quick Actions",
    icon: "zap",
    description: "Common one-step tasks",
  },
  {
    id: "industry-terms",
    name: "Industry Terms",
    icon: "book-open",
    description: "LYBUNT, SYBUNT, and advancement terminology",
  },
];

export const advisorPrompts: PromptItem[] = [
  // Caseload Management
  {
    id: "caseload-overview",
    title: "My Caseload Overview",
    description: "Get a summary of all students in your caseload",
    prompt: "Show me an overview of my caseload. Include how many students I have, their class levels, and highlight any at-risk students.",
    category: "caseload",
    tags: ["caseload", "overview", "summary"],
  },
  {
    id: "at-risk-students",
    title: "At-Risk Students",
    description: "Identify students with risk flags in your caseload",
    prompt: "Who are my at-risk students? Show me their risk factors and engagement scores.",
    category: "caseload",
    tags: ["risk", "alerts", "engagement"],
  },
  {
    id: "low-engagement",
    title: "Low Engagement Check",
    description: "Find students with declining LMS engagement",
    prompt: "Check LMS engagement for all my students. Who has low engagement or hasn't logged in recently?",
    category: "caseload",
    tags: ["engagement", "lms", "activity"],
  },
  {
    id: "freshmen-check",
    title: "Freshman Progress Check",
    description: "Review all freshmen in your caseload",
    prompt: "Show me all freshmen in my caseload with their current GPA, engagement scores, and any concerns.",
    category: "caseload",
    tags: ["freshman", "progress", "gpa"],
  },

  // Student Lookup
  {
    id: "student-profile",
    title: "Student Full Profile",
    description: "Get comprehensive info about a specific student",
    prompt: "Give me a complete profile for [student name] including academic record, advising history, and any risk flags.",
    category: "student-lookup",
    tags: ["profile", "academic", "history"],
  },
  {
    id: "student-courses",
    title: "Current Courses",
    description: "View a student's current course enrollment",
    prompt: "What courses is [student name] currently enrolled in? Show me their grades and attendance.",
    category: "student-lookup",
    tags: ["courses", "enrollment", "grades"],
  },
  {
    id: "advising-history",
    title: "Advising History",
    description: "Review past advising sessions with a student",
    prompt: "Show me the advising history for [student name]. What topics were discussed in past meetings?",
    category: "student-lookup",
    tags: ["history", "meetings", "notes"],
  },

  // Risk & Alerts
  {
    id: "pending-alerts",
    title: "Pending Early Alerts",
    description: "View all unresolved early alerts",
    prompt: "Show me all pending early alerts for my students. Categorize them by severity and recommend actions.",
    category: "risk-alerts",
    tags: ["alerts", "early-alert", "triage"],
  },
  {
    id: "risk-scores",
    title: "Calculate Risk Scores",
    description: "Get risk scores for specific students",
    prompt: "Calculate risk scores for all my students and explain the factors contributing to each score.",
    category: "risk-alerts",
    tags: ["risk", "score", "analysis"],
  },
  {
    id: "probation-students",
    title: "Students on Probation",
    description: "Find students currently on academic probation",
    prompt: "Which of my students are on academic probation? What are their recovery plans?",
    category: "risk-alerts",
    tags: ["probation", "academic", "recovery"],
  },

  // Graduation Planning
  {
    id: "graduation-eligibility",
    title: "Graduation Eligibility",
    description: "Check if a student can graduate on time",
    prompt: "Check graduation eligibility for [student name]. Are they on track to graduate? What requirements are missing?",
    category: "graduation",
    tags: ["graduation", "eligibility", "requirements"],
  },
  {
    id: "degree-audit",
    title: "Run Degree Audit",
    description: "Comprehensive degree requirement check",
    prompt: "Run a full degree audit for [student name]. Show completed requirements, in-progress courses, and what's still needed.",
    category: "graduation",
    tags: ["audit", "degree", "requirements"],
  },
  {
    id: "graduation-timeline",
    title: "Graduation Timeline",
    description: "Project graduation timeline for a student",
    prompt: "Calculate the graduation timeline for [student name]. When can they realistically graduate and what's the critical path?",
    category: "graduation",
    tags: ["timeline", "graduation", "planning"],
  },
  {
    id: "degree-plan",
    title: "Generate Degree Plan",
    description: "Create a semester-by-semester plan",
    prompt: "Generate a degree plan for [student name] showing what courses they should take each semester to graduate on time.",
    category: "graduation",
    tags: ["plan", "courses", "schedule"],
  },
  {
    id: "blocking-courses",
    title: "Identify Blocking Courses",
    description: "Find courses that could delay graduation",
    prompt: "What courses could block [student name]'s graduation? Are there any prerequisite chains or availability issues?",
    category: "graduation",
    tags: ["blocking", "prerequisites", "courses"],
  },
  {
    id: "degree-planning-canvas",
    title: "Create Degree Plan Canvas",
    description: "Open interactive semester-by-semester planning workspace",
    prompt: "Create a degree planning canvas for [student name] showing their path to graduation. Include all remaining requirements organized by semester.",
    category: "graduation",
    tags: ["degree", "canvas", "planning", "semesters"],
    hasCanvas: true,
  },
  {
    id: "what-if-canvas",
    title: "What-If Scenario Canvas",
    description: "Explore different course sequences interactively",
    prompt: "Create a degree planning canvas for [student name] to explore what-if scenarios. Show how different course choices affect their graduation timeline.",
    category: "graduation",
    tags: ["what-if", "canvas", "planning", "scenarios"],
    hasCanvas: true,
  },

  // Major Changes
  {
    id: "major-fit",
    title: "Analyze Major Fit",
    description: "Evaluate if a major is right for a student",
    prompt: "[Student name] is considering [major]. Analyze if this major is a good fit based on their academic history and interests.",
    category: "major-change",
    tags: ["major", "fit", "analysis"],
  },
  {
    id: "major-comparison",
    title: "Compare Majors",
    description: "Compare requirements between two majors",
    prompt: "Compare the requirements for [major A] vs [major B] for [student name]. How many credits would transfer?",
    category: "major-change",
    tags: ["comparison", "requirements", "transfer"],
  },
  {
    id: "major-impact",
    title: "Major Change Impact",
    description: "Assess impact of changing majors",
    prompt: "If [student name] changes from [current major] to [new major], what's the impact on their graduation timeline and credits?",
    category: "major-change",
    tags: ["impact", "timeline", "credits"],
  },
  {
    id: "transition-plan",
    title: "Create Transition Plan",
    description: "Plan for switching majors",
    prompt: "Create a transition plan for [student name] to switch from [current major] to [new major]. What courses should they take first?",
    category: "major-change",
    tags: ["transition", "plan", "switch"],
  },
  {
    id: "compare-majors-canvas",
    title: "Compare Majors Canvas",
    description: "Open interactive canvas to compare majors side-by-side",
    prompt: "Create a comparison canvas for [student name] comparing [major A], [major B], and [major C]. Show requirements, credit impact, and career outcomes.",
    category: "major-change",
    tags: ["comparison", "canvas", "majors", "interactive"],
    hasCanvas: true,
  },
  {
    id: "recovery-scenarios-canvas",
    title: "Recovery Scenarios Canvas",
    description: "Compare recovery options in an interactive canvas",
    prompt: "Create a comparison canvas showing recovery scenarios for [student name]: summer courses, course overload, and delayed graduation options.",
    category: "major-change",
    tags: ["recovery", "canvas", "scenarios", "comparison"],
    hasCanvas: true,
  },

  // Meeting Prep
  {
    id: "meeting-prep",
    title: "Prepare for Meeting",
    description: "Gather context for an upcoming advising session",
    prompt: "I have a meeting with [student name] tomorrow. Prepare a briefing with their academic status, recent activity, and suggested discussion topics.",
    category: "meetings",
    tags: ["prep", "meeting", "briefing"],
  },
  {
    id: "create-notes",
    title: "Create Meeting Notes",
    description: "Document an advising session",
    prompt: "Create meeting notes for my session with [student name]. We discussed: [topics]. Action items: [items].",
    category: "meetings",
    tags: ["notes", "documentation", "session"],
  },
  {
    id: "follow-up",
    title: "Schedule Follow-Up",
    description: "Plan follow-up actions after a meeting",
    prompt: "Schedule a follow-up for [student name] in [timeframe]. Reason: [reason]. Remind me to check on [topic].",
    category: "meetings",
    tags: ["follow-up", "schedule", "reminder"],
  },
  {
    id: "meeting-scribe-canvas",
    title: "Start Meeting Scribe",
    description: "Open canvas to document an advising session in real-time",
    prompt: "Start a scribe canvas for my meeting with [student name]. Meeting type: [scheduled/drop-in/virtual]. Topics to discuss: [topics].",
    category: "meetings",
    tags: ["scribe", "canvas", "meeting", "documentation"],
    hasCanvas: true,
  },
  {
    id: "document-meeting-canvas",
    title: "Document Past Meeting",
    description: "Create meeting notes canvas for a completed session",
    prompt: "Create a scribe canvas to document my meeting with [student name]. We discussed: [topics]. Action items: [items]. Follow-ups needed: [follow-ups].",
    category: "meetings",
    tags: ["scribe", "canvas", "notes", "documentation"],
    hasCanvas: true,
  },

  // Interventions
  {
    id: "recommend-intervention",
    title: "Recommend Intervention",
    description: "Get intervention suggestions for a student",
    prompt: "What interventions would you recommend for [student name] based on their current situation and risk factors?",
    category: "interventions",
    tags: ["intervention", "recommendation", "support"],
  },
  {
    id: "create-case",
    title: "Create Intervention Case",
    description: "Open a formal intervention case",
    prompt: "Create an intervention case for [student name]. Primary concern: [concern]. Recommended support services: [services].",
    category: "interventions",
    tags: ["case", "intervention", "formal"],
  },
  {
    id: "track-progress",
    title: "Track Intervention Progress",
    description: "Check status of ongoing interventions",
    prompt: "Show me the progress on all active intervention cases for my students. Which ones need attention?",
    category: "interventions",
    tags: ["progress", "tracking", "status"],
  },
  {
    id: "coordinate-support",
    title: "Coordinate Support",
    description: "Involve multiple departments in student support",
    prompt: "Coordinate multi-department support for [student name]. They need help from [departments]. Create a support plan.",
    category: "interventions",
    tags: ["coordinate", "departments", "support"],
  },
  {
    id: "measure-effectiveness",
    title: "Measure Intervention Effectiveness",
    description: "Evaluate how well interventions are working",
    prompt: "Measure the effectiveness of interventions for [student name]. Compare their metrics before and after the intervention started.",
    category: "interventions",
    tags: ["effectiveness", "metrics", "outcomes"],
  },
  {
    id: "intervention-canvas",
    title: "Start Intervention Canvas",
    description: "Open coordination workspace for multi-department support",
    prompt: "Create an intervention canvas for [student name]. They need coordinated support from advising, tutoring, and counseling. Primary concern: [concern].",
    category: "interventions",
    tags: ["intervention", "canvas", "coordination", "interactive"],
    hasCanvas: true,
  },
  {
    id: "retention-case-canvas",
    title: "Retention Case Canvas",
    description: "Track retention case touchpoints across departments",
    prompt: "Open an intervention canvas to manage the retention case for [student name]. Include touchpoints from all departments involved in their support.",
    category: "interventions",
    tags: ["retention", "canvas", "case", "tracking"],
    hasCanvas: true,
  },

  // Financial Aid
  {
    id: "financial-aid-status",
    title: "Financial Aid Status",
    description: "Check a student's financial aid information",
    prompt: "What's the financial aid status for [student name]? Show me their aid package, any pending items, and disbursement schedule.",
    category: "financial",
    tags: ["financial", "aid", "status"],
  },
  {
    id: "financial-holds",
    title: "Check Financial Holds",
    description: "Identify students with financial holds",
    prompt: "Which of my students have financial holds? What are the amounts owed and how is this affecting their registration?",
    category: "financial",
    tags: ["holds", "balance", "registration"],
  },
  {
    id: "aid-issues",
    title: "Aid Issues & Concerns",
    description: "Find students with financial aid problems",
    prompt: "Show me students in my caseload who have financial aid issues or pending verification. What actions are needed?",
    category: "financial",
    tags: ["issues", "verification", "pending"],
  },

  // Course Planning
  {
    id: "course-availability",
    title: "Check Course Availability",
    description: "See when courses are offered",
    prompt: "Check the availability of [course name/code] for the upcoming semesters. What sections are available and are there any capacity issues?",
    category: "course-planning",
    tags: ["availability", "sections", "schedule"],
  },
  {
    id: "suggest-electives",
    title: "Suggest Electives",
    description: "Get elective recommendations for a student",
    prompt: "Suggest electives for [student name] based on their major, interests, and remaining requirements. Which electives would add the most value?",
    category: "course-planning",
    tags: ["electives", "recommendations", "interests"],
  },
  {
    id: "optimize-sequence",
    title: "Optimize Course Sequence",
    description: "Find the best order to take courses",
    prompt: "Optimize the course sequence for [student name]. What's the most efficient order to complete their remaining requirements considering prerequisites?",
    category: "course-planning",
    tags: ["sequence", "optimization", "prerequisites"],
  },
  {
    id: "course-substitution",
    title: "Check Course Substitution",
    description: "See if a course can substitute for another",
    prompt: "Can [course A] substitute for [course B] in [student name]'s degree requirements? What's the approval process?",
    category: "course-planning",
    tags: ["substitution", "equivalency", "approval"],
  },
  {
    id: "browse-catalog",
    title: "Browse Course Catalog",
    description: "Explore available courses in a subject",
    prompt: "Show me courses available in [department/subject]. What are the prerequisites and which ones would fit [student name]'s schedule?",
    category: "course-planning",
    tags: ["catalog", "browse", "courses"],
  },
  {
    id: "validate-plan",
    title: "Validate Degree Plan",
    description: "Check if a planned schedule is feasible",
    prompt: "Validate [student name]'s planned schedule for next semester. Are there any conflicts, prerequisite issues, or overload concerns?",
    category: "course-planning",
    tags: ["validate", "feasibility", "conflicts"],
  },
  {
    id: "update-after-grade",
    title: "Update Plan After Grades",
    description: "Adjust plan based on final grades",
    prompt: "[Student name] just got their grades: [grades]. Update their degree plan based on these results. Do they need to retake anything?",
    category: "course-planning",
    tags: ["grades", "update", "retake"],
  },

  // Risk & Alerts - Additional
  {
    id: "bulk-assign-alerts",
    title: "Bulk Assign Alerts",
    description: "Assign multiple alerts at once",
    prompt: "Assign all pending [alert type] alerts to the appropriate staff members based on student major and severity level.",
    category: "risk-alerts",
    tags: ["bulk", "assign", "batch"],
  },
  {
    id: "recovery-scenarios",
    title: "Generate Recovery Scenarios",
    description: "Create recovery plans for struggling students",
    prompt: "Generate recovery scenarios for [student name]. If they're behind, what are the different paths to get back on track for graduation?",
    category: "risk-alerts",
    tags: ["recovery", "scenarios", "options"],
  },
  {
    id: "credit-pace-check",
    title: "Check Credit Pace",
    description: "Verify if a student is on pace for graduation",
    prompt: "Check the credit pace for [student name]. Are they completing enough credits per semester to graduate on time? What's their projected completion rate?",
    category: "risk-alerts",
    tags: ["pace", "credits", "progress"],
  },

  // Student Lookup - Additional
  {
    id: "quick-status",
    title: "Quick Status Check",
    description: "Get a rapid overview of a student",
    prompt: "Give me a quick status on [student name]: GPA, credits, any alerts, and last contact. Just the highlights.",
    category: "student-lookup",
    tags: ["quick", "status", "overview"],
  },

  // Caseload - Additional
  {
    id: "seniors-graduating",
    title: "Seniors Graduating Soon",
    description: "Review seniors approaching graduation",
    prompt: "Show me all seniors in my caseload who are scheduled to graduate this year. Are any at risk of not completing on time?",
    category: "caseload",
    tags: ["seniors", "graduation", "completion"],
  },
  {
    id: "no-recent-contact",
    title: "Students Without Recent Contact",
    description: "Find students you haven't met with recently",
    prompt: "Which students in my caseload haven't had an advising session in the past 60 days? Prioritize by risk level.",
    category: "caseload",
    tags: ["contact", "outreach", "overdue"],
  },

  // ============================================================================
  // EMAIL & COMMUNICATION (Gmail/Outlook Integration)
  // ============================================================================
  {
    id: "send-student-email",
    title: "Send Email to Student",
    description: "Send a direct email to a student about advising matters",
    prompt: "Send an email to [student name] at [email address] about [topic]. Include a professional greeting and my signature.",
    category: "email",
    tags: ["email", "send", "student", "outreach"],
  },
  {
    id: "send-meeting-reminder",
    title: "Send Meeting Reminder",
    description: "Email a student to remind them about an upcoming appointment",
    prompt: "Send a meeting reminder email to [student name] for our advising appointment on [date/time]. Include the location and what they should bring.",
    category: "email",
    tags: ["email", "reminder", "meeting", "appointment"],
  },
  {
    id: "send-alert-followup",
    title: "Send Alert Follow-up Email",
    description: "Follow up with a student about an early alert",
    prompt: "Send an email to [student name] following up on their [alert type] early alert. Express concern, offer support, and request a meeting.",
    category: "email",
    tags: ["email", "alert", "follow-up", "support"],
  },
  {
    id: "draft-outreach-email",
    title: "Draft Student Outreach Email",
    description: "Create an email draft for student outreach",
    prompt: "Create an email draft for [student name] about [topic]. I want to check in on their progress and offer support. Save as draft so I can review before sending.",
    category: "email",
    tags: ["email", "draft", "outreach", "check-in"],
  },
  {
    id: "draft-probation-email",
    title: "Draft Probation Notice Email",
    description: "Draft an email about academic probation status",
    prompt: "Draft an email to [student name] regarding their academic probation status. Include information about support resources and required next steps. Save as draft for review.",
    category: "email",
    tags: ["email", "draft", "probation", "academic"],
  },
  {
    id: "send-graduation-congrats",
    title: "Send Graduation Congratulations",
    description: "Email a student congratulating them on graduation eligibility",
    prompt: "Send a congratulations email to [student name] who is confirmed to graduate. Include well wishes and information about commencement.",
    category: "email",
    tags: ["email", "graduation", "congratulations"],
  },
  {
    id: "search-student-emails",
    title: "Search Student Emails",
    description: "Find previous email correspondence with a student",
    prompt: "Search my emails for all messages from or to [student name/email]. Show me our recent correspondence.",
    category: "email",
    tags: ["email", "search", "history", "correspondence"],
  },
  {
    id: "bulk-email-at-risk",
    title: "Bulk Email At-Risk Students",
    description: "Send outreach emails to multiple at-risk students",
    prompt: "Draft personalized outreach emails for all my at-risk students offering support and scheduling appointments. Create as drafts for my review.",
    category: "email",
    tags: ["email", "bulk", "at-risk", "outreach"],
  },

  // ============================================================================
  // CALENDAR & SCHEDULING (Google Calendar Integration)
  // ============================================================================
  {
    id: "schedule-advising-meeting",
    title: "Schedule Advising Meeting",
    description: "Create a calendar event for a student advising session",
    prompt: "Schedule an advising meeting with [student name] on [date] at [time] for [duration]. Add their email [email] as an attendee and include the meeting agenda.",
    category: "calendar",
    tags: ["calendar", "schedule", "meeting", "advising"],
  },
  {
    id: "find-available-slots",
    title: "Find Available Time Slots",
    description: "Check calendar for available meeting times",
    prompt: "Find available 30-minute time slots on my calendar for the next week that I could offer to [student name] for an advising session.",
    category: "calendar",
    tags: ["calendar", "availability", "slots", "scheduling"],
  },
  {
    id: "schedule-group-session",
    title: "Schedule Group Advising Session",
    description: "Create a group advising event for multiple students",
    prompt: "Schedule a group advising session on [date/time] about [topic]. Add these students as attendees: [student list]. Include information about the session agenda.",
    category: "calendar",
    tags: ["calendar", "group", "session", "advising"],
  },
  {
    id: "schedule-followup-meeting",
    title: "Schedule Follow-up Meeting",
    description: "Book a follow-up appointment with a student",
    prompt: "Schedule a follow-up meeting with [student name] in [timeframe] to check on [topic]. Find the first available slot that works.",
    category: "calendar",
    tags: ["calendar", "follow-up", "meeting", "schedule"],
  },
  {
    id: "check-student-availability",
    title: "Check Student Availability",
    description: "Find mutual free time with a student",
    prompt: "Find times when both [student name] ([email]) and I are free next week for a 45-minute advising session.",
    category: "calendar",
    tags: ["calendar", "availability", "mutual", "free-time"],
  },
  {
    id: "schedule-intervention-meeting",
    title: "Schedule Intervention Meeting",
    description: "Set up a meeting for student intervention",
    prompt: "Schedule an urgent intervention meeting with [student name] as soon as possible. Mark it as high priority and include context about the academic concerns.",
    category: "calendar",
    tags: ["calendar", "intervention", "urgent", "meeting"],
  },
  {
    id: "view-upcoming-appointments",
    title: "View Upcoming Appointments",
    description: "See scheduled student meetings",
    prompt: "Show me all my upcoming advising appointments for the next two weeks. Include student names and meeting purposes.",
    category: "calendar",
    tags: ["calendar", "upcoming", "appointments", "schedule"],
  },
  {
    id: "reschedule-meeting",
    title: "Reschedule Student Meeting",
    description: "Move an existing appointment to a new time",
    prompt: "Reschedule my meeting with [student name] from [current date/time] to [new date/time]. Send an update notification to the student.",
    category: "calendar",
    tags: ["calendar", "reschedule", "update", "meeting"],
  },

  // ============================================================================
  // FILES & DOCUMENTS (Google Drive Integration)
  // ============================================================================
  {
    id: "upload-student-document",
    title: "Upload Student Document",
    description: "Save a document to Drive for a student",
    prompt: "Upload the degree plan document I just created to Google Drive in a folder for [student name]. Name it '[Student Name] Degree Plan [Date]'.",
    category: "files",
    tags: ["drive", "upload", "document", "student"],
  },
  {
    id: "search-student-files",
    title: "Search Student Files",
    description: "Find documents related to a specific student",
    prompt: "Search Google Drive for all documents related to [student name] including degree plans, meeting notes, and any uploaded forms.",
    category: "files",
    tags: ["drive", "search", "student", "documents"],
  },
  {
    id: "share-document-student",
    title: "Share Document with Student",
    description: "Give a student access to a file on Drive",
    prompt: "Share the [document name] with [student name] at [email]. Give them view-only access and send a notification.",
    category: "files",
    tags: ["drive", "share", "student", "access"],
  },
  {
    id: "create-student-folder",
    title: "Create Student Folder",
    description: "Set up a Drive folder for a student's documents",
    prompt: "Create a new Google Drive folder for [student name] ([student ID]) to organize their advising documents including degree plans and meeting notes.",
    category: "files",
    tags: ["drive", "folder", "create", "organize"],
  },
  {
    id: "save-meeting-notes",
    title: "Save Meeting Notes to Drive",
    description: "Store advising session notes in Google Drive",
    prompt: "Save the meeting notes from my session with [student name] on [date] to Google Drive. Include the action items and follow-up tasks.",
    category: "files",
    tags: ["drive", "notes", "meeting", "save"],
  },
  {
    id: "export-degree-audit",
    title: "Export Degree Audit to Drive",
    description: "Save a degree audit report to Google Drive",
    prompt: "Export [student name]'s degree audit report to Google Drive as a PDF. Save it in their student folder and share with them.",
    category: "files",
    tags: ["drive", "export", "audit", "pdf"],
  },
  {
    id: "upload-form",
    title: "Upload Completed Form",
    description: "Save a completed advising form to Drive",
    prompt: "Upload the completed [form name] for [student name] to Google Drive. This needs to be stored for records.",
    category: "files",
    tags: ["drive", "upload", "form", "records"],
  },
  {
    id: "find-template",
    title: "Find Document Template",
    description: "Search for a specific document template",
    prompt: "Find the [template name] template in Google Drive so I can use it for [student name]'s [purpose].",
    category: "files",
    tags: ["drive", "template", "search", "document"],
  },

  // ============================================================================
  // TEAM NOTIFICATIONS (Slack Integration)
  // ============================================================================
  {
    id: "alert-team-urgent",
    title: "Send Urgent Alert to Team",
    description: "Notify the advising team about an urgent student issue",
    prompt: "Send an urgent message to the advising team Slack channel about [student name] who needs immediate intervention. Include the concern and requested action.",
    category: "team",
    tags: ["slack", "urgent", "alert", "team"],
  },
  {
    id: "notify-referral",
    title: "Send Referral Notification",
    description: "Alert another department about a student referral",
    prompt: "Send a Slack message to the [department] channel about a referral for [student name]. Include why they're being referred and any relevant context.",
    category: "team",
    tags: ["slack", "referral", "notify", "department"],
  },
  {
    id: "share-success-story",
    title: "Share Student Success",
    description: "Celebrate a student achievement with the team",
    prompt: "Post a success story to the advising team Slack about [student name] who [achievement]. Let's celebrate their progress!",
    category: "team",
    tags: ["slack", "success", "celebration", "team"],
  },
  {
    id: "request-collaboration",
    title: "Request Collaboration",
    description: "Ask for help from colleagues on a student case",
    prompt: "Send a message to the advising team Slack asking for input on [student name]'s situation. I need advice on [topic].",
    category: "team",
    tags: ["slack", "collaboration", "help", "advice"],
  },
  {
    id: "update-case-status",
    title: "Update Case Status",
    description: "Post an update about an ongoing intervention case",
    prompt: "Post an update to the [channel] Slack channel about [student name]'s intervention case. Status: [status]. Next steps: [next steps].",
    category: "team",
    tags: ["slack", "update", "case", "intervention"],
  },
  {
    id: "announce-availability",
    title: "Announce Office Hours",
    description: "Let the team know about your availability",
    prompt: "Post to the advising team Slack that I have drop-in availability on [date/time] for students who need urgent advising support.",
    category: "team",
    tags: ["slack", "availability", "office-hours", "announce"],
  },
  {
    id: "escalate-concern",
    title: "Escalate Student Concern",
    description: "Alert leadership about a serious student issue",
    prompt: "Send a Slack message to [supervisor/channel] escalating concerns about [student name]. This requires immediate attention due to [reason].",
    category: "team",
    tags: ["slack", "escalate", "leadership", "urgent"],
  },
  {
    id: "coordinate-support-team",
    title: "Coordinate Support Team",
    description: "Organize multi-department support via Slack",
    prompt: "Send messages to tutoring, counseling, and financial aid Slack channels to coordinate support for [student name]. We need a holistic intervention approach.",
    category: "team",
    tags: ["slack", "coordinate", "multi-department", "support"],
  },

  // ============================================================================
  // DONOR LOOKUP
  // ============================================================================
  {
    id: "donor-profile",
    title: "Donor Full Profile",
    description: "Get comprehensive information about a specific donor",
    prompt: "Give me a complete profile for [donor name] including giving history, engagement activities, and key statistics.",
    category: "donor-lookup",
    tags: ["profile", "donor", "history", "lookup"],
  },
  {
    id: "donor-giving-history",
    title: "Donor Giving History",
    description: "View complete giving timeline for a donor",
    prompt: "Show me the complete giving history for [donor name]. Include all gifts with amounts, dates, and designations.",
    category: "donor-lookup",
    tags: ["history", "gifts", "timeline", "transactions"],
  },
  {
    id: "search-donor-by-email",
    title: "Find Donor by Email",
    description: "Look up donor by email address",
    prompt: "Find the donor with email [email@example.com] and show me their profile and giving history.",
    category: "donor-lookup",
    tags: ["email", "search", "find"],
  },
  {
    id: "donors-by-location",
    title: "Donors in Location",
    description: "Find donors in a specific state or city",
    prompt: "Show me all donors in [state/city]. Include their lifetime giving and last gift date.",
    category: "donor-lookup",
    tags: ["location", "geography", "state", "city"],
  },

  // ============================================================================
  // GIFT ANALYSIS
  // ============================================================================
  {
    id: "lybunt-analysis",
    title: "LYBUNT Donors",
    description: "Last Year But Unfortunately Not This year",
    prompt: "Who gave last year but not this year? Show me LYBUNT donors sorted by last gift amount.",
    category: "gift-analysis",
    tags: ["lybunt", "lapsed", "retention", "pattern"],
  },
  {
    id: "sybunt-analysis",
    title: "SYBUNT Donors",
    description: "Some Years But Unfortunately Not This year",
    prompt: "Find SYBUNT donors - those who gave in past years but not recently. Focus on those with lifetime giving over $5,000.",
    category: "gift-analysis",
    tags: ["sybunt", "lapsed", "reactivation"],
  },
  {
    id: "major-donors-analysis",
    title: "Major Donors ($10k+)",
    description: "Analyze donors with $10k+ lifetime giving",
    prompt: "Show me all major donors (lifetime giving >= $10,000). Include their latest gift date and constituency type.",
    category: "gift-analysis",
    tags: ["major", "capacity", "high-value"],
  },
  {
    id: "pattern-deviations",
    title: "Detect Pattern Changes",
    description: "Find donors whose giving patterns changed",
    prompt: "Identify donors whose giving has deviated from their usual patterns. Look for decreases, increases, or lapsed donors who typically give annually.",
    category: "gift-analysis",
    tags: ["patterns", "trends", "deviations", "changes"],
  },
  {
    id: "retention-rate",
    title: "Calculate Retention Rate",
    description: "Donor retention year-over-year",
    prompt: "What is the donor retention rate? Show me how many LFY donors gave again this year.",
    category: "gift-analysis",
    tags: ["retention", "rate", "metrics", "kpi"],
  },
  {
    id: "giving-by-constituency",
    title: "Giving by Constituency",
    description: "Break down giving by donor type",
    prompt: "Show me a constituency breakdown of all donors. How much has each group (alumni, parents, friends, etc.) given?",
    category: "gift-analysis",
    tags: ["constituency", "segmentation", "breakdown"],
  },

  // ============================================================================
  // MAJOR GIFT PIPELINE
  // ============================================================================
  {
    id: "major-gift-pipeline-overview",
    title: "Major Gift Pipeline",
    description: "Review all prospects in the pipeline",
    prompt: "Show me the major gift pipeline. Include all prospects, their stages, and potential gift amounts.",
    category: "major-gifts",
    tags: ["pipeline", "prospects", "cultivation", "stages"],
  },
  {
    id: "qualify-prospect",
    title: "Qualify Prospect",
    description: "Assess readiness for cultivation",
    prompt: "Analyze [prospect name] for major gift qualification. What is their capacity, interest level, and cultivation stage?",
    category: "major-gifts",
    tags: ["qualification", "capacity", "readiness"],
  },
  {
    id: "top-unassigned-prospects",
    title: "Unassigned Prospects",
    description: "Find prospects needing assignment",
    prompt: "Show me the top unassigned prospects with high capacity. Who should be assigned to officers?",
    category: "major-gifts",
    tags: ["unassigned", "assignment", "capacity"],
  },

  // ============================================================================
  // CAMPAIGN TRACKING
  // ============================================================================
  {
    id: "campaign-performance",
    title: "Campaign Performance",
    description: "Track progress toward campaign goals",
    prompt: "Show me performance for all active campaigns. Include total raised, donor count, and progress toward goals.",
    category: "campaign-tracking",
    tags: ["campaign", "performance", "metrics", "goals"],
  },
  {
    id: "specific-campaign-detail",
    title: "Single Campaign Deep Dive",
    description: "Detailed analysis of one campaign",
    prompt: "Analyze the [campaign name] campaign. Show me top donors, gift distribution, and areas needing attention.",
    category: "campaign-tracking",
    tags: ["campaign", "analysis", "deep-dive"],
  },

  // ============================================================================
  // STEWARDSHIP
  // ============================================================================
  {
    id: "unacknowledged-gifts",
    title: "Unacknowledged Gifts",
    description: "Gifts needing thank you notes",
    prompt: "Show me all gifts from the past 7 days that haven't been acknowledged yet. Prioritize by gift amount.",
    category: "stewardship",
    tags: ["acknowledgment", "thank-you", "stewardship", "gifts"],
  },
  {
    id: "donors-needing-contact",
    title: "Donors Needing Contact",
    description: "Donors with no recent touchpoints",
    prompt: "Find major donors who haven't been contacted in over 6 months. Show me when they last gave and their lifetime value.",
    category: "stewardship",
    tags: ["contact", "touchpoints", "outreach", "engagement"],
  },

  // ============================================================================
  // PORTFOLIO MANAGEMENT
  // ============================================================================
  {
    id: "portfolio-summary",
    title: "My Portfolio Overview",
    description: "Summary of donors in your portfolio",
    prompt: "Give me an overview of my donor portfolio. Show total donors, total capacity, and those needing attention.",
    category: "portfolio-management",
    tags: ["portfolio", "overview", "summary"],
  },
  {
    id: "prioritize-visits",
    title: "Prioritize Donor Visits",
    description: "Rank donors for in-person meetings",
    prompt: "Which donors should I prioritize for visits this month? Consider capacity, engagement, and time since last contact.",
    category: "portfolio-management",
    tags: ["visits", "prioritization", "meetings", "cultivation"],
  },

  // ============================================================================
  // REVENUE ASSURANCE
  // ============================================================================
  {
    id: "overdue-pledges",
    title: "Find Overdue Pledges",
    description: "Pledges past their payment date",
    prompt: "Show me all overdue pledges with amounts over $1,000. Include donor names, amounts, and days overdue.",
    category: "revenue-assurance",
    tags: ["pledges", "overdue", "revenue", "risk"],
  },
  {
    id: "high-risk-revenue",
    title: "Revenue At Risk",
    description: "Identify at-risk donations",
    prompt: "What revenue is at risk today? Show me overdue pledges and donors who broke their giving patterns.",
    category: "revenue-assurance",
    tags: ["risk", "revenue", "pledges", "patterns"],
  },
  {
    id: "pledge-status",
    title: "Pledge Payment Status",
    description: "Track pledge fulfillment",
    prompt: "Show me the status of all active pledges. Which are on track, behind, or fully paid?",
    category: "revenue-assurance",
    tags: ["pledges", "status", "fulfillment"],
  },

  // ============================================================================
  // PROSPECT RESEARCH
  // ============================================================================
  {
    id: "capacity-screening",
    title: "Wealth Capacity Analysis",
    description: "Analyze giving capacity indicators",
    prompt: "Run a wealth capacity analysis on [prospect name]. Look for RFM scores, giving history, and capacity indicators.",
    category: "prospect-research",
    tags: ["capacity", "wealth", "screening", "research"],
  },

  // ============================================================================
  // EMAIL & OUTREACH (Donor Communications)
  // ============================================================================
  {
    id: "draft-thank-you-email",
    title: "Draft Thank You Email",
    description: "Personalized donor acknowledgment",
    prompt: "Draft a thank you email for [donor name] who just gave $[amount] to [designation]. Make it personal and meaningful.",
    category: "email-outreach",
    tags: ["email", "thank-you", "acknowledgment", "stewardship"],
  },
  {
    id: "draft-solicitation-email",
    title: "Draft Solicitation Email",
    description: "Ask for a gift via email",
    prompt: "Draft a solicitation email for [donor name] asking for a gift to [campaign/fund]. Their last gift was $[amount].",
    category: "email-outreach",
    tags: ["email", "solicitation", "ask", "fundraising"],
  },
  {
    id: "draft-lapsed-donor-email",
    title: "Re-engage Lapsed Donor",
    description: "Win back a lapsed donor",
    prompt: "Draft a re-engagement email for [donor name] who last gave $[amount] on [date]. They've been a loyal donor for [X] years.",
    category: "email-outreach",
    tags: ["email", "lapsed", "re-engagement", "winback"],
  },
  {
    id: "draft-event-invite",
    title: "Draft Event Invitation",
    description: "Invite donor to an event",
    prompt: "Draft an event invitation for [event name] on [date]. Target [donor segment] and include RSVP details.",
    category: "email-outreach",
    tags: ["email", "event", "invitation", "engagement"],
  },

  // ============================================================================
  // REPORTING & ANALYTICS
  // ============================================================================
  {
    id: "monthly-report",
    title: "Monthly Fundraising Report",
    description: "Comprehensive monthly summary",
    prompt: "Generate a monthly fundraising report for [month]. Include total raised, donor count, new donors, and top gifts.",
    category: "reporting",
    tags: ["report", "monthly", "metrics", "summary"],
  },
  {
    id: "fiscal-year-summary",
    title: "Fiscal Year Summary",
    description: "Year-end performance review",
    prompt: "Create a fiscal year summary for FY[year]. Compare to previous year and highlight key achievements.",
    category: "reporting",
    tags: ["fiscal-year", "annual", "summary", "performance"],
  },
  {
    id: "donor-statistics",
    title: "Donor Statistics Dashboard",
    description: "Key metrics at a glance",
    prompt: "Show me key donor statistics: total donors, active donors, retention rate, average gift size, and major donor count.",
    category: "reporting",
    tags: ["statistics", "metrics", "dashboard", "kpi"],
  },

  // ============================================================================
  // BOARD & ALUMNI
  // ============================================================================
  {
    id: "board-giving-report",
    title: "Board Giving Summary",
    description: "Track board member participation",
    prompt: "Show me giving from board members this fiscal year. Who has given? What is our board participation rate?",
    category: "board-alumni",
    tags: ["board", "trustees", "giving", "participation"],
  },
  {
    id: "alumni-engagement",
    title: "Alumni Giving Analysis",
    description: "Analyze alumni donor base",
    prompt: "Analyze alumni giving. How many alumni donors do we have? What's the participation rate by graduation year?",
    category: "board-alumni",
    tags: ["alumni", "participation", "class-year"],
  },
  {
    id: "recent-graduates",
    title: "Recent Graduate Outreach",
    description: "Engage young alumni",
    prompt: "Show me alumni who graduated in [year]. Which ones have given? Create an outreach strategy for non-donors.",
    category: "board-alumni",
    tags: ["young-alumni", "recent-grads", "outreach"],
  },

  // ============================================================================
  // DATA MANAGEMENT
  // ============================================================================
  {
    id: "data-quality-check",
    title: "Data Quality Audit",
    description: "Find incomplete or incorrect records",
    prompt: "Run a data quality check. Find donors with missing emails, incomplete addresses, or outdated information.",
    category: "data-management",
    tags: ["data-quality", "cleanup", "hygiene"],
  },
  {
    id: "find-duplicates",
    title: "Find Duplicate Records",
    description: "Identify potential duplicates",
    prompt: "Find duplicate donor records. Look for matching names, addresses, or emails that should be merged.",
    category: "data-management",
    tags: ["duplicates", "cleanup", "merge"],
  },

  // ============================================================================
  // ADVANCED QUERIES
  // ============================================================================
  {
    id: "multi-year-analysis",
    title: "Multi-Year Giving Trends",
    description: "Analyze giving over multiple years",
    prompt: "Show me giving trends over the past 5 years. How has total giving, donor count, and average gift changed?",
    category: "special-queries",
    tags: ["trends", "multi-year", "analysis", "history"],
  },
  {
    id: "rfm-segmentation",
    title: "RFM Segmentation",
    description: "Recency, Frequency, Monetary analysis",
    prompt: "Run an RFM segmentation analysis. Show me which donors are high-value, at-risk, or ready for upgrade.",
    category: "special-queries",
    tags: ["rfm", "segmentation", "scoring", "analysis"],
  },
  {
    id: "geographic-analysis",
    title: "Geographic Distribution",
    description: "Analyze donors by location",
    prompt: "Show me geographic distribution of donors. Which states/regions have the most donors and highest giving?",
    category: "special-queries",
    tags: ["geographic", "location", "distribution", "regional"],
  },
  {
    id: "giving-frequency-analysis",
    title: "Giving Frequency Analysis",
    description: "How often do donors give?",
    prompt: "Analyze giving frequency. How many donors give monthly, annually, occasionally? What's the distribution?",
    category: "special-queries",
    tags: ["frequency", "cadence", "patterns"],
  },

  // ============================================================================
  // QUICK ACTIONS
  // ============================================================================
  {
    id: "today-priorities",
    title: "Today's Priorities",
    description: "What needs attention today?",
    prompt: "What should I focus on today? Show me overdue pledges, pattern deviations, and donors needing contact.",
    category: "quick-actions",
    tags: ["priorities", "today", "focus", "dashboard"],
  },
  {
    id: "weekly-briefing",
    title: "Weekly Briefing",
    description: "This week's advancement summary",
    prompt: "Give me a weekly briefing. What happened this week in gifts, pledges, and donor activity?",
    category: "quick-actions",
    tags: ["weekly", "briefing", "summary", "recap"],
  },
  {
    id: "donor-quick-lookup",
    title: "Quick Donor Lookup",
    description: "Fast donor profile access",
    prompt: "[donor name]",
    category: "quick-actions",
    tags: ["quick", "lookup", "search"],
  },

  // ============================================================================
  // INDUSTRY TERMS
  // ============================================================================
  {
    id: "explain-lybunt",
    title: "What is LYBUNT?",
    description: "Explanation of Last Year But Unfortunately Not This",
    prompt: "Explain LYBUNT and show me our current LYBUNT donors.",
    category: "industry-terms",
    tags: ["lybunt", "terminology", "education"],
  },
  {
    id: "explain-sybunt",
    title: "What is SYBUNT?",
    description: "Explanation of Some Years But Unfortunately Not This",
    prompt: "Explain SYBUNT and show me our SYBUNT list.",
    category: "industry-terms",
    tags: ["sybunt", "terminology", "education"],
  },
  {
    id: "major-donor-definition",
    title: "Major Donor Definition",
    description: "What qualifies as a major donor?",
    prompt: "What defines a major donor at Westmont? Show me our major donor criteria and current major donor count.",
    category: "industry-terms",
    tags: ["major", "definition", "criteria"],
  },
  {
    id: "giving-levels",
    title: "Giving Level Breakdown",
    description: "Explain donor tiers and levels",
    prompt: "Explain our donor giving levels (micro, small, mid-size, major, etc.). Show me the distribution of donors across levels.",
    category: "industry-terms",
    tags: ["levels", "tiers", "classification"],
  },
];

/**
 * Get prompts by category
 */
export function getPromptsByCategory(categoryId: string): PromptItem[] {
  return advisorPrompts.filter((p) => p.category === categoryId);
}

/**
 * Search prompts by query
 */
export function searchPrompts(query: string): PromptItem[] {
  const normalizedQuery = query.toLowerCase().trim();
  if (!normalizedQuery) return advisorPrompts;

  return advisorPrompts.filter(
    (p) =>
      p.title.toLowerCase().includes(normalizedQuery) ||
      p.description.toLowerCase().includes(normalizedQuery) ||
      p.tags.some((tag) => tag.includes(normalizedQuery))
  );
}
