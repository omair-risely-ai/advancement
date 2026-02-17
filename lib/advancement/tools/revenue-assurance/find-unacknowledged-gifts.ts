/**
 * Find Unacknowledged Gifts Tool
 * Identify gifts that haven't been properly thanked
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockGiving, mockDonors, mockContacts } from '../../data';
import { formatCurrency, getDonorDisplayName, daysSince, calculateDonorTier } from '../../utils';

/**
 * Find gifts that haven't been acknowledged
 */
export const findUnacknowledgedGiftsTool = tool({
  description: 'Find gifts that have not been acknowledged with a thank you letter or call. Critical for donor stewardship.',

  inputSchema: z.object({
    minAmount: z.number().optional().describe('Minimum gift amount to include (default: 0)'),
    maxDaysOld: z.number().optional().describe('Maximum days since gift (default: 90)'),
    limit: z.number().optional().describe('Maximum results (default: 25)'),
  }),

  execute: async ({
    minAmount = 0,
    maxDaysOld = 90,
    limit = 25,
  }) => {
    // Filter unacknowledged gifts
    const unacknowledged = mockGiving.filter(gift => {
      // Must be unacknowledged
      if (gift.acknowledged) return false;

      // Must meet minimum amount
      if (gift.amount < minAmount) return false;

      // Must be within date range
      const days = daysSince(gift.giftDate);
      if (days > maxDaysOld) return false;

      return true;
    });

    // Sort by amount (highest first), then by date (oldest first)
    const sorted = unacknowledged.sort((a, b) => {
      // Prioritize higher amounts
      if (b.amount !== a.amount) return b.amount - a.amount;

      // Then older gifts
      const daysA = daysSince(a.giftDate);
      const daysB = daysSince(b.giftDate);
      return daysB - daysA;
    });

    // Build results with donor information
    const results = sorted.slice(0, limit).map(gift => {
      const donor = mockDonors.find(d => d.id === gift.donorId);
      const contact = mockContacts.find(c => c.donorId === gift.donorId);
      const days = daysSince(gift.giftDate);

      return {
        gift: {
          id: gift.id,
          amount: gift.amount,
          amountFormatted: formatCurrency(gift.amount),
          date: gift.giftDate?.toISOString().split('T')[0],
          designation: gift.designationText || 'General',
          daysAgo: days,
        },
        donor: {
          id: donor?.id || 'unknown',
          name: donor ? getDonorDisplayName(donor) : 'Unknown Donor',
          email: contact?.email || donor?.primaryEmail,
          phone: contact?.phone || donor?.primaryPhone,
          tier: calculateDonorTier(donor?.lifetimeGiving || 0),
          lifetimeGiving: donor?.lifetimeGiving || 0,
        },
        urgency: days > 14 ? 'high' : days > 7 ? 'medium' : 'low',
      };
    });

    const totalValue = results.reduce((sum, r) => sum + r.gift.amount, 0);
    const urgentCount = results.filter(r => r.urgency === 'high').length;

    return {
      component: 'DataTableCard',
      title: 'Unacknowledged Gifts',
      subtitle: `${results.length} gifts totaling ${formatCurrency(totalValue)} need thank you letters`,
      gifts: results,
      summary: {
        totalGifts: results.length,
        totalValue,
        totalValueFormatted: formatCurrency(totalValue),
        urgentCount,
      },
      columns: [
        { key: 'donor.name', label: 'Donor' },
        { key: 'gift.amountFormatted', label: 'Amount' },
        { key: 'gift.designation', label: 'Designation' },
        { key: 'gift.daysAgo', label: 'Days Ago' },
        { key: 'urgency', label: 'Urgency' },
      ],
      reasoning: urgentCount > 0
        ? `${urgentCount} gifts are more than 14 days old without acknowledgment - prioritize these immediately.`
        : `Found ${results.length} unacknowledged gifts. Send thank you letters promptly to maintain donor relationships.`,
      metadata: {
        source: 'giving_database',
        toolName: 'findUnacknowledgedGifts',
        recordCount: results.length,
      },
    };
  },
});

export default findUnacknowledgedGiftsTool;
