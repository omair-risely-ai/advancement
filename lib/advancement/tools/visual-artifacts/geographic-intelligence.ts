/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Geographic Intelligence Dashboard Tool
 *
 * Creates a dashboard showing donor distribution by geography.
 */

import { z } from 'zod';
import { tool } from 'ai';
import { mockDonors } from '../../data';
import { generateId, formatCurrency, getConstituency, type VisualArtifactToolProps } from './utils';

/**
 * Creates a Geographic Intelligence Dashboard artifact
 */
export const createGeographicIntelligenceDashboard = ({ dataStream }: VisualArtifactToolProps) =>
  tool({
    description: 'Create a Geographic Intelligence Dashboard showing donor distribution by state/region. Opens in a side panel. Use for "Show geographic breakdown", "Where are my donors?", "Donors by state".',

    inputSchema: z.object({
      limit: z.number().optional().default(100).describe('Maximum number of donors to display per state'),
    }),

    execute: async ({ limit = 100 }) => {
      const artifactId = generateId();
      const title = 'Geographic Intelligence Dashboard';

      dataStream.write({
        type: 'data-createVisualArtifact',
        id: artifactId,
        data: {
          status: 'processing',
          artifactType: 'geographic_intelligence',
          title,
          props: null,
        },
      });

      try {
        // Group donors by state
        const stateMap = new Map<string, {
          donors: typeof mockDonors;
          totalGiving: number;
        }>();

        const donorsWithAddress = mockDonors.filter(d => d.state);

        donorsWithAddress.forEach(donor => {
          const state = donor.state || 'Unknown';
          if (!stateMap.has(state)) {
            stateMap.set(state, { donors: [], totalGiving: 0 });
          }
          const data = stateMap.get(state)!;
          data.donors.push(donor);
          data.totalGiving += Number(donor.lifetimeGiving || 0);
        });

        // Build state breakdown
        const stateBreakdown = Array.from(stateMap.entries())
          .map(([state, data]) => ({
            state,
            donorCount: data.donors.length,
            totalGiving: data.totalGiving,
            avgGift: data.donors.length > 0 ? data.totalGiving / data.donors.length : 0,
          }))
          .sort((a, b) => b.totalGiving - a.totalGiving);

        // Top donors by state
        const topDonorsByState = donorsWithAddress
          .map(donor => ({
            id: donor.id,
            name: `${donor.firstName || ''} ${donor.lastName || ''}`.trim() || donor.organizationName || 'Unknown',
            state: donor.state || 'Unknown',
            city: donor.city || 'Unknown',
            lifetimeGiving: Number(donor.lifetimeGiving || 0),
            constituency: getConstituency(donor),
          }))
          .sort((a, b) => b.lifetimeGiving - a.lifetimeGiving)
          .slice(0, limit);

        // Find top state
        const topState = stateBreakdown[0];

        const props = {
          title,
          lastUpdated: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          summary: {
            totalDonors: mockDonors.length,
            totalStates: stateBreakdown.length,
            donorsWithAddress: donorsWithAddress.length,
            topState: topState?.state || 'N/A',
            topStateGiving: topState?.totalGiving || 0,
          },
          stateBreakdown,
          topDonorsByState,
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
            artifactType: 'geographic_intelligence',
            title,
            props,
          },
        });

        return {
          artifactId,
          title,
          message: `Geographic Intelligence: ${stateBreakdown.length} states, ${donorsWithAddress.length} donors with addresses. Top state: ${topState?.state || 'N/A'} (${formatCurrency(topState?.totalGiving || 0, true)}).`,
        };
      } catch (error: any) {
        console.error('[createGeographicIntelligenceDashboard] Error:', error);
        dataStream.write({
          type: 'data-createVisualArtifact',
          id: artifactId,
          data: {
            status: 'error',
            artifactType: 'geographic_intelligence',
            title,
            props: null,
            error: error.message,
          },
        });
        return { artifactId, title, message: `Error: ${error.message}` };
      }
    },
  });

export const showGeographicDashboardTool = createGeographicIntelligenceDashboard;
export default createGeographicIntelligenceDashboard;
