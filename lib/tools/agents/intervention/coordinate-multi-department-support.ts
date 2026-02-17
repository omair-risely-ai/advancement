import { tool } from "ai";
import { z } from "zod";
import type { MultiDepartmentPlan, StaffReference } from "../../types";
import { mockStudents, mockAdvisors } from "@/lib/mock-data";

export async function coordinateMultiDepartmentSupport(
  student_id: string,
  departments: Array<'academic' | 'financial' | 'counseling' | 'accessibility' | 'career' | 'housing'>,
  coordinator_id: string
): Promise<MultiDepartmentPlan | null> {
  try {
    const student = mockStudents.find(s => s.student_id === student_id);
    const coordinator = mockAdvisors.find(a => a.faculty_id === coordinator_id);

    if (!student || !coordinator) return null;

    const case_id = `MDP-${student_id}-${Date.now()}`;
    const currentDate = new Date();

    // Create coordinated plan with actions for each department
    const coordinated_plan: MultiDepartmentPlan['coordinated_plan'] = [];

    departments.forEach((dept, index) => {
      const actionDate = new Date(currentDate);
      actionDate.setDate(actionDate.getDate() + (index * 2)); // Stagger actions by 2 days

      let action = '';
      let departmentName = '';
      let ownerName = '';

      switch (dept) {
        case 'academic':
          departmentName = 'Academic Advising';
          action = 'Review course performance, create academic recovery plan, connect with tutoring';
          ownerName = 'Academic Advisor';
          break;
        case 'financial':
          departmentName = 'Financial Aid';
          action = 'Review financial aid status, discuss payment options, check emergency aid eligibility';
          ownerName = 'Financial Aid Counselor';
          break;
        case 'counseling':
          departmentName = 'Counseling Services';
          action = 'Provide mental health assessment, offer counseling sessions, discuss coping strategies';
          ownerName = 'Licensed Counselor';
          break;
        case 'accessibility':
          departmentName = 'Accessibility Services';
          action = 'Evaluate accommodation needs, set up support plan, coordinate with faculty';
          ownerName = 'Accessibility Specialist';
          break;
        case 'career':
          departmentName = 'Career Services';
          action = 'Career counseling, resume review, internship/job search support';
          ownerName = 'Career Counselor';
          break;
        case 'housing':
          departmentName = 'Residence Life';
          action = 'Assess housing situation, address roommate concerns, connect with resources';
          ownerName = 'Residence Life Coordinator';
          break;
      }

      const owner: StaffReference = {
        staff_id: `STAFF-${dept.toUpperCase()}`,
        name: ownerName,
        email: `${dept}@university.edu`,
        role: ownerName,
      };

      coordinated_plan.push({
        department: departmentName,
        action,
        timeline: `By ${actionDate.toISOString().split('T')[0]}`,
        owner,
        status: 'pending',
      });
    });

    // Set next review date (2 weeks out to allow all departments to engage)
    const reviewDate = new Date(currentDate);
    reviewDate.setDate(reviewDate.getDate() + 14);

    const plan: MultiDepartmentPlan = {
      student_id,
      case_id,
      departments_involved: departments.map(d => d.charAt(0).toUpperCase() + d.slice(1)),
      coordinated_plan,
      next_review_date: reviewDate.toISOString(),
      coordination_notes: `Multi-department support plan coordinated by ${coordinator.name_first} ${coordinator.name_last}. Student requires comprehensive support across ${departments.length} areas. All departments will engage student within next 2 weeks, with staggered outreach to avoid overwhelming student.`,
    };

    console.log(`Multi-department plan created: ${case_id}`);
    return plan;
  } catch (error) {
    console.error("Error coordinating multi-department support:", error);
    return null;
  }
}

export const coordinateMultiDepartmentSupportTool = tool({
  description: `Coordinates comprehensive support plan involving multiple departments.
  Use this when student needs help from 2+ areas simultaneously (e.g., academic + financial + counseling).

  Creates coordinated plan that:
  - Identifies specific actions for each department
  - Staggers outreach to avoid overwhelming student
  - Assigns department owners
  - Schedules coordination review
  - Ensures all departments are aware of each other's involvement

  Prevents duplicate outreach and ensures holistic support.`,
  inputSchema: z.object({
    student_id: z.string().describe("The student's unique identifier"),
    departments: z.array(
      z.enum(['academic', 'financial', 'counseling', 'accessibility', 'career', 'housing'])
    ).describe("Departments that need to be involved in coordinated support"),
    coordinator_id: z.string().describe("Staff member coordinating the multi-department plan (usually primary advisor)"),
  }),
  execute: async ({ student_id, departments, coordinator_id }) => {
    if (departments.length < 2) {
      return {
        success: false,
        error: "Multi-department coordination requires at least 2 departments. For single department, use standard referral.",
      };
    }

    const plan = await coordinateMultiDepartmentSupport(student_id, departments, coordinator_id);

    if (!plan) {
      return { success: false, error: "Failed to create coordination plan" };
    }

    return {
      success: true,
      case_id: plan.case_id,
      departments_count: plan.departments_involved.length,
      next_review_date: plan.next_review_date.split('T')[0],
      message: `Coordinated support plan created involving ${plan.departments_involved.join(', ')}. Review scheduled for ${plan.next_review_date.split('T')[0]}.`,
      plan,
    };
  },
});
