/**
 * Detect Giving Crescendo Tool
 * Find donors with increasing giving year-over-year
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors, mockContacts } from '../../data';
import { DonorGridResult, DonorGridItem } from '../../types';
import { formatCurrency, parseLocation } from '../../utils';

/**
 * Calculate year-over-year growth rate
 */
function calculateGrowthRate(donor: typeof mockDonors[0]): number {
  const cfy = donor.cfyGiving || 0;
  const lfy = donor.lfyGiving || 0;

  if (lfy === 0) {
    // If no LFY giving but has CFY, treat as infinite growth (cap at 1000%)
    return cfy > 0 ? 1000 : 0;
  }

  return Math.round(((cfy - lfy) / lfy) * 100);
}

/**
 * Detect giving crescendo - donors with increasing giving
 */
export const detectGivingCrescendoTool = tool({
  description: 'Find donors showing a crescendo giving pattern - those whose giving has increased year-over-year. Great for identifying upgrade candidates.',

  inputSchema: z.object({
    minGrowthRate: z.number().optional().describe('Minimum YoY growth rate percentage (default: 20)'),
    minCFYGiving: z.number().optional().describe('Minimum current fiscal year giving (default: 500)'),
    limit: z.number().optional().describe('Maximum results (default: 25)'),
  }),

  execute: async ({
    minGrowthRate = 20,
    minCFYGiving = 500,
    limit = 25,
  }): Promise<DonorGridResult> => {
    // Filter for crescendo donors
    const crescendoDonors = mockDonors.filter(donor => {
      const cfy = donor.cfyGiving || 0;
      const lfy = donor.lfyGiving || 0;

      // Must have CFY giving above minimum
      if (cfy < minCFYGiving) return false;

      // Must have given last year (otherwise it's not crescendo, it's reactivation)
      if (lfy === 0) return false;

      // Must show growth
      const growthRate = calculateGrowthRate(donor);
      if (growthRate < minGrowthRate) return false;

      return true;
    });

    // Calculate growth and sort by growth rate
    const withGrowth = crescendoDonors.map(donor => ({
      donor,
      growthRate: calculateGrowthRate(donor),
    }));

    withGrowth.sort((a, b) => b.growthRate - a.growthRate);

    const results: DonorGridItem[] = withGrowth.slice(0, limit).map(({ donor, growthRate }) => {
      const location = parseLocation(donor.sfAddress);
      const contact = mockContacts.find(c => c.donorId === donor.id);

      return {
        id: donor.id,
        sfId: donor.sfId,
        name: donor.organizationName || `${donor.firstName || ''} ${donor.lastName || ''}`.trim(),
        email: contact?.email || donor.primaryEmail,
        constituency: donor.constituency,
        lifetimeGiving: donor.lifetimeGiving,
        lifetimeGivingFormatted: formatCurrency(donor.lifetimeGiving),
        lastGiftAmount: donor.lastGiftAmount,
        lastGiftDate: donor.lastGiftDate?.toISOString().split('T')[0],
        rfmScore: donor.rfmScore,
        givingPattern: 'crescendo',
        assignedOfficer: donor.assignedOfficer,
        city: location.city,
        state: location.state,
        growthRate,
        cfyGiving: donor.cfyGiving,
        cfyGivingFormatted: formatCurrency(donor.cfyGiving || 0),
        lfyGiving: donor.lfyGiving,
      };
    });

    const totalCFY = results.reduce((sum, r) => sum + (r.cfyGiving || 0), 0);
    const avgGrowth = results.length > 0
      ? Math.round(results.reduce((sum, r) => sum + (r.growthRate || 0), 0) / results.length)
      : 0;

    return {
      component: 'DonorGridCard',
      title: 'Crescendo Donors',
      subtitle: `${results.length} donors with ${minGrowthRate}%+ YoY giving growth`,
      donors: results,
      searchType: 'crescendo',
      summary: {
        totalDonors: results.length,
        totalGiven: totalCFY,
        totalGifts: results.length,
        avgGift: results.length > 0 ? Math.round(totalCFY / results.length) : 0,
      },
      reasoning: `Found ${results.length} donors showing crescendo giving patterns with average ${avgGrowth}% growth. These donors are prime candidates for upgrade asks and deeper engagement.`,
      metadata: {
        source: 'donor_database',
        toolName: 'detectGivingCrescendo',
        recordCount: results.length,
        averageGrowthRate: avgGrowth,
      },
    };
  },
});

export default detectGivingCrescendoTool;
