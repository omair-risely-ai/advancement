/**
 * Advancement Agent Tools
 *
 * Revenue assurance and donor relations tools for advancement/fundraising operations.
 * These tools help identify revenue risks, track donor engagement, manage major gift
 * pipelines, and monitor campaign performance.
 *
 * Tools (21):
 * - General Advancement (6): Donor queries, transaction analysis, giving history, dataset summaries, unacknowledged gifts, portfolio overview
 * - Expanded Advancement (5): Lapsed donors, location search, constituency, wealth, comparisons
 * - Outreach (4): Thank you, solicitation, lapsed donor, and event invite emails
 * - Revenue Assurance (5): Overdue pledges, pattern deviations, follow-ups, pipeline, campaigns
 * - Prospect Research (1): Web-based capacity scoring
 */

// General Advancement
import { queryDonorDatabaseTool } from './query-donor-database';
import { analyzeGivingTransactionsTool } from './analyze-giving-transactions';
import { getDonorGivingHistoryTool } from './get-donor-giving-history';
import { summarizeDataSetTool } from './summarize-dataset';
import { findUnacknowledgedGiftsTool } from './find-unacknowledged-gifts';
import { getDonorPortfolioOverviewTool } from './get-donor-portfolio-overview';

// Expanded Advancement
import { findLapsedDonorsTool } from './find-lapsed-donors';
import { searchDonorsByLocationTool } from './search-donors-by-location';
import { getDonorsByConstituencyTool } from './get-donors-by-constituency';
import { analyzeWealthCapacityTool } from './analyze-wealth-capacity';
import { compareDonorsTool } from './compare-donors';

// Outreach
import { draftThankYouEmailTool } from './draft-thank-you-email';
import { draftSolicitationEmailTool } from './draft-solicitation-email';
import { draftLapsedDonorEmailTool } from './draft-lapsed-donor-email';
import { draftEventInviteEmailTool } from './draft-event-invite-email';

// Revenue Assurance
import { findOverduePledgesTool } from './find-overdue-pledges';
import { detectPatternDeviationsTool } from './detect-pattern-deviations';
import { draftFollowUpEmailTool } from './draft-follow-up-email';
import { analyzeMajorGiftPipelineTool } from './analyze-major-gift-pipeline';
import { analyzeCampaignPerformanceTool } from './analyze-campaign-performance';

// Prospect Research
import { researchProspectTool } from './research-prospect';

// Note: createSolicitationBrief is exported but NOT added to advancementTools
// It's used internally by createDocument in the route, not as a direct AI tool

// Re-export everything
export * from './query-donor-database';
export * from './analyze-giving-transactions';
export * from './get-donor-giving-history';
export * from './summarize-dataset';
export * from './find-unacknowledged-gifts';
export * from './get-donor-portfolio-overview';
export * from './find-lapsed-donors';
export * from './search-donors-by-location';
export * from './get-donors-by-constituency';
export * from './analyze-wealth-capacity';
export * from './compare-donors';
export * from './draft-thank-you-email';
export * from './draft-solicitation-email';
export * from './draft-lapsed-donor-email';
export * from './draft-event-invite-email';
export * from './find-overdue-pledges';
export * from './detect-pattern-deviations';
export * from './draft-follow-up-email';
export * from './analyze-major-gift-pipeline';
export * from './analyze-campaign-performance';
export * from './research-prospect';
export * from './create-solicitation-brief';

// Tool collection for advancement agent (21 tools)
export const advancementTools = {
  // General Advancement
  queryDonorDatabase: queryDonorDatabaseTool,
  analyzeGivingTransactions: analyzeGivingTransactionsTool,
  getDonorGivingHistory: getDonorGivingHistoryTool,
  summarizeDataset: summarizeDataSetTool,
  findUnacknowledgedGifts: findUnacknowledgedGiftsTool,
  getDonorPortfolioOverview: getDonorPortfolioOverviewTool,

  // Expanded Advancement
  findLapsedDonors: findLapsedDonorsTool,
  searchDonorsByLocation: searchDonorsByLocationTool,
  getDonorsByConstituency: getDonorsByConstituencyTool,
  analyzeWealthCapacity: analyzeWealthCapacityTool,
  compareDonors: compareDonorsTool,

  // Outreach
  draftThankYouEmail: draftThankYouEmailTool,
  draftSolicitationEmail: draftSolicitationEmailTool,
  draftLapsedDonorEmail: draftLapsedDonorEmailTool,
  draftEventInviteEmail: draftEventInviteEmailTool,

  // Revenue Assurance
  findOverduePledges: findOverduePledgesTool,
  detectPatternDeviations: detectPatternDeviationsTool,
  draftFollowUpEmail: draftFollowUpEmailTool,
  analyzeMajorGiftPipeline: analyzeMajorGiftPipelineTool,
  analyzeCampaignPerformance: analyzeCampaignPerformanceTool,

  // Prospect Research
  researchProspect: researchProspectTool,
};
