/**
 * Tool: get_donors_by_constituency
 *
 * Analyze donors by constituency type (alumni, parents, friends, etc.).
 * Shows breakdowns and key metrics for constituency analysis.
 *
 * Used by: AdvancementAgent
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors } from '@/lib/mock-data/donors';

/**
 * Implementation function
 */
export async function getDonorsByConstituency(params: {
  constituency?: string;
}): Promise<{
  success: boolean;
  data?: {
    donors: Array<{
      id: string;
      name: string;
      email: string;
      lifetimeGiving: number;
      lastGiftDate: string;
      lastGiftAmount: number;
      constituency: string;
      location: string;
      givingLevel: string;
      cfyGiving: number;
      lfyGiving: number;
    }>;
    summary: {
      totalCount: number;
      totalGiving: number;
      avgGiving: number;
      majorDonorCount: number;
      activeThisYear: number;
      activeLastYear: number;
      retentionRate: number;
    };
    breakdowns: {
      byConstituency: Array<{
        type: string;
        count: number;
        totalValue: number;
        percentage: number;
        avgGiving: number;
      }>;
      byState: Array<{
        state: string;
        count: number;
        totalValue: number;
        percentage: number;
      }>;
    };
  };
  error?: string;
}> {
  const { constituency } = params;

  // Filter by constituency if specified, map to output format
  let filteredDonors = mockDonors
    .filter((d) => !constituency || d.constituency.toLowerCase().includes(constituency.toLowerCase()))
    .map((d) => ({
      id: d.donor_id,
      name: d.organization_name || `${d.first_name || ''} ${d.last_name || ''}`.trim(),
      email: d.primary_email || '',
      lifetimeGiving: d.lifetime_giving,
      lastGiftDate: d.last_gift_date,
      lastGiftAmount: d.last_gift_amount,
      constituency: d.constituency,
      location: `${d.city}, ${d.state}`,
      givingLevel: d.giving_level,
      cfyGiving: d.cfy_giving,
      lfyGiving: d.lfy_giving,
    }));

  const totalCount = filteredDonors.length;
  const totalGiving = filteredDonors.reduce(
    (sum, d) => sum + d.lifetimeGiving,
    0
  );
  const avgGiving = totalCount > 0 ? totalGiving / totalCount : 0;
  const majorDonorCount = filteredDonors.filter(
    (d) => d.lifetimeGiving >= 10000
  ).length;
  const activeThisYear = filteredDonors.filter((d) => d.cfyGiving > 0).length;
  const activeLastYear = filteredDonors.filter((d) => d.lfyGiving > 0).length;
  const retentionRate =
    activeLastYear > 0
      ? (filteredDonors.filter((d) => d.cfyGiving > 0 && d.lfyGiving > 0)
          .length /
          activeLastYear) *
        100
      : 0;

  // Breakdown by constituency
  const constituencyGroups = filteredDonors.reduce(
    (acc, donor) => {
      const type = donor.constituency;
      if (!acc[type]) {
        acc[type] = { count: 0, totalValue: 0 };
      }
      acc[type].count++;
      acc[type].totalValue += donor.lifetimeGiving;
      return acc;
    },
    {} as Record<string, { count: number; totalValue: number }>
  );

  const byConstituency = Object.entries(constituencyGroups)
    .map(([type, data]) => ({
      type,
      count: data.count,
      totalValue: data.totalValue,
      percentage: (data.count / totalCount) * 100,
      avgGiving: data.totalValue / data.count,
    }))
    .sort((a, b) => b.totalValue - a.totalValue);

  // Breakdown by state (extract from location)
  const stateGroups = filteredDonors.reduce(
    (acc, donor) => {
      const state = donor.location.split(', ')[1] || 'Unknown';
      if (!acc[state]) {
        acc[state] = { count: 0, totalValue: 0 };
      }
      acc[state].count++;
      acc[state].totalValue += donor.lifetimeGiving;
      return acc;
    },
    {} as Record<string, { count: number; totalValue: number }>
  );

  const byState = Object.entries(stateGroups)
    .map(([state, data]) => ({
      state,
      count: data.count,
      totalValue: data.totalValue,
      percentage: (data.count / totalCount) * 100,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  return {
    success: true,
    data: {
      donors: filteredDonors,
      summary: {
        totalCount,
        totalGiving,
        avgGiving,
        majorDonorCount,
        activeThisYear,
        activeLastYear,
        retentionRate,
      },
      breakdowns: {
        byConstituency,
        byState,
      },
    },
  };
}

/**
 * AI SDK Tool Definition
 */
export const getDonorsByConstituencyTool = tool({
  description:
    'Analyze donors by constituency type (alumni, parents, friends, foundation, corporation). Shows breakdowns, engagement metrics, and retention rates. Use for understanding donor composition and targeting strategies.',
  inputSchema: z.object({
    constituency: z
      .string()
      .optional()
      .describe(
        'Specific constituency to filter (e.g., "alumni", "parents", "friend"). Leave empty for analysis of all constituencies.'
      ),
  }),
  execute: async (input) => {
    const result = await getDonorsByConstituency(input);
    return result;
  },
});
