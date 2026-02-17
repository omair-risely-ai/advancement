/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Campaign Performance Dashboard Tool
 *
 * Creates a dashboard showing campaign/fund performance metrics.
 */

import { z } from 'zod';
import { tool } from 'ai';
import { mockGifts, mockDonors } from '../../data';
import { generateId, formatCurrency, getCurrentFiscalYear, getFiscalYearString, type VisualArtifactToolProps } from './utils';

/**
 * Creates a Campaign Performance Dashboard artifact
 */
export const createCampaignPerformanceDashboard = ({ dataStream }: VisualArtifactToolProps) =>
  tool({
    description: 'Create a Campaign Performance Dashboard showing giving by designation with YoY comparison. Opens in a side panel. Use for "How are our campaigns doing?", "Show fund performance", "Compare giving by designation".',

    inputSchema: z.object({
      fiscalYear: z.string().optional().describe('Fiscal year to analyze (e.g., "FY25"). Defaults to current.'),
      limit: z.number().optional().default(100).describe('Maximum number of donors to show per designation'),
    }),

    execute: async ({ fiscalYear, limit = 100 }) => {
      const artifactId = generateId();
      const title = 'Campaign Performance Dashboard';

      const currentFY = getCurrentFiscalYear();
      const fyString = fiscalYear || getFiscalYearString(currentFY);
      const lfyString = getFiscalYearString(currentFY - 1);

      dataStream.write({
        type: 'data-createVisualArtifact',
        id: artifactId,
        data: {
          status: 'processing',
          artifactType: 'campaign_performance',
          title,
          props: null,
        },
      });

      try {
        // Build donor map
        const donorMap = new Map(mockDonors.map(d => [d.id, d]));

        // Simulate CFY and LFY gifts by designation
        const cfyByDesignation = new Map<string, { amount: number; donors: Map<string, any> }>();
        const lfyByDesignation = new Map<string, number>();

        mockGifts.forEach(gift => {
          const designation = gift.designation || 'General Fund';
          const amount = Number(gift.amount || 0);
          const donor = donorMap.get(gift.donorId);

          // Simulate CFY gifts (70% chance)
          if (Math.random() > 0.3) {
            if (!cfyByDesignation.has(designation)) {
              cfyByDesignation.set(designation, { amount: 0, donors: new Map() });
            }
            const data = cfyByDesignation.get(designation)!;
            data.amount += amount;

            if (donor && !data.donors.has(gift.donorId)) {
              data.donors.set(gift.donorId, {
                id: gift.donorId,
                name: `${donor.firstName || ''} ${donor.lastName || ''}`.trim() || donor.organizationName || 'Unknown',
                amount: 0,
                constituency: donor.constituency || 'Unknown',
              });
            }
            if (data.donors.has(gift.donorId)) {
              data.donors.get(gift.donorId).amount += amount;
            }
          }

          // Simulate LFY gifts (60% chance)
          if (Math.random() > 0.4) {
            lfyByDesignation.set(designation, (lfyByDesignation.get(designation) || 0) + amount * 0.9);
          }
        });

        if (cfyByDesignation.size === 0 && lfyByDesignation.size === 0) {
          dataStream.write({
            type: 'data-createVisualArtifact',
            id: artifactId,
            data: {
              status: 'error',
              artifactType: 'campaign_performance',
              title,
              props: null,
              error: 'No giving data found for the specified fiscal years.',
            },
          });
          return { artifactId, title, message: 'No giving data found.' };
        }

        // Combine designations
        const allDesignations = new Set([...cfyByDesignation.keys(), ...lfyByDesignation.keys()]);

        const designations = Array.from(allDesignations).map(designation => {
          const cfyData = cfyByDesignation.get(designation);
          const cfyAmount = cfyData?.amount || 0;
          const lfyAmount = lfyByDesignation.get(designation) || 0;
          const change = cfyAmount - lfyAmount;
          const changePercent = lfyAmount > 0 ? (change / lfyAmount) * 100 : (cfyAmount > 0 ? 100 : 0);

          const donorsList = cfyData
            ? Array.from(cfyData.donors.values()).sort((a, b) => b.amount - a.amount).slice(0, limit)
            : [];

          return {
            designation,
            cfyAmount,
            lfyAmount,
            change,
            changePercent,
            donorCount: cfyData?.donors.size || 0,
            donors: donorsList,
          };
        }).sort((a, b) => b.cfyAmount - a.cfyAmount);

        // Calculate summary
        const totalRaisedCFY = designations.reduce((sum, d) => sum + d.cfyAmount, 0);
        const totalRaisedLFY = designations.reduce((sum, d) => sum + d.lfyAmount, 0);
        const overallChange = totalRaisedCFY - totalRaisedLFY;
        const overallChangePercent = totalRaisedLFY > 0 ? (overallChange / totalRaisedLFY) * 100 : 0;

        const topDesignation = designations[0]?.designation || 'N/A';
        const topDesignationAmount = designations[0]?.cfyAmount || 0;

        const props = {
          title,
          fiscalYear: fyString,
          lastUpdated: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          summary: {
            totalRaisedCFY,
            totalRaisedLFY,
            designationCount: allDesignations.size,
            topDesignation,
            topDesignationAmount,
            overallChange,
            overallChangePercent,
          },
          designations,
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
            artifactType: 'campaign_performance',
            title,
            props,
          },
        });

        return {
          artifactId,
          title,
          message: `Campaign Performance: ${designations.length} designations, ${formatCurrency(totalRaisedCFY, true)} raised CFY (${overallChange >= 0 ? '+' : ''}${overallChangePercent.toFixed(1)}% YoY). Top fund: ${topDesignation} (${formatCurrency(topDesignationAmount, true)}).`,
        };
      } catch (error: any) {
        console.error('[createCampaignPerformanceDashboard] Error:', error);
        dataStream.write({
          type: 'data-createVisualArtifact',
          id: artifactId,
          data: {
            status: 'error',
            artifactType: 'campaign_performance',
            title,
            props: null,
            error: error.message,
          },
        });
        return { artifactId, title, message: `Error: ${error.message}` };
      }
    },
  });

export const showCampaignDashboardTool = createCampaignPerformanceDashboard;
export default createCampaignPerformanceDashboard;
