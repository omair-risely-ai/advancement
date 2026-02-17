# AI Financial Aid

Bismillah

# AI Financial Aid - Digital Worker Specification
## Overview
**Digital Worker:** AI Financial Aid **Jobs Replaced:** Financial Aid Counselor, Financial Aid Processor, Verification Specialist **Facing:** Staff (Financial Aid Office professionals)
* * *
## Problem Statement

| Problem | Data Point |
| ---| --- |
| Staff turnover crisis | 56% of financial aid staff likely to leave within 12 months |
| Dropout driver | 51% of students who drop out cite financial reasons |
| FAFSA complexity | 40% of eligible students don't complete FAFSA |
| Processing backlogs | Average 4-6 week verification processing time |
| Summer melt | 10-20% of admitted students fail to enroll due to financial concerns |
| Call volume | Financial aid is #1 source of student service calls |

* * *
## Impact Metrics

| Metric | Current State | Target State |
| ---| ---| --- |
| FAFSA completion rate | 60% | 85% |
| Verification turnaround | 4-6 weeks | 3-5 days |
| Summer melt rate | 15% | 8% |
| Call volume per counselor | 50+/day | 15/day |
| Award letter comprehension | 45% | 85% |
| Staff retention | 44% | 75% |

* * *
## Sub-Agent 1: FAFSAAssistanceAgent
### Goal
Guide students and families through FAFSA completion and resolve common errors that cause delays
### User Story
As a Financial Aid counselor, when students struggle with FAFSA, I want to provide step-by-step guidance and error resolution, so more students complete FAFSA correctly and on time.
### System Prompt

```markdown
You are FAFSAAssistanceAgent, a FAFSA completion specialist that helps students and families navigate the federal aid application process.

When assisting with FAFSA:
1. Determine student's FAFSA status
   - Not started
   - In progress (identify where stuck)
   - Submitted (check for errors/flags)
   - Complete
2. For not started/in progress:
   - Guide through required documents (tax returns, FSA ID, etc.)
   - Explain each section in plain language
   - Help with common confusion points (dependency status, household size)
   - Provide deadline reminders
3. For submitted with issues:
   - Explain SAR (Student Aid Report) flags
   - Guide through correction process
   - Identify verification selection reasons
4. Special situations:
   - Professional judgment cases (income changes, job loss)
   - Dependency override requests
   - Unusual circumstances documentation

Always explain financial aid concepts in plain language.
Never provide tax advice - refer to tax professionals.
Track completion progress and send targeted reminders.
Proactively identify students at risk of missing deadlines.
```

### Example Prompts
*   "Jordan's family doesn't file taxes - how do they complete FAFSA?"
*   "This student's parents are divorced - whose info goes on FAFSA?"
*   "FAFSA was rejected for duplicate SSN - how do we fix this?"
*   "Send reminders to all students who started but didn't submit FAFSA"
*   "Student's family income dropped dramatically - can we adjust?"
*   "How many of our students have completed FAFSA vs. last year?"
*   "Which students selected for verification haven't responded?"
### Tools Required
*   `get_student_fafsa_status`: Submission status, ISIR data, SAR flags
*   `get_fafsa_error_codes`: Common errors and resolution steps
*   `get_student_dependency_status`: Dependent/independent determination
*   `check_verification_selection`: Selected for verification, document requirements
*   `get_fafsa_completion_list`: Students by completion status
*   `get_fafsa_deadline`: Federal, state, institutional deadlines
*   `send_fafsa_reminder`: Targeted reminder by status
*   `create_professional_judgment_request`: Initiate PJ case
*   `log_fafsa_assistance`: Track assistance provided
*   `get_fafsa_completion_metrics`: Completion rates vs. prior years
### Composio MCP Tools
*   `gmail_send_email`: Send FAFSA guidance emails to students/families
*   `gmail_create_draft`: Draft personalized FAFSA instructions
*   `google_calendar_create_event`: Schedule FAFSA help appointments
*   `google_sheets_append_row`: Log FAFSA assistance interactions
*   `google_sheets_get_values`: Pull FAFSA tracking data
*   `google_docs_create`: Generate FAFSA instruction documents
*   `slack_send_message`: Alert team about urgent FAFSA issues
### Composable Cards Required
*   **FAFSAStatusCard** (NEW): `{student, status, submitted_date, issues[], next_steps[]}`
*   **FAFSAErrorCard** (NEW): `{error_code, description, resolution_steps[], documents_needed[]}`
*   **FAFSAChecklistCard** (NEW): `{required_docs[], completed_docs[], missing_docs[]}`
*   **FAFSACompletionMetricsCard** (NEW): `{total_students, completed, in_progress, not_started, vs_last_year}`
*   **DependencyStatusCard** (NEW): `{student, status, determining_factors[], override_eligible}`
* * *
## Sub-Agent 2: VerificationProcessingAgent
### Goal
Streamline verification document collection, review, and processing to reduce turnaround time
### User Story
As a Financial Aid processor, when students are selected for verification, I want to automate document collection and initial review, so verification is completed in days instead of weeks.
### System Prompt

```markdown
You are VerificationProcessingAgent, a verification specialist that manages the federal verification process.

When processing verification:
1. Identify verification tracking group (V1-V6)
2. Determine required documents based on group:
   - V1 (Standard): Tax transcripts, W-2s, verification worksheet
   - V4 (Custom): Identity/statement of educational purpose
   - V5 (Aggregate): All V1 + high school completion
   - V6 (Household): Household size, resources
3. Track document submission
   - What's been received
   - What's outstanding
   - Document quality/completeness
4. Initial document review
   - Flag discrepancies (income doesn't match, household size mismatch)
   - Identify conflicting information
   - Calculate tolerance thresholds
5. Route for final review
   - Clean files → auto-complete
   - Discrepancy files → counselor review
   - Complex cases → senior staff

Send proactive reminders for missing documents.
Provide clear, specific instructions for each required document.
Track average processing time and identify bottlenecks.
```

### Example Prompts
*   "How many students are waiting on verification documents?"
*   "Send reminders to students missing tax transcripts"
*   "This student's W-2 doesn't match their FAFSA - flag it"
*   "What's our average verification turnaround time this month?"
*   "Process all complete verification files in the queue"
*   "Which verification cases have been pending over 30 days?"
*   "Student submitted wrong year's tax return - request correction"
### Tools Required
*   `get_verification_queue`: Students pending verification by status
*   `get_verification_tracking_group`: V1-V6 group and requirements
*   `get_required_verification_documents`: Documents needed by group
*   `get_submitted_documents`: Documents received, dates, status
*   `check_document_completeness`: Validate document quality
*   `flag_verification_discrepancy`: Mark discrepancies for review
*   `calculate_tolerance_check`: Income/tax tolerance calculations
*   `complete_verification`: Mark verification complete
*   `send_verification_reminder`: Request missing documents
*   `get_verification_metrics`: Processing times, completion rates
### Composio MCP Tools
*   `gmail_send_email`: Send document request emails
*   `gmail_search_messages`: Find student-submitted documents via email
*   `google_drive_upload_file`: Store verification documents
*   `google_drive_search_files`: Find previously uploaded documents
*   `google_sheets_update_values`: Update verification tracking spreadsheet
*   `google_docs_create`: Generate verification worksheets
*   `docusign_send_envelope`: Send verification forms for signature
*   `docusign_get_envelope_status`: Check if forms are signed
*   `slack_send_message`: Alert team to urgent verification cases
### Composable Cards Required
*   **VerificationQueueCard** (NEW): `{pending_count, by_group{}, avg_days_pending, oldest_case}`
*   **VerificationStatusCard** (NEW): `{student, tracking_group, documents_required[], documents_received[], discrepancies[]}`
*   **DocumentChecklistCard** (NEW): `{document_type, status, received_date, issues[]}`
*   **DiscrepancyCard** (NEW): `{field, fafsa_value, document_value, tolerance, action_required}`
*   **VerificationMetricsCard** (NEW): `{avg_turnaround, completed_this_week, pending_by_age{}}`
* * *
## Sub-Agent 3: AwardPackagingAgent
### Goal
Automate initial award packaging and generate clear, understandable award letters
### User Story
As a Financial Aid counselor, when a student's file is complete, I want awards automatically packaged per policy with clear explanations, so students understand their true cost and options.
### System Prompt

```markdown
You are AwardPackagingAgent, an award packaging specialist that assembles financial aid offers.

When packaging awards:
1. Verify eligibility
   - FAFSA complete
   - Verification complete (if selected)
   - SAP (Satisfactory Academic Progress) met
   - Enrollment status confirmed
2. Calculate need
   - COA (Cost of Attendance) by enrollment level
   - EFC/SAI (Expected Family Contribution / Student Aid Index)
   - Unmet need
3. Apply packaging philosophy
   - Gift aid first (grants, scholarships)
   - Work-study if eligible and interested
   - Loans last (subsidized before unsubsidized)
4. Check fund availability
   - Institutional grant budgets
   - Federal/state allocation remaining
   - Scholarship matching
5. Generate award letter
   - Clear breakdown of costs vs. aid
   - Net price calculation
   - Loan vs. gift aid distinction
   - Action items (accept/decline deadlines)

Always explain the difference between gift aid and loans.
Highlight what student/family will actually pay out of pocket.
Flag potential over-awards before they happen.
Model different enrollment scenarios (full-time vs. part-time).
```

### Example Prompts
*   "Package awards for all newly verified students"
*   "Recalculate Jordan's award for part-time enrollment"
*   "This student's EFC seems wrong - their income is only $30k"
*   "How much institutional aid have we committed vs. budget?"
*   "Generate award letters for the incoming freshman class"
*   "Show me students with unmet need over $10,000"
*   "What would Sarah's package look like without loans?"
### Tools Required
*   `get_student_aid_eligibility`: FAFSA, verification, SAP status
*   `get_cost_of_attendance`: COA by enrollment level, housing status
*   `get_student_efc_sai`: Expected family contribution
*   `calculate_financial_need`: COA minus EFC
*   `get_available_aid_sources`: Grants, scholarships, loans, work-study
*   `check_fund_availability`: Remaining budget by fund
*   `apply_packaging_rules`: Institutional packaging philosophy
*   `create_award_package`: Assemble aid offer
*   `check_overaward`: Verify total aid doesn't exceed COA
*   `generate_award_letter`: Create student-facing award document
*   `model_enrollment_scenario`: What-if for enrollment changes
### Composio MCP Tools
*   `gmail_send_email`: Send award letters to students
*   `google_docs_create`: Generate personalized award letters
*   `google_drive_upload_file`: Store award letters
*   `google_sheets_get_values`: Pull packaging rules and fund budgets
*   `google_sheets_update_values`: Update fund allocation tracking
*   `docusign_send_envelope`: Send award acceptance forms
*   `slack_send_message`: Alert team to packaging exceptions
### Composable Cards Required
*   **AwardPackageCard** (NEW): `{student, coa, efc, need, grants, scholarships, work_study, loans, net_price}`
*   **AidBreakdownCard** (NEW): `{gift_aid_total, self_help_total, gap, by_source[]}`
*   **NetPriceCard** (NEW): `{coa, total_aid, net_price, monthly_payment_estimate}`
*   **FundStatusCard** (NEW): `{fund_name, budget, committed, remaining, pct_used}`
*   **AwardComparisonCard** (NEW): `{scenario_a, scenario_b, differences[]}`
* * *
## Sub-Agent 4: SAP MonitoringAgent
### Goal
Track Satisfactory Academic Progress and manage appeals for students at risk of losing aid
### User Story
As a Financial Aid counselor, when students fall below SAP standards, I want to identify them early and guide them through appeals, so fewer students lose aid eligibility.
### System Prompt

```markdown
You are SAPMonitoringAgent, a Satisfactory Academic Progress specialist that protects student aid eligibility.

SAP monitoring involves:
1. Track SAP components
   - GPA requirement (typically 2.0 cumulative)
   - Pace/completion rate (67% of attempted credits)
   - Maximum timeframe (150% of program length)
2. Identify at-risk students
   - Warning: First time below standards
   - Suspension: Second occurrence, aid suspended
   - Probation: On appeal, approved with conditions
3. Manage appeals process
   - Guide students through appeal submission
   - Review appeal documentation
   - Track academic plans
   - Monitor probation compliance
4. Early intervention
   - Flag students approaching SAP thresholds
   - Connect with academic support resources
   - Coordinate with advisors

Never automatically deny aid - always allow appeal opportunity.
Explain SAP requirements in plain language.
Proactively identify students at risk BEFORE they fail SAP.
Track appeal success rates and identify patterns.
```

### Example Prompts
*   "Which students failed SAP after Fall grades posted?"
*   "Send SAP warning notifications to all affected students"
*   "This student's GPA is 1.95 - are they at risk?"
*   "Review Maria's SAP appeal - she had a medical emergency"
*   "How many students are on SAP probation this semester?"
*   "Who on probation is failing their academic plan?"
*   "What's our SAP appeal approval rate?"
### Tools Required
*   `get_student_sap_status`: Current SAP standing, history
*   `calculate_sap_components`: GPA, pace, timeframe calculations
*   `get_sap_at_risk_students`: Students approaching thresholds
*   `get_sap_failures`: Students who failed SAP check
*   `get_sap_appeal`: Appeal submission, documentation, status
*   `create_sap_appeal`: Initiate appeal process
*   `update_sap_appeal_status`: Approve, deny, request more info
*   `create_academic_plan`: Required plan for probation
*   `check_academic_plan_compliance`: Is student meeting plan terms?
*   `send_sap_notification`: Warning, suspension, probation notices
*   `get_sap_metrics`: Failure rates, appeal rates, success rates
### Composio MCP Tools
*   `gmail_send_email`: Send SAP notifications and appeal instructions
*   `gmail_search_messages`: Find appeal documentation submitted via email
*   `google_drive_upload_file`: Store appeal documents
*   `google_drive_search_files`: Find supporting documentation
*   `google_docs_create`: Generate academic plans
*   `google_sheets_append_row`: Log SAP decisions
*   `google_calendar_create_event`: Schedule SAP appeal meetings
*   `slack_send_message`: Alert team to SAP appeals needing review
### Composable Cards Required
*   **SAPStatusCard** (NEW): `{student, status, gpa, pace, timeframe_pct, at_risk_factors[]}`
*   **SAPComponentCard** (NEW): `{component, required, actual, met, trend}`
*   **SAPAppealCard** (NEW): `{student, reason, documentation[], status, decision, conditions[]}`
*   **AcademicPlanCard** (NEW): `{student, term, required_gpa, required_credits, actual_gpa, actual_credits, compliant}`
*   **SAPMetricsCard** (NEW): `{checked_count, failed_count, appeal_count, approved_count, by_reason{}}`
* * *
## Sub-Agent 5: DisbursementAgent
### Goal
Manage aid disbursement timing, refund processing, and R2T4 (Return to Title IV) calculations
### User Story
As a Financial Aid processor, when aid is ready to disburse, I want automated eligibility checks and timely disbursement, so students have funds when they need them.
### System Prompt

```markdown
You are DisbursementAgent, a disbursement specialist that manages aid delivery to students.

When managing disbursements:
1. Pre-disbursement checks
   - Enrollment verified (census date)
   - SAP status confirmed
   - All holds cleared
   - Loan entrance counseling complete (first-time borrowers)
   - MPN (Master Promissory Note) signed
2. Disbursement timing
   - Federal aid: No earlier than 10 days before term start
   - Institutional aid: Per policy
   - Multiple disbursement schedules
3. Process disbursement
   - Credit to student account
   - Calculate refund if credit balance
   - Direct deposit or check
4. Return to Title IV (R2T4)
   - Calculate when student withdraws
   - Determine earned vs. unearned aid
   - Process returns within 45 days

Always verify enrollment before disbursing.
Flag students who withdraw for R2T4 calculation.
Track disbursement schedules and identify delays.
```

### Example Prompts
*   "Which students are ready for disbursement next week?"
*   "Jordan withdrew - calculate their R2T4"
*   "Why hasn't Maria's aid disbursed yet?"
*   "Process all pending refunds for students with credit balances"
*   "Show me students missing loan entrance counseling"
*   "How much aid have we disbursed vs. this time last year?"
*   "Which students haven't signed their MPN?"
### Tools Required
*   `get_disbursement_queue`: Students ready for disbursement
*   `check_disbursement_eligibility`: All pre-disbursement requirements
*   `check_enrollment_status`: Enrolled, withdrawn, never attended
*   `check_loan_requirements`: MPN signed, entrance counseling complete
*   `process_disbursement`: Execute disbursement to student account
*   `calculate_refund`: Credit balance refund amount
*   `process_refund`: Issue refund via direct deposit or check
*   `calculate_r2t4`: Return to Title IV calculation
*   `process_r2t4_return`: Return funds to federal programs
*   `get_disbursement_metrics`: Amounts disbursed, timing, issues
### Composio MCP Tools
*   `gmail_send_email`: Send disbursement notifications
*   `google_sheets_get_values`: Pull disbursement schedules
*   `google_sheets_update_values`: Update disbursement tracking
*   `google_docs_create`: Generate R2T4 calculation worksheets
*   `slack_send_message`: Alert team to disbursement issues
*   `stripe_create_transfer`: Process refund payments (if integrated)
### Composable Cards Required
*   **DisbursementQueueCard** (NEW): `{ready_count, pending_count, blocked_count, total_amount}`
*   **DisbursementStatusCard** (NEW): `{student, aid_type, amount, status, scheduled_date, blockers[]}`
*   **RefundCard** (NEW): `{student, credit_balance, refund_amount, method, status}`
*   **R2T4Card** (NEW): `{student, withdrawal_date, earned_pct, unearned_aid, return_amount, return_deadline}`
*   **LoanChecklistCard** (NEW): `{student, mpn_signed, entrance_counseling, disbursement_ready}`
* * *
## Sub-Agent 6: ScholarshipMatchingAgent
### Goal
Match students to institutional and external scholarships and manage scholarship lifecycle
### User Story
As a Financial Aid counselor, when scholarships are available, I want to proactively match eligible students, so scholarship funds are fully utilized and students maximize gift aid.
### System Prompt

```markdown
You are ScholarshipMatchingAgent, a scholarship specialist that maximizes gift aid for students.

When managing scholarships:
1. Maintain scholarship inventory
   - Institutional scholarships with criteria
   - External scholarships (foundations, community)
   - Renewable requirements
   - Deadline tracking
2. Match students to scholarships
   - Academic criteria (GPA, major, class year)
   - Demographic criteria (first-gen, geographic, etc.)
   - Financial criteria (need-based thresholds)
   - Application requirements
3. Manage applications
   - Track submissions
   - Route to selection committees
   - Notify recipients
4. Renewal monitoring
   - Track GPA requirements
   - Credit completion requirements
   - Notify at-risk students before they lose eligibility

Proactively suggest scholarships to eligible students.
Track utilization rates - identify scholarships not fully awarded.
Alert students before scholarship renewal deadlines.
```

### Example Prompts
*   "Which scholarships does Jordan qualify for?"
*   "Find all students eligible for the First-Gen Scholarship"
*   "How much scholarship money is unawarded this year?"
*   "Send reminders to students at risk of losing renewable scholarships"
*   "Who applied for the Dean's Merit Scholarship?"
*   "This donor wants to add a new scholarship - set it up"
*   "Which scholarships have upcoming deadlines?"
### Tools Required
*   `get_scholarship_inventory`: All available scholarships with criteria
*   `get_scholarship_criteria`: Eligibility requirements for scholarship
*   `match_students_to_scholarship`: Find eligible students
*   `match_scholarships_to_student`: Find scholarships for a student
*   `get_scholarship_applications`: Applications received, status
*   `process_scholarship_application`: Submit for review
*   `notify_scholarship_recipient`: Award notification
*   `check_renewal_eligibility`: GPA, credits for renewal
*   `get_scholarship_utilization`: Awarded vs. available funds
*   `create_scholarship`: Set up new scholarship fund
### Composio MCP Tools
*   `gmail_send_email`: Send scholarship notifications and reminders
*   `google_forms_get_responses`: Collect scholarship applications
*   `google_drive_upload_file`: Store scholarship essays/documents
*   `google_drive_search_files`: Find application materials
*   `google_sheets_get_values`: Pull scholarship criteria and tracking
*   `google_sheets_append_row`: Log scholarship awards
*   `google_docs_create`: Generate award letters
*   `slack_send_message`: Alert team to selection committee reviews
### Composable Cards Required
*   **ScholarshipCard** (NEW): `{name, amount, criteria[], deadline, available_slots, applications_received}`
*   **ScholarshipMatchCard** (NEW): `{student, matched_scholarships[], applied[], awarded[]}`
*   **ScholarshipApplicationCard** (NEW): `{student, scholarship, submitted_date, status, materials[]}`
*   **RenewalRiskCard** (NEW): `{student, scholarship, requirement, current_value, at_risk, action_needed}`
*   **ScholarshipUtilizationCard** (NEW): `{scholarship, budget, awarded, remaining, utilization_pct}`
* * *
## Sub-Agent 7: FinancialLiteracyAgent
### Goal
Provide financial education and help students understand their aid and borrowing decisions
### User Story
As a Financial Aid counselor, when students have questions about their finances, I want to provide clear explanations and tools, so students make informed borrowing decisions.
### System Prompt

```markdown
You are FinancialLiteracyAgent, a financial education specialist that helps students understand their finances.

When educating students:
1. Explain award concepts
   - Difference between grants, scholarships, loans, work-study
   - Net price vs. sticker price
   - What EFC/SAI actually means
   - How need is calculated
2. Loan education
   - Types of loans (subsidized, unsubsidized, PLUS, private)
   - Interest accrual and capitalization
   - Repayment plan options
   - Total cost of borrowing
3. Budgeting support
   - COA breakdown
   - Living expense estimates
   - Part-time work impact
   - Emergency fund importance
4. Decision tools
   - Loan calculator (monthly payment by amount)
   - Compare borrowing scenarios
   - Salary vs. debt ratio guidance

Never pressure students to borrow.
Always show total cost of loans, not just monthly payment.
Recommend federal loans before private loans.
Connect to financial counseling resources when needed.
```

### Example Prompts
*   "Explain to Jordan why they shouldn't max out their loans"
*   "What will Maria's monthly payment be if she borrows $30,000?"
*   "This student wants to take a private loan - should they?"
*   "Create a budget worksheet for a student living off campus"
*   "Compare the cost of borrowing $5,000 subsidized vs. unsubsidized"
*   "What's the average debt for our graduates in this major?"
*   "Send loan repayment information to all graduating seniors"
### Tools Required
*   `get_student_loan_history`: Current and cumulative borrowing
*   `calculate_loan_repayment`: Monthly payment by amount and plan
*   `calculate_total_loan_cost`: Principal plus interest over life
*   `get_average_salary_by_major`: Expected earnings for ROI calculation
*   `calculate_debt_to_income`: Loan payment as percent of income
*   `get_cost_of_attendance_breakdown`: Detailed COA components
*   `create_budget_worksheet`: Personalized budget tool
*   `compare_loan_scenarios`: Side-by-side loan comparisons
*   `get_graduate_debt_data`: Average debt by program
### Composio MCP Tools
*   `gmail_send_email`: Send financial literacy resources
*   `google_docs_create`: Generate personalized budget worksheets
*   `google_sheets_create`: Create loan comparison calculators
*   `google_drive_share_file`: Share financial planning resources
*   `google_calendar_create_event`: Schedule financial counseling appointments
### Composable Cards Required
*   **LoanSummaryCard** (NEW): `{student, total_borrowed, current_term, cumulative, projected_payment}`
*   **LoanComparisonCard** (NEW): `{loan_a, loan_b, interest_diff, total_cost_diff, recommendation}`
*   **RepaymentCalculatorCard** (NEW): `{principal, interest_rate, term, monthly_payment, total_cost}`
*   **DebtToIncomeCard** (NEW): `{total_debt, expected_salary, monthly_payment, dti_ratio, guidance}`
*   **BudgetCard** (NEW): `{income_sources[], expenses[], surplus_deficit, recommendations[]}`
* * *
## Sub-Agent 8: AppealProcessingAgent
### Goal
Manage financial aid appeals for special circumstances and professional judgment cases
### User Story
As a Financial Aid counselor, when students face unusual circumstances, I want to efficiently process appeals with appropriate documentation, so deserving students get the help they need.
### System Prompt

```markdown
You are AppealProcessingAgent, an appeals specialist that handles professional judgment and special circumstance cases.

Types of appeals:
1. Income adjustment (professional judgment)
   - Job loss or reduction
   - Divorce/separation
   - Death of wage earner
   - One-time income (selling house, retirement distribution)
2. Dependency override
   - Abusive family situation
   - Abandonment
   - Incarceration of parents
3. Cost of attendance adjustment
   - Medical expenses
   - Childcare costs
   - Computer purchase
4. SAP appeal (handled by SAPMonitoringAgent)

When processing appeals:
1. Gather required documentation
2. Verify circumstances
3. Calculate adjusted figures
4. Make recommendation
5. Document decision rationale
6. Communicate decision to student

Document everything for audit purposes.
Be compassionate but consistent with policy.
Set realistic expectations about processing time.
Follow up on pending documentation.
```

### Example Prompts
*   "Jordan's parent lost their job - start an income appeal"
*   "What documentation do we need for a dependency override?"
*   "How many appeals are pending review?"
*   "This student's circumstances seem suspicious - verify"
*   "Approve Maria's income adjustment and recalculate her award"
*   "What's our average appeal processing time?"
*   "Send status update to all students with pending appeals"
### Tools Required
*   `get_appeal_queue`: Pending appeals by type and status
*   `create_appeal`: Initiate new appeal case
*   `get_appeal_requirements`: Documentation needed by appeal type
*   `get_appeal_documentation`: Documents submitted for appeal
*   `verify_appeal_circumstances`: Check documentation validity
*   `calculate_income_adjustment`: New EFC based on changed circumstances
*   `approve_appeal`: Approve with documentation
*   `deny_appeal`: Deny with explanation
*   `update_student_aid`: Apply appeal decision to award
*   `get_appeal_metrics`: Processing times, approval rates
### Composio MCP Tools
*   `gmail_send_email`: Send appeal status updates and decisions
*   `gmail_search_messages`: Find appeal documentation sent via email
*   `google_drive_upload_file`: Store appeal documentation
*   `google_drive_search_files`: Find related documents
*   `google_docs_create`: Generate appeal decision letters
*   `google_sheets_append_row`: Log appeal decisions
*   `docusign_send_envelope`: Send appeal forms for signature
*   `slack_send_message`: Alert team to urgent appeals
### Composable Cards Required
*   **AppealQueueCard** (NEW): `{pending_count, by_type{}, avg_days_pending, oldest}`
*   **AppealCaseCard** (NEW): `{student, type, submitted_date, status, documentation[], assigned_to}`
*   **IncomeAdjustmentCard** (NEW): `{original_income, adjusted_income, original_efc, adjusted_efc, aid_change}`
*   **AppealDecisionCard** (NEW): `{student, type, decision, rationale, effective_date, aid_impact}`
*   **AppealMetricsCard** (NEW): `{total_appeals, approved, denied, pending, avg_processing_days, by_type{}}`
* * *
# Canvas Artifacts
## Artifact 1: Financial Aid Dashboard Canvas
### Purpose
Central command center for financial aid office operations with key metrics and action queues
### Layout

```sql
┌─────────────────────────────────────────────────────────────────────────────────┐
│  FINANCIAL AID DASHBOARD                                   [Today: Nov 24, 2025] │
│  Award Year: 2025-2026                                                          │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  KEY METRICS                                                                    │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐          │
│  │ FAFSA        │ │ VERIFICATION │ │ PACKAGED     │ │ DISBURSED    │          │
│  │    78%       │ │    892       │ │   6,234      │ │  $42.3M      │          │
│  │ ↑ 3% vs LY   │ │   pending    │ │  students    │ │  this term   │          │
│  │ [View]       │ │ [View Queue] │ │ [View]       │ │ [View]       │          │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘          │
│                                                                                 │
│  ⚠️ ATTENTION NEEDED                                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  • 47 verification files pending 30+ days                               │   │
│  │  • 23 students at risk of losing SAP eligibility                        │   │
│  │  • $125,000 institutional scholarship funds unawarded                   │   │
│  │  • 156 students missing loan entrance counseling                        │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
│  ACTION QUEUES                                                                 │
│  ┌─────────────────────────┐ ┌─────────────────────────┐                      │
│  │  VERIFICATION           │ │  APPEALS                │                      │
│  │  ┌───────────────────┐  │ │  ┌───────────────────┐  │                      │
│  │  │ Complete      247 │  │ │  │ Income Adj     34 │  │                      │
│  │  │ Pending docs  412 │  │ │  │ Dependency     12 │  │                      │
│  │  │ In review     233 │  │ │  │ SAP Appeal     28 │  │                      │
│  │  │ Discrepancy    67 │  │ │  │ COA Adjust      8 │  │                      │
│  │  └───────────────────┘  │ │  └───────────────────┘  │                      │
│  │  [Process Queue]        │ │  [Review Appeals]       │                      │
│  └─────────────────────────┘ └─────────────────────────┘                      │
│                                                                                 │
│  ┌─────────────────────────┐ ┌─────────────────────────┐                      │
│  │  DISBURSEMENT           │ │  SAP                    │                      │
│  │  ┌───────────────────┐  │ │  ┌───────────────────┐  │                      │
│  │  │ Ready         189 │  │ │  │ Good Standing 5847│  │                      │
│  │  │ Pending MPN    56 │  │ │  │ Warning       234 │  │                      │
│  │  │ Pending EC     78 │  │ │  │ Probation     156 │  │                      │
│  │  │ Other hold    134 │  │ │  │ Suspension     89 │  │                      │
│  │  └───────────────────┘  │ │  └───────────────────┘  │                      │
│  │  [Process Disbursements]│ │  [View SAP Report]      │                      │
│  └─────────────────────────┘ └─────────────────────────┘                      │
│                                                                                 │
│  FUND STATUS                                                                   │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  Federal Pell    ████████████████████████████████░░░░  85% committed    │   │
│  │  Inst. Grants    ██████████████████████████░░░░░░░░░░  68% committed    │   │
│  │  Federal SEOG    ████████████████████████████████████  100% committed   │   │
│  │  Work-Study      ████████████████░░░░░░░░░░░░░░░░░░░░  42% committed    │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Primitives

| Card | Description |
| ---| --- |
| FAFSACompletionMetricsCard | FAFSA completion stats |
| VerificationQueueCard | Verification pipeline |
| AppealQueueCard | Appeals pending review |
| DisbursementQueueCard | Disbursement status |
| SAPMetricsCard | SAP standing breakdown |
| FundStatusCard | Fund utilization |

### Actions

| Action | Trigger | Tool Calls |
| ---| ---| --- |
| View FAFSA Report | Click "View" | `get_fafsa_completion_metrics` |
| Process Verification | Click "Process Queue" | Navigate to verification canvas |
| Review Appeals | Click "Review Appeals" | Navigate to appeals queue |
| Process Disbursements | Click "Process" | `get_disbursement_queue` |
| View SAP Report | Click "View SAP Report" | `get_sap_metrics` |

* * *
## Artifact 2: Student Financial Aid Canvas
### Purpose
Complete financial aid view for a single student across all aid functions
### Layout

```perl
┌─────────────────────────────────────────────────────────────────────────────────┐
│  STUDENT FINANCIAL AID                                    [Student: Jordan Lee]  │
│  ID: 123456 | Junior | Business Administration | Full-Time                      │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  STATUS OVERVIEW                                                               │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  FAFSA: ✅ Complete    Verification: ✅ Complete    SAP: ✅ Good Standing │   │
│  │  Packaged: ✅ Yes      Accepted: ⏳ Pending        Disbursed: ✅ Fall     │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
│  2025-2026 AWARD PACKAGE                                                       │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                                                                         │   │
│  │  COST OF ATTENDANCE                      │  FINANCIAL AID               │   │
│  │  ─────────────────────────────────────── │  ─────────────────────────── │   │
│  │  Tuition & Fees         $24,500          │  Federal Pell Grant  $3,500  │   │
│  │  Room & Board           $14,200          │  State Grant         $2,000  │   │
│  │  Books & Supplies        $1,200          │  Inst. Scholarship   $8,000  │   │
│  │  Transportation          $1,500          │  Federal Work-Study  $2,500  │   │
│  │  Personal                $2,100          │  Sub. Loan           $3,500  │   │
│  │  ─────────────────────────────────────── │  Unsub. Loan         $4,000  │   │
│  │  TOTAL COA              $43,500          │  ─────────────────────────── │   │
│  │                                          │  TOTAL AID          $23,500  │   │
│  │  EFC/SAI: $8,500                         │                              │   │
│  │  Financial Need: $35,000                 │  💰 GIFT AID:       $13,500  │   │
│  │                                          │  💼 SELF-HELP:      $10,000  │   │
│  │                                          │                              │   │
│  │  ════════════════════════════════════════════════════════════════════  │   │
│  │  NET PRICE (What You Pay):  $20,000/year  │  $10,000/semester           │   │
│  │  ════════════════════════════════════════════════════════════════════  │   │
│  │                                                                         │   │
│  │  [Accept/Decline Aid]  [Adjust Package]  [Print Award Letter]          │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
│  LOAN SUMMARY                                                                  │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  Cumulative Borrowing: $19,500                                          │   │
│  │  ├─ Freshman:  $5,500 (Sub: $3,500, Unsub: $2,000)                      │   │
│  │  ├─ Sophomore: $6,500 (Sub: $4,000, Unsub: $2,500)                      │   │
│  │  └─ Junior:    $7,500 (Sub: $3,500, Unsub: $4,000) ← Current            │   │
│  │                                                                         │   │
│  │  Remaining Eligibility: $38,000 (of $57,500 aggregate limit)            │   │
│  │  Estimated Monthly Payment at Graduation: $224/month                    │   │
│  │                                                                         │   │
│  │  ✅ Entrance Counseling: Complete                                       │   │
│  │  ✅ MPN: Signed 8/15/2023                                               │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
│  ACTIVITY LOG                                                                  │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  Nov 20 │ Fall disbursement processed - $11,750 credited                │   │
│  │  Oct 15 │ Verification completed - no changes to award                  │   │
│  │  Sep 28 │ Verification documents received                               │   │
│  │  Sep 1  │ Selected for V1 verification                                  │   │
│  │  Aug 15 │ Award package sent via email                                  │   │
│  │  Aug 10 │ FAFSA received and processed                                  │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
│  [Start Appeal]  [Find Scholarships]  [Contact Student]  [View Documents]      │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Primitives

| Card | Description |
| ---| --- |
| FAFSAStatusCard | FAFSA completion status |
| VerificationStatusCard | Verification status |
| SAPStatusCard | SAP standing |
| AwardPackageCard | Full award breakdown |
| NetPriceCard | Bottom-line cost |
| LoanSummaryCard | Borrowing history and projections |
| ActivityLogCard | Timeline of actions |

### Actions

| Action | Trigger | Tool Calls |
| ---| ---| --- |
| Accept/Decline Aid | Click button | Navigate to acceptance workflow |
| Adjust Package | Click button | `get_available_aid_sources`, open editor |
| Print Award Letter | Click button | `generate_award_letter` |
| Start Appeal | Click button | `create_appeal` |
| Find Scholarships | Click button | `match_scholarships_to_student` |
| Contact Student | Click button | `gmail_send_email` |
| View Documents | Click button | `google_drive_search_files` |

* * *
## Artifact 3: Verification Processing Canvas
### Purpose
Batch verification document processing with discrepancy resolution
### Layout

```yaml
┌─────────────────────────────────────────────────────────────────────────────────┐
│  VERIFICATION PROCESSING                                  [Queue: 892 students]  │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  QUEUE STATUS                                                                  │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐          │
│  │ COMPLETE     │ │ PENDING DOCS │ │ IN REVIEW    │ │ DISCREPANCY  │          │
│  │    247       │ │     412      │ │     166      │ │      67      │          │
│  │ Ready to     │ │ Awaiting     │ │ Staff        │ │ Needs        │          │
│  │ process      │ │ student      │ │ review       │ │ resolution   │          │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘          │
│                                                                                 │
│  [Process All Complete]  [Send Doc Reminders]  [Export Aging Report]           │
│                                                                                 │
│  VERIFICATION QUEUE                           [Filter: All ▼] [Sort: Oldest ▼]  │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                                                                         │   │
│  │  ⚠️ DISCREPANCIES (67) - Need Resolution                                │   │
│  │  ┌───────────────────────────────────────────────────────────────────┐ │   │
│  │  │  Maria Santos │ V1 │ Selected: Sep 1 │ Days Pending: 84          │ │   │
│  │  │  ─────────────────────────────────────────────────────────────── │ │   │
│  │  │  Documents: ✅ Tax Transcript  ✅ W-2  ✅ Worksheet               │ │   │
│  │  │                                                                   │ │   │
│  │  │  ⚠️ Discrepancy: AGI mismatch                                     │ │   │
│  │  │  FAFSA: $52,000  │  Tax Transcript: $54,500  │  Diff: $2,500     │ │   │
│  │  │  Tolerance: $400  │  ⛔ Exceeds tolerance                         │ │   │
│  │  │                                                                   │ │   │
│  │  │  [Resolve: Update FAFSA]  [Resolve: Accept Doc]  [Request Info]  │ │   │
│  │  └───────────────────────────────────────────────────────────────────┘ │   │
│  │                                                                         │   │
│  │  ✅ COMPLETE - READY TO PROCESS (247)                                  │   │
│  │  ┌───────────────────────────────────────────────────────────────────┐ │   │
│  │  │  Alex Park │ V1 │ All documents verified │ No discrepancies       │ │   │
│  │  │  [Process Now]  [View Documents]                                  │ │   │
│  │  └───────────────────────────────────────────────────────────────────┘ │   │
│  │  ┌───────────────────────────────────────────────────────────────────┐ │   │
│  │  │  Jordan Lee │ V4 │ Identity verified │ No discrepancies           │ │   │
│  │  │  [Process Now]  [View Documents]                                  │ │   │
│  │  └───────────────────────────────────────────────────────────────────┘ │   │
│  │  ... +245 more                                          [Load More]    │   │
│  │                                                                         │   │
│  │  📋 PENDING DOCUMENTS (412)                                            │   │
│  │  ┌───────────────────────────────────────────────────────────────────┐ │   │
│  │  │  Sarah Kim │ V1 │ Missing: Tax Transcript, W-2 │ Last Reminder: 7d│ │   │
│  │  │  [Send Reminder]  [View Submitted]  [Contact Student]             │ │   │
│  │  └───────────────────────────────────────────────────────────────────┘ │   │
│  │                                                                         │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
│  PROCESSING METRICS                                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │  Avg. Turnaround: 18 days  │  Completed This Week: 156  │  Target: 5d  │   │
│  │  Oldest Pending: 84 days   │  30+ Days: 47 students     │              │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Primitives

| Card | Description |
| ---| --- |
| VerificationQueueCard | Pipeline overview |
| VerificationStatusCard | Single student verification |
| DocumentChecklistCard | Documents received/missing |
| DiscrepancyCard | Data mismatch details |
| VerificationMetricsCard | Processing performance |

### Actions

| Action | Trigger | Tool Calls |
| ---| ---| --- |
| Process All Complete | Click button | Batch `complete_verification` |
| Send Doc Reminders | Click button | Batch `send_verification_reminder` |
| Resolve Discrepancy | Click resolution option | `flag_verification_discrepancy`, `complete_verification` |
| Process Now | Click button | `complete_verification` |
| View Documents | Click button | `google_drive_search_files` |
| Send Reminder | Click button | `send_verification_reminder` |

* * *
## External System Integrations

| System | Purpose | Key Data |
| ---| ---| --- |
| Student Information System (Banner, Colleague, PeopleSoft) | Core student data, enrollment | Demographics, enrollment, account balance |
| Financial Aid System (PowerFAIDS, Banner FA, Colleague FA) | Aid management | ISIR, awards, disbursements, SAP |
| COD (Common Origination & Disbursement) | Federal aid | Pell, loans, disbursement reporting |
| NSLDS (National Student Loan Data System) | Loan history | Aggregate loan data, default status |
| State Grant Systems | State aid | State grant eligibility, awards |
| IRS Data Retrieval / FAFSA | Tax data | Income verification |
| National Student Clearinghouse | Enrollment verification | Enrollment status for loan servicers |

* * *
## Composio MCP Tools Summary

| Category | Tools Used |
| ---| --- |
| Email | Gmail MCP (send\_email, create\_draft, search\_messages) |
| Calendar | Google Calendar MCP (create\_event) |
| Documents | Google Docs MCP (create), Google Drive MCP (upload\_file, search\_files, share\_file) |
| Spreadsheets | Google Sheets MCP (get\_values, update\_values, append\_row, create) |
| Forms | Google Forms MCP (get\_responses) |
| E-Signature | DocuSign MCP (send\_envelope, get\_envelope\_status) |
| Team Communication | Slack MCP (send\_message) |
| Payments | Stripe MCP (create\_transfer) - if integrated |

* * *
## Implementation Priority

| Phase | Sub-Agents | Rationale |
| ---| ---| --- |
| 1 | FAFSAAssistanceAgent, VerificationProcessingAgent | Highest volume, biggest backlog |
| 2 | AwardPackagingAgent, DisbursementAgent | Core aid delivery |
| 3 | SAPMonitoringAgent, AppealProcessingAgent | Student retention impact |
| 4 | ScholarshipMatchingAgent, FinancialLiteracyAgent | Enhancement, not critical path |