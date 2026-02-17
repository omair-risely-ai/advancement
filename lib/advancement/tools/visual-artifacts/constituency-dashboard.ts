/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Constituency Dashboard Tool
 *
 * Creates a visual dashboard showing donor distribution by constituency type.
 */

import { z } from 'zod';
import { tool } from 'ai';
import { mockDonors } from '../../data';
import { generateId, formatCurrency, getConstituency, type VisualArtifactToolProps } from './utils';

/**
 * Creates a Constituency Dashboard artifact
 */
export const createConstituencyDashboard = ({ dataStream }: VisualArtifactToolProps) =>
  tool({
    description: 'Create a Constituency Dashboard showing donor distribution by constituency type with giving metrics. Opens in a side panel. Use for "Show me constituency breakdown", "Who are my donors by type?", "constituency analysis".',

    inputSchema: z.object({
      limit: z.number().optional().default(100).describe('Maximum number of donors to display per constituency'),
    }),

    execute: async ({ limit = 100 }) => {
      const artifactId = generateId();
      const title = 'Constituency Dashboard';

      // Phase 1: Send processing state
      dataStream.write({
        type: 'data-createVisualArtifact',
        id: artifactId,
        data: {
          status: 'processing',
          artifactType: 'constituency_dashboard',
          title,
          props: null,
        },
      });

      try {
        // Process mock donors
        const donors = mockDonors;

        if (donors.length === 0) {
          dataStream.write({
            type: 'data-createVisualArtifact',
            id: artifactId,
            data: {
              status: 'error',
              artifactType: 'constituency_dashboard',
              title,
              props: null,
              error: 'No donors found in the database.',
            },
          });
          return { artifactId, title, message: 'No donors found.' };
        }

        // Group by constituency
        const constituencyMap = new Map<string, {
          donors: typeof donors;
          totalGiving: number;
          avgGift: number;
        }>();

        donors.forEach(donor => {
          const constituency = getConstituency(donor);
          if (!constituencyMap.has(constituency)) {
            constituencyMap.set(constituency, { donors: [], totalGiving: 0, avgGift: 0 });
          }
          const data = constituencyMap.get(constituency)!;
          data.donors.push(donor);
          data.totalGiving += Number(donor.lifetimeGiving || 0);
        });

        // Calculate averages and sort
        const totalGiving = Array.from(constituencyMap.values()).reduce((sum, d) => sum + d.totalGiving, 0);

        const constituencies = Array.from(constituencyMap.entries())
          .map(([type, data]) => ({
            type,
            count: data.donors.length,
            totalValue: data.totalGiving,
            avgGiving: data.donors.length > 0 ? data.totalGiving / data.donors.length : 0,
            percentage: totalGiving > 0 ? (data.totalGiving / totalGiving) * 100 : 0,
            color: '', // Will be assigned by component
            donors: data.donors.slice(0, limit).map(d => ({
              id: d.id,
              name: d.organizationName || `${d.firstName || ''} ${d.lastName || ''}`.trim() || 'Unknown',
              lifetimeGiving: Number(d.lifetimeGiving || 0),
              cfyGiving: Number(d.cfyGiving || 0),
              lfyGiving: Number(d.lfyGiving || 0),
            })),
          }))
          .sort((a, b) => b.totalValue - a.totalValue);

        // Calculate average giving across all donors
        const avgGiving = donors.length > 0 ? totalGiving / donors.length : 0;

        const props = {
          title,
          lastUpdated: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          summary: {
            totalDonors: donors.length,
            totalGiving,
            avgGiving,
            majorDonorCount: donors.filter(d => Number(d.lifetimeGiving || 0) >= 10000).length,
          },
          constituencies,
          metadata: {
            source: 'Mock Data',
            analysisDate: new Date().toLocaleString('en-US', {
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
            artifactType: 'constituency_dashboard',
            title,
            props,
          },
        });

        return {
          artifactId,
          title,
          message: `Constituency Dashboard created showing ${constituencies.length} constituencies, ${donors.length} total donors, and ${formatCurrency(totalGiving, true)} in total giving.`,
        };
      } catch (error: any) {
        console.error('[createConstituencyDashboard] Error:', error);
        dataStream.write({
          type: 'data-createVisualArtifact',
          id: artifactId,
          data: {
            status: 'error',
            artifactType: 'constituency_dashboard',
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
 * Tool wrapper for showConstituencyDashboard
 */
export const showConstituencyDashboardTool = createConstituencyDashboard;

export default createConstituencyDashboard;
