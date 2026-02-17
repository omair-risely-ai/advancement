/**
 * Tool: analyze_major_gift_pipeline
 *
 * Analyzes major gift prospects in the pipeline to prioritize cultivation
 * and solicitation efforts. Provides insights into pipeline health,
 * stage distribution, and high-priority prospects.
 *
 * Used by: AdvancementAgent, MajorGiftsOfficer
 */

import { tool } from 'ai';
import { z } from 'zod';

/**
 * Pipeline stage types
 */
export type PipelineStage = 'IDENTIFICATION' | 'CULTIVATION' | 'SOLICITATION' | 'STEWARDSHIP';

/**
 * Priority levels
 */
export type ProspectPriority = 'HIGH' | 'MEDIUM' | 'LOW';

/**
 * Major gift prospect data structure
 */
export interface MajorGiftProspect {
  prospectId: string;
  donorId: string;
  donorName: string;
  donorEmail: string;
  capacity: number;
  askAmount: number;
  stage: PipelineStage;
  priority: ProspectPriority;
  assignedOfficer: string;
  lastContactDate: string;
  nextActionDate: string;
  nextAction: string;
  daysSinceContact: number;
  interests: string[];
  notes: string;
}

/**
 * Pipeline stage breakdown
 */
export interface StageBreakdown {
  IDENTIFICATION: number;
  CULTIVATION: number;
  SOLICITATION: number;
  STEWARDSHIP: number;
}

/**
 * Implementation function
 */
export async function analyzeMajorGiftPipeline(
  priority: 'HIGH' | 'MEDIUM' | 'LOW' | 'ALL' = 'ALL'
): Promise<{
  success: boolean;
  data?: {
    prospects: MajorGiftProspect[];
    pipelineValue: number;
    stageBreakdown: StageBreakdown;
    highPriorityCount: number;
    overdueActionCount: number;
  };
  error?: string;
}> {
  try {
    // MOCK IMPLEMENTATION
    // In production, this would query your prospect management system
    // (e.g., Salesforce, Raiser's Edge, etc.)

    const mockProspects: MajorGiftProspect[] = [
      {
        prospectId: 'PRO001',
        donorId: 'DNR020',
        donorName: 'William Anderson',
        donorEmail: 'william.anderson@example.com',
        capacity: 5000000,
        askAmount: 2000000,
        stage: 'SOLICITATION',
        priority: 'HIGH',
        assignedOfficer: 'Sarah Mitchell',
        lastContactDate: '2024-11-30',
        nextActionDate: '2024-12-20',
        nextAction: 'Present proposal at lunch meeting',
        daysSinceContact: 15,
        interests: ['Capital Campaign', 'Student Scholarships'],
        notes: 'Ready for ask. Positive signals from recent conversations.',
      },
      {
        prospectId: 'PRO002',
        donorId: 'DNR021',
        donorName: 'Margaret Taylor',
        donorEmail: 'margaret.taylor@example.com',
        capacity: 3000000,
        askAmount: 1000000,
        stage: 'CULTIVATION',
        priority: 'HIGH',
        assignedOfficer: 'Sarah Mitchell',
        lastContactDate: '2024-12-01',
        nextActionDate: '2024-12-18',
        nextAction: 'Campus tour and president meeting',
        daysSinceContact: 14,
        interests: ['Endowment', 'Faculty Support'],
        notes: 'Enthusiastic about mission. Building relationship.',
      },
      {
        prospectId: 'PRO003',
        donorId: 'DNR022',
        donorName: 'Richard Moore',
        donorEmail: 'richard.moore@example.com',
        capacity: 2500000,
        askAmount: 750000,
        stage: 'CULTIVATION',
        priority: 'HIGH',
        assignedOfficer: 'John Davis',
        lastContactDate: '2024-10-15',
        nextActionDate: '2024-12-05',
        nextAction: 'Follow-up call',
        daysSinceContact: 61,
        interests: ['Athletics', 'Student Life'],
        notes: 'OVERDUE: Need to reconnect. Last meeting was very positive.',
      },
      {
        prospectId: 'PRO004',
        donorId: 'DNR023',
        donorName: 'Elizabeth Clark',
        donorEmail: 'elizabeth.clark@example.com',
        capacity: 1500000,
        askAmount: 500000,
        stage: 'SOLICITATION',
        priority: 'MEDIUM',
        assignedOfficer: 'Sarah Mitchell',
        lastContactDate: '2024-12-10',
        nextActionDate: '2025-01-15',
        nextAction: 'Send formal proposal',
        daysSinceContact: 5,
        interests: ['Arts & Culture', 'Campus Facilities'],
        notes: 'Waiting for year-end financial review before committing.',
      },
      {
        prospectId: 'PRO005',
        donorId: 'DNR024',
        donorName: 'Thomas White',
        donorEmail: 'thomas.white@example.com',
        capacity: 1000000,
        askAmount: 350000,
        stage: 'IDENTIFICATION',
        priority: 'MEDIUM',
        assignedOfficer: 'John Davis',
        lastContactDate: '2024-11-20',
        nextActionDate: '2024-12-28',
        nextAction: 'Initial discovery meeting',
        daysSinceContact: 25,
        interests: ['Research', 'Innovation'],
        notes: 'New prospect. Strong capacity indicators from research.',
      },
      {
        prospectId: 'PRO006',
        donorId: 'DNR025',
        donorName: 'Barbara Harris',
        donorEmail: 'barbara.harris@example.com',
        capacity: 800000,
        askAmount: 250000,
        stage: 'STEWARDSHIP',
        priority: 'LOW',
        assignedOfficer: 'Sarah Mitchell',
        lastContactDate: '2024-12-08',
        nextActionDate: '2025-01-10',
        nextAction: 'Send impact report',
        daysSinceContact: 7,
        interests: ['Alumni Relations', 'Career Services'],
        notes: 'Recent gift of $250K. Focus on stewardship and cultivation.',
      },
    ];

    // Filter by priority if specified
    let filteredProspects = mockProspects;
    if (priority !== 'ALL') {
      filteredProspects = mockProspects.filter(p => p.priority === priority);
    }

    // Sort by priority and ask amount
    const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
    filteredProspects.sort((a, b) => {
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      return b.askAmount - a.askAmount;
    });

    // Calculate metrics
    const pipelineValue = filteredProspects.reduce((sum, p) => sum + p.askAmount, 0);

    const stageBreakdown: StageBreakdown = {
      IDENTIFICATION: filteredProspects.filter(p => p.stage === 'IDENTIFICATION').length,
      CULTIVATION: filteredProspects.filter(p => p.stage === 'CULTIVATION').length,
      SOLICITATION: filteredProspects.filter(p => p.stage === 'SOLICITATION').length,
      STEWARDSHIP: filteredProspects.filter(p => p.stage === 'STEWARDSHIP').length,
    };

    const highPriorityCount = filteredProspects.filter(p => p.priority === 'HIGH').length;

    const today = new Date().getTime();
    const overdueActionCount = filteredProspects.filter(p => {
      const nextActionDate = new Date(p.nextActionDate).getTime();
      return nextActionDate < today;
    }).length;

    return {
      success: true,
      data: {
        prospects: filteredProspects,
        pipelineValue,
        stageBreakdown,
        highPriorityCount,
        overdueActionCount,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * AI SDK Tool Definition
 */
export const analyzeMajorGiftPipelineTool = tool({
  description:
    'Analyze major gift prospects in the pipeline to prioritize cultivation and solicitation efforts. Provides insights into pipeline health, stage distribution, prospect priorities, and overdue actions. Use this to manage major gift fundraising strategy.',
  inputSchema: z.object({
    priority: z
      .enum(['HIGH', 'MEDIUM', 'LOW', 'ALL'])
      .optional()
      .default('ALL')
      .describe(
        'Filter by priority level: HIGH (urgent prospects), MEDIUM (active prospects), LOW (long-term prospects), ALL (show everything)'
      ),
  }),
  execute: async (input) => {
    const result = await analyzeMajorGiftPipeline(input.priority);

    if (!result.success) {
      return {
        success: false,
        error: result.error || 'Failed to analyze major gift pipeline',
      };
    }

    return {
      success: true,
      data: result.data,
    };
  },
});
