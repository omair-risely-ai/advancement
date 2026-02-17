/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Visual Artifact Tools Index
 *
 * Dashboard and visualization tools that stream data to side panels.
 */

export { createConstituencyDashboard, showConstituencyDashboardTool } from './constituency-dashboard';
export { createUnacknowledgedGiftsArtifact, showUnacknowledgedGiftsTool } from './unacknowledged-gifts';
export { createExecutiveCommandCenter, showExecutiveDashboardTool } from './executive-command-center';
export { createPortfolioHealthDashboard, showPortfolioHealthTool } from './portfolio-health';
export { createRetentionIntelligenceDashboard, showRetentionDashboardTool } from './retention-intelligence';
export { createGeographicIntelligenceDashboard, showGeographicDashboardTool } from './geographic-intelligence';
export { createMajorGiftPipelineDashboard, showMajorGiftPipelineTool } from './major-gift-pipeline';
export { createStewardshipComplianceDashboard, showStewardshipDashboardTool } from './stewardship-compliance';
export { createCampaignPerformanceDashboard, showCampaignDashboardTool } from './campaign-performance';

import { showConstituencyDashboardTool } from './constituency-dashboard';
import { showUnacknowledgedGiftsTool } from './unacknowledged-gifts';
import { showExecutiveDashboardTool } from './executive-command-center';
import { showPortfolioHealthTool } from './portfolio-health';
import { showRetentionDashboardTool } from './retention-intelligence';
import { showGeographicDashboardTool } from './geographic-intelligence';
import { showMajorGiftPipelineTool } from './major-gift-pipeline';
import { showStewardshipDashboardTool } from './stewardship-compliance';
import { showCampaignDashboardTool } from './campaign-performance';

/**
 * All visual artifact tools for registration
 */
export const visualArtifactTools = {
  showConstituencyDashboard: showConstituencyDashboardTool,
  showUnacknowledgedGifts: showUnacknowledgedGiftsTool,
  showExecutiveDashboard: showExecutiveDashboardTool,
  showPortfolioHealth: showPortfolioHealthTool,
  showRetentionDashboard: showRetentionDashboardTool,
  showGeographicDashboard: showGeographicDashboardTool,
  showMajorGiftPipeline: showMajorGiftPipelineTool,
  showStewardshipDashboard: showStewardshipDashboardTool,
  showCampaignDashboard: showCampaignDashboardTool,
};

export default visualArtifactTools;
