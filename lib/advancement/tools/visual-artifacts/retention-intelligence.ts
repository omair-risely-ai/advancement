/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Retention Intelligence Dashboard Tool
 *
 * Creates a dashboard showing donor retention analysis.
 */

import { z } from 'zod';
import { tool } from 'ai';
import { mockDonors } from '../../data';
import { generateId, formatCurrency, getConstituency, type VisualArtifactToolProps } from './utils';

/**
 * Creates a Retention Intelligence Dashboard artifact
 */
export const createRetentionIntelligenceDashboard = ({ dataStream }: VisualArtifactToolProps) =>
  tool({
    description: 'Create a Retention Intelligence Dashboard showing donor retention rates by segment, LYBUNT/SYBUNT analysis. Opens in a side panel. Use for "Show retention analysis", "What\'s my retention rate?", "LYBUNT analysis".',

    inputSchema: z.object({
      fiscalYear: z.string().optional().describe('Fiscal year to analyze'),
      limit: z.number().optional().default(100).describe('Maximum number of lapsed donors to display'),
    }),

    execute: async ({ fiscalYear, limit = 100 }) => {
      const artifactId = generateId();
      const title = 'Retention Intelligence Dashboard';

      dataStream.write({
        type: 'data-createVisualArtifact',
        id: artifactId,
        data: {
          status: 'processing',
          artifactType: 'retention_intelligence',
          title,
          props: null,
        },
      });

      try {
        const now = new Date();

        // Calculate retention metrics
        const cfyDonors = mockDonors.filter(d => Number(d.cfyGiving || 0) > 0);
        const lfyDonors = mockDonors.filter(d => Number(d.lfyGiving || 0) > 0);
        const retainedDonors = mockDonors.filter(d =>
          Number(d.lfyGiving || 0) > 0 && Number(d.cfyGiving || 0) > 0
        );

        const overallRetentionRate = lfyDonors.length > 0
          ? (retainedDonors.length / lfyDonors.length) * 100
          : 0;

        // LYBUNT donors
        const lybuntDonors = mockDonors.filter(d =>
          Number(d.lfyGiving || 0) > 0 && Number(d.cfyGiving || 0) === 0
        );
        const lybuntValue = lybuntDonors.reduce((sum, d) => sum + Number(d.lfyGiving || 0), 0);

        // SYBUNT donors (simplified - gave 2+ years ago, not since)
        const sybuntDonors = mockDonors.filter(d => {
          const lastGiftDate = d.lastGiftDate ? new Date(d.lastGiftDate) : null;
          if (!lastGiftDate) return false;
          const daysSinceGift = Math.floor((now.getTime() - lastGiftDate.getTime()) / (1000 * 60 * 60 * 24));
          return daysSinceGift > 730 && Number(d.lifetimeGiving || 0) > 0;
        });
        const sybuntValue = sybuntDonors.reduce((sum, d) => sum + Number(d.lfyGiving || d.lifetimeGiving || 0), 0);

        // Total lapsed
        const totalLost = lybuntDonors.length + sybuntDonors.length;
        const revenueAtRisk = lybuntValue + sybuntValue;

        // Retention by constituency
        const constituencyMap = new Map<string, {
          cfyDonors: number;
          lfyDonors: number;
          retained: number;
          lost: number;
          lostValue: number;
        }>();

        mockDonors.forEach(donor => {
          const constituency = getConstituency(donor);
          if (!constituencyMap.has(constituency)) {
            constituencyMap.set(constituency, {
              cfyDonors: 0,
              lfyDonors: 0,
              retained: 0,
              lost: 0,
              lostValue: 0,
            });
          }
          const data = constituencyMap.get(constituency)!;

          if (Number(donor.cfyGiving || 0) > 0) data.cfyDonors++;
          if (Number(donor.lfyGiving || 0) > 0) {
            data.lfyDonors++;
            if (Number(donor.cfyGiving || 0) > 0) {
              data.retained++;
            } else {
              data.lost++;
              data.lostValue += Number(donor.lfyGiving || 0);
            }
          }
        });

        const retentionBySegment = Array.from(constituencyMap.entries())
          .filter(([_, data]) => data.lfyDonors > 0)
          .map(([segment, data]) => ({
            segment,
            fyRetentionRate: data.lfyDonors > 0 ? (data.retained / data.lfyDonors) * 100 : 0,
            cfyDonors: data.cfyDonors,
            lfyDonors: data.lfyDonors,
            retained: data.retained,
            lost: data.lost,
            lostValue: data.lostValue,
          }))
          .sort((a, b) => b.lfyDonors - a.lfyDonors);

        // Build lapsed donor list
        const lapsedDonors = [...lybuntDonors, ...sybuntDonors].map(donor => {
          const lastGiftDate = donor.lastGiftDate ? new Date(donor.lastGiftDate) : null;
          const daysSinceLastGift = lastGiftDate
            ? Math.floor((now.getTime() - lastGiftDate.getTime()) / (1000 * 60 * 60 * 24))
            : 999;
          const lfyGiving = Number(donor.lfyGiving || 0);
          const lifetimeGiving = Number(donor.lifetimeGiving || 0);

          const type = lfyGiving > 0 && Number(donor.cfyGiving || 0) === 0
            ? 'LYBUNT' as const
            : daysSinceLastGift > 730
              ? 'SYBUNT' as const
              : 'Lapsed' as const;

          const urgency = lifetimeGiving >= 25000 ? 'critical' as const
            : lifetimeGiving >= 10000 ? 'high' as const
              : lifetimeGiving >= 5000 ? 'medium' as const
                : 'low' as const;

          return {
            id: donor.id,
            name: `${donor.firstName || ''} ${donor.lastName || ''}`.trim() || donor.organizationName || 'Unknown',
            constituency: getConstituency(donor),
            lifetimeGiving,
            lfyGiving,
            yearsGiving: Math.ceil(lifetimeGiving / (lfyGiving || 1000)),
            lastGiftDate: lastGiftDate?.toISOString().split('T')[0] || 'Unknown',
            daysSinceLastGift,
            type,
            urgency,
          };
        })
          .sort((a, b) => b.lifetimeGiving - a.lifetimeGiving)
          .slice(0, limit);

        const props = {
          title,
          fiscalYear: fiscalYear || 'FY25',
          lastUpdated: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          summary: {
            overallRetentionRate,
            previousRetentionRate: overallRetentionRate - 2, // Mock previous
            totalDonorsLost: totalLost,
            revenueAtRisk,
            lybuntCount: lybuntDonors.length,
            lybuntValue,
            sybuntCount: sybuntDonors.length,
            sybuntValue,
          },
          retentionBySegment,
          lapsedDonors,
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
            artifactType: 'retention_intelligence',
            title,
            props,
          },
        });

        return {
          artifactId,
          title,
          message: `Retention Intelligence: ${overallRetentionRate.toFixed(1)}% retention rate. ${lybuntDonors.length} LYBUNT (${formatCurrency(lybuntValue, true)}), ${sybuntDonors.length} SYBUNT.`,
        };
      } catch (error: any) {
        console.error('[createRetentionIntelligenceDashboard] Error:', error);
        dataStream.write({
          type: 'data-createVisualArtifact',
          id: artifactId,
          data: {
            status: 'error',
            artifactType: 'retention_intelligence',
            title,
            props: null,
            error: error.message,
          },
        });
        return { artifactId, title, message: `Error: ${error.message}` };
      }
    },
  });

export const showRetentionDashboardTool = createRetentionIntelligenceDashboard;
export default createRetentionIntelligenceDashboard;
