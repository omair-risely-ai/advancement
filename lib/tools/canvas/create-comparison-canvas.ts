import { tool, generateId, UIMessageStreamWriter } from "ai";
import { z } from "zod";
import type { MyUiMessage, ComparisonCanvasData } from "@/lib/types";

/**
 * Schema for dimension values
 */
const dimensionValueSchema = z.object({
  dimensionId: z.string().describe("ID of the dimension this value belongs to"),
  value: z.union([z.string(), z.number()]).describe("The value for this dimension"),
  sentiment: z
    .enum(["positive", "negative", "neutral", "warning"])
    .describe("Sentiment indicator for visual highlighting"),
});

/**
 * Schema for comparison options
 */
const comparisonOptionSchema = z.object({
  id: z.string().describe("Unique identifier for this option"),
  label: z.string().describe("Display label for this option (e.g., major name, scenario name)"),
  subtitle: z.string().optional().describe("Optional subtitle or additional context"),
  values: z
    .array(dimensionValueSchema)
    .describe("Values for each dimension in this option"),
});

/**
 * Schema for comparison dimensions
 */
const comparisonDimensionSchema = z.object({
  id: z.string().describe("Unique identifier for this dimension"),
  label: z.string().describe("Display label for this dimension"),
  type: z
    .enum(["text", "number", "date", "currency", "percentage"])
    .describe("Type of value for formatting"),
  comparator: z
    .enum(["lower_better", "higher_better", "neutral"])
    .describe("How to compare values (for highlighting best option)"),
});

/**
 * Create the createComparisonCanvas tool for use in API routes
 */
export function createComparisonCanvasTool(writer: UIMessageStreamWriter<MyUiMessage>) {
  return tool({
    name: "createComparisonCanvas",
    description: [
      "Create an interactive side-by-side comparison canvas for majors, recovery scenarios, or options.",
      "",
      "Use this tool when:",
      "- Comparing 2-6 majors for a student considering a major change",
      "- Analyzing recovery scenarios for graduation risk (summer courses, overload, delay)",
      "- Any situation requiring structured option comparison",
      "",
      "The canvas allows users to:",
      "- View options side-by-side across multiple dimensions",
      "- See highlighted best/worst values per dimension",
      "- Select their preferred option",
      "- Export the comparison to markdown",
    ].join("\n"),
    inputSchema: z.object({
      title: z.string().describe("Title for the comparison (e.g., 'Major Comparison for Sarah Martinez')"),
      entityType: z
        .enum(["student", "major", "scenario"])
        .describe("Type of entity being compared"),
      entityId: z.string().describe("ID of the entity (student ID if student-related)"),
      entityName: z.string().describe("Display name of the entity"),
      options: z
        .array(comparisonOptionSchema)
        .min(2)
        .max(6)
        .describe("Options to compare (2-6 options)"),
      dimensions: z
        .array(comparisonDimensionSchema)
        .min(1)
        .describe("Dimensions to compare across (at least 1)"),
      recommendedOptionId: z
        .string()
        .optional()
        .describe("ID of the recommended option (if AI has a recommendation)"),
    }),
    execute: async (input) => {
      const canvasId = generateId();

      // Write processing state immediately so user sees feedback
      writer.write({
        type: "data-createCanvas",
        id: canvasId,
        data: {
          status: "processing",
          canvasType: "comparison",
          title: input.title,
          data: undefined,
        },
      });

      // Build the canvas data structure
      const canvasData: ComparisonCanvasData = {
        id: canvasId,
        title: input.title,
        entityType: input.entityType,
        entityId: input.entityId,
        entityName: input.entityName,
        options: input.options,
        dimensions: input.dimensions,
        recommendedOptionId: input.recommendedOptionId,
        selectedOptionId: undefined,
      };

      // Write the canvas to the stream with ready status
      writer.write({
        type: "data-createCanvas",
        id: canvasId,
        data: {
          status: "ready",
          canvasType: "comparison",
          title: input.title,
          data: canvasData,
        },
      });

      // Return summary for the AI to reference
      const optionLabels = input.options.map((o) => o.label).join(", ");
      const recommendedLabel = input.recommendedOptionId
        ? input.options.find((o) => o.id === input.recommendedOptionId)?.label
        : null;

      return `Created comparison canvas "${input.title}" comparing ${input.options.length} options: ${optionLabels}. ${
        recommendedLabel ? `Recommended: ${recommendedLabel}.` : ""
      } The canvas is now available for the user to view and interact with.`;
    },
  });
}

/**
 * Helper to create standard major comparison dimensions
 */
export function createMajorComparisonDimensions(): z.infer<typeof comparisonDimensionSchema>[] {
  return [
    {
      id: "credits-remaining",
      label: "Credits Remaining",
      type: "number",
      comparator: "lower_better",
    },
    {
      id: "additional-semesters",
      label: "Additional Semesters",
      type: "number",
      comparator: "lower_better",
    },
    {
      id: "career-outlook",
      label: "Career Outlook",
      type: "text",
      comparator: "neutral",
    },
    {
      id: "avg-salary",
      label: "Average Starting Salary",
      type: "currency",
      comparator: "higher_better",
    },
    {
      id: "course-overlap",
      label: "Course Overlap %",
      type: "percentage",
      comparator: "higher_better",
    },
    {
      id: "gpa-fit",
      label: "GPA Fit",
      type: "text",
      comparator: "neutral",
    },
  ];
}

/**
 * Helper to create standard recovery scenario dimensions
 */
export function createRecoveryScenarioDimensions(): z.infer<typeof comparisonDimensionSchema>[] {
  return [
    {
      id: "graduation-date",
      label: "Graduation Date",
      type: "date",
      comparator: "lower_better",
    },
    {
      id: "credits-per-semester",
      label: "Credits per Semester",
      type: "number",
      comparator: "neutral",
    },
    {
      id: "summer-courses",
      label: "Summer Courses Required",
      type: "number",
      comparator: "lower_better",
    },
    {
      id: "additional-cost",
      label: "Additional Cost",
      type: "currency",
      comparator: "lower_better",
    },
    {
      id: "workload",
      label: "Workload Level",
      type: "text",
      comparator: "neutral",
    },
    {
      id: "feasibility",
      label: "Feasibility Score",
      type: "percentage",
      comparator: "higher_better",
    },
  ];
}
