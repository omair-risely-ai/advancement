/**
 * Eval Parse Client
 *
 * Parse Server integration using REST API for storing and retrieving
 * evaluation datasets, experiments, runs, and results.
 */

import {
  EvalDataset,
  EvalTestCase,
  EvalExperiment,
  EvalRun,
  EvalResult,
  CreateDatasetInput,
  UpdateDatasetInput,
  CreateTestCaseInput,
  CreateExperimentInput,
  UpdateExperimentInput,
  CreateRunInput,
  UpdateRunInput,
  CreateResultInput,
  ListDatasetsQuery,
  ListExperimentsQuery,
  ListRunsQuery,
  ListResultsQuery,
  RunMetrics,
} from './types';

// ============================================================================
// Configuration
// ============================================================================

function getConfig() {
  const serverUrl = process.env.PARSE_SERVER_URL;
  const appId = process.env.PARSE_APP_ID;
  const masterKey = process.env.PARSE_MASTER_KEY;

  if (!serverUrl || !appId) {
    throw new Error(
      'Parse Server configuration missing. Set PARSE_SERVER_URL and PARSE_APP_ID.'
    );
  }

  if (!masterKey) {
    console.warn('[Parse] PARSE_MASTER_KEY not set - operations requiring master key will fail');
  }

  return { serverUrl, appId, masterKey };
}

// ============================================================================
// REST API Helpers
// ============================================================================

async function parseRequest<T>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  endpoint: string,
  body?: Record<string, unknown>
): Promise<T> {
  const { serverUrl, appId, masterKey } = getConfig();

  const url = `${serverUrl}/classes/${endpoint}`;

  console.log(`[Parse Eval] ${method} ${url}`);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Parse-Application-Id': appId,
  };

  if (masterKey) {
    headers['X-Parse-Master-Key'] = masterKey;
  }

  const response = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error(`[Parse Eval] Request failed: ${response.status} - ${errorBody}`);
    let error: { error?: string } = { error: errorBody };
    try {
      error = JSON.parse(errorBody);
    } catch {
      // Keep errorBody as the error message
    }
    throw new Error(error.error || `Parse request failed: ${response.status}`);
  }

  return response.json();
}

async function parseQuery<T>(
  className: string,
  where: Record<string, unknown>,
  options?: {
    limit?: number;
    skip?: number;
    order?: string;
    count?: boolean;
  }
): Promise<{ results: T[]; count?: number }> {
  const { serverUrl, appId, masterKey } = getConfig();

  const params = new URLSearchParams();
  params.set('where', JSON.stringify(where));

  if (options?.limit) params.set('limit', String(options.limit));
  if (options?.skip) params.set('skip', String(options.skip));
  if (options?.order) params.set('order', options.order);
  if (options?.count) params.set('count', '1');

  const url = `${serverUrl}/classes/${className}?${params.toString()}`;

  console.log(`[Parse Eval] GET ${url}`);

  const headers: Record<string, string> = {
    'X-Parse-Application-Id': appId,
  };

  if (masterKey) {
    headers['X-Parse-Master-Key'] = masterKey;
  }

  const response = await fetch(url, { headers });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error(`[Parse Eval] Query failed: ${response.status} - ${errorBody}`);
    let error: { error?: string } = { error: errorBody };
    try {
      error = JSON.parse(errorBody);
    } catch {
      // Keep errorBody as the error message
    }
    throw new Error(error.error || `Parse query failed: ${response.status}`);
  }

  return response.json();
}

// ============================================================================
// Dataset Operations
// ============================================================================

/**
 * Create a new dataset.
 */
export async function createDataset(
  input: CreateDatasetInput
): Promise<EvalDataset> {
  const result = await parseRequest<{ objectId: string; createdAt: string }>(
    'POST',
    'EvalDataset',
    {
      schoolId: input.schoolId,
      name: input.name,
      description: input.description || '',
      version: input.version || '1.0.0',
      testCaseCount: 0,
      status: 'active',
    }
  );

  return {
    id: result.objectId,
    schoolId: input.schoolId,
    name: input.name,
    description: input.description,
    version: input.version || '1.0.0',
    testCaseCount: 0,
    status: 'active',
    createdAt: new Date(result.createdAt),
    updatedAt: new Date(result.createdAt),
  };
}

/**
 * Get a dataset by ID with school isolation.
 */
export async function getDatasetById(
  datasetId: string,
  schoolId: string
): Promise<EvalDataset | null> {
  const { results } = await parseQuery<ParseDataset>('EvalDataset', {
    objectId: datasetId,
    schoolId,
  });

  return results.length > 0 ? parseToEvalDataset(results[0]) : null;
}

/**
 * List datasets for a school.
 */
export async function listDatasets(
  options: ListDatasetsQuery
): Promise<{ datasets: EvalDataset[]; total: number }> {
  const where: Record<string, unknown> = { schoolId: options.schoolId };

  if (options.status) {
    where.status = options.status;
  }

  const { results, count } = await parseQuery<ParseDataset>('EvalDataset', where, {
    limit: options.limit || 20,
    skip: options.skip || 0,
    order: '-createdAt',
    count: true,
  });

  return {
    datasets: results.map(parseToEvalDataset),
    total: count || results.length,
  };
}

/**
 * Update a dataset.
 */
export async function updateDataset(
  datasetId: string,
  schoolId: string,
  updates: UpdateDatasetInput
): Promise<EvalDataset> {
  const existing = await getDatasetById(datasetId, schoolId);
  if (!existing) {
    throw new Error(`Dataset not found: ${datasetId}`);
  }

  const updateData: Record<string, unknown> = {};
  if (updates.name !== undefined) updateData.name = updates.name;
  if (updates.description !== undefined) updateData.description = updates.description;
  if (updates.version !== undefined) updateData.version = updates.version;
  if (updates.testCaseCount !== undefined) updateData.testCaseCount = updates.testCaseCount;
  if (updates.status !== undefined) updateData.status = updates.status;

  await parseRequest('PUT', `EvalDataset/${datasetId}`, updateData);

  return {
    ...existing,
    ...updates,
    updatedAt: new Date(),
  } as EvalDataset;
}

/**
 * Delete a dataset and its test cases.
 */
export async function deleteDataset(
  datasetId: string,
  schoolId: string
): Promise<void> {
  // Delete test cases first
  await deleteTestCasesByDataset(datasetId, schoolId);

  // Verify ownership before deleting
  const existing = await getDatasetById(datasetId, schoolId);
  if (existing) {
    await parseRequest('DELETE', `EvalDataset/${datasetId}`, {});
  }
}

// ============================================================================
// Test Case Operations
// ============================================================================

/**
 * Create a new test case.
 */
export async function createTestCase(
  input: CreateTestCaseInput
): Promise<EvalTestCase> {
  const result = await parseRequest<{ objectId: string; createdAt: string }>(
    'POST',
    'EvalTestCase',
    {
      datasetId: input.datasetId,
      schoolId: input.schoolId,
      promptId: input.promptId,
      input: input.input,
      expectedOutput: input.expectedOutput || null,
      scorerConfig: input.scorerConfig || { scorers: ['llm_judge', 'tool_usage'] },
      category: input.category,
      tags: input.tags || [],
    }
  );

  return {
    id: result.objectId,
    datasetId: input.datasetId,
    schoolId: input.schoolId,
    promptId: input.promptId,
    input: input.input,
    expectedOutput: input.expectedOutput,
    scorerConfig: input.scorerConfig || { scorers: ['llm_judge', 'tool_usage'] },
    category: input.category,
    tags: input.tags || [],
    createdAt: new Date(result.createdAt),
    updatedAt: new Date(result.createdAt),
  };
}

/**
 * Create multiple test cases in batch.
 */
export async function createTestCases(
  inputs: CreateTestCaseInput[]
): Promise<void> {
  const { serverUrl, appId, masterKey } = getConfig();
  const mountPath = getMountPath(serverUrl);

  const requests = inputs.map((input) => ({
    method: 'POST',
    path: `${mountPath}/classes/EvalTestCase`,
    body: {
      datasetId: input.datasetId,
      schoolId: input.schoolId,
      promptId: input.promptId,
      input: input.input,
      expectedOutput: input.expectedOutput || null,
      scorerConfig: input.scorerConfig || { scorers: ['llm_judge', 'tool_usage'] },
      category: input.category,
      tags: input.tags || [],
    },
  }));

  // Batch in groups of 50
  const batchSize = 50;
  for (let i = 0; i < requests.length; i += batchSize) {
    const batch = requests.slice(i, i + batchSize);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Parse-Application-Id': appId,
    };

    if (masterKey) {
      headers['X-Parse-Master-Key'] = masterKey;
    }

    console.log(`[Parse Eval] Batch POST with ${batch.length} test cases`);

    const response = await fetch(`${serverUrl}/batch`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ requests: batch }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`[Parse Eval] Batch failed: ${response.status} - ${errorBody}`);
      throw new Error(`Batch create failed: ${response.status}`);
    }
  }
}

/**
 * Get test cases for a dataset.
 */
export async function getTestCasesByDataset(
  datasetId: string,
  schoolId: string
): Promise<EvalTestCase[]> {
  const { results } = await parseQuery<ParseTestCase>('EvalTestCase', {
    datasetId,
    schoolId,
  }, {
    limit: 1000,
    order: 'category,promptId',
  });

  return results.map(parseToEvalTestCase);
}

/**
 * Delete all test cases for a dataset.
 */
export async function deleteTestCasesByDataset(
  datasetId: string,
  schoolId: string
): Promise<void> {
  const { serverUrl, appId, masterKey } = getConfig();
  const mountPath = getMountPath(serverUrl);

  const { results } = await parseQuery<{ objectId: string }>('EvalTestCase', {
    datasetId,
    schoolId,
  }, { limit: 10000 });

  if (results.length === 0) return;

  const requests = results.map((tc) => ({
    method: 'DELETE',
    path: `${mountPath}/classes/EvalTestCase/${tc.objectId}`,
  }));

  const batchSize = 50;
  for (let i = 0; i < requests.length; i += batchSize) {
    const batch = requests.slice(i, i + batchSize);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Parse-Application-Id': appId,
    };

    if (masterKey) {
      headers['X-Parse-Master-Key'] = masterKey;
    }

    await fetch(`${serverUrl}/batch`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ requests: batch }),
    });
  }
}

// ============================================================================
// Experiment Operations
// ============================================================================

/**
 * Create a new experiment.
 */
export async function createExperiment(
  input: CreateExperimentInput
): Promise<EvalExperiment> {
  const result = await parseRequest<{ objectId: string; createdAt: string }>(
    'POST',
    'EvalExperiment',
    {
      schoolId: input.schoolId,
      name: input.name,
      description: input.description || '',
      datasetId: input.datasetId,
      config: input.config,
      status: 'draft',
      runCount: 0,
    }
  );

  return {
    id: result.objectId,
    schoolId: input.schoolId,
    name: input.name,
    description: input.description,
    datasetId: input.datasetId,
    config: input.config,
    status: 'draft',
    runCount: 0,
    createdAt: new Date(result.createdAt),
    updatedAt: new Date(result.createdAt),
  };
}

/**
 * Get an experiment by ID.
 */
export async function getExperimentById(
  experimentId: string,
  schoolId: string
): Promise<EvalExperiment | null> {
  const { results } = await parseQuery<ParseExperiment>('EvalExperiment', {
    objectId: experimentId,
    schoolId,
  });

  return results.length > 0 ? parseToEvalExperiment(results[0]) : null;
}

/**
 * List experiments.
 */
export async function listExperiments(
  options: ListExperimentsQuery
): Promise<{ experiments: EvalExperiment[]; total: number }> {
  const where: Record<string, unknown> = { schoolId: options.schoolId };

  if (options.datasetId) {
    where.datasetId = options.datasetId;
  }

  if (options.status) {
    where.status = options.status;
  }

  const { results, count } = await parseQuery<ParseExperiment>('EvalExperiment', where, {
    limit: options.limit || 20,
    skip: options.skip || 0,
    order: '-createdAt',
    count: true,
  });

  return {
    experiments: results.map(parseToEvalExperiment),
    total: count || results.length,
  };
}

/**
 * Update an experiment.
 */
export async function updateExperiment(
  experimentId: string,
  schoolId: string,
  updates: UpdateExperimentInput
): Promise<EvalExperiment> {
  const existing = await getExperimentById(experimentId, schoolId);
  if (!existing) {
    throw new Error(`Experiment not found: ${experimentId}`);
  }

  const updateData: Record<string, unknown> = {};
  if (updates.name !== undefined) updateData.name = updates.name;
  if (updates.description !== undefined) updateData.description = updates.description;
  if (updates.config !== undefined) {
    updateData.config = { ...existing.config, ...updates.config };
  }
  if (updates.status !== undefined) updateData.status = updates.status;
  if (updates.runCount !== undefined) updateData.runCount = updates.runCount;

  await parseRequest('PUT', `EvalExperiment/${experimentId}`, updateData);

  return {
    ...existing,
    ...updates,
    config: updates.config ? { ...existing.config, ...updates.config } : existing.config,
    updatedAt: new Date(),
  } as EvalExperiment;
}

/**
 * Delete an experiment and its runs.
 */
export async function deleteExperiment(
  experimentId: string,
  schoolId: string
): Promise<void> {
  // Delete runs first
  await deleteRunsByExperiment(experimentId, schoolId);

  const existing = await getExperimentById(experimentId, schoolId);
  if (existing) {
    await parseRequest('DELETE', `EvalExperiment/${experimentId}`, {});
  }
}

// ============================================================================
// Run Operations
// ============================================================================

/**
 * Create a new run.
 */
export async function createRun(input: CreateRunInput): Promise<EvalRun> {
  const initialMetrics: RunMetrics = {
    totalTestCases: 0,
    completedTestCases: 0,
    failedTestCases: 0,
    passedTestCases: 0,
    averageScore: 0,
    averageLatencyMs: 0,
    toolSelectionAccuracy: 0,
    studentContextAccuracy: 0,
    tokenUsage: { prompt: 0, completion: 0, total: 0 },
    estimatedCostUsd: 0,
  };

  const result = await parseRequest<{ objectId: string; createdAt: string }>(
    'POST',
    'EvalRun',
    {
      experimentId: input.experimentId,
      schoolId: input.schoolId,
      status: 'pending',
      metrics: initialMetrics,
    }
  );

  return {
    id: result.objectId,
    experimentId: input.experimentId,
    schoolId: input.schoolId,
    status: 'pending',
    metrics: initialMetrics,
    createdAt: new Date(result.createdAt),
    updatedAt: new Date(result.createdAt),
  };
}

/**
 * Get a run by ID.
 */
export async function getRunById(
  runId: string,
  schoolId: string
): Promise<EvalRun | null> {
  const { results } = await parseQuery<ParseRun>('EvalRun', {
    objectId: runId,
    schoolId,
  });

  return results.length > 0 ? parseToEvalRun(results[0]) : null;
}

/**
 * List runs for an experiment.
 */
export async function listRuns(
  options: ListRunsQuery
): Promise<{ runs: EvalRun[]; total: number }> {
  const where: Record<string, unknown> = {
    experimentId: options.experimentId,
    schoolId: options.schoolId,
  };

  if (options.status) {
    where.status = options.status;
  }

  const { results, count } = await parseQuery<ParseRun>('EvalRun', where, {
    limit: options.limit || 20,
    skip: options.skip || 0,
    order: '-createdAt',
    count: true,
  });

  return {
    runs: results.map(parseToEvalRun),
    total: count || results.length,
  };
}

/**
 * Update a run.
 */
export async function updateRun(
  runId: string,
  schoolId: string,
  updates: UpdateRunInput
): Promise<EvalRun> {
  const existing = await getRunById(runId, schoolId);
  if (!existing) {
    throw new Error(`Run not found: ${runId}`);
  }

  const updateData: Record<string, unknown> = {};
  if (updates.status !== undefined) updateData.status = updates.status;
  if (updates.metrics !== undefined) {
    updateData.metrics = { ...existing.metrics, ...updates.metrics };
  }

  await parseRequest('PUT', `EvalRun/${runId}`, updateData);

  return {
    ...existing,
    ...updates,
    metrics: updates.metrics ? { ...existing.metrics, ...updates.metrics } : existing.metrics,
    updatedAt: new Date(),
  } as EvalRun;
}

/**
 * Delete runs for an experiment.
 */
async function deleteRunsByExperiment(
  experimentId: string,
  schoolId: string
): Promise<void> {
  const { serverUrl, appId, masterKey } = getConfig();
  const mountPath = getMountPath(serverUrl);

  const { results } = await parseQuery<{ objectId: string }>('EvalRun', {
    experimentId,
    schoolId,
  }, { limit: 10000 });

  if (results.length === 0) return;

  // Delete results for each run first
  for (const run of results) {
    await deleteResultsByRun(run.objectId, schoolId);
  }

  const requests = results.map((run) => ({
    method: 'DELETE',
    path: `${mountPath}/classes/EvalRun/${run.objectId}`,
  }));

  const batchSize = 50;
  for (let i = 0; i < requests.length; i += batchSize) {
    const batch = requests.slice(i, i + batchSize);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Parse-Application-Id': appId,
    };

    if (masterKey) {
      headers['X-Parse-Master-Key'] = masterKey;
    }

    await fetch(`${serverUrl}/batch`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ requests: batch }),
    });
  }
}

// ============================================================================
// Result Operations
// ============================================================================

/**
 * Create a new result.
 */
export async function createResult(input: CreateResultInput): Promise<EvalResult> {
  const result = await parseRequest<{ objectId: string; createdAt: string }>(
    'POST',
    'EvalResult',
    {
      runId: input.runId,
      testCaseId: input.testCaseId,
      schoolId: input.schoolId,
      execution: input.execution,
      input: input.input,
      output: input.output || null,
      scores: input.scores,
      tokenUsage: input.tokenUsage || null,
    }
  );

  return {
    id: result.objectId,
    runId: input.runId,
    testCaseId: input.testCaseId,
    schoolId: input.schoolId,
    execution: input.execution,
    input: input.input,
    output: input.output,
    scores: input.scores,
    tokenUsage: input.tokenUsage,
    createdAt: new Date(result.createdAt),
  };
}

/**
 * Create multiple results in batch.
 */
export async function createResults(inputs: CreateResultInput[]): Promise<void> {
  const { serverUrl, appId, masterKey } = getConfig();
  const mountPath = getMountPath(serverUrl);

  const requests = inputs.map((input) => ({
    method: 'POST',
    path: `${mountPath}/classes/EvalResult`,
    body: {
      runId: input.runId,
      testCaseId: input.testCaseId,
      schoolId: input.schoolId,
      execution: input.execution,
      input: input.input,
      output: input.output || null,
      scores: input.scores,
      tokenUsage: input.tokenUsage || null,
    },
  }));

  const batchSize = 50;
  for (let i = 0; i < requests.length; i += batchSize) {
    const batch = requests.slice(i, i + batchSize);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Parse-Application-Id': appId,
    };

    if (masterKey) {
      headers['X-Parse-Master-Key'] = masterKey;
    }

    console.log(`[Parse Eval] Batch POST with ${batch.length} results`);

    const response = await fetch(`${serverUrl}/batch`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ requests: batch }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`[Parse Eval] Batch failed: ${response.status} - ${errorBody}`);
      throw new Error(`Batch create failed: ${response.status}`);
    }
  }
}

/**
 * List results for a run.
 */
export async function listResults(
  options: ListResultsQuery
): Promise<{ results: EvalResult[]; total: number }> {
  const where: Record<string, unknown> = {
    runId: options.runId,
    schoolId: options.schoolId,
  };

  const { results, count } = await parseQuery<ParseResult>('EvalResult', where, {
    limit: options.limit || 50,
    skip: options.skip || 0,
    order: 'createdAt',
    count: true,
  });

  return {
    results: results.map(parseToEvalResult),
    total: count || results.length,
  };
}

/**
 * Delete results for a run.
 */
async function deleteResultsByRun(
  runId: string,
  schoolId: string
): Promise<void> {
  const { serverUrl, appId, masterKey } = getConfig();
  const mountPath = getMountPath(serverUrl);

  const { results } = await parseQuery<{ objectId: string }>('EvalResult', {
    runId,
    schoolId,
  }, { limit: 10000 });

  if (results.length === 0) return;

  const requests = results.map((r) => ({
    method: 'DELETE',
    path: `${mountPath}/classes/EvalResult/${r.objectId}`,
  }));

  const batchSize = 50;
  for (let i = 0; i < requests.length; i += batchSize) {
    const batch = requests.slice(i, i + batchSize);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Parse-Application-Id': appId,
    };

    if (masterKey) {
      headers['X-Parse-Master-Key'] = masterKey;
    }

    await fetch(`${serverUrl}/batch`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ requests: batch }),
    });
  }
}

// ============================================================================
// Helpers
// ============================================================================

function getMountPath(serverUrl: string): string {
  try {
    const url = new URL(serverUrl);
    return url.pathname || '';
  } catch {
    const match = serverUrl.match(/https?:\/\/[^/]+(\/.*)?$/);
    return match?.[1] || '';
  }
}

// ============================================================================
// Parse Type Helpers
// ============================================================================

interface ParseDataset {
  objectId: string;
  schoolId: string;
  name: string;
  description?: string;
  version: string;
  testCaseCount: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface ParseTestCase {
  objectId: string;
  datasetId: string;
  schoolId: string;
  promptId: string;
  input: { prompt: string; context?: Record<string, unknown> };
  expectedOutput?: { type: string; value: string };
  scorerConfig: { scorers: string[]; weights?: Record<string, number> };
  category: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

interface ParseExperiment {
  objectId: string;
  schoolId: string;
  name: string;
  description?: string;
  datasetId: string;
  config: {
    targetEndpoint: '/api/chat/advisor';
    model: string;
    thinkingLevel: string;
    webSearchEnabled: boolean;
    advisorId?: string;
    maxConcurrency: number;
    timeout: number;
  };
  status: string;
  runCount: number;
  createdAt: string;
  updatedAt: string;
}

interface ParseRun {
  objectId: string;
  experimentId: string;
  schoolId: string;
  status: string;
  metrics: RunMetrics;
  createdAt: string;
  updatedAt: string;
}

interface ParseResult {
  objectId: string;
  runId: string;
  testCaseId: string;
  schoolId: string;
  execution: { status: string; latencyMs: number; error?: string };
  input: { messages: Array<{ role: string; content: string }> };
  output?: { response: string; toolCalls?: Array<{ name: string; arguments: Record<string, unknown>; result?: unknown }> };
  scores: { composite: number; byScorer: Record<string, { value: number; percentage: string; explanation?: string }> };
  tokenUsage?: { promptTokens: number; completionTokens: number; totalTokens: number };
  createdAt: string;
}

function parseToEvalDataset(doc: ParseDataset): EvalDataset {
  return {
    id: doc.objectId,
    schoolId: doc.schoolId,
    name: doc.name,
    description: doc.description,
    version: doc.version,
    testCaseCount: doc.testCaseCount || 0,
    status: doc.status as EvalDataset['status'],
    createdAt: new Date(doc.createdAt),
    updatedAt: new Date(doc.updatedAt),
  };
}

function parseToEvalTestCase(doc: ParseTestCase): EvalTestCase {
  return {
    id: doc.objectId,
    datasetId: doc.datasetId,
    schoolId: doc.schoolId,
    promptId: doc.promptId,
    input: doc.input,
    expectedOutput: doc.expectedOutput as EvalTestCase['expectedOutput'],
    scorerConfig: doc.scorerConfig,
    category: doc.category,
    tags: doc.tags || [],
    createdAt: new Date(doc.createdAt),
    updatedAt: new Date(doc.updatedAt),
  };
}

function parseToEvalExperiment(doc: ParseExperiment): EvalExperiment {
  return {
    id: doc.objectId,
    schoolId: doc.schoolId,
    name: doc.name,
    description: doc.description,
    datasetId: doc.datasetId,
    config: {
      ...doc.config,
      thinkingLevel: doc.config.thinkingLevel as EvalExperiment['config']['thinkingLevel'],
    },
    status: doc.status as EvalExperiment['status'],
    runCount: doc.runCount || 0,
    createdAt: new Date(doc.createdAt),
    updatedAt: new Date(doc.updatedAt),
  };
}

function parseToEvalRun(doc: ParseRun): EvalRun {
  return {
    id: doc.objectId,
    experimentId: doc.experimentId,
    schoolId: doc.schoolId,
    status: doc.status as EvalRun['status'],
    metrics: doc.metrics,
    createdAt: new Date(doc.createdAt),
    updatedAt: new Date(doc.updatedAt),
  };
}

function parseToEvalResult(doc: ParseResult): EvalResult {
  return {
    id: doc.objectId,
    runId: doc.runId,
    testCaseId: doc.testCaseId,
    schoolId: doc.schoolId,
    execution: {
      ...doc.execution,
      status: doc.execution.status as EvalResult['execution']['status'],
    },
    input: doc.input,
    output: doc.output,
    scores: doc.scores,
    tokenUsage: doc.tokenUsage,
    createdAt: new Date(doc.createdAt),
  };
}
