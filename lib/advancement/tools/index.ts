/**
 * Advancement Tools Index
 *
 * Central registry of all advancement tools organized by category.
 */

// Import tool collections
import { prospectDiscoveryTools } from './prospect-discovery';
import { revenueAssuranceTools } from './revenue-assurance';
import { outreachTools } from './outreach';

// Re-export tool collections
export { prospectDiscoveryTools } from './prospect-discovery';
export { revenueAssuranceTools } from './revenue-assurance';
export { outreachTools } from './outreach';

// Re-export prospect research tools (require dataStream context)
export * from './prospect-research';
export { createProspectResearchTools } from './prospect-research';

// Re-export individual tools for direct imports
export * from './prospect-discovery';
export * from './revenue-assurance';
export * from './outreach';

// Re-export visual artifact tools (require dataStream context)
export * from './visual-artifacts';
export { visualArtifactTools } from './visual-artifacts';

// Import visual artifact factory functions for use in chat routes
import {
  createConstituencyDashboard,
  createUnacknowledgedGiftsArtifact,
  createExecutiveCommandCenter,
  createPortfolioHealthDashboard,
  createRetentionIntelligenceDashboard,
  createGeographicIntelligenceDashboard,
  createMajorGiftPipelineDashboard,
  createStewardshipComplianceDashboard,
  createCampaignPerformanceDashboard,
} from './visual-artifacts';

// Import prospect research tools
import { createDeepProspectResearchTool } from './prospect-research';

/**
 * All advancement tools combined for streamText registration
 */
export const advancementTools = {
  // Prospect Discovery (6 tools)
  ...prospectDiscoveryTools,

  // Revenue Assurance (3 tools)
  ...revenueAssuranceTools,

  // Outreach (2 tools)
  ...outreachTools,
};

/**
 * Create visual artifact tools with dataStream context
 * These tools require a dataStream to write visual artifact data
 */
export const createVisualArtifactTools = (dataStream: { write: (data: any) => void }) => ({
  showConstituencyDashboard: createConstituencyDashboard({ dataStream }),
  showUnacknowledgedGifts: createUnacknowledgedGiftsArtifact({ dataStream }),
  showExecutiveDashboard: createExecutiveCommandCenter({ dataStream }),
  showPortfolioHealth: createPortfolioHealthDashboard({ dataStream }),
  showRetentionDashboard: createRetentionIntelligenceDashboard({ dataStream }),
  showGeographicDashboard: createGeographicIntelligenceDashboard({ dataStream }),
  showMajorGiftPipeline: createMajorGiftPipelineDashboard({ dataStream }),
  showStewardshipDashboard: createStewardshipComplianceDashboard({ dataStream }),
  showCampaignDashboard: createCampaignPerformanceDashboard({ dataStream }),
  // Prospect Research (AI-powered deep research with OpenAI o3)
  deepProspectResearch: createDeepProspectResearchTool({ dataStream }),
});

/**
 * Tool categories with descriptions
 */
export const toolCategories = {
  'prospect-discovery': {
    name: 'Prospect Discovery',
    description: 'Search and research donors, find LYBUNT/SYBUNT, identify prospects',
    tools: Object.keys(prospectDiscoveryTools),
  },
  'prospect-research': {
    name: 'Prospect Research',
    description: 'Deep AI-powered prospect research using OpenAI o3 for comprehensive donor briefs',
    tools: ['deepProspectResearch'],
  },
  'revenue-assurance': {
    name: 'Revenue Assurance',
    description: 'Track pledges, daily priorities, unacknowledged gifts',
    tools: Object.keys(revenueAssuranceTools),
  },
  'outreach': {
    name: 'Outreach',
    description: 'Draft emails for thank you, solicitation, and follow-up',
    tools: Object.keys(outreachTools),
  },
  'visual-artifacts': {
    name: 'Visual Artifacts',
    description: 'Dashboard visualizations for constituency, retention, pipeline, stewardship, and more',
    tools: [
      'showConstituencyDashboard',
      'showUnacknowledgedGifts',
      'showExecutiveDashboard',
      'showPortfolioHealth',
      'showRetentionDashboard',
      'showGeographicDashboard',
      'showMajorGiftPipeline',
      'showStewardshipDashboard',
      'showCampaignDashboard',
    ],
  },
};

/**
 * Get tool count (excluding visual artifacts which need context)
 */
export const toolCount = Object.keys(advancementTools).length;

/**
 * Get total tool count including visual artifacts and prospect research
 */
export const totalToolCount = toolCount + 10; // 9 visual artifacts + 1 prospect research

export default advancementTools;
