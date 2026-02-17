/**
 * Degree Plan Builder Tools
 *
 * A set of composable builder tools that replace the monolithic createDegreePlanningCanvas
 * with simpler, atomic operations. This allows the AI to build degree plans step-by-step
 * without constructing complex nested JSON in a single call.
 *
 * Flow:
 *   initializeDegreePlan(student_id) → plan_id
 *   addSemesterToPlan(plan_id, term, year, status) → semester_id
 *   addCoursesToSemester(plan_id, semester_id, courses[]) → confirmation
 *   finalizeDegreePlan(plan_id) → renders canvas
 */

import { tool, generateId, UIMessageStreamWriter } from "ai";
import { z } from "zod";
import type { MyUiMessage, DegreePlanningCanvasData } from "@/lib/types";
import { mockStudents } from "@/lib/mock-data/students";
import { getCourseCatalog } from "@/lib/tools/agents/graduation-risk/get-course-catalog";

// ============================================================================
// Types
// ============================================================================

interface DegreePlanDraft {
  id: string;
  student: { id: string; name: string; major: string };
  targetGraduation: string;
  semesters: Map<string, SemesterDraft>;
  totalCredits: number;
  completedCredits: number;
  createdAt: Date;
}

interface SemesterDraft {
  id: string;
  term: "Fall" | "Spring" | "Summer";
  year: number;
  status: "completed" | "in_progress" | "planned";
  courses: CourseDraft[];
}

interface CourseDraft {
  id: string;
  code: string;
  name: string;
  credits: number;
  satisfies: string[];
  prerequisitesMet: boolean;
  isRequired: boolean;
}

// ============================================================================
// In-Memory Plan Store
// ============================================================================

const planStore = new Map<string, DegreePlanDraft>();

// Clean up old plans after 30 minutes
const PLAN_TTL_MS = 30 * 60 * 1000;

function cleanupOldPlans() {
  const now = Date.now();
  for (const [planId, plan] of planStore.entries()) {
    if (now - plan.createdAt.getTime() > PLAN_TTL_MS) {
      planStore.delete(planId);
    }
  }
}

// ============================================================================
// Helper Functions
// ============================================================================

function getStudentById(studentId: string) {
  return mockStudents.find(s => s.student_id === studentId);
}

function getMajorName(majorId: string): string {
  // Map major IDs to display names
  const majorNames: Record<string, string> = {
    "MAJ001": "Computer Science",
    "MAJ002": "Business Administration",
    "MAJ003": "Psychology",
    "MAJ004": "Biology",
    "MAJ005": "Engineering",
  };
  return majorNames[majorId] || majorId;
}

// ============================================================================
// Tool 1: Initialize Degree Plan
// ============================================================================

export function initializeDegreePlanTool(writer: UIMessageStreamWriter<MyUiMessage>) {
  return tool({
    description: [
      "Start building a degree plan for a student.",
      "This creates a new plan draft and returns a plan_id to use with other builder tools.",
      "",
      "Use this as the first step when creating a degree planning canvas.",
      "After calling this, use addSemesterToPlan to add semesters.",
    ].join("\n"),
    inputSchema: z.object({
      student_id: z.string().describe("Student ID (e.g., 'STU001')"),
      target_graduation: z.string().optional().describe("Target graduation term (e.g., 'Spring 2028')"),
    }),
    execute: async (input) => {
      // Cleanup old plans first
      cleanupOldPlans();

      const student = getStudentById(input.student_id);
      if (!student) {
        return {
          success: false,
          error: `Student ${input.student_id} not found`,
        };
      }

      const planId = `plan-${generateId()}`;
      const targetGraduation = input.target_graduation || student.anticipated_grad_term || "Spring 2028";

      const plan: DegreePlanDraft = {
        id: planId,
        student: {
          id: student.student_id,
          name: `${student.name_first} ${student.name_last}`,
          major: getMajorName(student.primary_major_id),
        },
        targetGraduation,
        semesters: new Map(),
        totalCredits: 120, // Standard degree requirement
        completedCredits: student.credits_completed,
        createdAt: new Date(),
      };

      planStore.set(planId, plan);

      return {
        success: true,
        plan_id: planId,
        student_name: plan.student.name,
        major: plan.student.major,
        target_graduation: plan.targetGraduation,
        credits_completed: plan.completedCredits,
        credits_remaining: plan.totalCredits - plan.completedCredits,
        message: `Degree plan initialized for ${plan.student.name}. Use addSemesterToPlan to add semesters.`,
      };
    },
  });
}

// ============================================================================
// Tool 2: Add Semester to Plan
// ============================================================================

export function addSemesterToPlanTool(writer: UIMessageStreamWriter<MyUiMessage>) {
  return tool({
    description: [
      "Add a semester to a degree plan being built.",
      "Returns a semester_id to use when adding courses.",
      "",
      "Call this after initializeDegreePlan for each semester you want to add.",
      "Then use addCoursesToSemester to add courses to the semester.",
    ].join("\n"),
    inputSchema: z.object({
      plan_id: z.string().describe("Plan ID from initializeDegreePlan"),
      term: z.enum(["Fall", "Spring", "Summer"]).describe("Academic term"),
      year: z.number().describe("Year (e.g., 2024)"),
      status: z.enum(["completed", "in_progress", "planned"]).describe("Semester status"),
    }),
    execute: async (input) => {
      const plan = planStore.get(input.plan_id);
      if (!plan) {
        return {
          success: false,
          error: `Plan ${input.plan_id} not found. Please call initializeDegreePlan first.`,
        };
      }

      const semesterId = `sem-${generateId()}`;
      const semester: SemesterDraft = {
        id: semesterId,
        term: input.term,
        year: input.year,
        status: input.status,
        courses: [],
      };

      plan.semesters.set(semesterId, semester);

      return {
        success: true,
        semester_id: semesterId,
        term: input.term,
        year: input.year,
        status: input.status,
        semesters_count: plan.semesters.size,
        message: `${input.term} ${input.year} semester added. Use addCoursesToSemester to add courses.`,
      };
    },
  });
}

// ============================================================================
// Tool 3: Add Courses to Semester
// ============================================================================

export function addCoursesToSemesterTool(writer: UIMessageStreamWriter<MyUiMessage>) {
  return tool({
    description: [
      "Add courses to a semester in the degree plan.",
      "Course names and credits are auto-looked up from the catalog if not provided.",
      "",
      "Call this after addSemesterToPlan to populate the semester with courses.",
      "When done adding all semesters and courses, call finalizeDegreePlan.",
    ].join("\n"),
    inputSchema: z.object({
      plan_id: z.string().describe("Plan ID from initializeDegreePlan"),
      semester_id: z.string().describe("Semester ID from addSemesterToPlan"),
      courses: z.array(z.object({
        code: z.string().describe("Course code (e.g., 'CS-101', 'ENG-101')"),
        name: z.string().optional().describe("Course name (auto-lookup if not provided)"),
        credits: z.number().optional().describe("Credits (auto-lookup if not provided, defaults to 3)"),
        satisfies: z.array(z.string()).optional().describe("Requirements satisfied (e.g., ['Core', 'Major'])"),
        is_required: z.boolean().optional().describe("Whether course is required (default true)"),
      })).describe("Courses to add to the semester"),
    }),
    execute: async (input) => {
      const plan = planStore.get(input.plan_id);
      if (!plan) {
        return {
          success: false,
          error: `Plan ${input.plan_id} not found. Please call initializeDegreePlan first.`,
        };
      }

      const semester = plan.semesters.get(input.semester_id);
      if (!semester) {
        return {
          success: false,
          error: `Semester ${input.semester_id} not found. Please call addSemesterToPlan first.`,
        };
      }

      // Fetch course catalog for auto-lookup
      const catalog = await getCourseCatalog();

      const addedCourses: string[] = [];
      let addedCredits = 0;

      for (const courseInput of input.courses) {
        // Try to find course in catalog for auto-fill
        const catalogEntry = catalog.find(c =>
          c.course_code.toLowerCase() === courseInput.code.toLowerCase() ||
          c.course_code.replace("-", "").toLowerCase() === courseInput.code.replace("-", "").toLowerCase()
        );

        const course: CourseDraft = {
          id: `course-${generateId()}`,
          code: courseInput.code,
          name: courseInput.name || catalogEntry?.course_name || courseInput.code,
          credits: courseInput.credits ?? catalogEntry?.credits ?? 3,
          satisfies: courseInput.satisfies || ["Major"],
          prerequisitesMet: true, // Assume met for simplicity
          isRequired: courseInput.is_required ?? true,
        };

        semester.courses.push(course);
        addedCourses.push(course.code);
        addedCredits += course.credits;
      }

      const totalSemesterCredits = semester.courses.reduce((sum, c) => sum + c.credits, 0);

      return {
        success: true,
        added_count: addedCourses.length,
        added_courses: addedCourses,
        semester_credits: totalSemesterCredits,
        message: `Added ${addedCourses.length} course(s) to ${semester.term} ${semester.year}. Semester now has ${totalSemesterCredits} credits.`,
      };
    },
  });
}

// ============================================================================
// Tool 4: Finalize Degree Plan
// ============================================================================

export function finalizeDegreePlanTool(writer: UIMessageStreamWriter<MyUiMessage>) {
  return tool({
    description: [
      "Finalize the degree plan and render the interactive canvas.",
      "This completes the plan building process and displays the canvas to the user.",
      "",
      "Call this after you've added all semesters and courses with the other builder tools.",
    ].join("\n"),
    inputSchema: z.object({
      plan_id: z.string().describe("Plan ID to finalize and render"),
    }),
    execute: async (input) => {
      const plan = planStore.get(input.plan_id);
      if (!plan) {
        return {
          success: false,
          error: `Plan ${input.plan_id} not found.`,
        };
      }

      // Convert semesters from Map to array
      const semesters = Array.from(plan.semesters.values())
        .sort((a, b) => {
          // Sort by year, then by term order
          if (a.year !== b.year) return a.year - b.year;
          const termOrder = { Spring: 0, Summer: 1, Fall: 2 };
          return termOrder[a.term] - termOrder[b.term];
        })
        .map(sem => ({
          id: sem.id,
          term: sem.term,
          year: sem.year,
          status: sem.status,
          courses: sem.courses,
          totalCredits: sem.courses.reduce((sum, c) => sum + c.credits, 0),
        }));

      const canvasId = generateId();

      // Calculate credit progress
      const plannedCredits = semesters
        .filter(s => s.status === "planned")
        .reduce((sum, s) => sum + s.totalCredits, 0);

      const inProgressCredits = semesters
        .filter(s => s.status === "in_progress")
        .reduce((sum, s) => sum + s.totalCredits, 0);

      const completedFromSemesters = semesters
        .filter(s => s.status === "completed")
        .reduce((sum, s) => sum + s.totalCredits, 0);

      // Use the higher of student's completed credits or computed from semesters
      const completedCredits = Math.max(plan.completedCredits, completedFromSemesters);
      const remainingCredits = Math.max(0, plan.totalCredits - completedCredits - inProgressCredits - plannedCredits);

      // Build canvas data
      const canvasData: DegreePlanningCanvasData = {
        id: canvasId,
        student: plan.student,
        targetGraduation: plan.targetGraduation,
        semesters,
        availableCourses: [], // Could be populated from catalog if needed
        totalCredits: plan.totalCredits,
        completedCredits,
        remainingCredits,
      };

      // Write processing state
      writer.write({
        type: "data-createCanvas",
        id: canvasId,
        data: {
          status: "processing",
          canvasType: "degree-planning",
          title: `Degree Plan: ${plan.student.name}`,
          data: undefined,
        },
      });

      // Write the canvas with ready status
      writer.write({
        type: "data-createCanvas",
        id: canvasId,
        data: {
          status: "ready",
          canvasType: "degree-planning",
          title: `Degree Plan: ${plan.student.name}`,
          data: canvasData,
        },
      });

      // Cleanup the plan from store
      planStore.delete(input.plan_id);

      // Generate summary
      const totalCourses = semesters.reduce((sum, s) => sum + s.courses.length, 0);
      const progressPercent = Math.round((completedCredits / plan.totalCredits) * 100);

      return {
        success: true,
        canvas_id: canvasId,
        summary: {
          student: plan.student.name,
          major: plan.student.major,
          target_graduation: plan.targetGraduation,
          semesters_count: semesters.length,
          total_courses: totalCourses,
          progress_percent: progressPercent,
          completed_credits: completedCredits,
          remaining_credits: remainingCredits,
        },
        message: `Degree planning canvas created for ${plan.student.name}. Shows ${semesters.length} semesters with ${totalCourses} courses. Progress: ${progressPercent}% (${completedCredits}/${plan.totalCredits} credits).`,
      };
    },
  });
}

// ============================================================================
// Export all builder tools
// ============================================================================

export function getDegreePlanBuilderTools(writer: UIMessageStreamWriter<MyUiMessage>) {
  return {
    initializeDegreePlan: initializeDegreePlanTool(writer),
    addSemesterToPlan: addSemesterToPlanTool(writer),
    addCoursesToSemester: addCoursesToSemesterTool(writer),
    finalizeDegreePlan: finalizeDegreePlanTool(writer),
  };
}
