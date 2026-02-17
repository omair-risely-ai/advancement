/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Portfolio Health Dashboard Tool
 *
 * Creates a dashboard showing portfolio health and at-risk donors.
 */

import { z } from 'zod';
import { tool } from 'ai';
import { mockDonors, mockPledges } from '../../data';
import { generateId, formatCurrency, getConstituency, type VisualArtifactToolProps } from './utils';

/**
 * Creates a Portfolio Health Dashboard artifact
 */
export const createPortfolioHealthDashboard = ({ dataStream }: VisualArtifactToolProps) =>
  tool({
    description: 'Create a Portfolio Health Dashboard showing donor risk analysis, at-risk donors, and retention metrics. Opens in a side panel. Use for "Show portfolio health", "Who is at risk?", "Donor retention analysis".',

    inputSchema: z.object({
      limit: z.number().optional().default(100).describe('Maximum number of at-risk donors to display'),
    }),

    execute: async ({ limit = 100 }) => {
      const artifactId = generateId();
      const title = 'Portfolio Health Dashboard';

      dataStream.write({
        type: 'data-createVisualArtifact',
        id: artifactId,
        data: {
          status: 'processing',
          artifactType: 'portfolio_health',
          title,
          props: null,
        },
      });

      try {
        const now = new Date();

        // Identify at-risk donors
        const donorsAtRisk: Array<{
          id: string;
          name: string;
          constituency: string;
          lifetimeGiving: number;
          lastGiftDate: string;
          lastGiftAmount: number;
          riskType: 'lybunt' | 'pattern_break' | 'overdue_pledge' | 'lapsed';
          riskScore: number;
          urgency: 'critical' | 'high' | 'medium' | 'low';
          reason: string;
          daysSinceLastGift: number;
          yearsOfGiving?: number;
        }> = [];

        // LYBUNT donors
        mockDonors.forEach(donor => {
          const lfyGiving = Number(donor.lfyGiving || 0);
          const cfyGiving = Number(donor.cfyGiving || 0);
          const lifetimeGiving = Number(donor.lifetimeGiving || 0);
          const lastGiftDate = donor.lastGiftDate ? new Date(donor.lastGiftDate) : null;
          const daysSinceLastGift = lastGiftDate
            ? Math.floor((now.getTime() - lastGiftDate.getTime()) / (1000 * 60 * 60 * 24))
            : 999;

          if (lfyGiving > 0 && cfyGiving === 0) {
            const urgency = lfyGiving >= 10000 ? 'critical' : lfyGiving >= 5000 ? 'high' : lfyGiving >= 1000 ? 'medium' : 'low';
            donorsAtRisk.push({
              id: donor.id,
              name: `${donor.firstName || ''} ${donor.lastName || ''}`.trim() || donor.organizationName || 'Unknown',
              constituency: getConstituency(donor),
              lifetimeGiving,
              lastGiftDate: lastGiftDate?.toISOString().split('T')[0] || 'Unknown',
              lastGiftAmount: lfyGiving,
              riskType: 'lybunt',
              riskScore: Math.min(100, Math.round(lfyGiving / 100)),
              urgency,
              reason: `Gave ${formatCurrency(lfyGiving)} last year, nothing this year`,
              daysSinceLastGift,
            });
          }
        });

        // Overdue pledges
        mockPledges.forEach(pledge => {
          const dueDate = new Date(pledge.dueDate);
          const amountDue = (pledge.amountDue || pledge.pledgeAmount || 0) - (pledge.amountPaid || 0);
          if (dueDate < now && amountDue > 0) {
            const donor = mockDonors.find(d => d.id === pledge.donorId);
            if (donor) {
              donorsAtRisk.push({
                id: pledge.id,
                name: `${donor.firstName || ''} ${donor.lastName || ''}`.trim() || donor.organizationName || 'Unknown',
                constituency: getConstituency(donor),
                lifetimeGiving: Number(donor.lifetimeGiving || 0),
                lastGiftDate: dueDate.toISOString().split('T')[0],
                lastGiftAmount: amountDue,
                riskType: 'overdue_pledge',
                riskScore: Math.min(100, Math.round(amountDue / 100)),
                urgency: amountDue >= 10000 ? 'critical' : amountDue >= 5000 ? 'high' : 'medium',
                reason: `Pledge ${formatCurrency(amountDue)} overdue since ${dueDate.toLocaleDateString()}`,
                daysSinceLastGift: Math.floor((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)),
              });
            }
          }
        });

        // Sort by urgency and amount
        donorsAtRisk.sort((a, b) => {
          const urgencyOrder = { critical: 0, high: 1, medium: 2, low: 3 };
          if (urgencyOrder[a.urgency] !== urgencyOrder[b.urgency]) {
            return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
          }
          return b.lastGiftAmount - a.lastGiftAmount;
        });

        // Calculate summary
        const atRiskValue = donorsAtRisk.reduce((sum, d) => sum + d.lastGiftAmount, 0);
        const healthyDonors = mockDonors.filter(d => Number(d.cfyGiving || 0) > 0);
        const healthyValue = healthyDonors.reduce((sum, d) => sum + Number(d.cfyGiving || 0), 0);

        // Retention rate
        const lfyDonors = mockDonors.filter(d => Number(d.lfyGiving || 0) > 0).length;
        const retainedDonors = mockDonors.filter(d =>
          Number(d.lfyGiving || 0) > 0 && Number(d.cfyGiving || 0) > 0
        ).length;
        const retentionRate = lfyDonors > 0 ? (retainedDonors / lfyDonors) * 100 : 0;

        // Risk breakdown
        const lybuntDonors = donorsAtRisk.filter(d => d.riskType === 'lybunt');
        const overduePledgeDonors = donorsAtRisk.filter(d => d.riskType === 'overdue_pledge');

        const props = {
          title,
          lastUpdated: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          summary: {
            totalDonors: mockDonors.length,
            atRiskCount: donorsAtRisk.length,
            atRiskValue,
            healthyCount: healthyDonors.length,
            healthyValue,
            retentionRate,
          },
          riskBreakdown: {
            lybunt: {
              count: lybuntDonors.length,
              value: lybuntDonors.reduce((sum, d) => sum + d.lastGiftAmount, 0),
            },
            patternBreaks: { count: 0, value: 0 },
            overduePledges: {
              count: overduePledgeDonors.length,
              value: overduePledgeDonors.reduce((sum, d) => sum + d.lastGiftAmount, 0),
            },
            lapsed: { count: 0, value: 0 },
          },
          donorsAtRisk: donorsAtRisk.slice(0, limit),
          portfolioSegments: [],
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
            artifactType: 'portfolio_health',
            title,
            props,
          },
        });

        return {
          artifactId,
          title,
          message: `Portfolio Health: ${donorsAtRisk.length} donors at risk (${formatCurrency(atRiskValue, true)}). ${retentionRate.toFixed(1)}% retention rate.`,
        };
      } catch (error: any) {
        console.error('[createPortfolioHealthDashboard] Error:', error);
        dataStream.write({
          type: 'data-createVisualArtifact',
          id: artifactId,
          data: {
            status: 'error',
            artifactType: 'portfolio_health',
            title,
            props: null,
            error: error.message,
          },
        });
        return { artifactId, title, message: `Error: ${error.message}` };
      }
    },
  });

export const showPortfolioHealthTool = createPortfolioHealthDashboard;
export default createPortfolioHealthDashboard;
