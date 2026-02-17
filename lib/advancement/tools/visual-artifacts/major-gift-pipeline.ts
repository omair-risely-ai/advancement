/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Major Gift Pipeline Dashboard Tool
 *
 * Creates a dashboard showing major gift prospect pipeline.
 */

import { z } from 'zod';
import { tool } from 'ai';
import { mockDonors } from '../../data';
import { generateId, formatCurrency, getConstituency, type VisualArtifactToolProps } from './utils';

/**
 * Creates a Major Gift Pipeline Dashboard artifact
 */
export const createMajorGiftPipelineDashboard = ({ dataStream }: VisualArtifactToolProps) =>
  tool({
    description: 'Create a Major Gift Pipeline Dashboard showing major donor prospects by stage with capacity indicators. Opens in a side panel. Use for "Show major gift pipeline", "Who are my major gift prospects?", "Pipeline analysis".',

    inputSchema: z.object({
      minLifetimeGiving: z.number().optional().default(10000).describe('Minimum lifetime giving to qualify as major donor'),
      limit: z.number().optional().default(100).describe('Maximum number of prospects to display'),
    }),

    execute: async ({ minLifetimeGiving = 10000, limit = 100 }) => {
      const artifactId = generateId();
      const title = 'Major Gift Pipeline Dashboard';

      dataStream.write({
        type: 'data-createVisualArtifact',
        id: artifactId,
        data: {
          status: 'processing',
          artifactType: 'major_gift_pipeline',
          title,
          props: null,
        },
      });

      try {
        // Filter major donors
        const majorDonors = mockDonors.filter(d =>
          Number(d.lifetimeGiving || 0) >= minLifetimeGiving
        ).sort((a, b) => Number(b.lifetimeGiving || 0) - Number(a.lifetimeGiving || 0));

        if (majorDonors.length === 0) {
          dataStream.write({
            type: 'data-createVisualArtifact',
            id: artifactId,
            data: {
              status: 'error',
              artifactType: 'major_gift_pipeline',
              title,
              props: null,
              error: `No major donors found with lifetime giving >= ${formatCurrency(minLifetimeGiving)}.`,
            },
          });
          return { artifactId, title, message: 'No major donors found.' };
        }

        // Determine stage based on metrics
        function getStage(donor: typeof majorDonors[0]): 'Discovery' | 'Cultivation' | 'Solicitation' | 'Closed' | 'Stewardship' {
          const rfm = Number(donor.rfmScore || 50);
          const cfy = Number(donor.cfyGiving || 0);
          const lfy = Number(donor.lfyGiving || 0);
          const velocity = Number(donor.velocityScore || 0);

          if (rfm >= 70 && cfy > 0) return 'Stewardship';
          if (rfm > 60 && velocity > 0) return 'Solicitation';
          if (rfm >= 50 && lfy > 0) return 'Cultivation';
          return 'Discovery';
        }

        // Determine capacity
        function getCapacityIndicator(donor: typeof majorDonors[0]): 'High' | 'Medium' | 'Low' {
          const lifetime = Number(donor.lifetimeGiving || 0);
          const rfm = Number(donor.rfmScore || 50);

          if (lifetime >= 100000 || rfm >= 80) return 'High';
          if (lifetime >= 50000 || rfm >= 60) return 'Medium';
          return 'Low';
        }

        // Transform to prospects
        const allProspects = majorDonors.map(donor => {
          const stage = getStage(donor);
          const rfmScore = Number(donor.rfmScore || Math.floor(Math.random() * 40) + 40);
          const velocityScore = Number(donor.velocityScore || Math.floor(Math.random() * 20) - 10);
          const consistencyScore = Number(donor.consistencyScore || Math.floor(Math.random() * 50) + 30);

          // Ask ready: RFM > 60, velocity > 0, consistency > 50%
          const askReady = rfmScore > 60 && velocityScore > 0 && consistencyScore > 50;

          return {
            id: donor.id,
            name: `${donor.firstName || ''} ${donor.lastName || ''}`.trim() || donor.organizationName || 'Unknown',
            constituency: getConstituency(donor),
            lifetimeGiving: Number(donor.lifetimeGiving || 0),
            rfmScore,
            velocityScore,
            consistencyScore,
            cfyGiving: Number(donor.cfyGiving || 0),
            lfyGiving: Number(donor.lfyGiving || 0),
            stage,
            askReady,
            capacityIndicator: getCapacityIndicator(donor),
            assignedOfficer: donor.assignedOfficer || 'Unassigned',
          };
        });

        // Group by stage
        const stageMap = new Map<string, typeof allProspects>();
        allProspects.forEach(p => {
          if (!stageMap.has(p.stage)) stageMap.set(p.stage, []);
          stageMap.get(p.stage)!.push(p);
        });

        const totalPipelineValue = allProspects.reduce((sum, p) => sum + p.lifetimeGiving, 0);

        const pipelineByStage = Array.from(stageMap.entries())
          .map(([stage, prospects]) => ({
            stage,
            count: prospects.length,
            totalCapacity: prospects.reduce((sum, p) => sum + p.lifetimeGiving, 0),
            avgCapacity: prospects.reduce((sum, p) => sum + p.lifetimeGiving, 0) / prospects.length,
            percentage: (prospects.reduce((sum, p) => sum + p.lifetimeGiving, 0) / totalPipelineValue) * 100,
          }))
          .sort((a, b) => {
            const order = ['Discovery', 'Cultivation', 'Solicitation', 'Closed', 'Stewardship'];
            return order.indexOf(a.stage) - order.indexOf(b.stage);
          });

        // Ask ready prospects
        const askReadyProspects = allProspects
          .filter(p => p.askReady)
          .sort((a, b) => b.rfmScore - a.rfmScore)
          .slice(0, limit);

        const props = {
          title,
          lastUpdated: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          summary: {
            totalPipelineValue,
            prospectCount: majorDonors.length,
            avgCapacity: totalPipelineValue / majorDonors.length,
            askReadyCount: askReadyProspects.length,
          },
          pipelineByStage,
          askReadyProspects,
          allProspects: allProspects.slice(0, limit),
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
            artifactType: 'major_gift_pipeline',
            title,
            props,
          },
        });

        return {
          artifactId,
          title,
          message: `Major Gift Pipeline: ${majorDonors.length} prospects, ${formatCurrency(totalPipelineValue, true)} total value. ${askReadyProspects.length} ready to ask.`,
        };
      } catch (error: any) {
        console.error('[createMajorGiftPipelineDashboard] Error:', error);
        dataStream.write({
          type: 'data-createVisualArtifact',
          id: artifactId,
          data: {
            status: 'error',
            artifactType: 'major_gift_pipeline',
            title,
            props: null,
            error: error.message,
          },
        });
        return { artifactId, title, message: `Error: ${error.message}` };
      }
    },
  });

export const showMajorGiftPipelineTool = createMajorGiftPipelineDashboard;
export default createMajorGiftPipelineDashboard;
