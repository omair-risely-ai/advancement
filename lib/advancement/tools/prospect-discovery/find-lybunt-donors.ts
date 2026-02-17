/**
 * Find LYBUNT Donors Tool
 * Find donors who gave last year but not this year
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors, mockContacts } from '../../data';
import { DonorGridResult, DonorGridItem } from '../../types';
import { formatCurrency, parseLocation } from '../../utils';

/**
 * Calculate urgency/risk score for LYBUNT donors
 */
function calculateLYBUNTUrgency(donor: typeof mockDonors[0]): {
  urgency: 'critical' | 'high' | 'medium' | 'low';
  riskScore: number;
} {
  const lifetime = donor.lifetimeGiving;
  const lfy = donor.lfyGiving || 0;
  const yearsOfGiving = donor.numberOfFYsGave || 0;

  let riskScore = 0;

  // Factor 1: LFY giving amount
  if (lfy >= 10000) riskScore += 40;
  else if (lfy >= 5000) riskScore += 30;
  else if (lfy >= 1000) riskScore += 20;
  else riskScore += 10;

  // Factor 2: Lifetime giving
  if (lifetime >= 50000) riskScore += 30;
  else if (lifetime >= 25000) riskScore += 20;
  else if (lifetime >= 10000) riskScore += 15;
  else riskScore += 5;

  // Factor 3: Years of consistent giving
  if (yearsOfGiving >= 10) riskScore += 30;
  else if (yearsOfGiving >= 5) riskScore += 20;
  else if (yearsOfGiving >= 3) riskScore += 10;

  // Determine urgency
  let urgency: 'critical' | 'high' | 'medium' | 'low';
  if (riskScore >= 80) urgency = 'critical';
  else if (riskScore >= 60) urgency = 'high';
  else if (riskScore >= 40) urgency = 'medium';
  else urgency = 'low';

  return { urgency, riskScore };
}

/**
 * Find LYBUNT donors (Last Year But Unfortunately Not This Year)
 */
export const findLYBUNTDonorsTool = tool({
  description: 'Find LYBUNT donors - those who gave last fiscal year but have not given this year. Returns donors with urgency ratings and risk scores.',

  inputSchema: z.object({
    minLFYGiving: z.number().optional().describe('Minimum LFY giving amount to filter (default: 0)'),
    minLifetimeGiving: z.number().optional().describe('Minimum lifetime giving to filter'),
    constituency: z.string().optional().describe('Filter by constituency (alumni, parent, friend, etc.)'),
    limit: z.number().optional().describe('Maximum results (default: 50)'),
  }),

  execute: async ({
    minLFYGiving = 0,
    minLifetimeGiving = 0,
    constituency,
    limit = 50,
  }): Promise<DonorGridResult> => {
    // Filter for LYBUNT donors
    let lybuntDonors = mockDonors.filter(donor => {
      // LYBUNT: CFY = 0 and LFY > 0
      if ((donor.cfyGiving || 0) > 0) return false;
      if ((donor.lfyGiving || 0) <= 0) return false;

      // Apply filters
      if (minLFYGiving > 0 && (donor.lfyGiving || 0) < minLFYGiving) return false;
      if (minLifetimeGiving > 0 && donor.lifetimeGiving < minLifetimeGiving) return false;
      if (constituency && donor.constituency !== constituency) return false;

      return true;
    });

    // Calculate urgency and sort by risk score
    const withUrgency = lybuntDonors.map(donor => {
      const { urgency, riskScore } = calculateLYBUNTUrgency(donor);
      return { donor, urgency, riskScore };
    });

    withUrgency.sort((a, b) => b.riskScore - a.riskScore);

    const results: DonorGridItem[] = withUrgency.slice(0, limit).map(({ donor, urgency, riskScore }) => {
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
        givingPattern: 'lybunt',
        assignedOfficer: donor.assignedOfficer,
        city: location.city,
        state: location.state,
        yearsOfGiving: donor.numberOfFYsGave,
        urgency,
        riskScore,
      };
    });

    const criticalCount = results.filter(r => r.urgency === 'critical').length;
    const highCount = results.filter(r => r.urgency === 'high').length;

    return {
      component: 'DonorGridCard',
      title: 'LYBUNT Donors',
      subtitle: `${results.length} donors who gave last year but not this year (${criticalCount} critical, ${highCount} high priority)`,
      donors: results,
      searchType: 'lybunt',
      summary: {
        totalDonors: results.length,
        totalGiven: results.reduce((sum, r) => sum + (r.lastGiftAmount || 0), 0),
        totalGifts: results.length,
        avgGift: results.length > 0
          ? Math.round(results.reduce((sum, r) => sum + (r.lastGiftAmount || 0), 0) / results.length)
          : 0,
      },
      reasoning: `Found ${results.length} LYBUNT donors. ${criticalCount} are marked critical due to high lifetime value and consistent giving history. These donors represent significant renewal potential and should be prioritized for outreach.`,
      metadata: {
        source: 'donor_database',
        toolName: 'findLYBUNTDonors',
        recordCount: results.length,
        criticalCount,
        highCount,
      },
    };
  },
});

export default findLYBUNTDonorsTool;
