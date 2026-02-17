/**
 * Tool: find_lapsed_donors
 *
 * Find donors who haven't given in a specified number of years.
 * Use for reactivation campaigns and lapsed donor outreach.
 *
 * Used by: AdvancementAgent
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors } from '@/lib/mock-data/donors';

/**
 * Calculate years since last gift
 */
function calculateYearsLapsed(lastGiftDate: string): number {
  const lastGift = new Date(lastGiftDate);
  const today = new Date();
  const diffMs = today.getTime() - lastGift.getTime();
  const diffYears = diffMs / (1000 * 60 * 60 * 24 * 365.25);
  return Math.floor(diffYears);
}

/**
 * Implementation function
 */
export async function findLapsedDonors(params: {
  yearsLapsed?: number;
  minLifetimeGiving?: number;
  limit?: number;
  lybuntOnly?: boolean;
  sybuntOnly?: boolean;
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
      yearsLapsed: number;
    }>;
    summary: {
      totalCount: number;
      totalLostRevenue: number;
      avgLifetimeGiving: number;
      majorDonorCount: number;
      avgYearsLapsed: number;
    };
    breakdowns: {
      byYears: Array<{ years: number; count: number; totalValue: number }>;
      byConstituency: Array<{ type: string; count: number; totalValue: number }>;
    };
  };
  error?: string;
}> {
  const { yearsLapsed = 2, minLifetimeGiving, limit = 100, lybuntOnly = false, sybuntOnly = false } = params;

  // Filter donors based on LYBUNT/SYBUNT flags or years lapsed
  let filteredDonors = mockDonors
    .filter((d) => {
      if (lybuntOnly) return d.is_lybunt === true;
      if (sybuntOnly) return d.is_sybunt === true;
      return calculateYearsLapsed(d.last_gift_date) >= yearsLapsed;
    })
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
      yearsLapsed: calculateYearsLapsed(d.last_gift_date),
    }));

  if (minLifetimeGiving) {
    filteredDonors = filteredDonors.filter(
      (donor) => donor.lifetimeGiving >= minLifetimeGiving
    );
  }

  filteredDonors = filteredDonors.slice(0, limit);

  // Calculate summary statistics
  const totalCount = filteredDonors.length;
  const totalLostRevenue = filteredDonors.reduce(
    (sum, d) => sum + d.lifetimeGiving,
    0
  );
  const avgLifetimeGiving =
    totalCount > 0 ? totalLostRevenue / totalCount : 0;
  const majorDonorCount = filteredDonors.filter(
    (d) => d.lifetimeGiving >= 10000
  ).length;
  const avgYearsLapsed =
    totalCount > 0
      ? filteredDonors.reduce((sum, d) => sum + d.yearsLapsed, 0) / totalCount
      : 0;

  // Breakdown by years lapsed
  const byYears = [2, 3, 4, 5].map((years) => ({
    years,
    count: filteredDonors.filter((d) => d.yearsLapsed === years).length,
    totalValue: filteredDonors
      .filter((d) => d.yearsLapsed === years)
      .reduce((sum, d) => sum + d.lifetimeGiving, 0),
  }));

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

  const byConstituency = Object.entries(constituencyGroups).map(
    ([type, data]) => ({
      type,
      count: data.count,
      totalValue: data.totalValue,
    })
  );

  return {
    success: true,
    data: {
      donors: filteredDonors,
      summary: {
        totalCount,
        totalLostRevenue,
        avgLifetimeGiving,
        majorDonorCount,
        avgYearsLapsed,
      },
      breakdowns: {
        byYears,
        byConstituency,
      },
    },
  };
}

/**
 * AI SDK Tool Definition
 */
export const findLapsedDonorsTool = tool({
  description:
    "Find lapsed donors including LYBUNT (Last Year But Unfortunately Not This year) and SYBUNT (Some Years But Unfortunately Not This year) donors. Use for reactivation campaigns and lapsed donor outreach.",
  inputSchema: z.object({
    yearsLapsed: z
      .number()
      .optional()
      .default(2)
      .describe('Number of years since last gift (default: 2). Ignored if lybuntOnly or sybuntOnly is true.'),
    minLifetimeGiving: z
      .number()
      .optional()
      .describe(
        'Minimum lifetime giving to include (e.g., 1000 for $1000+). Leave empty for all donors.'
      ),
    limit: z
      .number()
      .optional()
      .default(100)
      .describe('Maximum number of results to return (default: 100)'),
    lybuntOnly: z
      .boolean()
      .optional()
      .default(false)
      .describe('Set to true to only return LYBUNT donors (gave last fiscal year but not this year)'),
    sybuntOnly: z
      .boolean()
      .optional()
      .default(false)
      .describe('Set to true to only return SYBUNT donors (gave some years ago but not recently)'),
  }),
  execute: async (input) => {
    const result = await findLapsedDonors(input);
    return result;
  },
});
