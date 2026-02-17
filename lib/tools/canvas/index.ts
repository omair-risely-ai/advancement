/**
 * Canvas Tools
 *
 * Tools for creating interactive canvas elements in the chat interface.
 */

export {
  createComparisonCanvasTool,
  createMajorComparisonDimensions,
  createRecoveryScenarioDimensions,
} from "./create-comparison-canvas";

export {
  createInterventionCanvasTool,
  generateTouchpointId,
  generateEscalationId,
  createStandardRetentionTouchpoints,
} from "./create-intervention-canvas";

export {
  createScribeCanvasTool,
  generateTopicId,
  generateActionItemId,
  generateFollowUpId,
  createStandardAdvisingMeeting,
} from "./create-scribe-canvas";

export {
  createDegreePlanningCanvasTool,
  generateSemesterId,
  generateCourseId,
  createSampleDegreePlan,
} from "./create-degree-planning-canvas";

// Degree Plan Builder Tools (atomic, composable tools for building degree plans step-by-step)
export {
  initializeDegreePlanTool,
  addSemesterToPlanTool,
  addCoursesToSemesterTool,
  finalizeDegreePlanTool,
  getDegreePlanBuilderTools,
} from "./degree-plan-builder";
