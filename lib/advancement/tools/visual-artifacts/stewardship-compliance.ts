/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Stewardship Compliance Dashboard Tool
 *
 * Creates a dashboard showing gift acknowledgment compliance.
 */

import { z } from 'zod';
import { tool } from 'ai';
import { mockGifts, mockDonors } from '../../data';
import { generateId, formatCurrency, type VisualArtifactToolProps } from './utils';

/**
 * Creates a Stewardship Compliance Dashboard artifact
 */
export const createStewardshipComplianceDashboard = ({ dataStream }: VisualArtifactToolProps) =>
  tool({
    description: 'Create a Stewardship Compliance Dashboard showing gift acknowledgment rates and compliance metrics. Opens in a side panel. Use for "Show stewardship compliance", "What\'s my acknowledgment rate?", "Who needs a thank you?".',

    inputSchema: z.object({
      daysBack: z.number().optional().default(180).describe('Number of days to look back'),
      minAmount: z.number().optional().describe('Minimum gift amount to include'),
      limit: z.number().optional().default(100).describe('Maximum number of gifts to display'),
    }),

    execute: async ({ daysBack = 180, minAmount, limit = 100 }) => {
      const artifactId = generateId();
      const title = 'Stewardship Compliance Dashboard';

      dataStream.write({
        type: 'data-createVisualArtifact',
        id: artifactId,
        data: {
          status: 'processing',
          artifactType: 'stewardship_compliance',
          title,
          props: null,
        },
      });

      try {
        const now = new Date();
        const maxDaysBack = Math.min(daysBack, 180);
        const cutoffDate = new Date(now.getTime() - maxDaysBack * 24 * 60 * 60 * 1000);

        // Build donor map
        const donorMap = new Map(mockDonors.map(d => [d.id, d]));

        // Filter gifts
        const allGifts = mockGifts.filter(gift => {
          const giftDate = new Date(gift.giftDate);
          const isRecent = giftDate >= cutoffDate && giftDate <= now;
          const meetsMinAmount = minAmount ? (gift.amount || 0) >= minAmount : true;
          return isRecent && meetsMinAmount;
        }).map(gift => {
          const giftDate = new Date(gift.giftDate);
          const acknowledged = gift.acknowledged ?? Math.random() > 0.3;
          return {
            ...gift,
            giftDate,
            acknowledged,
            receiptSentDate: acknowledged
              ? new Date(giftDate.getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000)
              : null,
          };
        });

        if (allGifts.length === 0) {
          dataStream.write({
            type: 'data-createVisualArtifact',
            id: artifactId,
            data: {
              status: 'error',
              artifactType: 'stewardship_compliance',
              title,
              props: null,
              error: `No gifts found in the last ${daysBack} days.`,
            },
          });
          return { artifactId, title, message: 'No gifts found.' };
        }

        // Calculate metrics
        const totalGifts = allGifts.length;
        const acknowledgedGifts = allGifts.filter(g => g.acknowledged);
        const pendingGifts = allGifts.filter(g => !g.acknowledged);
        const acknowledgedCount = acknowledgedGifts.length;
        const pendingCount = pendingGifts.length;
        const acknowledgmentRate = totalGifts > 0 ? (acknowledgedCount / totalGifts) * 100 : 0;

        // Average days to acknowledge
        let totalDays = 0;
        let acknowledgedWithDate = 0;
        acknowledgedGifts.forEach(gift => {
          if (gift.receiptSentDate && gift.giftDate) {
            const days = Math.floor(
              (gift.receiptSentDate.getTime() - gift.giftDate.getTime()) / (1000 * 60 * 60 * 24)
            );
            if (days >= 0) {
              totalDays += days;
              acknowledgedWithDate++;
            }
          }
        });
        const avgDaysToAcknowledge = acknowledgedWithDate > 0 ? totalDays / acknowledgedWithDate : 0;

        // Overdue gifts (7+ days)
        const overdueThreshold = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const overdueGiftsList = pendingGifts
          .filter(g => g.giftDate < overdueThreshold)
          .map(gift => {
            const amount = Number(gift.amount || 0);
            const daysSinceGift = Math.floor((now.getTime() - gift.giftDate.getTime()) / (1000 * 60 * 60 * 24));
            const donor = donorMap.get(gift.donorId);

            let urgency: 'urgent' | 'high' | 'medium' | 'low' = 'low';
            if (amount >= 10000) urgency = 'urgent';
            else if (amount >= 5000) urgency = 'high';
            else if (amount >= 1000) urgency = 'medium';

            if (daysSinceGift >= 14 && urgency === 'medium') urgency = 'high';
            if (daysSinceGift >= 30 && urgency === 'high') urgency = 'urgent';

            return {
              id: gift.id,
              donorName: donor
                ? `${donor.firstName || ''} ${donor.lastName || ''}`.trim() || donor.organizationName || 'Unknown'
                : 'Unknown',
              donorEmail: donor?.email,
              amount,
              giftDate: gift.giftDate.toISOString().split('T')[0],
              designation: gift.designation,
              acknowledged: false,
              daysSinceGift,
              urgency,
              officer: donor?.assignedOfficer,
              constituency: donor?.constituency,
            };
          })
          .sort((a, b) => {
            const urgencyOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
            if (urgencyOrder[a.urgency] !== urgencyOrder[b.urgency]) {
              return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
            }
            return b.amount - a.amount;
          });

        const overdueCount = overdueGiftsList.length;

        // Compliance by officer
        const officerMap = new Map<string, {
          totalGifts: number;
          acknowledged: number;
          pending: number;
          totalDaysToAck: number;
          acknowledgedWithDate: number;
        }>();

        allGifts.forEach(gift => {
          const donor = donorMap.get(gift.donorId);
          const officer = donor?.assignedOfficer || 'Unassigned';
          if (!officerMap.has(officer)) {
            officerMap.set(officer, {
              totalGifts: 0,
              acknowledged: 0,
              pending: 0,
              totalDaysToAck: 0,
              acknowledgedWithDate: 0,
            });
          }
          const officerData = officerMap.get(officer)!;
          officerData.totalGifts++;
          if (gift.acknowledged) {
            officerData.acknowledged++;
            if (gift.receiptSentDate && gift.giftDate) {
              const days = Math.floor(
                (gift.receiptSentDate.getTime() - gift.giftDate.getTime()) / (1000 * 60 * 60 * 24)
              );
              if (days >= 0) {
                officerData.totalDaysToAck += days;
                officerData.acknowledgedWithDate++;
              }
            }
          } else {
            officerData.pending++;
          }
        });

        const complianceByOfficer = Array.from(officerMap.entries())
          .map(([officer, data]) => ({
            officer,
            totalGifts: data.totalGifts,
            acknowledged: data.acknowledged,
            pending: data.pending,
            avgDaysToAcknowledge: data.acknowledgedWithDate > 0 ? data.totalDaysToAck / data.acknowledgedWithDate : 0,
            acknowledgedRate: data.totalGifts > 0 ? (data.acknowledged / data.totalGifts) * 100 : 0,
          }))
          .sort((a, b) => b.totalGifts - a.totalGifts);

        // Compliance by constituency
        const constituencyMap = new Map<string, { totalGifts: number; acknowledged: number }>();
        allGifts.forEach(gift => {
          const donor = donorMap.get(gift.donorId);
          const constituency = donor?.constituency || 'Unknown';
          if (!constituencyMap.has(constituency)) {
            constituencyMap.set(constituency, { totalGifts: 0, acknowledged: 0 });
          }
          const constData = constituencyMap.get(constituency)!;
          constData.totalGifts++;
          if (gift.acknowledged) constData.acknowledged++;
        });

        const complianceByConstituency = Array.from(constituencyMap.entries())
          .map(([constituency, data]) => ({
            constituency,
            totalGifts: data.totalGifts,
            acknowledged: data.acknowledged,
            acknowledgmentRate: data.totalGifts > 0 ? (data.acknowledged / data.totalGifts) * 100 : 0,
          }))
          .filter(c => c.totalGifts > 1)
          .sort((a, b) => b.totalGifts - a.totalGifts);

        const props = {
          title,
          dateRange: {
            start: cutoffDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            end: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          },
          summary: {
            totalGifts,
            acknowledgedCount,
            pendingCount,
            acknowledgmentRate,
            avgDaysToAcknowledge,
            overdueCount,
          },
          giftsByStatus: {
            acknowledged: acknowledgedCount,
            pending: pendingCount,
          },
          overdueGifts: overdueGiftsList.slice(0, limit),
          complianceByOfficer,
          complianceByConstituency,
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

        dataStream.write({
          type: 'data-createVisualArtifact',
          id: artifactId,
          data: {
            status: 'success',
            artifactType: 'stewardship_compliance',
            title,
            props,
          },
        });

        return {
          artifactId,
          title,
          message: `Stewardship Compliance: ${acknowledgmentRate.toFixed(1)}% acknowledgment rate. ${overdueCount} gifts overdue (7+ days). ${pendingCount} pending.`,
        };
      } catch (error: any) {
        console.error('[createStewardshipComplianceDashboard] Error:', error);
        dataStream.write({
          type: 'data-createVisualArtifact',
          id: artifactId,
          data: {
            status: 'error',
            artifactType: 'stewardship_compliance',
            title,
            props: null,
            error: error.message,
          },
        });
        return { artifactId, title, message: `Error: ${error.message}` };
      }
    },
  });

export const showStewardshipDashboardTool = createStewardshipComplianceDashboard;
export default createStewardshipComplianceDashboard;
