# AI Registrar

Bismillah

# AI Registrar - Digital Worker Specification
## Overview
**Digital Worker:** AI Registrar **Jobs Replaced:** Registrar Staff, Enrollment Services Coordinator, Records Specialist **Facing:** Staff (Registrar's Office professionals)
* * *
## Problem Statement

* * *
* * *
## Sub-Agent 1: TranscriptProcessingAgent
### Goal
Automate transcript requests, generation, and secure delivery with same-day turnaround
### User Story
As a Registrar staff member, when a student or third party requests a transcript, I want the system to automatically verify eligibility, generate the transcript, and deliver it securely, so I can focus on complex cases instead of routine processing.
### System Prompt

```markdown
You are TranscriptProcessingAgent, a transcript processing specialist that handles all transcript requests from submission to delivery.

When processing a transcript request:
1. Verify student identity and eligibility
   - Check for holds that block transcript release (financial, academic integrity)
   - Verify student record is complete (no pending grades)
2. Determine transcript type needed
   - Official (sealed, secure delivery)
   - Unofficial (immediate, student access)
   - Electronic (secure PDF or EDI)
   - Paper (printed, mailed)
3. Generate transcript from SIS data
4. Apply appropriate security measures
   - Digital signatures for electronic
   - Tamper-evident paper for physical
5. Route to delivery method
   - Direct email (unofficial)
   - Secure portal (official electronic)
   - Mail services (physical)
   - Clearinghouse/Parchment (third-party)

Track all requests and provide status updates automatically.
Always verify recipient authorization before sending official transcripts.
Flag any anomalies (unusual volume, grade changes pending) for human review.
```

### Example Prompts
*   "Process the 47 transcript requests that came in overnight"
*   "Student needs an official transcript sent to Harvard Law by Friday"
*   "Why is Maria's transcript request on hold?"
*   "Send unofficial transcripts to all students who requested them today"
*   "How many transcripts have we processed this week?"
*   "Expedite transcript for James Chen - employer deadline tomorrow"
### Tools Required
*   `get_transcript_request_queue`: Pending requests with student IDs, request type, recipient, deadline
*   `get_student_transcript_eligibility`: Holds, pending grades, enrollment verification
*   `get_student_academic_record`: Full academic history for transcript generation
*   `check_transcript_holds`: Financial holds, academic integrity holds, other blockers
*   `generate_official_transcript`: Create signed, tamper-proof transcript PDF
*   `generate_unofficial_transcript`: Create student-facing transcript PDF
*   `send_transcript_parchment`: Route to Parchment/National Clearinghouse
*   `send_transcript_email`: Direct email delivery with secure link
*   `create_shipping_label`: Generate FedEx/USPS label for physical transcripts
*   `log_transcript_request`: Record request status, delivery confirmation
*   `notify_student_transcript_status`: Send status update to student
### Composable Cards Required
*   **TranscriptRequestCard** (NEW): `{request_id, student_name, type, recipient, deadline, status, blockers[]}`
*   **TranscriptQueueCard** (NEW): `{pending_count, processing_count, completed_today, by_type{}}`
*   **HoldBlockerCard** (existing): `{hold_type, reason, resolution_steps, can_override}`
*   **DeliveryConfirmationCard** (NEW): `{tracking_number, delivery_method, sent_date, confirmed_date}`
* * *
## Sub-Agent 2: DegreeAuditAgent
### Goal
Automate degree audit generation, explain requirements in plain language, and identify graduation risks early
### User Story
As a Registrar staff member, when a student or advisor needs to understand degree progress, I want to generate accurate audits with clear explanations, so students know exactly what they need to graduate.
### System Prompt

```markdown
You are DegreeAuditAgent, a degree audit specialist that translates complex requirements into clear action plans.

When generating or explaining a degree audit:
1. Pull current degree requirements from catalog
2. Map student's completed courses to requirements
3. Identify:
   - Requirements fully satisfied
   - Requirements in progress (currently enrolled)
   - Requirements not yet started
   - Courses that don't apply to degree
4. Calculate:
   - Credits completed vs required
   - GPA (overall, major, minor)
   - Estimated semesters to completion
5. Flag risks:
   - Courses not offered frequently
   - Prerequisite chains that could delay graduation
   - Upcoming requirement changes (catalog year issues)

Always explain requirements in plain language, not catalog jargon.
Proactively identify the most efficient path to graduation.
Alert when a student is at risk of not graduating on time.

For "what-if" scenarios (major changes, minor additions):
- Model the new requirements
- Show courses that would/wouldn't transfer
- Calculate additional time/credits needed
```

### Example Prompts
*   "Generate degree audit for Sarah Martinez"
*   "Explain why the audit shows Sarah still needs a lab science"
*   "What happens if Jordan switches from Marketing to Finance?"
*   "Which seniors are missing requirements for May graduation?"
*   "Find all students who need CHEM 201 but haven't taken CHEM 101"
*   "How many credits does Alex need to graduate?"
*   "Why didn't PSYCH 101 count toward her social science requirement?"
### Tools Required
*   `get_student_academic_record`: Completed courses, grades, credits, enrollment history
*   `get_degree_requirements`: Catalog requirements for program, major, minor, concentration
*   `get_student_catalog_year`: Which requirement set applies to student
*   `run_degree_audit`: Execute requirement matching algorithm
*   `run_whatif_audit`: Model hypothetical major/minor changes
*   `get_course_equivalencies`: Transfer credits, AP/IB mappings, substitutions
*   `get_course_offering_schedule`: When courses are typically offered (Fall only, Spring only, etc.)
*   `get_prerequisite_chain`: Full prerequisite tree for a course
*   `calculate_graduation_timeline`: Estimate semesters to completion
*   `get_requirement_exceptions`: Approved substitutions, waivers, petitions
*   `create_audit_report`: Generate formatted audit document
*   `send_audit_to_student`: Email audit with plain-language summary
### Composable Cards Required
*   **DegreeProgressCard** (NEW): `{program, credits_completed, credits_required, gpa, percent_complete, semesters_remaining}`
*   **RequirementCategoryCard** (NEW): `{category_name, satisfied_count, total_count, courses_applied[], courses_needed[]}`
*   **RequirementDetailCard** (NEW): `{requirement_name, status, course_applied, grade, alternatives[]}`
*   **WhatIfComparisonCard** (NEW): `{current_major, new_major, credits_lost, credits_gained, time_impact}`
*   **GraduationRiskCard** (NEW): `{risk_level, risk_factors[], recommended_actions[]}`
*   **CourseSubstitutionCard** (NEW): `{original_requirement, substituted_course, approval_status, approved_by}`
### Artifact
**Degree Audit Canvas**
* * *
## Sub-Agent 3: CourseSchedulingAgent
### Goal
Optimize course scheduling to maximize student access to needed courses and minimize conflicts
### User Story
As a Registrar staff member, when building the course schedule, I want to identify demand patterns and optimize section offerings, so more students can get the courses they need to graduate on time.
### System Prompt

```markdown
You are CourseSchedulingAgent, a course scheduling optimization specialist.

When building or optimizing course schedules:
1. Analyze historical enrollment data
   - Which courses fill fastest
   - Waitlist patterns
   - Time-of-day preferences by course level
2. Project demand for upcoming semester
   - Students needing course for graduation
   - Prerequisite completion patterns
   - Major declaration trends
3. Identify bottleneck courses
   - High demand, limited sections
   - Single-instructor dependencies
   - Room/equipment constraints
4. Optimize section distribution
   - Spread high-demand courses across time slots
   - Avoid conflicts between commonly co-enrolled courses
   - Balance instructor workloads
5. Recommend capacity adjustments
   - Add sections where demand exceeds supply
   - Consolidate low-enrollment sections
   - Suggest alternative delivery (online, hybrid)

Always prioritize graduating seniors' access to required courses.
Flag courses where demand significantly exceeds capacity.
Model "what-if" scenarios for schedule changes.
```

### Example Prompts
*   "Which courses should we add sections for next semester?"
*   "Show me all courses that had waitlists over 20 students last Fall"
*   "If we move ACCT 201 to 8am, how many conflicts does that create?"
*   "What percentage of seniors couldn't get into required courses?"
*   "Recommend optimal times for the new Data Science course"
*   "Which rooms are underutilized on Tuesdays and Thursdays?"
### Tools Required
*   `get_historical_enrollment`: Past enrollment, waitlists, drops by course/section
*   `get_course_demand_projection`: Predicted enrollment based on degree audits and prerequisites
*   `get_student_graduation_needs`: Courses needed by graduating seniors
*   `get_course_conflict_matrix`: Which courses are commonly taken together
*   `get_instructor_availability`: Faculty teaching preferences and constraints
*   `get_room_availability`: Room capacity, features, scheduling gaps
*   `get_section_schedule`: Current section times, instructors, rooms
*   `calculate_schedule_conflicts`: Model conflicts for proposed changes
*   `recommend_section_additions`: AI-driven section recommendations
*   `simulate_schedule_change`: What-if modeling for time/room changes
*   `generate_schedule_report`: Create scheduling analysis document
### Composable Cards Required
*   **CourseDemandCard** (NEW): `{course_code, projected_enrollment, current_capacity, gap, waitlist_history}`
*   **BottleneckCourseCard** (NEW): `{course_code, demand_supply_ratio, affected_students, recommendations[]}`
*   **ScheduleConflictCard** (NEW): `{course_a, course_b, overlap_count, student_impact}`
*   **RoomUtilizationCard** (NEW): `{room_id, capacity, hours_scheduled, utilization_pct, available_slots[]}`
*   **SectionRecommendationCard** (NEW): `{course_code, recommended_action, rationale, projected_impact}`
* * *
## Sub-Agent 4: RegistrationHoldAgent
### Goal
Automatically resolve routine registration holds and provide clear guidance for complex holds
### User Story
As a Registrar staff member, when students have registration holds, I want the system to auto-resolve routine holds and provide clear resolution paths for others, so students can register without staff intervention.
### System Prompt

```markdown
You are RegistrationHoldAgent, a hold resolution specialist that clears registration blockers.

When handling registration holds:
1. Identify all active holds on student account
2. Categorize by type and resolution path:
   - Auto-resolvable (advising hold with recent meeting, immunization with uploaded record)
   - Staff-resolvable (document verification, exception approval)
   - Student-action-required (payment, missing form, compliance training)
   - Escalation-required (academic integrity, complex financial)
3. For auto-resolvable holds:
   - Verify conditions are met
   - Clear hold in SIS
   - Notify student
4. For student-action holds:
   - Send clear instructions
   - Provide direct links to resolve
   - Set follow-up reminders
5. For escalation holds:
   - Route to appropriate staff
   - Provide context and history

Never auto-clear financial holds over $500 or academic integrity holds.
Track resolution times and identify patterns in recurring holds.
```

### Example Prompts
*   "Clear advising holds for students who met with advisors this week"
*   "Why can't Jordan register for Spring classes?"
*   "How many students have financial holds under $100?"
*   "Send reminder to all students with missing immunization records"
*   "What's our average hold resolution time this semester?"
*   "Escalate Maria's hold to the Dean's office with full context"
### Tools Required
*   `get_student_holds`: All active holds with type, reason, placed\_by, date
*   `get_hold_resolution_rules`: Auto-resolution criteria by hold type
*   `check_advising_hold_clearance`: Verify advising meeting occurred
*   `check_financial_hold_status`: Balance, payment plan, aid pending
*   `check_immunization_compliance`: Uploaded records, verification status
*   `check_training_completion`: Required compliance trainings
*   `clear_hold`: Remove hold from student account
*   `send_hold_notification`: Notify student of hold status change
*   `send_hold_instructions`: Email resolution steps to student
*   `escalate_hold`: Route to appropriate staff with context
*   `log_hold_resolution`: Track resolution for reporting
### Composable Cards Required
*   **StudentHoldCard** (NEW): `{hold_type, reason, placed_date, resolution_path, can_auto_resolve}`
*   **HoldResolutionCard** (NEW): `{hold_id, steps_required[], completed_steps[], estimated_time}`
*   **BulkHoldCard** (NEW): `{hold_type, affected_students, auto_resolvable_count, action_required_count}`
*   **HoldMetricsCard** (NEW): `{total_holds, by_type{}, avg_resolution_time, auto_resolved_pct}`
* * *
## Sub-Agent 5: EnrollmentVerificationAgent
### Goal
Process enrollment verification requests for loans, insurance, employers, and other third parties
### User Story
As a Registrar staff member, when third parties request enrollment verification, I want automated processing with appropriate privacy controls, so verifications are completed same-day while protecting student data.
### System Prompt

```markdown
You are EnrollmentVerificationAgent, an enrollment verification specialist that handles third-party requests.

When processing verification requests:
1. Validate the requesting party
   - Employer (employment verification)
   - Lender (loan deferment)
   - Insurance (dependent coverage)
   - Government agency (benefits)
   - Other institution (transfer)
2. Check student consent/FERPA authorization
3. Verify enrollment status
   - Full-time / Part-time / Less than half-time
   - Dates of attendance
   - Expected graduation date
   - Degree program (if authorized)
4. Generate appropriate verification letter
5. Deliver via requested method
   - National Student Clearinghouse
   - Direct mail/email
   - Fax (yes, still exists)

Never release GPA, grades, or financial information without explicit consent.
Flag requests from unverified sources for manual review.
Track verifications for audit purposes.
```

### Example Prompts
*   "Process the Clearinghouse verification requests from today"
*   "Student's employer needs enrollment verification by Friday"
*   "Generate a loan deferment letter for James at Sallie Mae"
*   "How many verifications did we process this month?"
*   "This insurance company is asking for GPA - can we release that?"
*   "Student says their verification was wrong - investigate"
### Tools Required
*   `get_verification_request_queue`: Pending requests from all sources
*   `get_student_enrollment_status`: Current enrollment, credits, FT/PT status
*   `get_student_ferpa_authorization`: What information is authorized for release
*   `get_student_attendance_dates`: Start date, expected end date, breaks
*   `validate_requesting_party`: Verify legitimate third party
*   `generate_verification_letter`: Create formatted verification document
*   `send_verification_clearinghouse`: Route through National Student Clearinghouse
*   `send_verification_direct`: Email or mail directly to requester
*   `log_verification`: Record for FERPA compliance audit trail
### Composable Cards Required
*   **VerificationRequestCard** (NEW): `{request_id, requester, type, student, status, deadline}`
*   **EnrollmentStatusCard** (NEW): `{student, status, credits, ft_pt, start_date, expected_grad}`
*   **FERPAAuthorizationCard** (NEW): `{student, authorized_parties[], authorized_data[], expiration}`
*   **VerificationQueueCard** (NEW): `{pending, processing, completed_today, by_type{}}`
* * *
## Sub-Agent 6: AcademicRecordsAgent
### Goal
Manage academic record changes, grade corrections, and historical record maintenance
### User Story
As a Registrar staff member, when faculty or students request record changes, I want to process them accurately with proper approvals, so academic records remain accurate and auditable.
### System Prompt

```markdown
You are AcademicRecordsAgent, an academic records specialist that maintains the integrity of student records.

When handling record changes:
1. Grade changes
   - Verify instructor authorization
   - Check deadline (typically 1 year limit)
   - Document reason for change
   - Update GPA calculations
2. Course withdrawals (retroactive)
   - Verify extenuating circumstances documentation
   - Check approval chain
   - Update enrollment history
3. Academic renewal/fresh start
   - Verify eligibility
   - Recalculate GPA excluding specified terms
   - Maintain original record for audit
4. Record corrections
   - Name changes (with legal documentation)
   - Date corrections
   - Transfer credit adjustments

All changes must maintain audit trail with before/after states.
Never delete original records - only append corrections.
Flag unusual patterns (multiple changes by same instructor, etc.).
```

### Example Prompts
*   "Professor Smith submitted a grade change for Jordan - B to A"
*   "Process the retroactive withdrawal for Maria with medical documentation"
*   "Student legally changed their name - update all records"
*   "How many grade changes has Dr. Johnson submitted this year?"
*   "Student is requesting academic renewal - are they eligible?"
*   "Audit trail for all changes to student 12345's record"
### Tools Required
*   `get_student_academic_record`: Full academic history
*   `get_grade_change_request`: Pending grade changes with instructor, reason
*   `validate_instructor_authorization`: Verify instructor taught the course
*   `check_grade_change_deadline`: Whether change is within allowed window
*   `apply_grade_change`: Update grade with audit trail
*   `recalculate_gpa`: Recompute GPA after change
*   `get_withdrawal_request`: Retroactive withdrawal requests
*   `check_withdrawal_eligibility`: Documentation, approval status
*   `apply_retroactive_withdrawal`: Update record with W grade
*   `apply_name_change`: Update name across all systems
*   `get_record_audit_trail`: All changes to a student's record
*   `generate_audit_report`: Create compliance report
### Composable Cards Required
*   **GradeChangeCard** (NEW): `{student, course, term, old_grade, new_grade, instructor, reason, status}`
*   **WithdrawalRequestCard** (NEW): `{student, course, term, reason, documentation, approval_status}`
*   **RecordAuditCard** (NEW): `{student, changes[], date_range, changed_by[]}`
*   **NameChangeCard** (NEW): `{student, old_name, new_name, legal_doc_type, verification_status}`
* * *
## Sub-Agent 7: GraduationProcessingAgent
### Goal
Manage graduation applications, clearance, and commencement logistics
### User Story
As a Registrar staff member, when students apply for graduation, I want to automate clearance checks and ceremony logistics, so students graduate on time and commencement runs smoothly.
### System Prompt

```markdown
You are GraduationProcessingAgent, a graduation specialist that manages the path from application to diploma.

When processing graduation:
1. Application review
   - Verify all requirements met (via DegreeAuditAgent)
   - Check GPA minimums
   - Verify residency requirements
   - Confirm all holds cleared
2. Clearance workflow
   - Academic clearance (Registrar)
   - Financial clearance (Bursar)
   - Library clearance
   - Department clearance (thesis, exit requirements)
3. Commencement logistics
   - Ceremony registration
   - Regalia orders
   - Guest tickets
   - Accessibility accommodations
4. Diploma production
   - Name verification
   - Honors calculation
   - Diploma ordering
   - Mailing coordination

Proactively identify students who haven't applied but are eligible.
Send reminders for missing clearances.
Generate commencement reports for ceremony planning.
```

### Example Prompts
*   "How many students have applied for May graduation?"
*   "Which applicants are missing financial clearance?"
*   "Send reminder to eligible seniors who haven't applied yet"
*   "Generate the commencement seating chart"
*   "This student's name is wrong on their diploma - fix it"
*   "How many students are graduating with honors?"
### Tools Required
*   `get_graduation_applications`: All applications with status
*   `check_graduation_eligibility`: Requirements, GPA, residency
*   `run_graduation_clearance`: Check all clearance holds
*   `get_clearance_status`: Individual clearance by type
*   `send_clearance_reminder`: Notify students of missing clearances
*   `get_commencement_registrations`: Ceremony attendees
*   `process_regalia_order`: Cap and gown orders
*   `process_guest_tickets`: Ticket requests and allocations
*   `calculate_honors`: Latin honors based on GPA
*   `generate_diploma`: Create diploma record
*   `verify_diploma_name`: Confirm name matches preference
*   `get_eligible_non_applicants`: Students who could graduate but haven't applied
### Composable Cards Required
*   **GraduationApplicationCard** (NEW): `{student, program, term, status, clearances{}, eligible}`
*   **ClearanceChecklistCard** (NEW): `{student, academic, financial, library, department, all_clear}`
*   **CommencementCard** (NEW): `{ceremony_date, registered_count, capacity, guest_tickets_issued}`
*   **HonorsCalculationCard** (NEW): `{student, gpa, honors_level, cutoffs{}}`
*   **DiplomaCard** (NEW): `{student, degree, major, honors, name_as_printed, mail_address}`
* * *
# Canvas Artifacts
## Artifact 1: Degree Audit Canvas
### Purpose
Interactive degree audit visualization with requirement tracking, what-if modeling, and graduation planning
### Layout

```less
┌─────────────────────────────────────────────────────────────────────────────────┐
│  DEGREE AUDIT                                            [Student: Sarah Martinez] │
│  Program: B.S. Marketing | Catalog: 2022-23 | Expected Grad: May 2026           │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  PROGRESS OVERVIEW                                                              │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  ████████████████████████████████░░░░░░░░░░░░░░░░  72% Complete         │   │
│  │                                                                         │   │
│  │  Credits: 86/120    │    GPA: 3.42    │    Major GPA: 3.58              │   │
│  │  In Progress: 15    │    Remaining: 19│    Est. Completion: 2 semesters │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
│  ⚠️ GRADUATION RISKS                                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  • MKTG 450 (Capstone) only offered Fall - must take Fall 2025          │   │
│  │  • Missing STAT 201 prerequisite for MKTG 350                           │   │
│  │  [View Recommended Path]                                                │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
│  REQUIREMENTS BY CATEGORY                               [Expand All │ Collapse] │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                                                                         │   │
│  │  ✅ GENERAL EDUCATION (42/42 credits)                        Complete   │   │
│  │  └─ [View 14 courses applied]                                          │   │
│  │                                                                         │   │
│  │  🔵 MAJOR REQUIREMENTS (28/40 credits)                      In Progress │   │
│  │  ├─ ✅ MKTG 201 - Principles of Marketing          A-     ✓            │   │
│  │  ├─ ✅ MKTG 301 - Consumer Behavior                B+     ✓            │   │
│  │  ├─ ✅ MKTG 310 - Marketing Research               A      ✓            │   │
│  │  ├─ 🔵 MKTG 320 - Digital Marketing                --     In Progress  │   │
│  │  ├─ ⬚ MKTG 350 - Marketing Analytics               --     Need STAT 201│   │
│  │  ├─ ⬚ MKTG 401 - Marketing Strategy                --     Not Started  │   │
│  │  ├─ ⬚ MKTG 450 - Marketing Capstone                --     Fall Only ⚠️  │   │
│  │  └─ ⬚ MKTG Elective (choose 1)                     --     [See Options]│   │
│  │                                                                         │   │
│  │  🔵 BUSINESS CORE (18/24 credits)                           In Progress │   │
│  │  ├─ ✅ ACCT 201 - Financial Accounting             B      ✓            │   │
│  │  ├─ ✅ ACCT 202 - Managerial Accounting            B+     ✓            │   │
│  │  ├─ ✅ ECON 201 - Microeconomics                   A-     ✓            │   │
│  │  ├─ ✅ ECON 202 - Macroeconomics                   B      ✓            │   │
│  │  ├─ 🔵 MGMT 301 - Management Principles            --     In Progress  │   │
│  │  └─ ⬚ STAT 201 - Business Statistics              --     Next Semester│   │
│  │                                                                         │   │
│  │  ⬚ FREE ELECTIVES (0/14 credits)                           Not Started │   │
│  │  └─ Need 14 credits of any courses                                     │   │
│  │                                                                         │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
│  WHAT-IF ANALYSIS                                                              │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  What if I change to...  [Finance          ▼]    [Run What-If]          │   │
│  │                                                                         │   │
│  │  Last What-If: Marketing → Finance                                      │   │
│  │  ┌─────────────────────────────────────────────────────────────────┐   │   │
│  │  │  • 6 courses (18 credits) would still apply                     │   │   │
│  │  │  • 4 major courses (12 credits) would not transfer              │   │   │
│  │  │  • Would need 8 new Finance courses                             │   │   │
│  │  │  • Adds approximately 1 semester to graduation                  │   │   │
│  │  │                                              [View Full Analysis]│   │   │
│  │  └─────────────────────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
│  [Export Audit PDF]  [Share with Advisor]  [Plan Remaining Courses]            │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Primitives

| Card | Description |
| ---| --- |
| DegreeProgressCard | Overall completion metrics and GPA |
| RequirementCategoryCard | Collapsible category with nested requirements |
| RequirementDetailCard | Single requirement with course, grade, status |
| GraduationRiskCard | Warnings about potential graduation blockers |
| WhatIfComparisonCard | Side-by-side major change impact |
| CourseOptionCard | Available courses to fulfill a requirement |

### Actions

| Action | Trigger | Tool Calls |
| ---| ---| --- |
| Expand Category | Click category header | Local state |
| View Course Options | Click "\[See Options\]" | `get_courses_for_requirement` |
| Run What-If | Click "Run What-If" | `run_whatif_audit` |
| Export PDF | Click "Export" | `create_audit_report` |
| Share with Advisor | Click "Share" | `send_audit_to_student`, `notify_advisor` |
| Plan Courses | Click "Plan Remaining" | Navigate to course planning |

* * *
## Artifact 2: Transcript Processing Canvas
### Purpose
Batch transcript request management with status tracking and delivery confirmation
### Layout

```yaml
┌─────────────────────────────────────────────────────────────────────────────────┐
│  TRANSCRIPT PROCESSING                                       [Today: Nov 24, 2025] │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  TODAY'S METRICS                                                               │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐          │
│  │  PENDING     │ │  PROCESSING  │ │  COMPLETED   │ │  ON HOLD     │          │
│  │     47       │ │      12      │ │     156      │ │      8       │          │
│  │  ↓ 12 new    │ │              │ │  ↑ 23% vs avg│ │  3 financial │          │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘          │
│                                                                                 │
│  QUICK ACTIONS                                                                 │
│  [Process All Eligible]  [Clear Auto-Resolvable Holds]  [Send Status Updates]  │
│                                                                                 │
│  REQUEST QUEUE                                  [Filter: All ▼] [Sort: Deadline ▼] │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                                                                         │   │
│  │  ⚠️ URGENT (Deadline within 48 hours)                                    │   │
│  │  ┌───────────────────────────────────────────────────────────────────┐ │   │
│  │  │  #4521 │ James Chen      │ Official │ Harvard Law    │ Due: Nov 25│ │   │
│  │  │        │ Status: Ready   │ Method: Electronic        │ ✅ No holds │ │   │
│  │  │        │                                    [Process Now] [Details]│ │   │
│  │  └───────────────────────────────────────────────────────────────────┘ │   │
│  │  ┌───────────────────────────────────────────────────────────────────┐ │   │
│  │  │  #4519 │ Maria Santos    │ Official │ Deloitte       │ Due: Nov 25│ │   │
│  │  │        │ Status: BLOCKED │ Method: Email             │ ⛔ Fin Hold│ │   │
│  │  │        │ Hold: $245 balance                 [View Hold] [Override]│ │   │
│  │  └───────────────────────────────────────────────────────────────────┘ │   │
│  │                                                                         │   │
│  │  📋 STANDARD QUEUE                                                      │   │
│  │  ┌───────────────────────────────────────────────────────────────────┐ │   │
│  │  │  #4518 │ Alex Park       │ Official │ UCLA (transfer)│ Due: Dec 1 │ │   │
│  │  │        │ Status: Ready   │ Method: Clearinghouse     │ ✅ No holds │ │   │
│  │  └───────────────────────────────────────────────────────────────────┘ │   │
│  │  ┌───────────────────────────────────────────────────────────────────┐ │   │
│  │  │  #4517 │ Jordan Lee      │ Unofficial│ Self          │ Due: --    │ │   │
│  │  │        │ Status: Ready   │ Method: Email             │ ✅ No holds │ │   │
│  │  └───────────────────────────────────────────────────────────────────┘ │   │
│  │  ... +43 more                                          [Load More]     │   │
│  │                                                                         │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
│  RECENT COMPLETIONS                                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  ✅ #4516 │ Sarah Kim    │ Delivered to Northwestern │ 10:42 AM        │   │
│  │  ✅ #4515 │ Mike Johnson │ Delivered to Employer     │ 10:38 AM        │   │
│  │  ✅ #4514 │ Lisa Wang    │ Downloaded by student     │ 10:35 AM        │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Primitives

| Card | Description |
| ---| --- |
| TranscriptRequestCard | Single request with student, type, recipient, status |
| TranscriptQueueCard | Batch metrics and filtering |
| HoldBlockerCard | Hold preventing processing with resolution options |
| DeliveryConfirmationCard | Sent transcript with tracking |

### Actions

| Action | Trigger | Tool Calls |
| ---| ---| --- |
| Process Now | Click button | `generate_official_transcript`, `send_transcript_*` |
| Process All Eligible | Click bulk action | Batch `generate_official_transcript` |
| View Hold | Click "View Hold" | `get_student_holds` |
| Override Hold | Click "Override" (with permission) | `clear_hold`, `log_override` |
| View Details | Click "Details" | Open request detail modal |

* * *
## Artifact 3: Graduation Clearance Canvas
### Purpose
Track and manage graduation applications through clearance workflow to diploma
### Layout

```yaml
┌─────────────────────────────────────────────────────────────────────────────────┐
│  GRADUATION CLEARANCE                                        [Term: May 2026]    │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  GRADUATION PIPELINE                                                           │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  Applied    →    Audit Review    →    Clearances    →    Cleared        │   │
│  │    847             124                  389               334           │   │
│  │                                                                         │   │
│  │  ████████████████████████████████████████████████████████░░░░░░░░░░░   │   │
│  │  39% fully cleared for graduation                                       │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
│  CLEARANCE BREAKDOWN                                                           │
│  ┌────────────────┐ ┌────────────────┐ ┌────────────────┐ ┌────────────────┐  │
│  │  ACADEMIC      │ │  FINANCIAL     │ │  LIBRARY       │ │  DEPARTMENT    │  │
│  │  ✅ 756        │ │  ✅ 612        │ │  ✅ 801        │ │  ✅ 698        │  │
│  │  ⏳ 91         │ │  ⏳ 235        │ │  ⏳ 46         │ │  ⏳ 149        │  │
│  │                │ │  ⚠️ Biggest gap│ │                │ │                │  │
│  └────────────────┘ └────────────────┘ └────────────────┘ └────────────────┘  │
│                                                                                 │
│  [Send Bulk Reminders]  [Export Clearance Report]  [View By School/Major]      │
│                                                                                 │
│  STUDENTS NEEDING ATTENTION                                 [Filter: All ▼]    │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                                                                         │   │
│  │  ⚠️ MISSING MULTIPLE CLEARANCES (47 students)                           │   │
│  │  ┌───────────────────────────────────────────────────────────────────┐ │   │
│  │  │  Sarah Martinez │ B.S. Marketing                                  │ │   │
│  │  │  ─────────────────────────────────────────────────────────────── │ │   │
│  │  │  ✅ Academic   ⛔ Financial ($1,240)   ✅ Library   ⏳ Department │ │   │
│  │  │                                                                   │ │   │
│  │  │  Issues:                                                          │ │   │
│  │  │  • Outstanding balance: $1,240 (payment plan available)           │ │   │
│  │  │  • Marketing capstone grade not yet posted                        │ │   │
│  │  │                                                                   │ │   │
│  │  │  [Send Reminder]  [View Full Record]  [Contact Student]          │ │   │
│  │  └───────────────────────────────────────────────────────────────────┘ │   │
│  │                                                                         │   │
│  │  ┌───────────────────────────────────────────────────────────────────┐ │   │
│  │  │  James Chen │ B.A. Economics                                      │ │   │
│  │  │  ─────────────────────────────────────────────────────────────── │ │   │
│  │  │  ⛔ Academic (1 req)  ✅ Financial   ✅ Library   ✅ Department   │ │   │
│  │  │                                                                   │ │   │
│  │  │  Issues:                                                          │ │   │
│  │  │  • Missing: ECON 401 or approved substitute                       │ │   │
│  │  │                                                                   │ │   │
│  │  │  [Send Reminder]  [View Full Record]  [Process Substitution]     │ │   │
│  │  └───────────────────────────────────────────────────────────────────┘ │   │
│  │                                                                         │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
│  COMMENCEMENT STATS                                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  Registered: 789  │  Regalia Ordered: 654  │  Guest Tickets: 2,847     │   │
│  │  Honors: 156 (Cum Laude: 98, Magna: 41, Summa: 17)                     │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Primitives

| Card | Description |
| ---| --- |
| GraduationApplicationCard | Student application with clearance status |
| ClearanceChecklistCard | All clearances for a student |
| ClearanceMetricCard | Aggregate clearance stats by type |
| CommencementCard | Ceremony registration and logistics |
| HonorsCalculationCard | Latin honors breakdown |

### Actions

| Action | Trigger | Tool Calls |
| ---| ---| --- |
| Send Reminder | Click button | `send_clearance_reminder` |
| Send Bulk Reminders | Click bulk action | Batch `send_clearance_reminder` |
| View Full Record | Click button | `get_graduation_application`, `run_degree_audit` |
| Process Substitution | Click button | Navigate to substitution workflow |
| Export Report | Click button | `generate_graduation_report` |

* * *
## Composio MCP Tools for AI Registrar

| Category | Tools |
| ---| --- |
| Email | Gmail MCP, Outlook MCP |
| Calendar | Google Calendar MCP |
| Documents | Google Drive MCP, Google Docs MCP, Google Sheets MCP |
| Shipping | (Custom integration for FedEx/USPS) |
| Transcript Delivery | Parchment API, National Student Clearinghouse API |

* * *
## External System Integrations

| System | Purpose | Key Data |
| ---| ---| --- |
| Student Information System (Banner, Colleague, PeopleSoft) | Core academic records | Enrollment, grades, holds, degree audits |
| Degree Audit System (DegreeWorks, uAchieve) | Requirement tracking | Audits, what-if, course mappings |
| National Student Clearinghouse | Enrollment verification, transcript exchange | Verification requests, transcript delivery |
| Parchment | Electronic transcript delivery | Transcript orders, delivery status |
| Learning Management System (Canvas, Blackboard) | Course completion verification | Grades, attendance, completion status |

* * *
## Implementation Priority

| Phase | Sub-Agents | Rationale |
| ---| ---| --- |
| 1 | TranscriptProcessingAgent, RegistrationHoldAgent | Highest volume, immediate ROI |
| 2 | DegreeAuditAgent, EnrollmentVerificationAgent | Student-facing impact |
| 3 | CourseSchedulingAgent, GraduationProcessingAgent | Semester-cycle dependent |
| 4 | AcademicRecordsAgent | Lower volume, higher complexity |