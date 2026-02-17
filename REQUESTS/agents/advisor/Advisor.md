# Phase 1: Academic Advising Staff-Facing Agents

## Private ([https://app.clickup.com/9011558731/docs/8cj2yab-18991/8cj2yab-22671](https://app.clickup.com/9011558731/docs/8cj2yab-18991/8cj2yab-22671))
## **Agent 1: AppointmentPrepAgent (i.e. Briefing Agent)**
**Goal**
Eliminate the 15-30 minutes advisors spend manually gathering student context before each meeting by automatically aggregating data from 4-6 systems into a single, actionable brief.
#### User Story
As an academic advisor,
When I have an upcoming appointment with a student,
I want all relevant context automatically compiled 1 hour before,
So I can focus on strategy instead of gathering data from 4-6 systems.
#### Example Prompts:
1. "Prepare for my 2pm meeting with Jane Smith"
2. "Show me the brief for my next appointment"
3. "Generate prep for all my meetings today"
4. "What do I need to know before meeting with student ID S12345?"
#### Tools Required:
**get\_student\_academic\_record:** Transcript, GPA, credits, academic standing, enrollment status
**get\_student\_course\_details:** Current grades, assignment completion, engagement metrics
**get\_student\_advising\_history:** Previous meeting notes, action items, early alerts
**get\_student\_financialaid\_data**: Outstanding balances, financial holds, aid eligibility
**get\_student\_degree\_status:** Completed requirements, remaining courses, on-track status
#### Composable Cards Required:
1. StudentProfileCard (existing) - who you're meeting
2. AlertCard (existing) - any active alerts/flags
3. StudentAlertCard (existing) - any active alerts/flags
4. TableGridCard (for courses) (existing) - current courses with grades
5. ProgressCard (NEW) - degree completion status
6. ReferralCard (existing) - suggested referrals for students
7. TaskCard (existing) - open action items from previous meetings

## Agent 2: CaseloadMonitorAgent
**Goal**
Enable advisors to monitor 250-400 students proactively by automatically surfacing students who need attention, ranked by urgency, eliminating the impossibility of manual tracking at scale.
**User Story**

```css
As an academic advisor,
When I start my workday,
I want to see which students in my caseload need attention and why,
So I can intervene before small issues become crises.
```

**Example Prompts:**
1. "Show me my students who need attention today"
2. "Which of my freshmen are at risk?"
3. "Give me my daily caseload report"
4. "Who in my caseload hasn't contacted me in over 60 days?"
**Tools Required:**
*   `get_advisor_caseload`: List of assigned students
*   `get_student_academic_record`: GPA, credits, standing for each student
*   `get_student_course_details`: Current performance metrics
*   `get_student_advising_history`: Last contact date, previous interventions
*   `get_student_lms_engagement`: Attendance, assignment completion rates
*   `calculate_risk_score`: Risk scoring algorithm
**Composable Cards Required:**
1. **StudentAlertsRunDownCard (existing)** \- Overview stats (total students, needing attention, critical)
2. **StudentProfileCard (existing)** - Quick student snapshot
3. **AlertCard (existing)** - Individual risk alerts
4. **KeyInsightCard (existing)** - Cohort patterns and trending issues
5. **ReferralCard (existing)** - Recommended referrals for student
* * *
## Agent 3: EarlyAlertTriageAgent
**Goal**
Automatically detect at-risk students by monitoring academic performance, attendance, and LMS engagement, then generate alerts and route to appropriate staff before issues become crises.
**User Story**

```css
As a success coach,
When a student exhibits risk signals (course failure, attendance drop, low engagement),
I want an alert automatically created and routed to me with context,
So I can intervene proactively instead of waiting for faculty to notice.
```

**Example Prompts:**
*   "Monitor all freshmen for risk signals and create alerts"
*   "Check if any Biology majors are failing required courses"
*   "Alert me when students miss 3+ consecutive classes"
*   "Which students have LMS engagement below 25th percentile?"
**Tools Required:**
*   `get_student_course_performance: Current grades, assignment completion`
*   `get_student_attendance_data: Class attendance patterns`
*   `get_student_lms_engagement: Login frequency, assignment submissions, time on platform`
*   `get_course_prerequisites: Which courses block future requirements`
*   `calculate_risk_score: Multi-factor risk assessment`
*   `get_staff_assignments: Routing rules for alert assignment`
*   `create_alert: Generate alert with student context`
*   `generate_outreach_template: Draft intervention message`
**Composable Cards Required:**
1. **StudentProfileCard (existing)** - Student context
2. **AlertCard (existing)** - Early alert with faculty concern
3. **StudentAlertsCard (Existing)** - list of all students with an alert
4. **EmailPreviewCard (existing)** - Draft communication
5. **ReferralCard (existing)** - Resources to offer
6. **CaseloadSummaryCard (existing)** - summary of an entire caseload
#### Risk Detection Triggers:
*   **Course Failure:** Grade below C in any course
*   **Attendance Drop:** Missed 3+ consecutive classes OR 30%+ absence rate
*   **LMS Engagement Drop:** Bottom 25th percentile of class OR 7+ days no login
*   **Assignment Pattern:** 3+ consecutive missing assignments
*   **Grade Drop:** 2+ letter grade drop from midterm to current
*   **Prerequisite Failure:** Failed course that blocks major requirements
*   **GPA Drop:** Semester GPA drops below 2.0 OR 0.5+ point drop from previous semester

* * *
## Agent 4: ScribeAgent - Has [Scribe Agent Canvas](https://www.figma.com/design/wArhwzenhFIhfvTdgAxzqm/Risely_V3-%F0%9F%9A%80?node-id=53561-28117&t=80RQQuuINQV0jQEZ-1) (designs are done)
**Goal**
Eliminate 10-15 minutes of post-meeting documentation by automatically generating structured notes from transcripts or brief manual input, ensuring consistent and complete record-keeping.
**User Story**

```css
As an academic advisor,
After meeting with a student,
I want meeting notes automatically generated and logged,
So I can focus on my next student instead of spending time documenting.
```

**Example Prompts:**
1. "Document my meeting with Jane Smith from today"
2. "Generate notes from this transcript: \[transcript\]"
3. "What action items came out of my last meeting with student S12345?"
**Tools Required:**
*   `parse_meeting_transcript`: Extract topics, decisions, actions from text
*   `get_student_profile`: Student context for note header
*   `extract_action_items`: Identify tasks and deadlines
*   `format_notes_for_system`: Convert to Navigate/Starfish format
*   `create_calendar_reminders`: Schedule follow-ups
*   `log_interaction`: Save to advising system
**Composable Cards Required:**
1. \[This agent has its own canvas that it uses - we should follow the Scribe Agent definitions and design patterns here)
2. **TaskCard (existing)** - Tasks with assignee and deadline
3. **ReferralCard (existing)** - Resources provided
* * *
## Agent 5: GraduationRiskAnalyzer
#### **Goal**
Show advisors which students in their caseload are at risk of not graduating on time by analyzing prerequisite chains, failed courses, course availability, and credit pace, enabling early intervention 2-3 semesters before expected graduation.
#### **User Story**

```css
As an academic advisor,
When reviewing my caseload,
I want to see which of my students won't graduate on time and why,
So I can create recovery plans before they reach senior year.
```

#### **Example Prompts:**
*   "Which of my advisees are at risk of not graduating on time?"
*   "Show me graduation risks for my Biology majors"
*   "Is Jane Smith on track to graduate in May 2026?"
*   "Which of my juniors will need extra semesters?"
#### **Tools Required:**
*   `get_advisor_caseload`: List of assigned students
*   `get_student_academic_record`: Transcript, credits earned, GPA
*   `get_degree_requirements`: Major/minor requirements remaining
*   `get_course_catalog`: Prerequisites, sequencing, Fall/Spring-only offerings
*   `calculate_graduation_timeline`: Project completion date based on current pace
*   `identify_blocking_courses`: Failed prerequisites that delay sequences
*   `check_credit_pace`: Compare earned credits vs expected for class year
*   `generate_recovery_scenarios`: Alternative paths (summer courses, overload, timeline extension)
#### Composable Cards Required:
*   **TimelineCard (NEW)** — expected vs projected graduation
*   **AlertCard** (existing) — specific blockers (failed prereq, credit pace)
*   **ComparisonCard** (NEW)— recovery scenarios
*   **PlanCard** (NEW)— recovery path (semester-by-semester)
*   **TableGridCard** — caseload with graduation status
*   **SummaryCard** — cohort graduation outlook

**Graduation Risk Factors:**
*   **Failed Prerequisites:** Failed course that blocks major requirement sequence
*   **Behind Credit Pace:** Fewer credits than expected for class year (e.g., junior with <60 credits)
*   **Course Sequencing:** Needed course only offered once per year, missed window
*   **Major Change Delay:** Changed major, now needs additional courses
*   **Incomplete Requirements:** Missing Gen Ed or major requirements with limited time
*   **Course Availability:** Required course has limited sections, may not get seat

* * *
## Agent 6: MajorChangeCounselorAgent
**Goal**
Turn 30-minute manual "what-if" major analyses into instant comparisons, enabling advisors to counsel more students on major exploration and make data-informed recommendations.
**User Story**

```css
As an academic advisor,
When a student is considering changing majors,
I want to instantly see the impact of each option,
So I can have an informed conversation without spending 30 minutes calculating.
```

**Example Prompts:**
1. "Compare Biology vs Psychology major for Jane Smith"
2. "What if student S12345 switches from Business to Computer Science?"
3. "Show me major change impact for switching to Economics"
4. "Analyze adding Psychology minor for Jane Smith"
**Tools Required:**
*   `get_student_academic_record`: Completed courses
*   `get_degree_requirements`: Requirements for current and candidate majors
*   `calculate_course_overlap`: Which courses count toward both majors
*   `calculate_graduation_timeline`: Projected completion date per major
*   `get_career_outcomes`: Post-graduation data by major
*   `get_alumni_network`: Alumni in each field
**Composable Cards Required:**
*   **ComparisonCard (New)** — side-by-side major analysis
*   **ImpactCard (New)** — timeline/cost impact of switch
*   **ProgressCard** **(New)** — course overlap visualization
*   **TableGridCard (existing)** — additional courses needed per option
*   **SummaryCard (New)** — career outcomes by major

* * *
## Agent 7: DegreeAuditExplainerAgent
**Goal**
Translate complex, technical degree audits into plain-language explanations, reducing student confusion and enabling advisors to quickly explain requirements without deep system expertise.
**User Story**

```sql
As an academic advisor,
When a student doesn't understand their degree audit,
I want plain-language explanations of what's required,
So I can quickly clarify without decoding technical jargon.
```

**Example Prompts:**
1. "Explain Jane Smith's degree audit in simple terms"
2. "Why didn't PSYCH 101 count toward Social Science requirement?"
3. "What does 'Quantitative Reasoning' requirement mean and which courses qualify?"
4. "Translate this degree audit to plain language for the student"
**Tools Required:**
*   `get_degree_audit`: Raw audit report
*   `get_degree_requirements`: Requirement definitions
*   `get_course_catalog`: Course descriptions and categories
*   `translate_requirement_to_plain_language`: Simplify technical terms
*   `find_qualifying_courses`: Show example courses that fulfill requirement
*   `explain_substitution_rules`: Why courses did/didn't count
**Composable Cards Required:**
*   **TranslationCard** — requirement → plain English
*   **ReasoningCard** — "Why didn't this course count?"
*   **ProgressCard** — visual degree completion
*   **TableGridCard** — courses that fulfill a requirement
*   **StudentDetailCard** (summary face) — context header
* * *
## Agent 8: DegreePlanningAssistantAgent - [Degree Planning Canvas Artifact](https://www.figma.com/design/wArhwzenhFIhfvTdgAxzqm/Risely_V3-%F0%9F%9A%80?node-id=55158-31663&t=80RQQuuINQV0jQEZ-1)
**Goal**
Help advisors build multi-semester degree plans in 5-10 minutes instead of 20-30 minutes by automatically validating prerequisites, checking course availability, and optimizing sequences.
**User Story**

```erlang
As an academic advisor,
When planning a student's course sequence,
I want the system to validate prerequisites and suggest optimal ordering,
So I can quickly build a workable plan instead of manually checking every course.
```

**Example Prompts:**
1. "Build a 2-year plan for Jane Smith to graduate in May 2026"
2. "Create Spring 2025 schedule for student S12345"
3. "Plan remaining semesters for Biology major with 33 credits left"
4. "What courses should this student take next semester?"
**Tools Required:**
*   `get_student_academic_record`: Completed courses
*   `get_degree_requirements`: Remaining requirements
*   `get_course_catalog`: Prerequisites, offerings, sequencing
*   `validate_prerequisites`: Check eligibility for courses
*   `check_course_availability`: Fall-only, Spring-only offerings
*   `optimize_course_sequence`: Order courses efficiently
*   `calculate_workload`: Balance difficulty across semester
**Composable Cards Required:**
The canvas is a **container** that orchestrates primitives:
*   `CourseCard` (canvas variant) = specialized version of the generic CourseCard primitive
*   `ProgressSummary` = instance of `ProgressCard` primitive in "segmented" mode
*   `CourseBrowser` = instance of `ListCard` primitive with grouping + drag affordance
*   `Chat panel` = standard chat interface, not a card
1. **The canvas is not a card — it's a workspace that contains cards and enables spatial manipulation.**
* * *
## Agent 9: AcademicInterventionOrchestratorAgent
**Goal**
Coordinate multi-touchpoint intervention plans across advising, tutoring, counseling, and faculty, ensuring no at-risk student falls through the cracks with automated tracking and escalation.
**User Story**

```scala
As a success coach,
When a student needs multi-service intervention,
I want a coordinated plan with automatic follow-up tracking,
So I don't have to manually chase down whether the student engaged with each resource.
```

**Example Prompts:**
1. "Create intervention plan for Jane Smith who's failing 2 courses"
2. "Coordinate support for at-risk freshman cohort"
3. "Track intervention progress for student S12345"
**Tools Required:**
*   `get_student_risk_profile`: Academic and engagement data
*   `identify_intervention_needs`: Tutoring, counseling, advising
*   `create_outreach_sequence`: Timed communication plan
*   `assign_support_services`: Route to appropriate staff
*   `track_engagement`: Monitor student response
*   `trigger_escalation`: Alert if no response within SLA
*   `log_intervention_outcome`: Record results
**Composable Cards Required:**
*   **PlanCard** (new)— intervention sequence over time
*   **TaskCard** (existing) — individual intervention steps
*   **EmailPreviewCard** (existing)— scheduled communications
*   **ProgressCard** (existing)— engagement tracking
*   **AlertCard** (existing)— escalation alerts (no response)
*   **SummaryCard** (new)— intervention cohort status
*   **InventionHistoryCard** (existing) — intervention history