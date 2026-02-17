# University Data Model (High-Level Tables with Key Fields)

Core Identity
- Person/Contact — unified identity for students, staff, faculty, alumni, donors (demographics, contact info). Fields: `person_id`, `external_ids` (sis/colleague/salesforce), `name_first`, `name_last`, `preferred_name`, `email_primary`, `phone_primary`, `birth_date`, `gender`, `address_line1`, `city`, `state`, `country`, `role_flags` (student/faculty/staff/alumni/donor), `status`, `created_at`, `updated_at`. Sources: Populi student data, Salesforce Students, Snowflake course data (demographics), Canvas users.
- Student Profile — student-specific status and attributes. Fields: `student_id` (fk person), `program_level`, `class_level`, `catalog_year`, `residency_status`, `citizenship_status`, `visa_status`, `student_status`, `student_type`, `advisor_id`, `primary_program_plan_id`, `primary_major_id`, `primary_minor_id`, `login_id`, `last_login_at`. Sources: Salesforce Students, Populi student data, Snowflake student sample, Canvas student login info.
- Faculty/Advisor — instructor/advisor with permissions. Fields: `faculty_id`, `person_id`, `role`, `department_id`, `title`, `email`, `phone`, `active_status`. Sources: Populi student advisor, Snowflake course instructors.

Academic Structure
- Program — academic program/level by department. Fields: `program_id`, `name`, `level` (UG/Grad/Certificate), `department_id`, `cip_code`, `length_value`, `length_unit`, `status`, `delivery_method`. Sources: Populi degrees (program_id), Salesforce majors (Academic_Department__r), Snowflake degree fields.
- Degree — credential tied to a program. Fields: `degree_id`, `program_id`, `name`, `level`, `abbreviation`, `length_years`, `status`, `distance_education_flag`. Sources: Populi degrees, Salesforce majors (Degree_Name__c).
- Major/Minor/Track — catalog of majors/minors/concentrations. Fields: `major_id`, `degree_id`, `name`, `type` (major/minor/track), `department_id`, `cip_code`, `status`, `catalog_year`. Sources: Salesforce List_of_majors, Salesforce Students (majors/minors in PPP), Snowflake major codes.
- Academic Term — term definitions. Fields: `term_id`, `name`, `code`, `start_date`, `end_date`, `parent_term_id`, `term_type`, `registration_open_date`, `registration_close_date`, `census_date`. Sources: Salesforce Term, Canvas enrollment_term_id, Snowflake term codes.
- Academic Year/Session — grouping of terms. Fields: `year_id`, `name`, `year_code`, `start_term_id`, `end_term_id`, `session_type`. Sources: Snowflake academic year, Salesforce Term hierarchy.
- Catalog Course — course definitions. Fields: `catalog_course_id`, `subject`, `number`, `title`, `credits`, `description`, `department_id`, `level`, `grading_basis_default`, `delivery_method_default`. Sources: Snowflake course data, Canvas Courses, Populi catalog course references.
- Course Offering/Section — term-specific section. Fields: `course_offering_id`, `catalog_course_id`, `term_id`, `section_number`, `delivery_method`, `schedule`, `capacity`, `roster_visibility`, `start_date`, `end_date`, `location`, `primary_instructor_id`, `status`. Sources: Populi course offering, Snowflake course section data, Canvas Courses (enrollment_term_id).

Learning & Progress
- Enrollment — student-to-offering participation. Fields: `enrollment_id`, `student_id`, `course_offering_id`, `status`, `status_date`, `credits`, `grading_basis`, `pass_fail`, `final_grade`, `final_attendance`, `enrolled_by_id`, `enrollment_source`, `updated_at`. Sources: Populi enrollments, Canvas Courses enrollments, Snowflake course data.
- Assignment/Assessment — graded work. Fields: `assignment_id`, `course_offering_id`, `name`, `type`, `points_possible`, `weight_percent`, `due_at`, `lock_at`, `submission_types`, `grading_type`, `published_flag`. Sources: Canvas Assignment.
- Gradebook/Performance — grades and GPA. Fields: `course_offering_id`, `student_id`, `overall_grade`, `category_grades`, `term_gpa`, `cumulative_gpa`, `standing`, `credits_attempted`, `credits_earned`, `quality_points`. Sources: Canvas Course Data, Salesforce Personal Program Terms, Snowflake GPA fields.
- Program Plan (PPP) — student-specific plan. Fields: `program_plan_id`, `student_id`, `program_id`, `catalog_year`, `start_date`, `anticipated_grad_term_id`, `active_flag`, `major_ids`, `minor_ids`, `credits_required`, `credits_completed`, `credits_remaining`, `gpa_requirement_status`. Sources: Salesforce Personal_Program_Plans.
- Program Plan Term — term snapshot. Fields: `program_plan_term_id`, `program_plan_id`, `term_id`, `term_gpa`, `cumulative_gpa`, `academic_standing`. Sources: Salesforce Personal_Program_Terms.
- Planned Course Schedule — planned/attempted courses in plan. Fields: `planned_course_id`, `program_plan_id`, `term_id`, `catalog_course_id`, `status` (planned/waitlist/removed), `notes`. Sources: Salesforce Personal_Program_Plan_Course.
- Transfer/Equivalency — external to internal mapping. Fields: `equivalency_id`, `student_id`, `external_course`, `external_institution`, `internal_course_id`, `credit_type`, `credits_awarded`, `grade`, `applied_term_id`, `applied_on`. Sources: Salesforce Salesforce_Equivalency.
- Hold — registration/finance holds. Fields: `hold_id`, `student_id`, `category`, `status`, `start_date`, `end_date`, `reason`, `resolution`. Sources: Snowflake snowflake_student_holds, Salesforce Students hold flags.
- Student Hiatus/Leave — LOA/withdrawals. Fields: `hiatus_id`, `student_id`, `start_date`, `end_date`, `type`, `reason`, `last_attended_date`, `notification_date`. Sources: Salesforce Salesforce_StudentHiatus.

Engagement & Support
- Engagement/Activity — LMS activity. Fields: `engagement_id`, `student_id`, `source_system`, `event_type`, `timestamp`, `url`, `session_id`, `user_agent`, `device`, `interaction_seconds`, `cumulative_usage`. Sources: Canvas Page Views, Canvas Student Login Info, Snowflake cumulative LMS usage.
- Note/Tag/Intervention — advisor/faculty signals. Fields: `note_id`, `student_id`, `author_id`, `type` (note/tag/flag), `content`, `created_at`, `hidden_flag`. Sources: Populi student data notes/tags.
- Service Case/Request — support tickets/records changes. Fields: `case_id`, `student_id`, `contact_id`, `type`, `subject`, `status`, `priority`, `opened_at`, `closed_at`, `description`. Sources: Salesforce Salesforce_case.

Campus Life & Services
- Housing Assignment/Group — housing requests and assignments. Fields: `housing_group_id`, `term_id`, `facility_id`, `group_name`, `status`, `member_count`, `points`, `gender`, `request_type`, `duration`, `assigned_unit`. Sources: Salesforce Salesforce_HousingGroup.
- Meal Plan Assignment — meal plans by term. Fields: `meal_plan_assignment_id`, `student_id`, `meal_plan_id`, `start_date`, `end_date`, `status`, `facility_assignment_id`, `status_date`. Sources: Salesforce Salesforce_Mealplan.
- Extracurricular Participation — activities/clubs. Fields: `extracurricular_id`, `student_id`, `activity_type`, `organization_id`, `role`, `hours_week`, `hours_month`, `participate_in_college`, `description`, `start_date`, `end_date`. Sources: Salesforce Salesforce_Extracurricular, Salesforce Salesforce_Club.
- Athletics Team Membership — athletic rosters. Fields: `team_membership_id`, `student_id`, `team_id`, `season`, `role`, `position`, `status`, `deposit_paid`, `created_date`. Sources: Salesforce Salesforce_Student_Athlete.
- Application (Admissions) — application records. Fields: `application_id`, `contact_id`, `student_type`, `attending_term_id`, `application_type_id`, `status`, `submitted_date`, `sections_completed`, `admission_sub_status`. Sources: Salesforce Salesforce_CollegeApp.
- Test Score — standardized/language tests. Fields: `test_score_id`, `student_id`, `test_type`, `test_date`, `composite_score`, `section_scores`, `source`, `status`, `official_flag`. Sources: Salesforce Salesforce_Testscores.

Finance & Advancement
- Financial Account/Invoice — billing and aid. Fields: `invoice_id`, `student_id`, `term_id`, `billing_start_date`, `billing_end_date`, `total_charges`, `total_credits`, `balance`, `tuition`, `housing`, `meal_plan`, `fees`, `financial_aid`, `payment_due_date`, `registered_units`, `status`. Sources: Salesforce Salesforce_Invoices.
- Donor/Alumni Engagement — giving records. Fields: `donor_id`, `account_id`, `contact_id`, `address`, `giving_rollups`, `last_gift_date`, `donor_type`, `cfy_giving`, `lfy_giving`. Sources: Salesforce Salesforce_Donor.

Additional tables identified
- Student Organization/Club — club/organization entity. Fields: `club_id`, `name`, `status`, `club_type`, `mission_statement`, `president_id`, `advisor_id`, `budget`, `meeting_schedule`, `social_media_links`. Sources: Salesforce_Salesforce_Club.json.
- Geodemographic Context — postal/geo indicators. Fields: `geo_context_id`, `postal_code`, `latitude`, `longitude`, `poverty_rate`, `unemployment_rate`, `median_household_income`, `broadband_down_mbps`, `broadband_up_mbps`, `drug_death_rate`, `demographic_percentages`, `recreation_facilities_per_capita`. Sources: Snowflake snowflake_course_data.json (postal code indicator fields).

AI agent coverage wishlist (not yet in source data)
- Library — `library_item_id`, `title`, `format`, `call_number`, `subjects`, `isbn`, `publisher`, `pub_year`, `availability`, `location`, `hold_queue_count`, `loan_policy`, `digital_link`.
- Library Circulation/Transactions — `transaction_id`, `patron_id`, `item_id`, `checkout_at`, `due_at`, `return_at`, `renewals`, `fines_assessed`, `fines_paid`, `lost_flag`, `overdue_flag`.
- Study Space Reservations — `booking_id`, `patron_id`, `space_id`, `start_at`, `end_at`, `attended_flag`, `no_show_flag`, `purpose`, `participants_count`.
- Tutoring/Academic Support — `session_id`, `student_id`, `tutor_id`, `subject`, `course_offering_id`, `scheduled_at`, `attendance_status`, `notes`, `referral_source`, `delivery_mode`.
- Accessibility/Accommodations — `plan_id`, `student_id`, `accommodation_type`, `effective_from`, `effective_to`, `approvals`, `notes`, `status`, `review_date`, `documentation_on_file`.
- Conduct/Compliance — `case_id`, `student_id`, `category`, `opened_at`, `status`, `allegation`, `findings`, `outcome`, `sanctions`, `closed_at`, `appeal_status`.
- Health/Counseling — `visit_id`, `student_id`, `visit_type`, `provider_id`, `date`, `outcome`, `referrals`, `follow_up_at`, `triage_level` (store de-identified/aggregated where required).
- Campus Safety/Access — `access_event_id`, `person_id`, `door_id`, `timestamp`, `result`, `incident_flag`; `incident_id`, `type`, `location`, `reported_at`, `status`, `resolution`.
- Parking/Transportation — `permit_id`, `person_id`, `vehicle_info`, `valid_term`, `zone`, `violations_count`, `violations_detail`, `shuttle_route`, `ride_timestamp`.
- IT Identity/Helpdesk — `account_id`, `provisioned_at`, `deprovisioned_at`, `mfa_status`, `license_sets`; `ticket_id`, `requester_id`, `category`, `priority`, `status`, `opened_at`, `resolved_at`, `sla_breached_flag`.
- Classroom/Space Inventory — `space_id`, `building`, `room`, `capacity`, `features` (AV, accessibility), `scheduling_policy`, `utilization_rate`.
- Event Scheduling/Attendance — `event_id`, `host_org_id`, `space_id`, `start_at`, `end_at`, `rsvp_count`, `checkins`, `attendance_count`, `event_type`.
- Course Evaluations/Surveys — `evaluation_id`, `course_offering_id`, `student_id`, `submitted_at`, `scores`, `comments`, `response_status`.
- Career/Experiential — `placement_id`, `student_id`, `employer_id`, `role`, `start_date`, `end_date`, `status`, `compensation`, `outcome`, `career_appointment_id`, `topic`, `advisor_id`, `industry`.
- Research/IRB — `protocol_id`, `pi_id`, `status`, `submitted_at`, `approved_at`, `renewal_due_at`; `grant_id`, `sponsor`, `amount`, `period`, `effort_commitments`, `compliance_training_status`.
- Purchasing/Finance Ops — `po_id`, `vendor_id`, `cost_center`, `amount`, `status`, `created_at`, `received_at`; `expense_report_id`, `employee_id`, `total`, `approval_status`, `reimbursement_date`.
- HR/Workforce — `employee_id`, `position_id`, `job_family`, `hire_date`, `term_date`, `fte`, `pay_frequency`, `benefits_elections`, `time_off_balances`, `supervisor_id`, `union_code`.
- Marketing/Enrollment Funnel — `lead_id`, `channel`, `campaign_id`, `status`, `touchpoints`, `conversion_date`; `campus_visit_id`, `attendee_id`, `visit_date`, `event_interest_tags`.
- Communications/Consent — `communication_id`, `recipient_id`, `channel`, `sent_at`, `delivered_flag`, `opened_flag`, `clicked_flag`; `consent_id`, `consent_type`, `granted_at`, `revoked_at`, `pronouns`, `preferred_name`.
- Athletics Performance — `game_id`, `team_id`, `opponent`, `date`, `result`, `player_stats`, `minutes_played`, `injury_status`; `eligibility_check_id`, `student_id`, `term_id`, `status`, `last_check_at`.
- Facilities/Maintenance — `work_order_id`, `asset_id`, `location`, `issue_type`, `priority`, `opened_at`, `closed_at`, `labor_hours`, `parts_cost`, `requester_id`.
- Utilities/Sustainability — `meter_id`, `building_id`, `reading_at`, `kwh`, `water_usage`, `gas_usage`, `benchmark_scores`, `emissions_estimate`.
- Alumni/Advancement Events — `adv_event_id`, `type`, `date`, `location`, `invitees`, `attendees`, `gifts_attributed`, `engagement_score`.
- Surveys/Feedback — `survey_id`, `population`, `launch_at`, `close_at`, `response_count`, `scores`, `themes`, `response_rate`.
