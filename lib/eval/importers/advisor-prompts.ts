/**
 * Advisor Prompts Importer
 *
 * Imports prompts from the advisor prompt library into an eval dataset.
 */

import { advisorPrompts, type PromptItem } from '@/lib/prompts/advisor-prompts';
import {
  EvalDataset,
  CreateTestCaseInput,
  ImportPromptsResponse,
  DEFAULT_SCORERS,
  DEFAULT_SCORER_WEIGHTS,
} from '../types';
import { createDataset, createTestCases, updateDataset } from '../parse-client';

// ============================================================================
// Category-Specific Scorer Configuration
// ============================================================================

/**
 * Get recommended scorers for a prompt category
 */
function getScorersForCategory(category: string): {
  scorers: string[];
  weights: Record<string, number>;
} {
  // Categories that heavily rely on tool usage
  const toolHeavyCategories = [
    'caseload',
    'student-lookup',
    'graduation',
    'course-planning',
    'risk-alerts',
    'interventions',
    'financial',
  ];

  // Categories that need communication quality
  const communicationCategories = [
    'email',
    'meetings',
  ];

  // Categories that integrate with external tools
  const integrationCategories = [
    'email',
    'calendar',
    'files',
    'team',
  ];

  if (toolHeavyCategories.includes(category)) {
    return {
      scorers: ['llm_judge', 'tool_usage', 'relevanceJudge'],
      weights: {
        llm_judge: 0.5,
        tool_usage: 0.35,
        relevanceJudge: 0.15,
      },
    };
  }

  if (communicationCategories.includes(category)) {
    return {
      scorers: ['llm_judge', 'helpfulnessJudge', 'academicAdvisingJudge'],
      weights: {
        llm_judge: 0.4,
        helpfulnessJudge: 0.3,
        academicAdvisingJudge: 0.3,
      },
    };
  }

  if (integrationCategories.includes(category)) {
    return {
      scorers: ['llm_judge', 'tool_usage'],
      weights: {
        llm_judge: 0.6,
        tool_usage: 0.4,
      },
    };
  }

  // Default for general categories
  return {
    scorers: DEFAULT_SCORERS,
    weights: DEFAULT_SCORER_WEIGHTS,
  };
}

// ============================================================================
// Import Functions
// ============================================================================

export interface ImportOptions {
  schoolId: string;
  name?: string;
  description?: string;
  version?: string;
  categories?: string[]; // Filter to specific categories
  limit?: number; // Limit number of prompts
}

/**
 * Import advisor prompts into a new dataset
 */
export async function importAdvisorPrompts(
  options: ImportOptions
): Promise<ImportPromptsResponse> {
  const {
    schoolId,
    name = 'Advisor Prompt Library',
    description = 'Imported from advisor-prompts.ts',
    version = '1.0.0',
    categories,
    limit,
  } = options;

  console.log('[Importer] Starting advisor prompts import');

  // Filter prompts
  let promptsToImport = advisorPrompts;

  if (categories && categories.length > 0) {
    promptsToImport = promptsToImport.filter(p => categories.includes(p.category));
  }

  if (limit && limit > 0) {
    promptsToImport = promptsToImport.slice(0, limit);
  }

  console.log(`[Importer] Importing ${promptsToImport.length} prompts`);

  // Create dataset
  const dataset = await createDataset({
    schoolId,
    name,
    description,
    version,
  });

  console.log(`[Importer] Created dataset: ${dataset.id}`);

  // Create test cases
  const testCaseInputs: CreateTestCaseInput[] = promptsToImport.map(prompt =>
    promptToTestCase(prompt, dataset.id, schoolId)
  );

  await createTestCases(testCaseInputs);

  // Update dataset with test case count
  await updateDataset(dataset.id, schoolId, {
    testCaseCount: testCaseInputs.length,
  });

  // Get unique categories
  const importedCategories = [...new Set(promptsToImport.map(p => p.category))];

  console.log(`[Importer] Import complete: ${testCaseInputs.length} test cases in ${importedCategories.length} categories`);

  return {
    dataset: {
      ...dataset,
      testCaseCount: testCaseInputs.length,
    },
    testCasesCreated: testCaseInputs.length,
    categories: importedCategories,
  };
}

/**
 * Convert a prompt item to a test case input
 */
function promptToTestCase(
  prompt: PromptItem,
  datasetId: string,
  schoolId: string
): CreateTestCaseInput {
  const scorerConfig = getScorersForCategory(prompt.category);

  return {
    datasetId,
    schoolId,
    promptId: prompt.id,
    input: {
      prompt: prompt.prompt,
      context: {
        title: prompt.title,
        description: prompt.description,
        hasCanvas: prompt.hasCanvas,
      },
    },
    // Most advisor prompts don't have expected outputs - use LLM judge
    expectedOutput: undefined,
    scorerConfig,
    category: prompt.category,
    tags: prompt.tags,
  };
}

// ============================================================================
// Prompt Analysis
// ============================================================================

export interface PromptLibraryStats {
  totalPrompts: number;
  byCategory: Record<string, number>;
  hasCanvas: number;
  avgTagsPerPrompt: number;
}

/**
 * Get statistics about the prompt library
 */
export function getPromptLibraryStats(): PromptLibraryStats {
  const byCategory: Record<string, number> = {};
  let totalTags = 0;
  let canvasCount = 0;

  for (const prompt of advisorPrompts) {
    byCategory[prompt.category] = (byCategory[prompt.category] || 0) + 1;
    totalTags += prompt.tags.length;
    if (prompt.hasCanvas) {
      canvasCount++;
    }
  }

  return {
    totalPrompts: advisorPrompts.length,
    byCategory,
    hasCanvas: canvasCount,
    avgTagsPerPrompt: totalTags / advisorPrompts.length,
  };
}

/**
 * Get all available categories from the prompt library
 */
export function getAvailableCategories(): string[] {
  return [...new Set(advisorPrompts.map(p => p.category))];
}

/**
 * Get prompts by category
 */
export function getPromptsByCategory(category: string): PromptItem[] {
  return advisorPrompts.filter(p => p.category === category);
}

/**
 * Search prompts by text
 */
export function searchPrompts(query: string): PromptItem[] {
  const lowerQuery = query.toLowerCase();
  return advisorPrompts.filter(p =>
    p.title.toLowerCase().includes(lowerQuery) ||
    p.description.toLowerCase().includes(lowerQuery) ||
    p.prompt.toLowerCase().includes(lowerQuery) ||
    p.tags.some(t => t.toLowerCase().includes(lowerQuery))
  );
}
