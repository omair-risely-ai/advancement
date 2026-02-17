/**
 * Tool: analyze_campaign_performance
 *
 * Analyzes campaign performance metrics to identify areas needing attention.
 * Tracks campaign goals, progress, donor participation, and pacing to help
 * inform fundraising strategy and tactical adjustments.
 *
 * Used by: AdvancementAgent, CampaignManager
 */

import { tool } from 'ai';
import { z } from 'zod';

/**
 * Campaign status types
 */
export type CampaignStatus = 'ACTIVE' | 'PLANNING' | 'COMPLETED' | 'PAUSED';

/**
 * Campaign performance data structure
 */
export interface CampaignPerformance {
  campaignId: string;
  campaignName: string;
  status: CampaignStatus;
  startDate: string;
  endDate: string;
  goal: number;
  raised: number;
  progressPercentage: number;
  donorCount: number;
  averageGift: number;
  largestGift: number;
  daysRemaining: number;
  pacing: 'ahead' | 'on_track' | 'behind' | 'critical';
  pacingPercentage: number;
  priorities: string[];
  topDonors: Array<{
    donorName: string;
    amount: number;
  }>;
}

/**
 * Implementation function
 */
export async function analyzeCampaignPerformance(
  campaignId?: string
): Promise<{
  success: boolean;
  data?: {
    campaigns: CampaignPerformance[];
    totalRaised: number;
    totalGoal: number;
    overallProgress: number;
    activeCampaignCount: number;
  };
  error?: string;
}> {
  try {
    // MOCK IMPLEMENTATION
    // In production, this would query your campaign management system
    // and aggregate real-time fundraising data

    const mockCampaigns: CampaignPerformance[] = [
      {
        campaignId: 'CAM001',
        campaignName: 'Annual Fund 2024-2025',
        status: 'ACTIVE',
        startDate: '2024-07-01',
        endDate: '2025-06-30',
        goal: 5000000,
        raised: 3250000,
        progressPercentage: 65,
        donorCount: 2847,
        averageGift: 1142,
        largestGift: 250000,
        daysRemaining: 198,
        pacing: 'on_track',
        pacingPercentage: 63,
        priorities: ['Increase donor participation', 'Secure matching gifts'],
        topDonors: [
          { donorName: 'John Smith', amount: 250000 },
          { donorName: 'Sarah Johnson', amount: 150000 },
          { donorName: 'Michael Chen', amount: 100000 },
        ],
      },
      {
        campaignId: 'CAM002',
        campaignName: 'Capital Campaign - New Science Center',
        status: 'ACTIVE',
        startDate: '2023-01-01',
        endDate: '2025-12-31',
        goal: 25000000,
        raised: 18500000,
        progressPercentage: 74,
        donorCount: 487,
        averageGift: 37990,
        largestGift: 5000000,
        daysRemaining: 381,
        pacing: 'ahead',
        pacingPercentage: 82,
        priorities: ['Close major gift solicitations', 'Plan grand opening'],
        topDonors: [
          { donorName: 'William Anderson', amount: 5000000 },
          { donorName: 'Margaret Taylor', amount: 2500000 },
          { donorName: 'Richard Moore', amount: 1500000 },
        ],
      },
      {
        campaignId: 'CAM003',
        campaignName: 'Scholarship Endowment Drive',
        status: 'ACTIVE',
        startDate: '2024-09-01',
        endDate: '2025-08-31',
        goal: 10000000,
        raised: 4200000,
        progressPercentage: 42,
        donorCount: 612,
        averageGift: 6863,
        largestGift: 500000,
        daysRemaining: 258,
        pacing: 'behind',
        pacingPercentage: 52,
        priorities: [
          'Re-engage lapsed donors',
          'Accelerate major gift solicitations',
          'Launch targeted communications',
        ],
        topDonors: [
          { donorName: 'Emily Davis', amount: 500000 },
          { donorName: 'Patricia Williams', amount: 350000 },
          { donorName: 'James Martinez', amount: 250000 },
        ],
      },
      {
        campaignId: 'CAM004',
        campaignName: 'Athletics Excellence Fund',
        status: 'ACTIVE',
        startDate: '2024-10-01',
        endDate: '2025-09-30',
        goal: 3000000,
        raised: 825000,
        progressPercentage: 27.5,
        donorCount: 1243,
        averageGift: 664,
        largestGift: 100000,
        daysRemaining: 289,
        pacing: 'critical',
        pacingPercentage: 41,
        priorities: [
          'URGENT: Increase gift officer activity',
          'Launch reunion giving campaign',
          'Activate athletic alumni network',
        ],
        topDonors: [
          { donorName: 'Robert Wilson', amount: 100000 },
          { donorName: 'Linda Anderson', amount: 75000 },
          { donorName: 'David Thompson', amount: 50000 },
        ],
      },
      {
        campaignId: 'CAM005',
        campaignName: 'Faculty Development Fund',
        status: 'PLANNING',
        startDate: '2025-01-15',
        endDate: '2025-12-31',
        goal: 2000000,
        raised: 0,
        progressPercentage: 0,
        donorCount: 0,
        averageGift: 0,
        largestGift: 0,
        daysRemaining: 351,
        pacing: 'on_track',
        pacingPercentage: 0,
        priorities: ['Finalize campaign materials', 'Identify lead prospects'],
        topDonors: [],
      },
    ];

    // Filter by campaignId if specified
    let filteredCampaigns = mockCampaigns;
    if (campaignId) {
      filteredCampaigns = mockCampaigns.filter(c => c.campaignId === campaignId);
      if (filteredCampaigns.length === 0) {
        return {
          success: false,
          error: `Campaign with ID ${campaignId} not found`,
        };
      }
    }

    // Calculate aggregate metrics
    const totalRaised = filteredCampaigns.reduce((sum, c) => sum + c.raised, 0);
    const totalGoal = filteredCampaigns.reduce((sum, c) => sum + c.goal, 0);
    const overallProgress = totalGoal > 0 ? (totalRaised / totalGoal) * 100 : 0;
    const activeCampaignCount = filteredCampaigns.filter(
      c => c.status === 'ACTIVE'
    ).length;

    // Sort campaigns by status and progress
    const statusOrder: Record<CampaignStatus, number> = {
      ACTIVE: 0,
      PLANNING: 1,
      PAUSED: 2,
      COMPLETED: 3,
    };
    filteredCampaigns.sort((a, b) => {
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[a.status] - statusOrder[b.status];
      }
      return b.raised - a.raised;
    });

    return {
      success: true,
      data: {
        campaigns: filteredCampaigns,
        totalRaised,
        totalGoal,
        overallProgress: Math.round(overallProgress * 10) / 10,
        activeCampaignCount,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * AI SDK Tool Definition
 */
export const analyzeCampaignPerformanceTool = tool({
  description:
    'Analyze campaign performance metrics to identify areas needing attention. Tracks campaign goals, progress, donor participation, pacing, and priorities. Use this to monitor fundraising campaigns and inform strategic decisions.',
  inputSchema: z.object({
    campaignId: z
      .string()
      .optional()
      .describe(
        'Specific campaign ID to analyze (e.g., CAM001). Leave blank to see all active campaigns.'
      ),
  }),
  execute: async (input) => {
    const result = await analyzeCampaignPerformance(input.campaignId);

    if (!result.success) {
      return {
        success: false,
        error: result.error || 'Failed to analyze campaign performance',
      };
    }

    return {
      success: true,
      data: result.data,
    };
  },
});
