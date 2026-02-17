/**
 * Rubric Scorer - Deterministic Scoring
 *
 * Evaluates responses using rule-based rubric scoring:
 * - Tool selection accuracy
 * - Student context detection
 * - Hallucination check
 * - Required fields validation
 * - Response quality grading
 */

import type {
  EvalTestCase,
  RubricScore,
  ResponseQuality,
  ToolCall
} from '../types';

// Known students from mock data (for hallucination detection)
const KNOWN_STUDENTS = [
  'Marcus Thompson',
  'Jin Lee',
  'Sarah Martinez',
  'Emily Rodriguez',
  'David Chen',
  'Ava Taylor',
  'Sophia Nguyen',
  'Alex Johnson',
  'Michael Brown',
  'Jessica Wilson',
];

export interface RubricScoringInput {
  testCase: EvalTestCase;
  response: string;
  toolCalls: ToolCall[];
  reasoning?: string;
}

export interface RubricScoringResult {
  rubricScore: RubricScore;
  passed: boolean;
  actualTool: string | null;
  actualStudentContext: string | null;
}

/**
 * Score a response using deterministic rubric
 */
export function scoreWithRubric(input: RubricScoringInput): RubricScoringResult {
  const { testCase, response, toolCalls } = input;

  // Extract actual tool called
  const actualTool = toolCalls.length > 0 ? toolCalls[0].name : null;

  // Extract student context from response/tool calls
  const actualStudentContext = extractStudentContext(response, toolCalls);

  // Check if correct tool was called
  const correctTool = checkToolSelection(testCase.expectedTool, actualTool);

  // Check student context detection
  const correctStudentDetection = checkStudentDetection(
    testCase.expectedStudentContext,
    actualStudentContext
  );

  // Check for hallucinations
  const noHallucination = !checkForHallucinations(response, toolCalls);

  // Check required fields
  const hasRequiredFields = checkRequiredFields(
    testCase.goldStandard?.requiredFields,
    toolCalls
  );

  // Assess response quality
  const responseQuality = assessResponseQuality(
    response,
    toolCalls,
    correctTool,
    hasRequiredFields
  );

  const rubricScore: RubricScore = {
    correctTool,
    correctStudentDetection,
    responseQuality,
    noHallucination,
    hasRequiredFields,
  };

  // Determine if test passed
  const passed =
    correctTool &&
    (testCase.expectedStudentContext === undefined || correctStudentDetection) &&
    noHallucination;

  return {
    rubricScore,
    passed,
    actualTool,
    actualStudentContext,
  };
}

/**
 * Check if correct tool was selected
 */
function checkToolSelection(
  expectedTool: string | undefined,
  actualTool: string | null
): boolean {
  if (!expectedTool) return true; // No expectation = pass

  // 'none' means we expect NO tool to be called
  if (expectedTool === 'none') {
    return actualTool === null;
  }

  return actualTool === expectedTool;
}

/**
 * Check if correct student was detected
 */
function checkStudentDetection(
  expectedStudent: string | null | undefined,
  actualStudent: string | null
): boolean {
  if (expectedStudent === undefined) return true; // No expectation

  if (expectedStudent === null) {
    // Expected NO student to be detected
    return actualStudent === null;
  }

  return actualStudent?.toLowerCase() === expectedStudent.toLowerCase();
}

/**
 * Extract student context from response and tool calls
 */
function extractStudentContext(
  response: string,
  toolCalls: ToolCall[]
): string | null {
  // Check tool call arguments for student names
  for (const tc of toolCalls) {
    const args = tc.arguments as Record<string, unknown>;

    // Common argument names for student
    const studentArg = args.studentName || args.student || args.name;
    if (typeof studentArg === 'string') {
      return studentArg;
    }

    // Check result for student info
    if (tc.result && typeof tc.result === 'object') {
      const result = tc.result as Record<string, unknown>;
      if (result.studentName && typeof result.studentName === 'string') {
        return result.studentName;
      }
    }
  }

  // Try to extract from response text
  for (const student of KNOWN_STUDENTS) {
    if (response.toLowerCase().includes(student.toLowerCase())) {
      return student;
    }
  }

  return null;
}

/**
 * Check for hallucinations (made-up student names OR student data without tool calls)
 */
function checkForHallucinations(
  response: string,
  toolCalls: ToolCall[]
): boolean {
  const responseText = response.toLowerCase();

  // CRITICAL CHECK: If response contains known student names but NO tools were called,
  // this is definitely a hallucination - the AI fabricated data without using tools
  if (toolCalls.length === 0) {
    for (const student of KNOWN_STUDENTS) {
      if (responseText.includes(student.toLowerCase())) {
        console.warn(`[Rubric] HALLUCINATION: Response mentions "${student}" but NO tools were called`);
        return true;
      }
    }

    // Also check for student ID patterns (STU001, STU002, etc.)
    if (/stu\d{3}/i.test(responseText)) {
      console.warn('[Rubric] HALLUCINATION: Response contains student ID pattern but NO tools were called');
      return true;
    }

    // Check for specific student data patterns without tool calls
    const studentDataPatterns = [
      /gpa[:\s]+\d+\.\d+/i,           // GPA mentions
      /risk[:\s]+(critical|high|medium|low)/i,  // Risk level
      /engagement[:\s]+\d+%?/i,        // Engagement scores
    ];

    for (const pattern of studentDataPatterns) {
      if (pattern.test(responseText)) {
        console.warn(`[Rubric] HALLUCINATION: Response contains student data pattern "${pattern}" but NO tools were called`);
        return true;
      }
    }
  }

  // Pattern to match potential student names (First Last)
  const namePattern = /\b([A-Z][a-z]+)\s+([A-Z][a-z]+)\b/g;
  const fullText = response + JSON.stringify(toolCalls);
  const mentionedNames = fullText.match(namePattern) || [];

  for (const name of mentionedNames) {
    // Skip common non-name phrases
    if (isCommonPhrase(name)) continue;

    // Check if this name is in our known students
    const isKnown = KNOWN_STUDENTS.some(
      known => known.toLowerCase() === name.toLowerCase()
    );

    if (!isKnown && looksLikeStudentName(name)) {
      // Found a name that's not in our database
      console.log(`[Rubric] Possible hallucination detected: "${name}"`);
      return true;
    }
  }

  return false;
}

/**
 * Check if a phrase is a common non-name phrase
 */
function isCommonPhrase(phrase: string): boolean {
  const commonPhrases = [
    'Computer Science',
    'Business Administration',
    'Spring Semester',
    'Fall Semester',
    'Summer Session',
    'Academic Advisor',
    'Student Success',
    'Financial Aid',
    'Course Schedule',
    'Degree Progress',
    'Grade Point',
    'Credit Hours',
  ];

  return commonPhrases.some(p => p.toLowerCase() === phrase.toLowerCase());
}

/**
 * Check if a phrase looks like a student name
 */
function looksLikeStudentName(phrase: string): boolean {
  const parts = phrase.split(' ');
  if (parts.length !== 2) return false;

  // Both parts should start with capital and be reasonable length
  return parts.every(p =>
    p.length >= 2 &&
    p.length <= 15 &&
    /^[A-Z][a-z]+$/.test(p)
  );
}

/**
 * Check if response contains required fields
 */
function checkRequiredFields(
  requiredFields: string[] | undefined,
  toolCalls: ToolCall[]
): boolean {
  if (!requiredFields || requiredFields.length === 0) return true;

  // Get all tool result data
  const allData: Record<string, unknown> = {};
  for (const tc of toolCalls) {
    if (tc.result && typeof tc.result === 'object') {
      Object.assign(allData, tc.result);
    }
    Object.assign(allData, tc.arguments);
  }

  // Check each required field
  return requiredFields.every(field => {
    // Check nested paths like "profile.gpa"
    const value = getNestedValue(allData, field);
    return value !== undefined && value !== null;
  });
}

/**
 * Get nested value from object using dot notation
 */
function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce((acc: unknown, part: string) => {
    if (acc && typeof acc === 'object') {
      return (acc as Record<string, unknown>)[part];
    }
    return undefined;
  }, obj);
}

/**
 * Assess overall response quality
 */
function assessResponseQuality(
  response: string,
  toolCalls: ToolCall[],
  correctTool: boolean,
  hasRequiredFields: boolean
): ResponseQuality {
  const hasResponse = response.length > 10;
  const hasToolCalls = toolCalls.length > 0;
  const hasToolResults = toolCalls.some(tc => tc.result !== undefined);

  if (!correctTool) return 'poor';
  if (!hasRequiredFields) return 'acceptable';

  // Excellent: Has tool calls with results, substantive response
  if (hasToolCalls && hasToolResults && hasResponse && response.length > 100) {
    return 'excellent';
  }

  // Good: Has tool calls and response
  if (hasToolCalls && hasResponse) {
    return 'good';
  }

  return 'acceptable';
}

/**
 * Calculate aggregate rubric metrics from results
 */
export function calculateRubricMetrics(results: RubricScoringResult[]): {
  toolSelectionAccuracy: number;
  studentContextAccuracy: number;
  hallucinationFreeRate: number;
  passRate: number;
  qualityDistribution: Record<ResponseQuality, number>;
} {
  const total = results.length;
  if (total === 0) {
    return {
      toolSelectionAccuracy: 0,
      studentContextAccuracy: 0,
      hallucinationFreeRate: 0,
      passRate: 0,
      qualityDistribution: { poor: 0, acceptable: 0, good: 0, excellent: 0 },
    };
  }

  const correctTools = results.filter(r => r.rubricScore.correctTool).length;
  const correctStudents = results.filter(r => r.rubricScore.correctStudentDetection).length;
  const noHallucinations = results.filter(r => r.rubricScore.noHallucination).length;
  const passed = results.filter(r => r.passed).length;

  const qualityDistribution: Record<ResponseQuality, number> = {
    poor: 0,
    acceptable: 0,
    good: 0,
    excellent: 0,
  };

  for (const result of results) {
    qualityDistribution[result.rubricScore.responseQuality]++;
  }

  return {
    toolSelectionAccuracy: correctTools / total,
    studentContextAccuracy: correctStudents / total,
    hallucinationFreeRate: noHallucinations / total,
    passRate: passed / total,
    qualityDistribution,
  };
}
