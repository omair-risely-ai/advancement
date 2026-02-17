/**
 * Configurable thinking budget for Gemini models
 */

export type ThinkingLevel = 'off' | 'fast' | 'balanced' | 'deep';

/**
 * Token budgets for each thinking level
 * - off: 0 (no reasoning)
 * - fast: 4096 (+1-3 seconds latency)
 * - balanced: 8192 (+3-8 seconds latency)
 * - deep: 16384 (+8-15 seconds latency)
 */
export const THINKING_BUDGETS: Record<ThinkingLevel, number> = {
  off: 0,
  fast: 4096,
  balanced: 8192,
  deep: 16384,
};

/**
 * Get the token budget for a thinking level
 */
export function getThinkingBudget(level: ThinkingLevel): number {
  return THINKING_BUDGETS[level];
}

/**
 * Get the Gemini thinking config for a given level
 */
export function getThinkingConfig(level: ThinkingLevel) {
  const budget = getThinkingBudget(level);
  return {
    thinkingBudget: budget,
    includeThoughts: budget > 0,
  };
}

/**
 * Complex query indicators that suggest deeper reasoning
 */
const COMPLEX_INDICATORS = [
  'analyze', 'compare', 'evaluate', 'recommend', 'plan',
  'graduation', 'risk', 'audit', 'intervention', 'transfer',
  'degree', 'requirements', 'schedule', 'advise', 'assessment',
  'strategy', 'options', 'alternatives', 'impact', 'timeline',
];

/**
 * Auto-detect suggested thinking level based on query complexity
 */
export function suggestThinkingLevel(query: string): ThinkingLevel {
  const lowerQuery = query.toLowerCase();

  // Count how many complex indicators are present
  const complexCount = COMPLEX_INDICATORS.filter(
    indicator => lowerQuery.includes(indicator)
  ).length;

  // Multiple complex indicators suggest deep analysis
  if (complexCount >= 3) {
    return 'deep';
  }

  // At least one complex indicator suggests balanced
  if (complexCount >= 1) {
    return 'balanced';
  }

  // Simple queries use fast reasoning
  return 'fast';
}

/**
 * Labels for UI display
 */
export const THINKING_LEVEL_LABELS: Record<ThinkingLevel, string> = {
  off: 'Fast (No reasoning)',
  fast: 'Quick reasoning',
  balanced: 'Balanced',
  deep: 'Deep analysis',
};

/**
 * Descriptions for UI tooltips
 */
export const THINKING_LEVEL_DESCRIPTIONS: Record<ThinkingLevel, string> = {
  off: 'Fastest responses, no extended thinking',
  fast: 'Basic reasoning for simple queries (+1-3s)',
  balanced: 'Good reasoning depth for most tasks (+3-8s)',
  deep: 'Thorough analysis for complex cases (+8-15s)',
};
