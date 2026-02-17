/**
 * Advancement Module
 *
 * Self-contained module for advancement/fundraising functionality.
 * Includes tools, data, types, and utilities for donor management.
 */

// Export all types
export * from './types';

// Export all data and mock data helpers
export * from './data';

// Export utilities
export * from './utils';

// Export tools
export {
  advancementTools,
  toolCategories,
  toolCount,
  totalToolCount,
  // Individual tool collections
  prospectDiscoveryTools,
  revenueAssuranceTools,
  outreachTools,
  // Visual artifact tools (require dataStream context)
  createVisualArtifactTools,
  visualArtifactTools,
} from './tools';

// Export agent configuration
export * from './agents';

// Export prompts
export * from './prompts';
