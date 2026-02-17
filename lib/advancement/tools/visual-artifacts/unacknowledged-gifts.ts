/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Unacknowledged Gifts Tool
 *
 * Creates a visual artifact showing gifts that need acknowledgment.
 */

import { z } from 'zod';
import { tool } from 'ai';
import { mockGifts, mockDonors } from '../../data';
import { generateId, formatCurrency, type VisualArtifactToolProps } from './utils';

/**
 * Creates an Unacknowledged Gifts artifact
 */
export const createUnacknowledgedGiftsArtifact = ({ dataStream }: VisualArtifactToolProps) =>
  tool({
    description: 'Create an Unacknowledged Gifts dashboard showing gifts that need thank-you notes. Opens in a side panel. Use for "Who needs a thank you?", "Show unacknowledged gifts", "What gifts haven\'t been thanked?".',

    inputSchema: z.object({
      daysBack: z.number().optional().default(90).describe('Number of days to look back for gifts'),
      minAmount: z.number().optional().describe('Minimum gift amount to include'),
      limit: z.number().optional().default(100).describe('Maximum number of gifts to display'),
    }),

    execute: async ({ daysBack = 90, minAmount, limit = 100 }) => {
      const artifactId = generateId();
      const title = 'Unacknowledged Gifts';

      // Phase 1: Send processing state
      dataStream.write({
        type: 'data-createVisualArtifact',
        id: artifactId,
        data: {
          status: 'processing',
          artifactType: 'unacknowledged_gifts',
          title,
          props: null,
        },
      });

      try {
        const now = new Date();
        const cutoffDate = new Date(now.getTime() - daysBack * 24 * 60 * 60 * 1000);

        // Filter unacknowledged gifts
        const donorMap = new Map(mockDonors.map(d => [d.id, d]));

        let unacknowledgedGifts = mockGifts
          .filter(gift => {
            const giftDate = new Date(gift.giftDate);
            const isRecent = giftDate >= cutoffDate;
            const isUnacknowledged = !gift.acknowledged;
            const meetsMinAmount = minAmount ? (gift.amount || 0) >= minAmount : true;
            return isRecent && isUnacknowledged && meetsMinAmount;
          })
          .map(gift => {
            const donor = donorMap.get(gift.donorId);
            const giftDate = new Date(gift.giftDate);
            const daysSinceGift = Math.floor((now.getTime() - giftDate.getTime()) / (1000 * 60 * 60 * 24));
            const amount = Number(gift.amount || 0);

            // Determine urgency based on amount and time
            let urgency: 'urgent' | 'high' | 'medium' | 'low' = 'low';
            if (amount >= 10000) urgency = 'urgent';
            else if (amount >= 5000) urgency = 'high';
            else if (amount >= 1000) urgency = 'medium';

            // Escalate if pending too long
            if (daysSinceGift >= 14 && urgency === 'medium') urgency = 'high';
            if (daysSinceGift >= 30 && urgency === 'high') urgency = 'urgent';

            return {
              id: gift.id,
              amount,
              date: giftDate.toISOString().split('T')[0],
              designation: gift.designation || 'General Fund',
              donor: {
                id: gift.donorId,
                name: donor ? `${donor.firstName || ''} ${donor.lastName || ''}`.trim() || donor.organizationName || 'Unknown' : 'Unknown',
                email: donor?.email,
                phone: donor?.phone,
                constituency: donor?.constituency || 'Unknown',
              },
              daysSinceGift,
              priority: urgency,
              acknowledged: false,
            };
          })
          .sort((a, b) => {
            const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
            if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
              return priorityOrder[a.priority] - priorityOrder[b.priority];
            }
            return b.amount - a.amount;
          });

        if (unacknowledgedGifts.length === 0) {
          dataStream.write({
            type: 'data-createVisualArtifact',
            id: artifactId,
            data: {
              status: 'error',
              artifactType: 'unacknowledged_gifts',
              title,
              props: null,
              error: `No unacknowledged gifts found in the last ${daysBack} days.`,
            },
          });
          return { artifactId, title, message: 'No unacknowledged gifts found.' };
        }

        // Calculate summary metrics
        const totalAmount = unacknowledgedGifts.reduce((sum, g) => sum + g.amount, 0);
        const urgentCount = unacknowledgedGifts.filter(g => g.priority === 'urgent').length;
        const highCount = unacknowledgedGifts.filter(g => g.priority === 'high').length;

        const props = {
          title,
          dateRange: {
            start: cutoffDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            end: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          },
          summary: {
            totalGifts: unacknowledgedGifts.length,
            totalAmount,
            urgentCount,
            highCount,
            avgDaysPending: Math.round(unacknowledgedGifts.reduce((sum, g) => sum + g.daysSinceGift, 0) / unacknowledgedGifts.length),
          },
          gifts: unacknowledgedGifts.slice(0, limit),
          metadata: {
            source: 'Mock Data',
            generatedAt: new Date().toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            }),
          },
        };

        // Phase 2: Send success
        dataStream.write({
          type: 'data-createVisualArtifact',
          id: artifactId,
          data: {
            status: 'success',
            artifactType: 'unacknowledged_gifts',
            title,
            props,
          },
        });

        return {
          artifactId,
          title,
          message: `Unacknowledged Gifts: ${unacknowledgedGifts.length} gifts totaling ${formatCurrency(totalAmount, true)}. ${urgentCount} urgent, ${highCount} high priority.`,
        };
      } catch (error: any) {
        console.error('[createUnacknowledgedGiftsArtifact] Error:', error);
        dataStream.write({
          type: 'data-createVisualArtifact',
          id: artifactId,
          data: {
            status: 'error',
            artifactType: 'unacknowledged_gifts',
            title,
            props: null,
            error: error.message,
          },
        });
        return { artifactId, title, message: `Error: ${error.message}` };
      }
    },
  });

/**
 * Tool wrapper for showUnacknowledgedGifts
 */
export const showUnacknowledgedGiftsTool = createUnacknowledgedGiftsArtifact;

export default createUnacknowledgedGiftsArtifact;
