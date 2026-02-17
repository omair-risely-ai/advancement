/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Executive Command Center Tool
 *
 * Creates a comprehensive executive dashboard with key metrics.
 */

import { z } from 'zod';
import { tool } from 'ai';
import { mockDonors, mockGifts, mockPledges } from '../../data';
import { generateId, formatCurrency, getConstituency, getCurrentFiscalYear, type VisualArtifactToolProps } from './utils';

/**
 * Creates an Executive Command Center artifact
 */
export const createExecutiveCommandCenter = ({ dataStream }: VisualArtifactToolProps) =>
  tool({
    description: 'Create an Executive Command Center dashboard showing key metrics, revenue at risk, and opportunities. Opens in a side panel. Use for "Show me the executive dashboard", "What\'s my fundraising status?", "Give me an overview".',

    inputSchema: z.object({
      fiscalYear: z.string().optional().describe('Fiscal year to analyze (e.g., "FY25"). Defaults to current.'),
    }),

    execute: async ({ fiscalYear }) => {
      const artifactId = generateId();
      const title = 'Executive Command Center';

      // Phase 1: Send processing state
      dataStream.write({
        type: 'data-createVisualArtifact',
        id: artifactId,
        data: {
          status: 'processing',
          artifactType: 'executive_command_center',
          title,
          props: null,
        },
      });

      try {
        const currentFY = getCurrentFiscalYear();
        const fyString = fiscalYear || `FY${String(currentFY).slice(-2)}`;

        // Calculate metrics from mock data
        const totalRaised = mockDonors.reduce((sum, d) => sum + Number(d.cfyGiving || 0), 0);
        const previousRaised = mockDonors.reduce((sum, d) => sum + Number(d.lfyGiving || 0), 0);
        const donorCount = mockDonors.filter(d => Number(d.cfyGiving || 0) > 0).length;
        const previousDonorCount = mockDonors.filter(d => Number(d.lfyGiving || 0) > 0).length;

        // LYBUNT donors (gave last year, not this year)
        const lybuntDonors = mockDonors.filter(d =>
          Number(d.lfyGiving || 0) > 0 && Number(d.cfyGiving || 0) === 0
        );
        const lybuntAmount = lybuntDonors.reduce((sum, d) => sum + Number(d.lfyGiving || 0), 0);

        // Overdue pledges
        const now = new Date();
        const overduePledges = mockPledges.filter(p => {
          const dueDate = new Date(p.dueDate);
          return dueDate < now && (p.amountPaid || 0) < (p.amountDue || p.pledgeAmount || 0);
        });
        const overdueAmount = overduePledges.reduce((sum, p) =>
          sum + ((p.amountDue || p.pledgeAmount || 0) - (p.amountPaid || 0)), 0
        );

        // Unassigned major donors
        const unassignedMajorDonors = mockDonors.filter(d =>
          Number(d.lifetimeGiving || 0) >= 10000 && !d.assignedOfficer
        );

        // Calculate retention rate
        const retainedDonors = mockDonors.filter(d =>
          Number(d.lfyGiving || 0) > 0 && Number(d.cfyGiving || 0) > 0
        ).length;
        const retentionRate = previousDonorCount > 0 ? (retainedDonors / previousDonorCount) * 100 : 0;

        // Group by constituency
        const constituencyMap = new Map<string, { totalValue: number; donorCount: number }>();
        mockDonors.forEach(donor => {
          const constituency = getConstituency(donor);
          if (!constituencyMap.has(constituency)) {
            constituencyMap.set(constituency, { totalValue: 0, donorCount: 0 });
          }
          const data = constituencyMap.get(constituency)!;
          data.totalValue += Number(donor.cfyGiving || 0);
          data.donorCount++;
        });

        const totalConstituencyValue = Array.from(constituencyMap.values()).reduce((sum, c) => sum + c.totalValue, 0);
        const constituencies = Array.from(constituencyMap.entries())
          .map(([type, data]) => ({
            type,
            totalValue: data.totalValue,
            donorCount: data.donorCount,
            percentage: totalConstituencyValue > 0 ? (data.totalValue / totalConstituencyValue) * 100 : 0,
          }))
          .filter(c => c.totalValue > 0)
          .sort((a, b) => b.totalValue - a.totalValue)
          .slice(0, 8);

        // Build risk items
        const riskItems = [
          ...lybuntDonors.slice(0, 3).map(d => ({
            id: d.id,
            type: 'lybunt' as const,
            donorName: `${d.firstName || ''} ${d.lastName || ''}`.trim() || d.organizationName || 'Unknown',
            amount: Number(d.lfyGiving || 0),
            details: `Last gave ${formatCurrency(Number(d.lfyGiving || 0))} in LFY`,
            urgency: Number(d.lfyGiving || 0) >= 5000 ? 'critical' as const : 'high' as const,
          })),
          ...overduePledges.slice(0, 2).map(p => {
            const donor = mockDonors.find(d => d.id === p.donorId);
            return {
              id: p.id,
              type: 'overdue_pledge' as const,
              donorName: donor ? `${donor.firstName || ''} ${donor.lastName || ''}`.trim() || 'Unknown' : 'Unknown',
              amount: (p.amountDue || p.pledgeAmount || 0) - (p.amountPaid || 0),
              details: `Due ${new Date(p.dueDate).toLocaleDateString()}`,
              urgency: 'high' as const,
            };
          }),
        ];

        // Build opportunity items
        const opportunityItems = unassignedMajorDonors.slice(0, 5).map(d => ({
          id: d.id,
          type: 'unassigned' as const,
          donorName: `${d.firstName || ''} ${d.lastName || ''}`.trim() || d.organizationName || 'Unknown',
          lifetimeValue: Number(d.lifetimeGiving || 0),
          details: `${getConstituency(d)} - No officer assigned`,
        }));

        const props = {
          title,
          fiscalYear: fyString,
          lastUpdated: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          metrics: {
            totalRaised: {
              value: totalRaised,
              previousValue: previousRaised,
              changePercent: previousRaised > 0 ? ((totalRaised - previousRaised) / previousRaised) * 100 : 0,
              trend: totalRaised >= previousRaised ? 'up' as const : 'down' as const,
            },
            donorCount: {
              value: donorCount,
              previousValue: previousDonorCount,
              changePercent: previousDonorCount > 0 ? ((donorCount - previousDonorCount) / previousDonorCount) * 100 : 0,
              trend: donorCount >= previousDonorCount ? 'up' as const : 'down' as const,
            },
            retentionRate: {
              value: retentionRate,
              changePercent: 0,
              trend: retentionRate >= 50 ? 'up' as const : 'down' as const,
            },
            avgGift: {
              value: donorCount > 0 ? totalRaised / donorCount : 0,
              changePercent: 0,
              trend: 'neutral' as const,
            },
          },
          revenueAtRisk: {
            lybunt: { count: lybuntDonors.length, amount: lybuntAmount },
            overduePledges: { count: overduePledges.length, amount: overdueAmount },
            patternBreaks: { count: 0, amount: 0 },
            totalAtRisk: lybuntAmount + overdueAmount,
            items: riskItems,
          },
          opportunities: {
            unassignedMajorDonors: {
              count: unassignedMajorDonors.length,
              lifetimeValue: unassignedMajorDonors.reduce((sum, d) => sum + Number(d.lifetimeGiving || 0), 0),
            },
            patternDeviationsPositive: { count: 0 },
            items: opportunityItems,
          },
          constituencies,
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
            artifactType: 'executive_command_center',
            title,
            props,
          },
        });

        return {
          artifactId,
          title,
          message: `Executive Dashboard: ${formatCurrency(totalRaised, true)} raised CFY, ${donorCount} donors, ${retentionRate.toFixed(1)}% retention. ${formatCurrency(lybuntAmount + overdueAmount, true)} at risk.`,
        };
      } catch (error: any) {
        console.error('[createExecutiveCommandCenter] Error:', error);
        dataStream.write({
          type: 'data-createVisualArtifact',
          id: artifactId,
          data: {
            status: 'error',
            artifactType: 'executive_command_center',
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
 * Tool wrapper for showExecutiveDashboard
 */
export const showExecutiveDashboardTool = createExecutiveCommandCenter;

export default createExecutiveCommandCenter;
