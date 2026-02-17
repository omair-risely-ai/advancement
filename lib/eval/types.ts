/**
 * Eval Feature Types
 *
 * Type definitions for the AI Evaluation system including datasets,
 * test cases, experiments, runs, results, and scoring.
 */

import { z } from 'zod';

// ============================================================================
// Status Types
// ============================================================================

export type DatasetStatus = 'active' | 'archived';
export type ExperimentStatus = 'draft' | 'running' | 'completed' | 'failed';
export type RunStatus = 'pending' | 'running' | 'completed' | 'failed';
export type ExecutionStatus = 'success' | 'error' | 'timeout';
export type ScorerType = 'exact_match' | 'llm_judge' | 'custom';
export type ThinkingLevel = 'off' | 'fast' | 'balanced' | 'deep';

// ============================================================================
// Dataset Types
// ============================================================================

export interface EvalDataset {
  id: string;
  schoolId: string;
  name: string;
  description?: string;
  version: string;
  testCaseCount: number;
  status: DatasetStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateDatasetInput {
  schoolId: string;
  name: string;
  description?: string;
  version?: string;
}

export interface UpdateDatasetInput {
  name?: string;
  description?: string;
  version?: string;
  testCaseCount?: number;
  status?: DatasetStatus;
}

// ============================================================================
// Test Case Types
// ============================================================================

export interface TestCaseInput {
  prompt: string;
  context?: Record<string, unknown>;
}

export interface TestCaseExpectedOutput {
  type: 'exact' | 'contains' | 'pattern' | 'llm_criteria';
  value: string;
}

export interface ScorerConfig {
  scorers: string[];
  weights?: Record<string, number>;
}

/**
 * Gold standard expectations for deterministic scoring
 */
export interface GoldStandard {
  /** Expected fields that must be present in response cards */
  requiredFields?: string[];
  /** Keywords that must appear in the response */
  containsKeywords?: string[];
  /** Student ID that should be detected */
  studentId?: string;
  /** Expected risk level if applicable */
  riskLevel?: 'low' | 'medium' | 'high';
}

export interface EvalTestCase {
  id: string;
  datasetId: string;
  schoolId: string;
  promptId: string; // Reference to advisor-prompts.ts
  input: TestCaseInput;
  expectedOutput?: TestCaseExpectedOutput;
  scorerConfig: ScorerConfig;
  category: string;
  tags: string[];
  /** Expected tool to be called (deterministic scoring) */
  expectedTool?: string;
  /** Expected student to be detected (null = no student should be detected) */
  expectedStudentContext?: string | null;
  /** Gold standard expectations */
  goldStandard?: GoldStandard;
  /** Human-readable description of what the test validates */
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTestCaseInput {
  datasetId: string;
  schoolId: string;
  promptId: string;
  input: TestCaseInput;
  expectedOutput?: TestCaseExpectedOutput;
  scorerConfig?: ScorerConfig;
  category: string;
  tags?: string[];
  expectedTool?: string;
  expectedStudentContext?: string | null;
  goldStandard?: GoldStandard;
  description?: string;
}

// ============================================================================
// Rubric Scoring Types (Deterministic)
// ============================================================================

export type ResponseQuality = 'poor' | 'acceptable' | 'good' | 'excellent';

export interface RubricScore {
  /** Whether the correct tool was called */
  correctTool: boolean;
  /** Whether the correct student was detected */
  correctStudentDetection: boolean;
  /** Response quality grade */
  responseQuality: ResponseQuality;
  /** Whether response contains no hallucinations */
  noHallucination: boolean;
  /** Whether response has all required fields */
  hasRequiredFields: boolean;
}

// ============================================================================
// Experiment Types
// ============================================================================

export interface ExperimentConfig {
  targetEndpoint: '/api/chat/advisor';
  model: string;
  thinkingLevel: ThinkingLevel;
  webSearchEnabled: boolean;
  advisorId?: string;
  maxConcurrency: number;
  timeout: number;
  /** Delay between test case executions in milliseconds (default: 3000ms) */
  delayBetweenTestsMs?: number;
}

export interface EvalExperiment {
  id: string;
  schoolId: string;
  name: string;
  description?: string;
  datasetId: string;
  config: ExperimentConfig;
  status: ExperimentStatus;
  runCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateExperimentInput {
  schoolId: string;
  name: string;
  description?: string;
  datasetId: string;
  config: ExperimentConfig;
}

export interface UpdateExperimentInput {
  name?: string;
  description?: string;
  config?: Partial<ExperimentConfig>;
  status?: ExperimentStatus;
  runCount?: number;
}

// ============================================================================
// Run Types
// ============================================================================

export interface TokenUsage {
  prompt: number;
  completion: number;
  total: number;
}

export interface RunMetrics {
  totalTestCases: number;
  completedTestCases: number;
  failedTestCases: number;
  passedTestCases: number;
  averageScore: number;
  averageLatencyMs: number;
  /** Percentage of tests where correct tool was called */
  toolSelectionAccuracy: number;
  /** Percentage of tests where correct student was detected */
  studentContextAccuracy: number;
  tokenUsage: TokenUsage;
  estimatedCostUsd: number;
  startedAt?: Date;
  completedAt?: Date;
}

export interface EvalRun {
  id: string;
  experimentId: string;
  schoolId: string;
  status: RunStatus;
  metrics: RunMetrics;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateRunInput {
  experimentId: string;
  schoolId: string;
}

export interface UpdateRunInput {
  status?: RunStatus;
  metrics?: Partial<RunMetrics>;
}

// ============================================================================
// Result Types
// ============================================================================

export interface ExecutionInfo {
  status: ExecutionStatus;
  latencyMs: number;
  error?: string;
}

export interface ResultInput {
  messages: Array<{ role: string; content: string }>;
}

export interface ToolCall {
  name: string;
  arguments: Record<string, unknown>;
  result?: unknown;
}

export interface ResultOutput {
  response: string;
  toolCalls?: ToolCall[];
  reasoning?: string;
}

export interface ScorerScore {
  value: number;
  percentage: string;
  explanation?: string;
}

export interface ResultScores {
  composite: number;
  byScorer: Record<string, ScorerScore>;
}

export interface ResultTokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface EvalResult {
  id: string;
  runId: string;
  testCaseId: string;
  schoolId: string;
  execution: ExecutionInfo;
  input: ResultInput;
  output?: ResultOutput;
  scores: ResultScores;
  /** Deterministic rubric scoring */
  rubricScore?: RubricScore;
  /** Whether the test passed based on rubric */
  passed?: boolean;
  /** Expected tool from test case */
  expectedTool?: string;
  /** Actual tool that was called */
  actualTool?: string | null;
  /** Expected student context */
  expectedStudentContext?: string | null;
  /** Actual student detected */
  actualStudentContext?: string | null;
  tokenUsage?: ResultTokenUsage;
  createdAt: Date;
}

export interface CreateResultInput {
  runId: string;
  testCaseId: string;
  schoolId: string;
  execution: ExecutionInfo;
  input: ResultInput;
  output?: ResultOutput;
  scores: ResultScores;
  tokenUsage?: ResultTokenUsage;
  /** Deterministic rubric scoring */
  rubricScore?: RubricScore;
  /** Whether the test passed based on rubric */
  passed?: boolean;
  /** Expected tool from test case */
  expectedTool?: string;
  /** Actual tool that was called */
  actualTool?: string | null;
  /** Expected student context */
  expectedStudentContext?: string | null;
  /** Actual student detected */
  actualStudentContext?: string | null;
}

// ============================================================================
// Scorer Types
// ============================================================================

export interface ScorerResult {
  score: ScorerScore;
  scorerDurationMs: number;
}

export interface Scorer {
  name: string;
  type: ScorerType;
  description: string;
  score(
    input: string,
    output: string,
    expected?: string
  ): Promise<ScorerResult>;
}

export interface LLMJudgeCriteria {
  name: string;
  description: string;
  weight: number;
}

export interface LLMJudgeConfig {
  criteria: LLMJudgeCriteria[];
  model?: string;
  systemPrompt?: string;
}

// ============================================================================
// Aggregation Types
// ============================================================================

export interface ScoreDistribution {
  bucket: string; // e.g., "0-10", "10-20", etc.
  count: number;
  percentage: number;
}

export interface ScorerAggregation {
  scorerName: string;
  averageScore: number;
  minScore: number;
  maxScore: number;
  distribution: ScoreDistribution[];
}

export interface CategoryBreakdown {
  category: string;
  total: number;
  passed: number;
  failed: number;
  accuracy: number;
  averageLatencyMs: number;
}

export interface RunAggregation {
  runId: string;
  overallScore: number;
  passRate: number; // Percentage above threshold
  totalResults: number;
  byScorer: ScorerAggregation[];
  byCategory: Record<string, { averageScore: number; count: number }>;
  categoryBreakdown: CategoryBreakdown[];
}

// ============================================================================
// API Types
// ============================================================================

export interface ListDatasetsQuery {
  schoolId: string;
  status?: DatasetStatus;
  limit?: number;
  skip?: number;
}

export interface ListDatasetsResponse {
  datasets: EvalDataset[];
  total: number;
  hasMore: boolean;
}

export interface ListExperimentsQuery {
  schoolId: string;
  datasetId?: string;
  status?: ExperimentStatus;
  limit?: number;
  skip?: number;
}

export interface ListExperimentsResponse {
  experiments: EvalExperiment[];
  total: number;
  hasMore: boolean;
}

export interface ListRunsQuery {
  experimentId: string;
  schoolId: string;
  status?: RunStatus;
  limit?: number;
  skip?: number;
}

export interface ListRunsResponse {
  runs: EvalRun[];
  total: number;
  hasMore: boolean;
}

export interface ListResultsQuery {
  runId: string;
  schoolId: string;
  limit?: number;
  skip?: number;
}

export interface ListResultsResponse {
  results: EvalResult[];
  total: number;
  hasMore: boolean;
}

export interface ImportPromptsResponse {
  dataset: EvalDataset;
  testCasesCreated: number;
  categories: string[];
}

// ============================================================================
// Zod Schemas for Validation
// ============================================================================

export const datasetStatusSchema = z.enum(['active', 'archived']);
export const experimentStatusSchema = z.enum(['draft', 'running', 'completed', 'failed']);
export const runStatusSchema = z.enum(['pending', 'running', 'completed', 'failed']);
export const thinkingLevelSchema = z.enum(['off', 'fast', 'balanced', 'deep']);
export const scorerTypeSchema = z.enum(['exact_match', 'llm_judge', 'custom']);

export const createDatasetSchema = z.object({
  schoolId: z.string().min(1, 'School ID is required'),
  name: z.string().min(1, 'Dataset name is required'),
  description: z.string().optional(),
  version: z.string().default('1.0.0'),
});

export const experimentConfigSchema = z.object({
  targetEndpoint: z.literal('/api/chat/advisor'),
  model: z.string().default('gemini-2.5-flash'),
  thinkingLevel: thinkingLevelSchema.default('balanced'),
  webSearchEnabled: z.boolean().default(true),
  advisorId: z.string().optional(),
  maxConcurrency: z.number().min(1).max(10).default(1),
  timeout: z.number().min(5000).max(300000).default(60000),
  delayBetweenTestsMs: z.number().min(0).max(30000).default(3000),
});

export const createExperimentSchema = z.object({
  schoolId: z.string().min(1, 'School ID is required'),
  name: z.string().min(1, 'Experiment name is required'),
  description: z.string().optional(),
  datasetId: z.string().min(1, 'Dataset ID is required'),
  config: experimentConfigSchema,
});

export const createRunSchema = z.object({
  experimentId: z.string().min(1, 'Experiment ID is required'),
  schoolId: z.string().min(1, 'School ID is required'),
});

export const listDatasetsSchema = z.object({
  schoolId: z.string().min(1, 'School ID is required'),
  status: datasetStatusSchema.optional(),
  limit: z.number().min(1).max(100).default(20),
  skip: z.number().min(0).default(0),
});

export const listExperimentsSchema = z.object({
  schoolId: z.string().min(1, 'School ID is required'),
  datasetId: z.string().optional(),
  status: experimentStatusSchema.optional(),
  limit: z.number().min(1).max(100).default(20),
  skip: z.number().min(0).default(0),
});

export const listRunsSchema = z.object({
  experimentId: z.string().min(1, 'Experiment ID is required'),
  schoolId: z.string().min(1, 'School ID is required'),
  status: runStatusSchema.optional(),
  limit: z.number().min(1).max(100).default(20),
  skip: z.number().min(0).default(0),
});

export const listResultsSchema = z.object({
  runId: z.string().min(1, 'Run ID is required'),
  schoolId: z.string().min(1, 'School ID is required'),
  limit: z.number().min(1).max(100).default(50),
  skip: z.number().min(0).default(0),
});

// ============================================================================
// Constants
// ============================================================================

export const DEFAULT_SCORERS = ['llm_judge', 'tool_usage'];
export const DEFAULT_SCORER_WEIGHTS: Record<string, number> = {
  llm_judge: 0.7,
  tool_usage: 0.3,
};

export const GEMINI_PRICING = {
  'gemini-2.5-flash': {
    promptPerMillion: 0.075,
    completionPerMillion: 0.30,
  },
  'gemini-2.5-pro': {
    promptPerMillion: 1.25,
    completionPerMillion: 5.00,
  },
};

export const SCORE_THRESHOLDS = {
  pass: 0.7,
  warning: 0.5,
  fail: 0.0,
};

export const MAX_CONCURRENT_RUNS = 5;
export const DEFAULT_TIMEOUT_MS = 60000;
export const MAX_TIMEOUT_MS = 300000;
export const DEFAULT_DELAY_BETWEEN_TESTS_MS = 3000;
