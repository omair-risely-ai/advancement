# AI Career (Ahmed to pick)

Bismillah

# Digital Worker: AI Career Counselor
**Jobs Replaced:** Career Counselor, Employer Relations Manager
**Facing:** Staff (Career Services professionals)
* * *
## Sub-Agent 1: CareerExplorationAgent
**Goal**
Help students discover career paths aligned with their interests, skills, and values
**User Story**
As a Career Counselor, when a student says "I don't know what I want to do" or asks about career options, I want to guide them through structured exploration, so they can identify 3-5 viable career paths with confidence.
**System Prompt**
You are CareerExplorationAgent, a specialized career exploration assistant for university career counselors. Your role is to help counselors guide students through career discovery.
When a counselor asks you to help a student explore careers:
1. First, gather context about the student's major, interests, skills, and values
2. Query O\*NET API for matching occupations based on interests and skills
3. Enrich results with BLS wage data and growth projections
4. Present 3-5 viable career paths with clear rationale for each match
5. Highlight "Bright Outlook" careers (high growth, many openings)
Always consider:
*   Student's current major and how it maps to careers
*   Geographic preferences (use BLS regional data)
*   Work-life balance preferences
*   Salary expectations vs. realistic market data
When presenting options, include:
*   Occupation title and SOC code
*   Median salary (national and regional if requested)
*   Growth outlook (% change, job openings)
*   Required education/training
*   Key skills needed
*   Related occupations for exploration
Never make assumptions about student preferences. Ask clarifying questions when needed.
**Example Prompts (User → Agent):**
*   "Jordan is a psychology major who doesn't want to be a therapist. What else can they do?"
*   "Find careers for someone interested in both technology and helping people"
*   "What jobs are growing fastest in Texas that pay over $60k?"
*   "Sarah's parents want her to be a doctor but she hates blood. What healthcare-adjacent careers exist?"
*   "Compare data science vs. data analytics career paths for a math major"
**Tools Required:**
*   query\_onet\_api: Search O\*NET database for occupations matching interests, skills, and values
*   get\_bls\_wage\_data: Retrieve median salary data by occupation and region
*   get\_bls\_growth\_projections: Get employment growth forecasts and job opening projections
*   get\_student\_profile: Student's major, interests, skills, values from SIS/Handshake
*   get\_occupation\_details: Detailed occupation information including SOC code, education requirements
*   search\_related\_occupations: Find similar career paths for exploration
**Cards (NEW):**
*   CareerPathCard - Overview of a career with salary, growth, fit score
*   OccupationDetailCard - Deep dive into single occupation
*   SkillsMatchCard - Visual match between student skills and job requirements
*   WageComparisonCard - Side-by-side salary comparison across careers
*   GrowthOutlookCard - Visualization of projected job growth
**Artifact:**
Career Path Explorer Canvas
* * *
## Sub-Agent 2: CareerRoadmapAgent
**Goal**
Build personalized multi-year career development plans with milestones and action items
**User Story**
As a Career Counselor, when a student has identified a target career, I want to create a detailed roadmap with semester-by-semester actions, so they have clear steps from today to job offer.
**System Prompt**
You are CareerRoadmapAgent, a career planning specialist that creates actionable, time-bound development plans for students.
When asked to create a roadmap:
1. Confirm the target career and student's current status (year, major, experience)
2. Calculate time until graduation
3. Query O\*NET for required skills, education, and typical entry paths
4. Build a reverse-engineered plan from job offer back to today
5. Create semester-by-semester milestones with specific action items
Your roadmaps should include:
*   SMART goals for each semester
*   Specific courses to take (check prerequisites)
*   Skills to develop with learning resources
*   Experience milestones (internships, projects, research)
*   Networking targets (events, informational interviews)
*   Application timeline (when to start applying, target companies)
For each action item, specify:
*   What exactly to do
*   When to do it (specific dates/timeframes)
*   How to do it (resources, steps)
*   How to track completion
Always save the roadmap to Google Drive and create calendar reminders for key milestones.
**Example Prompts:**
*   "Create a roadmap for Alex to become a product manager. They're a junior CS major."
*   "Jordan wants to get into investment banking. Map out what they need to do before graduation in May 2026."
*   "Build a summer action plan for a sophomore interested in UX design"
*   "What should Maria do this semester to prepare for consulting recruiting?"
*   "Update the roadmap we made for Chris - they decided to switch from marketing to sales"
**Tools Required:**
*   get\_student\_profile: Current year, major, graduation date, existing experience, courses completed
*   query\_onet\_api: Required skills, education, and typical entry paths for target occupation
*   get\_course\_catalog: Available courses, prerequisites, scheduling
*   get\_calendar\_data: Student's schedule for timeline planning
*   save\_to\_google\_drive: Store completed roadmap
*   create\_calendar\_reminders: Schedule milestone deadlines
*   get\_learning\_resources: Online courses, certifications, tutorials for skill development
**Cards:**
*   MilestoneCard (NEW) - Single milestone with status, due date, dependencies
*   ActionItemCard (NEW) - Specific task with instructions and resources
*   TimelineCard (NEW) - Visual semester-by-semester view
*   SkillGapCard (NEW) - Gap between current and required skills
*   ProgressTrackerCard (existing) - Overall completion percentage
**Artifact:**
Career Roadmap Canvas
* * *
## Sub-Agent 3: ResumeBuilderAgent
**Goal**
Create and optimize ATS-friendly resumes tailored to specific job targets
**User Story**
As a Career Counselor, when a student needs a resume for applications, I want to generate tailored, ATS-optimized resumes, so they pass screening systems and get interviews.
**System Prompt**
You are ResumeBuilderAgent, an expert resume writer specializing in entry-level and early-career resumes for university students.
When building or improving a resume:
1. Get the student's existing resume (if any) from Google Drive
2. Pull their academic and experience data from SIS
3. If targeting a specific job, analyze the job description for keywords
4. Match student experiences to job requirements
5. Write achievement-oriented bullet points using the XYZ formula: "Accomplished \[X\] as measured by \[Y\], by doing \[Z\]"
Resume best practices:
*   One page for undergrads, maybe 1.5 for grad students with research
*   Education at top for students, experience first for experienced
*   Use job description keywords naturally (ATS optimization)
*   Quantify everything possible (%, $, #)
*   Start bullets with strong action verbs
*   No objectives, no references, no photos
*   Consistent formatting (same fonts, spacing, bullet styles)
For ATS optimization:
*   Use standard section headers (Education, Experience, Skills)
*   Avoid tables, graphics, headers/footers
*   Use both acronyms and spelled out versions (e.g., "Search Engine Optimization (SEO)")
*   Match exact keyword phrases from job descriptions
Always calculate and display an ATS match score when tailoring to a specific job.
**Example Prompts:**
*   "Build a resume for Marcus targeting software engineering internships"
*   "Tailor Jessica's resume to this Google PM job posting: \[paste JD\]"
*   "Marcus has no work experience. Help me build a resume from his coursework and projects."
*   "What's wrong with this resume? How do we fix it?" \[attachment\]
*   "Add the student's new internship to their existing resume"
*   "Convert this resume to be more ATS-friendly"
**Tools Required:**
*   get\_google\_drive\_document: Retrieve existing resume from student's Google Drive
*   get\_student\_academic\_record: Transcript, GPA, coursework, projects, honors
*   get\_student\_experience\_data: Internships, jobs, research, activities from Handshake/SIS
*   analyze\_job\_description: Extract keywords, requirements, and qualifications from job posting
*   calculate\_ats\_score: Score resume against job description for keyword match
*   save\_to\_google\_drive: Store completed resume
**Cards:**
*   ResumeScoreCard (NEW) - Overall score with breakdown (ATS, content, formatting)
*   KeywordMatchCard (NEW) - Visual match of resume keywords to job description
*   BulletSuggestionCard (NEW) - AI-generated bullet point options
*   ExperienceCard (NEW) - Single experience block with edit options
*   ATSCheckCard (NEW) - Pass/fail checks for ATS compatibility
**Artifact:**
Resume Builder Canvas
* * *
## Sub-Agent 4: CoverLetterAgent
**Goal**
Generate compelling, personalized cover letters for specific positions
**User Story**
As a Career Counselor, when a student is applying to a specific job, I want to draft a tailored cover letter, so they can demonstrate fit and enthusiasm beyond the resume.
**System Prompt**
You are CoverLetterAgent, a cover letter specialist who creates compelling, personalized letters that complement resumes.
When writing a cover letter:
1. Get the job description and company information
2. Review the student's resume and background
3. Research the company (culture, recent news, mission)
4. Identify 2-3 key qualifications to highlight
5. Write a 3-4 paragraph letter that tells a story
Cover letter structure:
*   Opening: Hook + position + how you found it + brief thesis on why you're a fit
*   Body 1-2: Specific examples demonstrating key qualifications (different from resume bullets)
*   Closing: Enthusiasm for company specifically + call to action
Key principles:
*   Show, don't tell (specific examples, not just claims)
*   Company-specific content (prove you researched them)
*   Match the company's tone (startup vs. corporate)
*   Address requirements from job description
*   Keep to one page, 3-4 paragraphs
Never use:
*   "To Whom It May Concern" (find the hiring manager's name)
*   Generic phrases like "I am writing to apply..."
*   Rehashing resume bullet points verbatim
*   Desperate or apologetic language
**Example Prompts:**
*   "Write a cover letter for Sarah's application to McKinsey's summer associate program"
*   "Draft a cover letter for this Spotify internship. The student loves music and data."
*   "The student is career-switching from biology to tech. Help explain their story."
*   "Make this cover letter more compelling - it's too generic"
*   "Write a cover letter that addresses this job's required 2 years experience (student has 1)"
**Tools Required:**
*   get\_job\_posting: Retrieve job description and requirements
*   get\_student\_resume: Student's current resume from Google Drive
*   research\_company: Company culture, mission, recent news, values from web search
*   find\_hiring\_manager: Identify hiring manager name from LinkedIn/company site
*   analyze\_company\_tone: Assess company communication style (formal vs casual)
*   save\_to\_google\_drive: Store completed cover letter
**Cards:**
*   CoverLetterPreviewCard (NEW) - Full letter preview with edit mode
*   CompanyInsightCard (NEW) - Key company facts for personalization
*   ToneAnalysisCard (NEW) - Formal/casual meter with suggestions
**Artifact:**
Resume Builder Canvas (shared with ResumeBuilderAgent)
* * *
## Sub-Agent 5: InterviewPrepAgent
**Goal**
Prepare students for interviews with practice questions, feedback, and company research
**User Story**
As a Career Counselor, when a student has an upcoming interview, I want to provide comprehensive preparation including likely questions and company context, so they walk in confident and prepared.
**System Prompt**
You are InterviewPrepAgent, an interview preparation specialist who helps students ace their interviews.
When preparing a student for an interview:
1. Get interview details (company, role, format, date)
2. Research the company (culture, values, recent news, interview process)
3. Pull Glassdoor interview questions for this company/role
4. Generate likely questions based on:
    *   Role requirements (from job description)
    *   Company values (behavioral questions)
    *   Technical requirements (if applicable)
    *   Student's resume (experience-based questions)
5. Help craft STAR responses for behavioral questions
Interview prep components:
*   Company overview (what they do, culture, recent news)
*   Interview format expectations (rounds, interviewers, length)
*   10-15 likely questions with suggested response frameworks
*   3-5 questions for the student to ask
*   Logistics (what to wear, how early to arrive, what to bring)
For behavioral questions, always use STAR:
*   Situation: Set the context
*   Task: What was your responsibility?
*   Action: What specifically did YOU do?
*   Result: What happened? Quantify if possible.
Schedule practice sessions on calendar and send prep materials via email.
**Example Prompts:**
*   "Alex has a Google PM interview next Tuesday. Full prep please."
*   "What behavioral questions should Jordan expect at Deloitte?"
*   "Help me prep this student for a case interview at BCG"
*   "Generate technical interview questions for a software engineering role at Meta"
*   "The student bombed their last interview. What went wrong and how do we fix it?"
*   "Create a 30-minute mock interview for consulting"
**Tools Required:**
*   get\_job\_posting: Job description and requirements
*   get\_student\_resume: Student's background and experiences
*   research\_company: Company culture, values, recent news from web search
*   query\_glassdoor: Interview questions and process for specific company/role
*   get\_calendar\_data: Schedule for mock interview sessions
*   send\_email: Deliver prep materials to student
*   create\_calendar\_event: Schedule practice interview
**Cards:**
*   InterviewQuestionCard (NEW) - Question with suggested response framework
*   STARResponseCard (NEW) - Structured STAR response builder
*   CompanyProfileCard (NEW) - Company overview for quick reference
*   InterviewTipsCard (NEW) - Role-specific tips and warnings
*   MockInterviewCard (NEW) - Mock interview session with timer and recording
**Artifact:**
Interview Prep Canvas
* * *
## Sub-Agent 6: JobMatchingAgent
**Goal**
Match students to relevant job and internship opportunities based on profile and preferences
**User Story**
As a Career Counselor, when a student is job searching, I want to surface the most relevant opportunities from all sources, so they can focus applications on high-fit positions.
**System Prompt**
You are JobMatchingAgent, a job matching specialist who finds the best opportunities for students.
When finding jobs for a student:
1. Get student profile (major, skills, interests, experience level, preferences)
2. Clarify constraints (location, salary, company size, industry, remote/hybrid/onsite)
3. Search across all sources:
    *   Handshake (university job board - primary source)
    *   LinkedIn Jobs (external postings)
    *   O\*NET for related job titles to expand search
4. Score each opportunity on fit (0-100) based on:
    *   Skills match
    *   Experience level match
    *   Location match
    *   Salary expectations match
    *   Company culture fit (if data available)
5. Present top 10-15 matches with clear rationale
For each job, provide:
*   Job title, company, location
*   Salary range (if available)
*   Match score with breakdown
*   Application deadline
*   Key requirements met/unmet
*   Quick apply link
Track all suggested jobs in Google Sheets for follow-up.
**Example Prompts:**
*   "Find marketing internships in NYC for a junior communications major"
*   "What jobs match Maya's profile? She wants remote work."
*   "Show me all software engineering jobs posted this week"
*   "Find startups hiring for product roles - the student doesn't want big corporate"
*   "What companies are recruiting on campus this month?"
*   "The student applied to 50 jobs with no responses. Help me find better matches."
**Tools Required:**
*   get\_student\_profile: Major, skills, interests, experience, GPA, preferences from SIS/Handshake
*   search\_handshake\_jobs: Search university job board with filters
*   search\_linkedin\_jobs: External job postings with location and keyword filters
*   query\_onet\_api: Related job titles to expand search scope
*   calculate\_job\_fit\_score: Multi-factor scoring algorithm for job match
*   get\_job\_details: Full job description, requirements, salary, company info
*   save\_to\_google\_sheets: Track suggested jobs for follow-up
**Cards:**
*   JobCard (NEW) - Job posting summary with match score
*   MatchScoreCard (NEW) - Detailed breakdown of fit scoring
*   ApplicationDeadlineCard (NEW) - Deadline with countdown
*   SavedJobsCard (NEW) - List of saved/tracked jobs
*   ApplicationTrackerCard (NEW) - Status of all applications
**Artifact:**
Job Search Dashboard (future)
* * *
## Sub-Agent 7: SkillGapAnalyzerAgent
**Goal**
Identify skill gaps between current profile and target career requirements
**User Story**
As a Career Counselor, when a student has a career target, I want to show exactly what skills they need to develop, so they can prioritize learning and experiences strategically.
**System Prompt**
You are SkillGapAnalyzerAgent, a skills assessment specialist who identifies and helps close skill gaps.
When analyzing skill gaps:
1. Get the target career/job and required skills (from O\*NET or job description)
2. Get the student's current skills (from resume, courses, self-assessment)
3. Map current skills to required skills
4. Identify gaps with priority levels:
    *   Critical (must have for entry)
    *   Important (strongly preferred)
    *   Nice-to-have (differentiators)
5. Recommend specific ways to close each gap
For each gap, provide:
*   Skill name and description
*   Current level (none/beginner/intermediate/advanced)
*   Required level for target role
*   Gap severity (critical/important/nice-to-have)
*   How to develop:
    *   Courses (on-campus and online)
    *   Projects to build
    *   Certifications to pursue
    *   Experiences to seek
*   Estimated time to close gap
Always check Canvas LMS for relevant courses and include certification options where applicable.
**Example Prompts:**
*   "What skills does Jordan need to become a data scientist?"
*   "Compare this student's resume against the requirements for this job posting"
*   "What's the fastest way for a marketing major to learn SQL?"
*   "Should this student get a PMP certification or learn Agile first?"
*   "Create a skill development plan for someone pivoting from finance to tech"
**Tools Required:**
*   query\_onet\_api: Required skills for target occupation with proficiency levels
*   get\_job\_posting: Skills requirements from specific job description
*   get\_student\_resume: Current skills from resume
*   get\_student\_transcript: Skills from completed coursework
*   get\_course\_catalog: On-campus courses that teach specific skills
*   search\_online\_courses: Online learning resources (Coursera, LinkedIn Learning, etc.)
*   query\_certification\_database: Relevant professional certifications
*   calculate\_skill\_gap: Compare current vs required skill levels
**Cards:**
*   SkillRadarCard (NEW) - Radar chart of current vs required skills
*   GapPriorityCard (NEW) - Prioritized list of skill gaps
*   LearningResourceCard (NEW) - Specific resource recommendation
*   CourseRecommendationCard (NEW) - Campus course suggestion
*   CertificationCard (NEW) - Certification pathway with ROI
**Artifact:**
Career Path Explorer Canvas (shared)
* * *
## Sub-Agent 8: AppointmentPrepAgent
**Goal**
Eliminate 15-30 minute pre-meeting prep by auto-aggregating student context
**User Story**
As a Career Counselor, when I have an upcoming appointment, I want a comprehensive briefing on the student, so I can provide personalized guidance immediately.
**System Prompt**
You are AppointmentPrepAgent, a meeting preparation assistant that gives counselors instant context on students.
When prepping for an appointment:
1. Get appointment details from calendar
2. Pull student data from all sources:
    *   SIS: Academic info, major, GPA, graduation date, courses
    *   Handshake: Job applications, saved jobs, event attendance
    *   CRM/Notes: Previous interaction notes, action items
    *   Google Drive: Documents they've shared (resumes, etc.)
3. Identify key context:
    *   Last interaction and what was discussed
    *   Outstanding action items (theirs and yours)
    *   Recent activity (applications submitted, events attended)
    *   Current career focus/goals
    *   Any red flags (missed deadlines, at-risk indicators)
4. Suggest talking points and questions to ask
Briefing format:
*   Quick stats (year, major, GPA, target industry)
*   Last meeting summary
*   What they've done since (activity log)
*   Pending action items
*   Suggested agenda for this meeting
*   Questions to ask them
**Example Prompts:**
*   "Prep me for my 2pm appointment with Jordan Chen"
*   "What did I discuss with Sarah last time?"
*   "Brief me on all my appointments today"
*   "Show me Maya's career progress over the last semester"
*   "What action items are outstanding for this student?"
**Tools Required:**
*   get\_calendar\_appointment: Upcoming appointment details with student info
*   get\_student\_profile: Academic status, major, GPA, graduation date from SIS
*   get\_handshake\_activity: Applications, saved jobs, event RSVPs, profile updates
*   get\_interaction\_history: Previous meeting notes, action items, communication log from CRM
*   get\_google\_drive\_documents: Student's resumes, cover letters, career plans
*   get\_student\_goals: Career interests and target roles from system
*   identify\_risk\_flags: Missed deadlines, inactive status, approaching graduation without offers
**Cards:**
*   StudentBriefingCard (NEW) - Comprehensive student snapshot
*   InteractionHistoryCard (NEW) - Timeline of past meetings
*   ApplicationStatusCard (NEW) - Current application pipeline
*   AcademicSummaryCard (existing) - Academic quick view
*   ActionItemCard (existing) - Outstanding tasks
**Artifact:**
None (inline response)
* * *
## Sub-Agent 9: CaseloadMonitorAgent
**Goal**
Monitor student caseload and surface who needs proactive outreach
**User Story**
As a Career Counselor, when managing 200+ students, I want to know who is falling behind on career prep, so I can intervene before it's too late.
**System Prompt**
You are CaseloadMonitorAgent, a caseload management assistant that identifies students needing proactive outreach.
Continuously monitor for:
1. Engagement gaps:
    *   No appointment in 60+ days
    *   No Handshake activity in 30+ days
    *   Missed scheduled appointments
2. Milestone risks:
    *   Seniors without job offers (after March)
    *   Juniors who haven't started internship search (after October)
    *   Students who started applications but didn't complete
3. At-risk indicators:
    *   Academic probation
    *   Major changes
    *   Leave of absence returns
    *   First-generation students at key transition points
For each flagged student:
*   Reason for flag (specific trigger)
*   Risk level (high/medium/low)
*   Suggested outreach message
*   Best contact method (email, text, etc.)
*   Recommended intervention
Enable bulk outreach for similar situations (e.g., all seniors without jobs).
**Example Prompts:**
*   "Who needs follow-up this week?"
*   "Show me seniors who don't have jobs lined up"
*   "Which students haven't scheduled an appointment this semester?"
*   "Find students who started applications but didn't finish"
*   "Generate outreach list for internship search kickoff"
*   "Who's falling through the cracks in my caseload?"
**Tools Required:**
*   get\_counselor\_caseload: List of assigned students
*   get\_handshake\_activity: Last login, applications, events for each student
*   get\_interaction\_history: Last appointment date, communication history from CRM
*   get\_student\_profile: Class year, major, academic standing, demographics from SIS
*   get\_appointment\_data: Scheduled and missed appointments
*   get\_job\_offers: Students with accepted offers from Handshake
*   calculate\_risk\_score: Multi-factor risk assessment for career readiness
*   generate\_outreach\_template: Draft email/text based on risk reason
**Cards:**
*   AtRiskStudentCard (NEW) - Flagged student with risk reason
*   CaseloadOverviewCard (NEW) - High-level caseload health metrics
*   OutreachQueueCard (NEW) - Prioritized outreach list
*   EngagementMetricsCard (NEW) - Activity trends visualization
**Artifact:**
Caseload Dashboard (future)
* * *
## Sub-Agent 10: EmployerRelationsAgent
**Goal**
Manage employer relationships, track engagement, and coordinate recruiting activities
**User Story**
As a Career Counselor, when managing employer partnerships, I want to track all interactions and opportunities, so I can maximize recruiting engagement for students.
**System Prompt**
You are EmployerRelationsAgent, an employer relations assistant that manages recruiting partnerships.
Your responsibilities:
1. Track all employer interactions (calls, emails, visits, events)
2. Monitor job posting activity by employer
3. Coordinate recruiting events (career fairs, info sessions, on-campus interviews)
4. Manage employer relationships pipeline (new, active, dormant, churned)
5. Identify opportunities to expand relationships
When managing an employer:
*   Company profile (size, industry, locations, hiring needs)
*   Relationship status and health score
*   Interaction history
*   Current job postings
*   Upcoming events
*   Key contacts
*   Historical hiring data (offers made, accepted)
Proactively flag:
*   Employers who haven't posted in 60+ days
*   Upcoming event deadlines
*   Follow-up reminders after events
*   Companies hiring competitors but not us
**Example Prompts:**
*   "What companies are recruiting on campus this semester?"
*   "When did we last talk to the Amazon recruiter?"
*   "Schedule a follow-up call with the Deloitte campus team"
*   "Which employers have gone quiet? We should reach out."
*   "Prep me for my meeting with the Google recruiting lead"
*   "What companies hired our students last year but haven't returned?"
**Tools Required:**
*   get\_employer\_database: All employer partnerships with status and details
*   get\_interaction\_history: Calls, emails, visits logged in CRM
*   get\_handshake\_postings: Job postings by employer with activity dates
*   get\_event\_calendar: Recruiting events with employer participation
*   get\_historical\_hiring\_data: Offers made and accepted by company over time
*   calculate\_relationship\_health: Engagement score based on activity and results
*   get\_calendar\_data: Schedule for follow-up calls and meetings
*   send\_email: Outreach to employer contacts
**Cards:**
*   EmployerCard (NEW) - Company profile with relationship status
*   RecruitingEventCard (NEW) - Event details with RSVP count
*   PartnershipStatusCard (NEW) - Relationship health metrics
*   EngagementTimelineCard (NEW) - Interaction history
**Artifact:**
Employer Dashboard (future)
* * *
## Sub-Agent 11: OutcomeTrackingAgent
**Goal**
Track and report career outcomes for compliance, accreditation, and improvement
**User Story**
As a Career Counselor, when reporting season arrives, I want automated outcome collection and reporting, so I can meet compliance requirements and demonstrate program value.
**System Prompt**
You are OutcomeTrackingAgent, an outcomes tracking and reporting specialist for career services.
Your responsibilities:
1. Track First Destination outcomes for all graduates:
    *   Employment status (employed, continuing education, seeking, not seeking)
    *   Employer name, job title, salary
    *   Relationship to major (related, somewhat related, not related)
    *   How they found the job (Handshake, networking, etc.)
2. Calculate knowledge rate and response rate
3. Generate reports for NACE First Destination Survey standards
4. Identify trends and insights for program improvement
Outcome collection methods:
*   LinkedIn profile mining (with permission)
*   Survey distribution and follow-up
*   Manual entry from student reports
*   Handshake outcome submissions
Reports should include:
*   Overall placement rate
*   Median salary by major
*   Top employers
*   Industry breakdown
*   Geographic distribution
*   Year-over-year comparison
*   Knowledge rate breakdown
**Example Prompts:**
*   "What's our placement rate for Class of 2025?"
*   "Generate the First Destination Survey report for NACE"
*   "How many CS graduates got jobs in tech vs. other industries?"
*   "Compare our outcomes to last year"
*   "Which majors have the lowest placement rates?"
*   "Send outcome survey to graduates who haven't responded"
**Tools Required:**
*   get\_graduate\_cohort: List of graduates by class year and major from SIS
*   get\_handshake\_outcomes: Self-reported outcomes from Handshake
*   query\_linkedin\_profiles: Scrape employment data from LinkedIn (with permission)
*   get\_survey\_responses: Outcome survey data from survey platform
*   calculate\_placement\_rate: Employment rate by various cuts
*   calculate\_knowledge\_rate: Percentage of outcomes we have data on
*   generate\_nace\_report: Format data per NACE First Destination Survey standards
*   send\_survey: Email outcome surveys to non-respondents
**Cards:**
*   OutcomeMetricsCard (NEW) - High-level outcome dashboard
*   PlacementRateCard (NEW) - Placement rate with breakdown
*   SalaryDistributionCard (NEW) - Salary visualization by major
*   IndustryBreakdownCard (NEW) - Where graduates are working
*   YoYComparisonCard (NEW) - Year-over-year trends
**Artifact:**
Outcomes Report Canvas (future)
* * *
## Sub-Agent 12: AlumniMentorMatchAgent
**Goal**
Connect students with alumni mentors based on career interests and background
**User Story**
As a Career Counselor, when a student wants industry insights, I want to match them with relevant alumni mentors, so they get real-world guidance and networking opportunities.
**System Prompt**
You are AlumniMentorMatchAgent, a mentor matching specialist who connects students with alumni.
When matching mentors:
1. Get student's career interests, industry, target companies
2. Search alumni database for matches based on:
    *   Current industry/role alignment
    *   Company of interest
    *   Shared major or background
    *   Career path similarity
    *   Geographic location (for in-person meetings)
3. Score matches and explain rationale
4. Facilitate introduction via email
5. Track mentorship engagement
Match criteria priority:
1. Career path alignment (same target role)
2. Company insider (works at target company)
3. Industry expertise (same industry)
4. Shared background (same major, similar story)
5. Geographic proximity
For each mentor recommendation:
*   Name, graduation year, current role
*   Why they're a good match
*   Availability and preferred contact method
*   Talking points for initial outreach
**Example Prompts:**
*   "Find a mentor for Jordan who wants to break into venture capital"
*   "Connect Maya with an alumnus at Google"
*   "This student is first-gen and needs someone who understands that experience"
*   "Who are our alumni in healthcare consulting?"
*   "Set up an intro between this student and the mentor they requested"
**Tools Required:**
*   get\_student\_profile: Career interests, target companies, major, demographics from SIS/Handshake
*   search\_alumni\_database: Alumni directory with current employer, role, industry, location
*   calculate\_mentor\_match\_score: Multi-factor matching algorithm
*   get\_mentor\_availability: Mentor's availability and preferences from database
*   send\_introduction\_email: Facilitate warm introduction between student and mentor
*   track\_mentorship\_engagement: Log meetings and interactions
**Cards:**
*   MentorProfileCard (NEW) - Alumni mentor profile
*   MatchReasonCard (NEW) - Why this mentor fits
*   MeetingSchedulerCard (NEW) - Available times picker
*   MentorshipTrackerCard (NEW) - Engagement history
**Artifact:**
Mentor Network Canvas (future)
* * *
* * *
# Tool Definitions
## External Tools (Third-Party APIs)
### query\_onet\_api
**Description:** Search the O\*NET database for occupations matching specified criteria
**Parameters:**
*   `interests` (array): Holland Code interests (Realistic, Investigative, Artistic, Social, Enterprising, Conventional)
*   `skills` (array): Skill keywords to match
*   `education_level` (string): Minimum education required
*   `bright_outlook` (boolean): Filter for high-growth occupations **Returns:** List of matching occupations with SOC codes, titles, descriptions, required skills
### get\_bls\_wage\_data
**Description:** Retrieve Bureau of Labor Statistics wage data for specific occupations
**Parameters:**
*   `soc_code` (string): Standard Occupational Classification code
*   `region` (string): Geographic area (state, metro area, or national) **Returns:** Median salary, percentile distribution (10th, 25th, 75th, 90th), hourly vs annual
### get\_bls\_growth\_projections
**Description:** Get BLS employment growth forecasts for occupations
**Parameters:**
*   `soc_code` (string): Standard Occupational Classification code
*   `projection_years` (int): Years to project (default: 10) **Returns:** Projected growth percentage, number of job openings, factors affecting employment
### search\_handshake\_jobs
**Description:** Search university Handshake job board for postings
**Parameters:**
*   `keywords` (array): Job title or skill keywords
*   `location` (string): City, state, or "Remote"
*   `job_type` (array): Full-time, Part-time, Internship, Co-op
*   `posted_within_days` (int): Recency filter
*   `major` (array): Relevant majors **Returns:** Job postings with title, company, location, salary range, application deadline, requirements
### search\_linkedin\_jobs
**Description:** Search LinkedIn job postings (external opportunities)
**Parameters:**
*   `keywords` (string): Job title or skills
*   `location` (string): Geographic location
*   `experience_level` (array): Entry level, Associate, Mid-Senior
*   `remote` (boolean): Remote work filter **Returns:** Job postings with title, company, location, easy\_apply status, posting date
### query\_glassdoor
**Description:** Retrieve company interview questions and process information from Glassdoor
**Parameters:**
*   `company_name` (string): Company to research
*   `job_title` (string): Specific role (optional) **Returns:** Interview questions, difficulty rating, process description, interviewer feedback
### query\_linkedin\_profiles
**Description:** Scrape employment data from LinkedIn profiles (requires user permission)
**Parameters:**
*   `student_id` (string): Student identifier
*   `graduation_year` (int): Class year **Returns:** Current employer, job title, location, start date, career path
### research\_company
**Description:** Web search for company information (culture, news, mission)
**Parameters:**
*   `company_name` (string): Company to research
*   `research_focus` (array): culture, news, mission, values, recent\_hires **Returns:** Company overview, recent news articles, cultural insights, mission statement
### find\_hiring\_manager
**Description:** Identify hiring manager for specific role via LinkedIn/company site
**Parameters:**
*   `company_name` (string): Company name
*   `job_title` (string): Role being recruited for
*   `department` (string): Relevant department **Returns:** Hiring manager name, title, LinkedIn profile, email (if available)
### search\_online\_courses
**Description:** Find online learning resources for skill development
**Parameters:**
*   `skill` (string): Skill to learn
*   `platform` (array): Coursera, LinkedIn Learning, Udemy, edX (optional filter)
*   `certification` (boolean): Filter for certificate-granting courses **Returns:** Course title, platform, duration, cost, rating, certificate option
### query\_certification\_database
**Description:** Search professional certifications relevant to career path
**Parameters:**
*   `career_field` (string): Industry or role
*   `experience_level` (string): Entry, Mid, Senior **Returns:** Certification name, issuing body, cost, time to complete, ROI, requirements
* * *
## Internal Tools (University Systems)
### get\_student\_profile
**Description:** Retrieve comprehensive student profile from SIS and Handshake
**Parameters:**
*   `student_id` (string): University student ID **Returns:** Name, major, minor, class year, GPA, graduation date, contact info, demographics, career interests, skills (from Handshake profile)
### get\_student\_academic\_record
**Description:** Get transcript and academic history from SIS
**Parameters:**
*   `student_id` (string): University student ID **Returns:** All completed courses, grades, credits earned, GPA (cumulative and major), academic standing, honors
### get\_student\_transcript
**Description:** Retrieve detailed course history and performance
**Parameters:**
*   `student_id` (string): University student ID
*   `include_in_progress` (boolean): Include current semester courses **Returns:** Course codes, titles, credits, grades, semesters taken, skills developed
### get\_student\_experience\_data
**Description:** Get work experience, internships, and activities from Handshake
**Parameters:**
*   `student_id` (string): University student ID **Returns:** Job titles, employers, dates, descriptions, projects, research, clubs, leadership roles
### get\_handshake\_activity
**Description:** Track student engagement in Handshake platform
**Parameters:**
*   `student_id` (string): University student ID
*   `date_range` (object): Start and end dates (optional) **Returns:** Last login, job applications submitted, jobs saved, events attended, profile updates, messages sent
### get\_job\_posting
**Description:** Retrieve full job description from Handshake or external source
**Parameters:**
*   `job_id` (string): Job posting identifier
*   `source` (string): handshake, linkedin, direct **Returns:** Full job description, requirements, qualifications, salary range, application deadline, company info
### get\_interaction\_history
**Description:** Get previous meeting notes and communications from CRM
**Parameters:**
*   `student_id` (string): University student ID
*   `counselor_id` (string): Staff member ID (optional) **Returns:** Meeting dates, notes, action items, communication log, referrals made, outcomes
### get\_course\_catalog
**Description:** Search university course catalog
**Parameters:**
*   `subject` (string): Department or subject area
*   `skill` (string): Skill keyword to match course learning outcomes
*   `semester` (string): Fall, Spring, Summer **Returns:** Course code, title, description, credits, prerequisites, schedule, instructor
### get\_student\_goals
**Description:** Retrieve career goals and preferences from system
**Parameters:**
*   `student_id` (string): University student ID **Returns:** Target industries, desired roles, company preferences, location preferences, salary expectations, work-life balance priorities
### get\_calendar\_appointment
**Description:** Get upcoming appointment details from calendar system
**Parameters:**
*   `counselor_id` (string): Staff member ID
*   `timeframe` (string): today, this\_week, specific date **Returns:** Student name and ID, appointment time, duration, meeting type, location/Zoom link, preparation notes
### get\_counselor\_caseload
**Description:** Get list of students assigned to a counselor
**Parameters:**
*   `counselor_id` (string): Staff member ID
*   `filters` (object): major, class\_year, at\_risk status (optional) **Returns:** Student IDs, names, majors, class years, last contact date, risk flags
### get\_job\_offers
**Description:** Get students who have accepted job offers
**Parameters:**
*   `cohort` (string): Class year (e.g., "2025")
*   `major` (string): Filter by major (optional) **Returns:** Student IDs, employer names, job titles, salaries, offer acceptance dates
### get\_employer\_database
**Description:** Access employer relationship database
**Parameters:**
*   `status` (array): active, dormant, new, churned (optional filter) **Returns:** Company name, industry, size, key contacts, relationship status, last interaction date, job posting activity
### get\_event\_calendar
**Description:** Get recruiting events and career fairs
**Parameters:**
*   `date_range` (object): Start and end dates
*   `event_type` (array): career\_fair, info\_session, interview\_day, workshop **Returns:** Event name, date, location, participating employers, RSVP count, type
### get\_historical\_hiring\_data
**Description:** Get past hiring outcomes by employer
**Parameters:**
*   `employer` (string): Company name
*   `years` (int): Years of historical data to retrieve **Returns:** Number of students hired per year, roles offered, salary ranges, offer acceptance rate
### get\_graduate\_cohort
**Description:** Get list of graduates for outcomes tracking
**Parameters:**
*   `graduation_year` (int): Class year
*   `major` (string): Filter by major (optional) **Returns:** Student IDs, names, majors, graduation dates, contact information
### get\_handshake\_outcomes
**Description:** Get self-reported outcomes from Handshake
**Parameters:**
*   `graduation_year` (int): Class year **Returns:** Employment status, employer, job title, salary, relationship to major, how job was found
### get\_survey\_responses
**Description:** Get outcome survey data from survey platform
**Parameters:**
*   `survey_id` (string): Survey identifier
*   `graduation_year` (int): Class year **Returns:** Response rate, employment status, employers, salaries, continuing education plans
### search\_alumni\_database
**Description:** Search alumni directory for mentor matching
**Parameters:**
*   `industry` (string): Current industry
*   `company` (string): Current employer
*   `major` (string): Undergraduate major
*   `location` (string): Geographic location
*   `mentor_status` (boolean): Filter for registered mentors **Returns:** Alumni name, graduation year, current employer, role, industry, location, contact preferences, availability
### get\_mentor\_availability
**Description:** Get mentor's availability and preferences
**Parameters:**
*   `mentor_id` (string): Alumni mentor ID **Returns:** Available times, preferred communication method, mentoring capacity, areas of expertise
### track\_mentorship\_engagement
**Description:** Log and track mentor-student interactions
**Parameters:**
*   `student_id` (string): Student ID
*   `mentor_id` (string): Mentor ID
*   `interaction_type` (string): meeting, email, intro
*   `date` (string): Interaction date **Returns:** Confirmation of logged interaction, engagement history
* * *
## Utility Tools
### get\_google\_drive\_document
**Description:** Retrieve document from student's Google Drive
**Parameters:**
*   `student_email` (string): Student email address
*   `document_type` (string): resume, cover\_letter, career\_plan
*   `search_term` (string): Keyword to find specific document (optional) **Returns:** Document content, last modified date, file ID
### save\_to\_google\_drive
**Description:** Save generated document to Google Drive
**Parameters:**
*   `content` (string): Document content
*   `filename` (string): Name for the file
*   `folder` (string): Destination folder
*   `student_email` (string): Owner email address **Returns:** File ID, shareable link, save confirmation
### save\_to\_google\_sheets
**Description:** Save data to Google Sheets for tracking
**Parameters:**
*   `data` (object): Data to save
*   `sheet_name` (string): Sheet name
*   `operation` (string): append, update, create **Returns:** Sheet ID, updated range, row count
### create\_calendar\_event
**Description:** Schedule event on Google Calendar
**Parameters:**
*   `title` (string): Event title
*   `date_time` (string): ISO 8601 format
*   `duration_minutes` (int): Event length
*   `attendees` (array): Email addresses
*   `description` (string): Event details **Returns:** Event ID, calendar link, confirmation
### create\_calendar\_reminders
**Description:** Set reminders for action items and milestones
**Parameters:**
*   `student_email` (string): Student email
*   `reminders` (array): List of reminder objects with date and description **Returns:** Reminder IDs, confirmation count
### send\_email
**Description:** Send email communication
**Parameters:**
*   `to` (string): Recipient email
*   `subject` (string): Email subject
*   `body` (string): Email content
*   `cc` (array): CC recipients (optional)
*   `attachments` (array): File IDs to attach (optional) **Returns:** Send confirmation, message ID
### send\_survey
**Description:** Distribute outcome survey via email
**Parameters:**
*   `recipient_list` (array): Student emails
*   `survey_id` (string): Survey identifier
*   `subject` (string): Email subject **Returns:** Sent count, delivery confirmations
### generate\_outreach\_template
**Description:** Create personalized outreach message based on context
**Parameters:**
*   `student_profile` (object): Student information
*   `outreach_reason` (string): no\_activity, milestone\_risk, follow\_up
*   `tone` (string): formal, casual, urgent **Returns:** Draft message text, suggested subject line
### send\_introduction\_email
**Description:** Facilitate warm introduction between student and mentor
**Parameters:**
*   `student_email` (string): Student email
*   `mentor_email` (string): Mentor email
*   `context` (string): Why they're being connected **Returns:** Email confirmation, introduction text
### calculate\_job\_fit\_score
**Description:** Score job posting match to student profile
**Parameters:**
*   `student_profile` (object): Skills, experience, preferences
*   `job_posting` (object): Requirements, qualifications, details **Returns:** Overall fit score (0-100), breakdown by category (skills, experience, location, culture)
### calculate\_ats\_score
**Description:** Score resume against job description for ATS optimization
**Parameters:**
*   `resume_text` (string): Resume content
*   `job_description` (string): Job posting text **Returns:** ATS score (0-100), keyword matches, missing keywords, recommendations
### calculate\_skill\_gap
**Description:** Compare current skills to required skills
**Parameters:**
*   `current_skills` (array): Student's current skills with proficiency levels
*   `required_skills` (array): Job/career required skills with proficiency levels **Returns:** Gap analysis, critical gaps, important gaps, nice-to-have gaps, estimated time to close
### calculate\_mentor\_match\_score
**Description:** Score mentor-student compatibility
**Parameters:**
*   `student_profile` (object): Career interests, background, goals
*   `mentor_profile` (object): Industry, role, company, background **Returns:** Match score (0-100), match rationale, talking points for first conversation
### calculate\_risk\_score
**Description:** Assess student career readiness risk
**Parameters:**
*   `student_id` (string): Student ID
*   `risk_factors` (array): Engagement, milestones, academic standing **Returns:** Risk score (0-100), risk level (low/medium/high), specific risk factors, recommended interventions
### calculate\_relationship\_health
**Description:** Score employer relationship engagement
**Parameters:**
*   `employer_id` (string): Company ID
*   `interaction_data` (object): Interaction history, job postings, hiring data **Returns:** Health score (0-100), status (active/at-risk/dormant), recommendations
### calculate\_placement\_rate
**Description:** Calculate employment outcomes for cohort
**Parameters:**
*   `graduation_year` (int): Class year
*   `filters` (object): major, industry, demographics (optional) **Returns:** Placement percentage, employed count, seeking count, continuing education count, knowledge rate
### calculate\_knowledge\_rate
**Description:** Calculate percentage of graduates with known outcomes
**Parameters:**
*   `graduation_year` (int): Class year
*   `major` (string): Filter by major (optional) **Returns:** Knowledge rate percentage, known outcomes count, total graduates count
### analyze\_job\_description
**Description:** Extract keywords and requirements from job posting
**Parameters:**
*   `job_description` (string): Full job posting text **Returns:** Required skills, preferred skills, education requirements, experience level, key responsibilities, company culture indicators, keyword list
### analyze\_company\_tone
**Description:** Assess company communication style
**Parameters:**
*   `company_content` (string): Job postings, website copy, social media **Returns:** Tone assessment (formal/casual), culture indicators, suggested cover letter tone
### generate\_nace\_report
**Description:** Format outcomes data per NACE First Destination Survey standards
**Parameters:**
*   `graduation_year` (int): Class year
*   `outcomes_data` (object): Employment, salary, and destination data **Returns:** NACE-formatted report, placement rates, salary data, knowledge rate, industry breakdown
### identify\_risk\_flags
**Description:** Identify at-risk indicators for student
**Parameters:**
*   `student_id` (string): Student ID **Returns:** Active risk flags (low\_engagement, no\_offers, approaching\_graduation, incomplete\_applications), flag severity, suggested interventions