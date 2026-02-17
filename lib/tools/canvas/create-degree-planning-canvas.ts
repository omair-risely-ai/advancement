import { tool, generateId, UIMessageStreamWriter } from "ai";
import { z } from "zod";
import type { MyUiMessage, DegreePlanningCanvasData } from "@/lib/types";

/**
 * Schema for planned courses
 */
const plannedCourseSchema = z.object({
  id: z.string().describe("Unique identifier for this course instance"),
  code: z.string().describe("Course code (e.g., 'CS 101')"),
  name: z.string().describe("Course name"),
  credits: z.number().describe("Number of credits"),
  satisfies: z
    .array(z.string())
    .describe("Requirements this course satisfies (e.g., 'Core', 'Major')"),
  prerequisitesMet: z
    .boolean()
    .describe("Whether prerequisites are met for this course"),
  isRequired: z.boolean().describe("Whether this course is required for the major"),
});

/**
 * Schema for semesters
 */
const planSemesterSchema = z.object({
  id: z.string().describe("Unique identifier for this semester"),
  term: z.enum(["Fall", "Spring", "Summer"]).describe("Academic term"),
  year: z.number().describe("Academic year"),
  status: z
    .enum(["completed", "in_progress", "planned"])
    .describe("Status of this semester"),
  courses: z.array(plannedCourseSchema).describe("Courses in this semester"),
  totalCredits: z.number().describe("Total credits for this semester"),
});

/**
 * Schema for available courses
 */
const availableCourseSchema = z.object({
  id: z.string().describe("Unique identifier for this course"),
  code: z.string().describe("Course code"),
  name: z.string().describe("Course name"),
  credits: z.number().describe("Number of credits"),
  satisfies: z.array(z.string()).describe("Requirements this course satisfies"),
  prerequisites: z.array(z.string()).describe("Prerequisite course codes"),
  availableTerms: z
    .array(z.enum(["Fall", "Spring", "Summer"]))
    .describe("Terms when this course is offered"),
});

/**
 * Create the createDegreePlanningCanvas tool for use in API routes
 */
export function createDegreePlanningCanvasTool(writer: UIMessageStreamWriter<MyUiMessage>) {
  return tool({
    name: "createDegreePlanningCanvas",
    description: [
      "Create an interactive degree planning canvas for semester-by-semester course planning.",
      "",
      "Use this tool when:",
      "- Helping a student plan their remaining semesters",
      "- Creating or modifying a multi-semester degree plan",
      "- Visualizing course sequences and graduation timeline",
      "- Analyzing credit distribution across semesters",
      "",
      "The canvas displays:",
      "- Student info with major and target graduation",
      "- Credit progress bar (completed/remaining)",
      "- Semester columns showing planned courses",
      "- Course cards with credits, requirements satisfied",
      "- Prerequisite warnings for courses with unmet prereqs",
      "- Available courses sidebar for adding to plan",
    ].join("\n"),
    inputSchema: z.object({
      student: z.object({
        id: z.string().describe("Student ID"),
        name: z.string().describe("Student full name"),
        major: z.string().describe("Student's declared major"),
      }),
      targetGraduation: z.string().describe("Target graduation date (ISO string, e.g., '2026-05-15')"),
      semesters: z
        .array(planSemesterSchema)
        .min(1)
        .describe("List of semesters in the plan (at least 1)"),
      availableCourses: z
        .array(availableCourseSchema)
        .optional()
        .default([])
        .describe("Optional list of courses available to add to the plan"),
      totalCredits: z.number().describe("Total credits required for degree"),
      completedCredits: z.number().describe("Credits already completed"),
    }),
    execute: async (input) => {
      const canvasId = generateId();

      // Write processing state immediately so user sees feedback
      writer.write({
        type: "data-createCanvas",
        id: canvasId,
        data: {
          status: "processing",
          canvasType: "degree-planning",
          title: `Degree Plan: ${input.student.name}`,
          data: undefined,
        },
      });

      // Calculate remaining credits
      const plannedCredits = input.semesters
        .filter((s) => s.status === "planned")
        .reduce((acc, s) => acc + s.totalCredits, 0);

      const inProgressCredits = input.semesters
        .filter((s) => s.status === "in_progress")
        .reduce((acc, s) => acc + s.totalCredits, 0);

      const remainingCredits = input.totalCredits - input.completedCredits - inProgressCredits - plannedCredits;

      // Build the canvas data structure
      const canvasData: DegreePlanningCanvasData = {
        id: canvasId,
        student: input.student,
        targetGraduation: input.targetGraduation,
        semesters: input.semesters,
        availableCourses: input.availableCourses || [],
        totalCredits: input.totalCredits,
        completedCredits: input.completedCredits,
        remainingCredits: Math.max(0, remainingCredits),
      };

      // Write the canvas to the stream with ready status
      writer.write({
        type: "data-createCanvas",
        id: canvasId,
        data: {
          status: "ready",
          canvasType: "degree-planning",
          title: `Degree Plan: ${input.student.name}`,
          data: canvasData,
        },
      });

      // Generate summary for AI
      const completedSemesters = input.semesters.filter((s) => s.status === "completed").length;
      const plannedSemesters = input.semesters.filter((s) => s.status === "planned").length;
      const totalCourses = input.semesters.reduce((acc, s) => acc + s.courses.length, 0);
      const progressPercent = Math.round((input.completedCredits / input.totalCredits) * 100);

      const targetDate = new Date(input.targetGraduation).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      });

      let summary = `Created degree planning canvas for ${input.student.name} (${input.student.major}).`;
      summary += ` Target graduation: ${targetDate}.`;
      summary += ` Progress: ${progressPercent}% (${input.completedCredits}/${input.totalCredits} credits).`;
      summary += ` Plan includes ${input.semesters.length} semester${input.semesters.length !== 1 ? "s" : ""}: ${completedSemesters} completed, ${plannedSemesters} planned.`;
      summary += ` ${totalCourses} total courses mapped.`;

      if (remainingCredits > 0) {
        summary += ` ${remainingCredits} credits still need to be planned.`;
      }

      summary += " The canvas is now available for the user to view and interact with.";

      return summary;
    },
  });
}

/**
 * Helper to generate a semester ID
 */
export function generateSemesterId(): string {
  return `sem-${generateId()}`;
}

/**
 * Helper to generate a course ID
 */
export function generateCourseId(): string {
  return `course-${generateId()}`;
}

/**
 * Helper to create a sample degree plan
 */
export function createSampleDegreePlan(
  student: { id: string; name: string; major: string },
  startYear: number = new Date().getFullYear()
): Partial<{
  student: { id: string; name: string; major: string };
  targetGraduation: string;
  semesters: Array<{
    id: string;
    term: "Fall" | "Spring" | "Summer";
    year: number;
    status: "completed" | "in_progress" | "planned";
    courses: Array<{
      id: string;
      code: string;
      name: string;
      credits: number;
      satisfies: string[];
      prerequisitesMet: boolean;
      isRequired: boolean;
    }>;
    totalCredits: number;
  }>;
  totalCredits: number;
  completedCredits: number;
}> {
  return {
    student,
    targetGraduation: new Date(startYear + 4, 4, 15).toISOString(),
    semesters: [
      {
        id: generateSemesterId(),
        term: "Fall",
        year: startYear,
        status: "completed",
        courses: [
          {
            id: generateCourseId(),
            code: "ENGL 101",
            name: "English Composition I",
            credits: 3,
            satisfies: ["Core", "Writing"],
            prerequisitesMet: true,
            isRequired: true,
          },
          {
            id: generateCourseId(),
            code: "MATH 151",
            name: "Calculus I",
            credits: 4,
            satisfies: ["Core", "Quantitative"],
            prerequisitesMet: true,
            isRequired: true,
          },
        ],
        totalCredits: 7,
      },
      {
        id: generateSemesterId(),
        term: "Spring",
        year: startYear + 1,
        status: "in_progress",
        courses: [
          {
            id: generateCourseId(),
            code: "ENGL 102",
            name: "English Composition II",
            credits: 3,
            satisfies: ["Core", "Writing"],
            prerequisitesMet: true,
            isRequired: true,
          },
        ],
        totalCredits: 3,
      },
    ],
    totalCredits: 120,
    completedCredits: 7,
  };
}
