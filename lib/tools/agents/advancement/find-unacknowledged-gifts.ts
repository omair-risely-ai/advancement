/**
 * Tool: find_unacknowledged_gifts
 *
 * Find gifts that haven't been acknowledged yet, prioritized by amount.
 * Critical for donor stewardship and thank-you letter campaigns.
 *
 * Used by: AdvancementAgent
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonations } from '@/lib/mock-data/donations';
import { mockDonors } from '@/lib/mock-data/donors';

/**
 * Implementation function
 */
export async function findUnacknowledgedGifts(params: {
  daysBack?: number;
  minAmount?: number;
  limit?: number;
}): Promise<{
  success: boolean;
  data?: {
    gifts: Array<{
      transactionId: string;
      donorId: string;
      donorName: string;
      donorEmail: string;
      amount: number;
      giftDate: string;
      designation: string;
      paymentMethod: string;
      daysSinceGift: number;
      constituency: string;
      lifetimeGiving: number;
    }>;
    summary: {
      totalCount: number;
      totalAmount: number;
      avgAmount: number;
      oldestUnacknowledged: number;
    };
  };
  error?: string;
}> {
  const { daysBack = 30, minAmount = 0, limit = 50 } = params;

  const today = new Date();
  const cutoffDate = new Date(today);
  cutoffDate.setDate(cutoffDate.getDate() - daysBack);

  // Filter unacknowledged gifts within date range
  const unacknowledgedGifts = mockDonations
    .filter((txn) => {
      const giftDate = new Date(txn.gift_date);
      return (
        !txn.acknowledgment_sent &&
        giftDate >= cutoffDate &&
        txn.amount >= minAmount
      );
    })
    .map((txn) => {
      // Find donor info
      const donor = mockDonors.find((d) => d.donor_id === txn.donor_id);
      const donorName = donor
        ? donor.organization_name || `${donor.first_name || ''} ${donor.last_name || ''}`.trim()
        : 'Unknown';
      const donorEmail = donor?.primary_email || '';

      const giftDate = new Date(txn.gift_date);
      const daysSinceGift = Math.floor(
        (today.getTime() - giftDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      return {
        transactionId: txn.transaction_id,
        donorId: txn.donor_id,
        donorName,
        donorEmail,
        amount: txn.amount,
        giftDate: txn.gift_date,
        designation: txn.designation || 'Unrestricted',
        paymentMethod: txn.payment_method || txn.type || 'Unknown',
        daysSinceGift,
        constituency: donor?.constituency || 'unknown',
        lifetimeGiving: donor?.lifetime_giving || 0,
      };
    })
    // Sort by amount descending (highest first)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit);

  const totalAmount = unacknowledgedGifts.reduce((sum, g) => sum + g.amount, 0);
  const oldestDays = unacknowledgedGifts.length > 0
    ? Math.max(...unacknowledgedGifts.map((g) => g.daysSinceGift))
    : 0;

  return {
    success: true,
    data: {
      gifts: unacknowledgedGifts,
      summary: {
        totalCount: unacknowledgedGifts.length,
        totalAmount,
        avgAmount: unacknowledgedGifts.length > 0 ? totalAmount / unacknowledgedGifts.length : 0,
        oldestUnacknowledged: oldestDays,
      },
    },
  };
}

/**
 * AI SDK Tool Definition
 */
export const findUnacknowledgedGiftsTool = tool({
  description:
    'Find gifts that have not been acknowledged yet. Use for thank-you letter campaigns and donor stewardship. Returns gifts sorted by amount (highest first).',
  inputSchema: z.object({
    daysBack: z
      .number()
      .optional()
      .default(30)
      .describe('Number of days to look back for unacknowledged gifts (default: 30)'),
    minAmount: z
      .number()
      .optional()
      .default(0)
      .describe('Minimum gift amount to include (default: 0)'),
    limit: z
      .number()
      .optional()
      .default(50)
      .describe('Maximum number of results to return (default: 50)'),
  }),
  execute: async (input) => {
    const result = await findUnacknowledgedGifts(input);
    return result;
  },
});
