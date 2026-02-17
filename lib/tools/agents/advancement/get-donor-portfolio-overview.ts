/**
 * Tool: get_donor_portfolio_overview
 *
 * Returns an overview of the user's donor portfolio with aggregate statistics,
 * capacity analysis, and donors needing attention.
 *
 * Used by: AdvancementAgent
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors } from '@/lib/mock-data/donors';

/**
 * Portfolio overview data structure
 */
interface PortfolioOverview {
  totalDonors: number;
  totalCapacity: number;
  totalLifetimeGiving: number;
  totalCFYGiving: number;
  avgGiftSize: number;
  majorDonorCount: number;
  lybuntCount: number;
  needsAttentionCount: number;

  // Breakdown by constituency
  constituencyBreakdown: Array<{
    constituency: string;
    count: number;
    totalGiving: number;
  }>;

  // Donors needing attention
  donorsNeedingAttention: Array<{
    donorId: string;
    name: string;
    email: string;
    reason: string;
    lifetimeGiving: number;
    lastGiftDate: string;
    capacity: number;
  }>;

  // Top donors by lifetime giving
  topDonors: Array<{
    donorId: string;
    name: string;
    lifetimeGiving: number;
    cfyGiving: number;
    constituency: string;
  }>;
}

/**
 * Implementation function
 */
export async function getDonorPortfolioOverview(): Promise<PortfolioOverview> {
  const today = new Date();
  const oneYearAgo = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());

  // Calculate aggregate stats
  let totalCapacity = 0;
  let totalLifetimeGiving = 0;
  let totalCFYGiving = 0;
  let majorDonorCount = 0;
  let lybuntCount = 0;
  const donorsNeedingAttention: PortfolioOverview['donorsNeedingAttention'] = [];
  const constituencyMap = new Map<string, { count: number; totalGiving: number }>();

  for (const donor of mockDonors) {
    const name = donor.organization_name || `${donor.first_name || ''} ${donor.last_name || ''}`.trim();
    const lifetimeGiving = donor.lifetime_giving || 0;
    const cfyGiving = donor.cfy_giving || 0;
    const lfyGiving = donor.lfy_giving || 0;
    const capacity = donor.capacity_rating || lifetimeGiving * 3;
    const lastGiftDate = donor.last_gift_date ? new Date(donor.last_gift_date) : null;

    totalCapacity += capacity;
    totalLifetimeGiving += lifetimeGiving;
    totalCFYGiving += cfyGiving;

    // Count major donors
    if (lifetimeGiving >= 10000) {
      majorDonorCount++;
    }

    // Identify LYBUNT donors (gave last year, not this year)
    if (lfyGiving > 0 && cfyGiving === 0) {
      lybuntCount++;
      donorsNeedingAttention.push({
        donorId: donor.donor_id,
        name,
        email: donor.primary_email || '',
        reason: 'LYBUNT - Gave last year, not yet this year',
        lifetimeGiving,
        lastGiftDate: donor.last_gift_date || '',
        capacity,
      });
    }

    // Identify donors with stale engagement (no gift in 18+ months)
    if (lastGiftDate && lastGiftDate < oneYearAgo) {
      const monthsSinceGift = Math.floor((today.getTime() - lastGiftDate.getTime()) / (1000 * 60 * 60 * 24 * 30));
      if (monthsSinceGift >= 18 && !donorsNeedingAttention.some(d => d.donorId === donor.donor_id)) {
        donorsNeedingAttention.push({
          donorId: donor.donor_id,
          name,
          email: donor.primary_email || '',
          reason: `No gift in ${monthsSinceGift} months`,
          lifetimeGiving,
          lastGiftDate: donor.last_gift_date || '',
          capacity,
        });
      }
    }

    // Track constituency breakdown
    const constituency = donor.constituency || 'Unknown';
    const existing = constituencyMap.get(constituency) || { count: 0, totalGiving: 0 };
    constituencyMap.set(constituency, {
      count: existing.count + 1,
      totalGiving: existing.totalGiving + lifetimeGiving,
    });
  }

  // Sort donors needing attention by capacity (high-value first)
  donorsNeedingAttention.sort((a, b) => b.capacity - a.capacity);

  // Get top donors
  const topDonors = [...mockDonors]
    .sort((a, b) => (b.lifetime_giving || 0) - (a.lifetime_giving || 0))
    .slice(0, 5)
    .map(donor => ({
      donorId: donor.donor_id,
      name: donor.organization_name || `${donor.first_name || ''} ${donor.last_name || ''}`.trim(),
      lifetimeGiving: donor.lifetime_giving || 0,
      cfyGiving: donor.cfy_giving || 0,
      constituency: donor.constituency || 'Unknown',
    }));

  // Convert constituency map to array
  const constituencyBreakdown = Array.from(constituencyMap.entries())
    .map(([constituency, data]) => ({
      constituency,
      count: data.count,
      totalGiving: data.totalGiving,
    }))
    .sort((a, b) => b.totalGiving - a.totalGiving);

  return {
    totalDonors: mockDonors.length,
    totalCapacity,
    totalLifetimeGiving,
    totalCFYGiving,
    avgGiftSize: mockDonors.length > 0 ? totalLifetimeGiving / mockDonors.reduce((sum, d) => sum + (d.total_gift_count || 1), 0) : 0,
    majorDonorCount,
    lybuntCount,
    needsAttentionCount: donorsNeedingAttention.length,
    constituencyBreakdown,
    donorsNeedingAttention: donorsNeedingAttention.slice(0, 10), // Top 10 by capacity
    topDonors,
  };
}

/**
 * AI SDK Tool Definition
 */
export const getDonorPortfolioOverviewTool = tool({
  description:
    'Get an overview of your donor portfolio. Returns total donors, total capacity, lifetime giving, donors needing attention (LYBUNT, lapsed), and breakdown by constituency. Use this for portfolio-level insights.',
  inputSchema: z.object({}),
  execute: async () => {
    const overview = await getDonorPortfolioOverview();

    return {
      success: true,
      data: overview,
    };
  },
});
