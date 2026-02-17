/**
 * Test Case Executor
 *
 * Executes test cases against the advisor API and collects results.
 */

import {
  EvalTestCase,
  EvalExperiment,
  EvalRun,
  EvalResult,
  CreateResultInput,
  ExecutionStatus,
  RunStatus,
  RubricScore,
} from './types';
import { computeCompositeScore, scoreWithRubric } from './scorers';
import { calculateTokenUsage, calculateCost, aggregateMetrics, ResultMetrics } from './metrics';
import { createResult, updateRun, getTestCasesByDataset } from './parse-client';

// ============================================================================
// Types
// ============================================================================

export interface ExecutorConfig {
  maxConcurrency: number;
  timeout: number;
  baseUrl?: string;
}

export interface ExecutionResult {
  testCaseId: string;
  status: ExecutionStatus;
  latencyMs: number;
  response?: string;
  toolCalls?: Array<{ name: string; arguments: Record<string, unknown>; result?: unknown }>;
  reasoning?: string;
  error?: string;
  tokenUsage?: { promptTokens: number; completionTokens: number; totalTokens: number };
}

export interface RunExecutionOptions {
  experiment: EvalExperiment;
  run: EvalRun;
  testCases: EvalTestCase[];
  baseUrl?: string;
  onProgress?: (completed: number, total: number, currentResult?: EvalResult) => void;
  onComplete?: (results: EvalResult[]) => void;
  signal?: AbortSignal;
}

// ============================================================================
// API Execution
// ============================================================================

/**
 * Execute a single test case against the advisor API
 */
async function executeTestCase(
  testCase: EvalTestCase,
  config: ExecutorConfig & { experimentConfig: EvalExperiment['config'] }
): Promise<ExecutionResult> {
  const startTime = performance.now();
  const baseUrl = config.baseUrl || '';
  const url = `${baseUrl}${config.experimentConfig.targetEndpoint}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), config.timeout);

  try {
    // AI SDK v5 UIMessage format requires id, role, and parts (not content)
    const messageId = `eval-msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Use default advisor ID if not specified - ensures tool usage context is set
    const advisorId = config.experimentConfig.advisorId || 'ADV001';

    // Substitute eval placeholders with real mock data
    const substitutions: Record<string, string> = {
      '[student name]': 'Sarah Martinez',
      '[student_name]': 'Sarah Martinez',
      '[email]': 'sarah.martinez@university.edu',
      '[date]': 'next Monday',
      '[time]': '2:00 PM',
      '[timeframe]': 'in the next 3 days',
      '[course]': 'CS 301',
      '[course name]': 'Data Structures',
      '[advisor]': 'Dr. Sarah Chen',
      '[department]': 'Computer Science',
    };

    let prompt = testCase.input.prompt;
    for (const [placeholder, value] of Object.entries(substitutions)) {
      // Escape brackets for regex and replace case-insensitively
      const regex = new RegExp(placeholder.replace(/[[\]]/g, '\\$&'), 'gi');
      prompt = prompt.replace(regex, value);
    }

    // Log if any substitution was made
    if (prompt !== testCase.input.prompt) {
      console.log('[Eval Executor] Substituted placeholders in prompt:', testCase.input.prompt.substring(0, 100), '→', prompt.substring(0, 100));
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            id: messageId,
            role: 'user',
            parts: [{ type: 'text', text: prompt }],
          },
        ],
        advisorId,
        thinkingLevel: config.experimentConfig.thinkingLevel,
        webSearchEnabled: config.experimentConfig.webSearchEnabled,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      return {
        testCaseId: testCase.id,
        status: 'error',
        latencyMs: performance.now() - startTime,
        error: `API error: ${response.status} - ${errorText}`,
      };
    }

    // Parse streaming response
    const result = await parseStreamingResponse(response);
    const latencyMs = performance.now() - startTime;

    const tokenUsage = calculateTokenUsage(
      [{ content: testCase.input.prompt }],
      result.response
    );

    return {
      testCaseId: testCase.id,
      status: 'success',
      latencyMs,
      response: result.response,
      toolCalls: result.toolCalls,
      reasoning: result.reasoning,
      tokenUsage,
    };
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof Error && error.name === 'AbortError') {
      return {
        testCaseId: testCase.id,
        status: 'timeout',
        latencyMs: config.timeout,
        error: 'Request timed out',
      };
    }

    return {
      testCaseId: testCase.id,
      status: 'error',
      latencyMs: performance.now() - startTime,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Parse streaming response from the advisor API
 * Handles Vercel AI SDK v5 UIMessageStream protocol
 */
async function parseStreamingResponse(response: Response): Promise<{
  response: string;
  toolCalls: Array<{ name: string; arguments: Record<string, unknown>; result?: unknown }>;
  reasoning?: string;
}> {
  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error('No response body');
  }

  const decoder = new TextDecoder();
  let rawData = '';
  let fullResponse = '';
  const toolCalls: Array<{ name: string; arguments: Record<string, unknown>; result?: unknown }> = [];
  let reasoning: string | undefined;

  try {
    // Read all chunks first
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      rawData += decoder.decode(value, { stream: true });
    }

    // Log raw data for debugging (first 500 chars)
    console.log('[Eval Parser] Raw stream data (first 500 chars):', rawData.substring(0, 500));
    console.log('[Eval Parser] Total stream length:', rawData.length);

    // The AI SDK v5 UIMessageStream uses a specific format
    // Format: [TYPE]:[VALUE]\n or 0:"text"\n for text chunks
    // Let's parse line by line
    const lines = rawData.split('\n');

    // Debug: Log any tool-related lines
    const toolPrefixes = ['9:', 'a:', 'b:', 'c:'];
    for (const line of lines) {
      const prefix = line.substring(0, 2);
      if (toolPrefixes.includes(prefix)) {
        console.log('[Eval Parser] Tool-related line found:', line.substring(0, 300));
      }
    }

    for (const line of lines) {
      if (!line.trim()) continue;

      // Try to match AI SDK streaming format: digit:JSON
      // e.g., 0:"Hello" for text, f:{...} for finish, etc.
      const colonIndex = line.indexOf(':');
      if (colonIndex > 0) {
        const prefix = line.substring(0, colonIndex);
        const content = line.substring(colonIndex + 1);

        // Text chunks typically use "0:" prefix
        if (prefix === '0') {
          try {
            // Content is JSON string
            const text = JSON.parse(content);
            if (typeof text === 'string') {
              fullResponse += text;
            }
          } catch {
            // Try as plain text
            fullResponse += content;
          }
        }
        // Thinking/reasoning uses "g:" prefix
        else if (prefix === 'g') {
          try {
            const text = JSON.parse(content);
            if (typeof text === 'string') {
              reasoning = (reasoning || '') + text;
            }
          } catch {
            // Ignore
          }
        }
        // Tool call uses "9:" or "a:" prefix
        else if (prefix === '9' || prefix === 'a' || prefix === 'b') {
          try {
            const data = JSON.parse(content);
            if (data && typeof data === 'object') {
              if (data.toolName || data.name) {
                toolCalls.push({
                  name: data.toolName || data.name,
                  arguments: data.args || data.arguments || {},
                  result: data.result,
                });
              }
            }
          } catch {
            // Ignore parse errors
          }
        }
        // Also try SSE format
        else if (prefix === 'data') {
          const data = content.trim();
          if (data === '[DONE]') continue;
          try {
            const event = JSON.parse(data);
            if (event.type === 'text-delta' && event.delta) {
              fullResponse += event.delta;
            } else if (event.type === 'text' && (event.content || event.text)) {
              fullResponse += event.content || event.text;
            }
          } catch {
            // Ignore
          }
        }
      }
    }

    console.log('[Eval Parser] Parsed response length:', fullResponse.length);
    console.log('[Eval Parser] Parsed response (first 200 chars):', fullResponse.substring(0, 200));
    console.log('[Eval Parser] Final toolCalls count:', toolCalls.length);
    if (toolCalls.length > 0) {
      console.log('[Eval Parser] Tool calls:', JSON.stringify(toolCalls.map(t => t.name)));
    }

  } finally {
    reader.releaseLock();
  }

  return { response: fullResponse, toolCalls, reasoning };
}

// ============================================================================
// Scoring
// ============================================================================

/**
 * Score an execution result
 */
async function scoreResult(
  testCase: EvalTestCase,
  executionResult: ExecutionResult
): Promise<CreateResultInput> {
  const input = { messages: [{ role: 'user', content: testCase.input.prompt }] };

  if (executionResult.status !== 'success' || !executionResult.response) {
    // Failed execution - zero scores
    return {
      runId: '', // Will be set by caller
      testCaseId: testCase.id,
      schoolId: testCase.schoolId,
      execution: {
        status: executionResult.status,
        latencyMs: executionResult.latencyMs,
        error: executionResult.error,
      },
      input,
      scores: {
        composite: 0,
        byScorer: {},
      },
      tokenUsage: executionResult.tokenUsage,
    };
  }

  // Compute composite score
  const scoreResult = await computeCompositeScore(
    testCase.input.prompt,
    executionResult.response,
    testCase.expectedOutput?.value,
    {
      scorerNames: testCase.scorerConfig.scorers,
      weights: testCase.scorerConfig.weights,
      toolCalls: executionResult.toolCalls,
      category: testCase.category,
    }
  );

  // Transform byScorer to match ScorerScore type (score -> value)
  const byScorer: Record<string, { value: number; percentage: string; explanation?: string }> = {};
  for (const [name, result] of Object.entries(scoreResult.byScorer)) {
    byScorer[name] = {
      value: result.score,
      percentage: result.percentage,
      explanation: result.explanation,
    };
  }

  // Run deterministic rubric scoring
  const rubricResult = scoreWithRubric({
    testCase,
    response: executionResult.response,
    toolCalls: executionResult.toolCalls || [],
    reasoning: executionResult.reasoning,
  });

  return {
    runId: '', // Will be set by caller
    testCaseId: testCase.id,
    schoolId: testCase.schoolId,
    execution: {
      status: 'success',
      latencyMs: executionResult.latencyMs,
    },
    input,
    output: {
      response: executionResult.response,
      toolCalls: executionResult.toolCalls,
      reasoning: executionResult.reasoning,
    },
    scores: {
      composite: scoreResult.composite,
      byScorer,
    },
    // Rubric scoring fields
    rubricScore: rubricResult.rubricScore,
    passed: rubricResult.passed,
    expectedTool: testCase.expectedTool,
    actualTool: rubricResult.actualTool,
    expectedStudentContext: testCase.expectedStudentContext,
    actualStudentContext: rubricResult.actualStudentContext,
    tokenUsage: executionResult.tokenUsage,
  };
}

// ============================================================================
// Concurrent Execution
// ============================================================================

/**
 * Sleep utility for delays between test cases
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Execute test cases with concurrency control and delay between executions
 */
async function executeWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  executor: (item: T) => Promise<R>,
  onProgress?: (completed: number, total: number, result: R) => void,
  signal?: AbortSignal,
  delayMs: number = 3000
): Promise<R[]> {
  const results: R[] = [];
  let completed = 0;
  let currentIndex = 0;

  const executeNext = async (): Promise<void> => {
    while (currentIndex < items.length) {
      if (signal?.aborted) {
        throw new Error('Execution aborted');
      }

      const index = currentIndex++;
      const item = items[index];

      // Add delay before each test (except the first one in each worker)
      if (index > 0 && delayMs > 0) {
        await sleep(delayMs);
      }

      try {
        const result = await executor(item);
        results[index] = result;
        completed++;
        onProgress?.(completed, items.length, result);
      } catch (error) {
        console.error(`[Executor] Error processing item ${index}:`, error);
        throw error;
      }
    }
  };

  // Start concurrent workers
  const workers = Array.from(
    { length: Math.min(concurrency, items.length) },
    () => executeNext()
  );

  await Promise.all(workers);
  return results;
}

// ============================================================================
// Main Executor
// ============================================================================

/**
 * Execute a full evaluation run
 */
export async function executeRun(options: RunExecutionOptions): Promise<EvalResult[]> {
  const { experiment, run, testCases, baseUrl, onProgress, onComplete, signal } = options;

  // Get delay configuration (default: 3 seconds between tests)
  const delayMs = experiment.config.delayBetweenTestsMs ?? 3000;

  console.log(`[Executor] Starting run ${run.id} with ${testCases.length} test cases, baseUrl: ${baseUrl || 'not set'}, delay: ${delayMs}ms`);

  // Update run status
  await updateRun(run.id, run.schoolId, { status: 'running' });

  const config: ExecutorConfig & { experimentConfig: EvalExperiment['config'] } = {
    maxConcurrency: experiment.config.maxConcurrency,
    timeout: experiment.config.timeout,
    baseUrl,
    experimentConfig: experiment.config,
  };

  const resultMetrics: ResultMetrics[] = [];
  const evalResults: EvalResult[] = [];

  try {
    // Execute and score test cases
    await executeWithConcurrency(
      testCases,
      config.maxConcurrency,
      async (testCase) => {
        // Execute
        const execResult = await executeTestCase(testCase, config);

        // Score
        const resultInput = await scoreResult(testCase, execResult);
        resultInput.runId = run.id;

        // Save result
        const evalResult = await createResult(resultInput);
        evalResults.push(evalResult);

        // Track metrics
        resultMetrics.push({
          latencyMs: execResult.latencyMs,
          promptTokens: execResult.tokenUsage?.promptTokens || 0,
          completionTokens: execResult.tokenUsage?.completionTokens || 0,
          score: resultInput.scores.composite,
          success: execResult.status === 'success',
          passed: resultInput.passed,
          correctTool: resultInput.rubricScore?.correctTool,
          correctStudent: resultInput.rubricScore?.correctStudentDetection,
        });

        return evalResult;
      },
      (completed, total, result) => {
        onProgress?.(completed, total, result);

        // Update run metrics periodically
        if (completed % 5 === 0 || completed === total) {
          const metrics = aggregateMetrics(resultMetrics);
          updateRun(run.id, run.schoolId, {
            metrics: {
              ...metrics,
              startedAt: run.metrics.startedAt || new Date(),
            },
          }).catch(console.error);
        }
      },
      signal,
      delayMs
    );

    // Final metrics update
    const finalMetrics = aggregateMetrics(resultMetrics);
    await updateRun(run.id, run.schoolId, {
      status: 'completed',
      metrics: {
        ...finalMetrics,
        startedAt: run.metrics.startedAt || new Date(),
        completedAt: new Date(),
      },
    });

    console.log(`[Executor] Run ${run.id} completed with ${evalResults.length} results`);
    onComplete?.(evalResults);

    return evalResults;
  } catch (error) {
    console.error(`[Executor] Run ${run.id} failed:`, error);

    await updateRun(run.id, run.schoolId, {
      status: 'failed',
      metrics: {
        ...aggregateMetrics(resultMetrics),
        startedAt: run.metrics.startedAt || new Date(),
        completedAt: new Date(),
      },
    });

    throw error;
  }
}

/**
 * Start a new run for an experiment
 */
export async function startExperimentRun(
  experiment: EvalExperiment,
  run: EvalRun,
  options?: {
    baseUrl?: string;
    onProgress?: (completed: number, total: number, currentResult?: EvalResult) => void;
    onComplete?: (results: EvalResult[]) => void;
    signal?: AbortSignal;
  }
): Promise<EvalResult[]> {
  // Load test cases for the dataset
  const testCases = await getTestCasesByDataset(experiment.datasetId, experiment.schoolId);

  if (testCases.length === 0) {
    throw new Error('No test cases found in dataset');
  }

  return executeRun({
    experiment,
    run,
    testCases,
    baseUrl: options?.baseUrl,
    onProgress: options?.onProgress,
    onComplete: options?.onComplete,
    signal: options?.signal,
  });
}
