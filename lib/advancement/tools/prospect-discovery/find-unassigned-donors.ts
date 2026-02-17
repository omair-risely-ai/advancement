/**
 * Find Unassigned Donors Tool
 * Find donors without an assigned gift officer who meet criteria for assignment
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors, mockContacts } from '../../data';
import { DonorGridResult, DonorGridItem } from '../../types';
import { formatCurrency, calculateGivingPattern, parseLocation, generateReasonToInvestigate } from '../../utils';

/**
 * Find donors without an assigned officer
 */
export const findUnassignedDonorsTool = tool({
  description: 'Find donors who have no assigned gift officer but meet criteria for portfolio assignment. Useful for identifying prospects who need cultivation.',

  inputSchema: z.object({
    minLifetimeGiving: z.number().optional().describe('Minimum lifetime giving (default: 5000)'),
    minRFMScore: z.number().optional().describe('Minimum RFM score (default: 50)'),
    limit: z.number().optional().describe('Maximum results (default: 25)'),
  }),

  execute: async ({
    minLifetimeGiving = 5000,
    minRFMScore = 50,
    limit = 25,
  }): Promise<DonorGridResult> => {
    // Filter for unassigned donors meeting criteria
    const unassignedDonors = mockDonors.filter(donor => {
      // Must be unassigned
      if (donor.assignedOfficer) return false;

      // Must meet minimum criteria
      if (donor.lifetimeGiving < minLifetimeGiving) return false;
      if (minRFMScore > 0 && (donor.rfmScore || 0) < minRFMScore) return false;

      // Should be active
      if (donor.status === 'deceased' || donor.status === 'do_not_contact') return false;

      return true;
    });

    // Sort by lifetime giving
    const sorted = unassignedDonors.sort((a, b) => b.lifetimeGiving - a.lifetimeGiving).slice(0, limit);

    const results: DonorGridItem[] = sorted.map(donor => {
      const pattern = calculateGivingPattern(donor);
      const location = parseLocation(donor.sfAddress);
      const contact = mockContacts.find(c => c.donorId === donor.id);
      const reason = generateReasonToInvestigate(donor, pattern);

      return {
        id: donor.id,
        sfId: donor.sfId,
        name: donor.organizationName || `${donor.firstName || ''} ${donor.lastName || ''}`.trim(),
        email: contact?.email || donor.primaryEmail,
        phone: contact?.phone || donor.primaryPhone,
        constituency: donor.constituency,
        lifetimeGiving: donor.lifetimeGiving,
        lifetimeGivingFormatted: formatCurrency(donor.lifetimeGiving),
        lastGiftAmount: donor.lastGiftAmount,
        lastGiftDate: donor.lastGiftDate?.toISOString().split('T')[0],
        rfmScore: donor.rfmScore,
        givingPattern: pattern,
        assignedOfficer: null,
        city: location.city,
        state: location.state,
        reasonToInvestigate: reason,
      };
    });

    const totalValue = results.reduce((sum, r) => sum + r.lifetimeGiving, 0);

    return {
      component: 'DonorGridCard',
      title: 'Unassigned Donors',
      subtitle: `${results.length} donors with $${minLifetimeGiving.toLocaleString()}+ lifetime giving without an assigned officer`,
      donors: results,
      searchType: 'unassigned',
      summary: {
        totalDonors: results.length,
        totalGiven: totalValue,
        totalGifts: results.reduce((sum, r) => sum + 1, 0),
        avgGift: results.length > 0 ? Math.round(totalValue / results.length) : 0,
      },
      reasoning: `Found ${results.length} high-value donors without portfolio assignment. Total lifetime giving: ${formatCurrency(totalValue)}. These donors represent untapped cultivation opportunities.`,
      metadata: {
        source: 'donor_database',
        toolName: 'findUnassignedDonors',
        recordCount: results.length,
        totalLifetimeGiving: totalValue,
      },
    };
  },
});

export default findUnassignedDonorsTool;
