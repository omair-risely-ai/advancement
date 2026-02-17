/**
 * Tool: detect_pattern_deviations
 *
 * Detects donors who broke their annual giving pattern (LYBUNT analysis).
 * LYBUNT = Last Year But Unfortunately Not This Year
 * Identifies loyal donors who gave consistently but stopped, helping
 * prioritize re-engagement efforts.
 *
 * Used by: AdvancementAgent, DonorRetentionAgent
 */

import { tool } from 'ai';
import { z } from 'zod';

/**
 * Pattern deviation data structure
 */
export interface PatternDeviation {
  donorId: string;
  donorName: string;
  donorEmail: string;
  lastGiftAmount: number;
  lastGiftDate: string;
  monthsSinceLastGift: number;
  yearsOfGiving: number;
  lifetimeGiving: number;
  retentionPattern: string;
  riskScore: number;
  tier: 'Major' | 'Mid-Level' | 'Annual';
  possibleReasons: string[];
}

/**
 * Implementation function
 */
export async function detectPatternDeviations(
  monthsToCheck: number = 2
): Promise<{
  success: boolean;
  data?: {
    deviations: PatternDeviation[];
    totalAtRisk: number;
    count: number;
    highRiskCount: number;
  };
  error?: string;
}> {
  try {
    // MOCK IMPLEMENTATION
    // In production, this would query your advancement database
    // and analyze giving patterns across fiscal years

    const mockDeviations: PatternDeviation[] = [
      {
        donorId: 'DNR006',
        donorName: 'Patricia Williams',
        donorEmail: 'patricia.williams@example.com',
        lastGiftAmount: 50000,
        lastGiftDate: '2023-12-15',
        monthsSinceLastGift: 12,
        yearsOfGiving: 8,
        lifetimeGiving: 380000,
        retentionPattern: '11111111',
        riskScore: 145,
        tier: 'Major',
        possibleReasons: [
          'Changed giving timeline',
          'Financial situation change',
          'Reduced engagement',
        ],
      },
      {
        donorId: 'DNR007',
        donorName: 'James Martinez',
        donorEmail: 'james.martinez@example.com',
        lastGiftAmount: 25000,
        lastGiftDate: '2023-11-20',
        monthsSinceLastGift: 13,
        yearsOfGiving: 5,
        lifetimeGiving: 125000,
        retentionPattern: '11111',
        riskScore: 98,
        tier: 'Major',
        possibleReasons: [
          'Administrative oversight',
          'Moved to different institution',
        ],
      },
      {
        donorId: 'DNR008',
        donorName: 'Linda Anderson',
        donorEmail: 'linda.anderson@example.com',
        lastGiftAmount: 15000,
        lastGiftDate: '2024-01-10',
        monthsSinceLastGift: 11,
        yearsOfGiving: 10,
        lifetimeGiving: 145000,
        retentionPattern: '1111111111',
        riskScore: 152,
        tier: 'Mid-Level',
        possibleReasons: [
          'Dissatisfaction or reduced engagement',
          'Changed giving timeline',
        ],
      },
      {
        donorId: 'DNR009',
        donorName: 'David Thompson',
        donorEmail: 'david.thompson@example.com',
        lastGiftAmount: 8000,
        lastGiftDate: '2023-10-05',
        monthsSinceLastGift: 14,
        yearsOfGiving: 3,
        lifetimeGiving: 24000,
        retentionPattern: '111',
        riskScore: 52,
        tier: 'Mid-Level',
        possibleReasons: ['Financial hardship', 'Gift sent but not processed'],
      },
      {
        donorId: 'DNR010',
        donorName: 'Jennifer Garcia',
        donorEmail: 'jennifer.garcia@example.com',
        lastGiftAmount: 5000,
        lastGiftDate: '2023-12-20',
        monthsSinceLastGift: 12,
        yearsOfGiving: 6,
        lifetimeGiving: 32000,
        retentionPattern: '111011',
        riskScore: 65,
        tier: 'Annual',
        possibleReasons: [
          'Inconsistent retention pattern',
          'Address/contact changes',
        ],
      },
      {
        donorId: 'DNR011',
        donorName: 'Christopher Lee',
        donorEmail: 'christopher.lee@example.com',
        lastGiftAmount: 3500,
        lastGiftDate: '2024-02-14',
        monthsSinceLastGift: 10,
        yearsOfGiving: 7,
        lifetimeGiving: 28500,
        retentionPattern: '1111111',
        riskScore: 73,
        tier: 'Annual',
        possibleReasons: [
          'Changed giving timeline',
          'Re-engagement campaign needed',
        ],
      },
    ];

    // Sort by risk score (highest first)
    mockDeviations.sort((a, b) => b.riskScore - a.riskScore);

    const totalAtRisk = mockDeviations.reduce(
      (sum, dev) => sum + dev.lastGiftAmount,
      0
    );

    const highRiskCount = mockDeviations.filter(dev => dev.riskScore > 100).length;

    return {
      success: true,
      data: {
        deviations: mockDeviations,
        totalAtRisk,
        count: mockDeviations.length,
        highRiskCount,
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
export const detectPatternDeviationsTool = tool({
  description:
    'Detect donors who broke their annual giving pattern (LYBUNT: Last Year But Unfortunately Not This Year). Identifies loyal donors who gave consistently but stopped, helping prioritize re-engagement efforts and protect recurring revenue.',
  inputSchema: z.object({
    monthsToCheck: z
      .number()
      .optional()
      .default(2)
      .describe(
        'How many months past typical gift date to flag as deviation (default: 2)'
      ),
  }),
  execute: async (input) => {
    const result = await detectPatternDeviations(input.monthsToCheck);

    if (!result.success) {
      return {
        success: false,
        error: result.error || 'Failed to detect pattern deviations',
      };
    }

    return {
      success: true,
      data: result.data,
    };
  },
});
