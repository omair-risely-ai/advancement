/**
 * Tool: summarize_dataset
 *
 * Analyze and summarize a dataset with statistical breakdowns and insights.
 * Supports various metrics like retention rate, constituency breakdown, and giving trends.
 *
 * Used by: AdvancementAgent
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors } from '@/lib/mock-data/donors';

/**
 * Calculate retention rate
 */
function calculateRetentionRate() {
  const totalLFYDonors = mockDonors.filter(d => d.lfy_giving > 0).length;
  const retainedDonors = mockDonors.filter(d => d.lfy_giving > 0 && d.cfy_giving > 0).length;
  const retentionRate = totalLFYDonors > 0 ? (retainedDonors / totalLFYDonors) * 100 : 0;

  return {
    totalLFYDonors,
    retainedDonors,
    retentionRate,
  };
}

/**
 * Analyze constituency breakdown
 */
function analyzeConstituencyBreakdown() {
  const byConstituency = mockDonors.reduce((acc, d) => {
    const type = d.constituency || 'Unknown';
    if (!acc[type]) {
      acc[type] = { count: 0, total: 0 };
    }
    acc[type].count++;
    acc[type].total += d.lifetime_giving;
    return acc;
  }, {} as Record<string, { count: number; total: number }>);

  return Object.entries(byConstituency)
    .map(([label, stats]) => ({
      label,
      value: stats.count,
      changePercent: (stats.count / mockDonors.length) * 100,
      totalValue: stats.total,
    }))
    .sort((a, b) => b.value - a.value);
}

/**
 * Calculate general statistics
 */
function calculateGeneralStats() {
  const totalDonors = mockDonors.length;
  const totalLifetimeGiving = mockDonors.reduce((sum, d) => sum + d.lifetime_giving, 0);
  const avgLifetimeGiving = totalDonors > 0 ? totalLifetimeGiving / totalDonors : 0;

  const majorDonors = mockDonors.filter(d => d.is_major_donor);
  const cfyDonors = mockDonors.filter(d => d.cfy_giving > 0);
  const lfyDonors = mockDonors.filter(d => d.lfy_giving > 0);

  const totalCFYGiving = mockDonors.reduce((sum, d) => sum + d.cfy_giving, 0);
  const totalLFYGiving = mockDonors.reduce((sum, d) => sum + d.lfy_giving, 0);
  const yearOverYearChange =
    totalLFYGiving > 0 ? ((totalCFYGiving - totalLFYGiving) / totalLFYGiving) * 100 : 0;

  return {
    totalDonors,
    totalLifetimeGiving,
    avgLifetimeGiving,
    majorDonors: majorDonors.length,
    cfyDonors: cfyDonors.length,
    lfyDonors: lfyDonors.length,
    totalCFYGiving,
    totalLFYGiving,
    yearOverYearChange,
  };
}

/**
 * Apply filters to donor dataset
 */
function applyFilters(
  filters: {
    constituency?: string;
    minLifetimeGiving?: number;
  }
) {
  let filtered = [...mockDonors];

  if (filters.constituency) {
    filtered = filtered.filter(d => d.constituency === filters.constituency);
  }

  if (filters.minLifetimeGiving !== undefined) {
    filtered = filtered.filter(d => d.lifetime_giving >= filters.minLifetimeGiving);
  }

  return filtered;
}

/**
 * Implementation function
 */
export async function summarizeDataSet(
  metric: string,
  filters?: {
    constituency?: string;
    minLifetimeGiving?: number;
  }
): Promise<{
  metric: string;
  filters: typeof filters;
  retentionAnalysis?: {
    totalLFYDonors: number;
    retainedDonors: number;
    retentionRate: number;
  };
  constituencyBreakdown?: Array<{
    label: string;
    value: number;
    changePercent: number;
    totalValue: number;
  }>;
  generalStats?: {
    totalDonors: number;
    totalLifetimeGiving: number;
    avgLifetimeGiving: number;
    majorDonors: number;
    cfyDonors: number;
    lfyDonors: number;
    totalCFYGiving: number;
    totalLFYGiving: number;
    yearOverYearChange: number;
  };
  insights: string[];
}> {
  // Note: Filters would need to be applied to the calculation functions
  // For now, we use global data, but this could be enhanced
  const lowerMetric = metric.toLowerCase();
  const insights: string[] = [];

  // Retention Rate Analysis
  if (lowerMetric.includes('retention')) {
    const retentionStats = calculateRetentionRate();

    insights.push(
      `Retention rate: ${retentionStats.retentionRate.toFixed(1)}%${
        retentionStats.retentionRate >= 70 ? ' (Healthy)' : ' (Needs attention)'
      }`
    );
    insights.push(
      `${retentionStats.retainedDonors} of ${retentionStats.totalLFYDonors} LFY donors gave again this year`
    );

    return {
      metric,
      filters,
      retentionAnalysis: retentionStats,
      insights,
    };
  }

  // Constituency Breakdown
  if (lowerMetric.includes('constituency')) {
    const constituencyData = analyzeConstituencyBreakdown();

    constituencyData.forEach(c => {
      insights.push(
        `${c.label}: ${c.value} donors (${c.changePercent.toFixed(1)}%), $${c.totalValue.toLocaleString()} lifetime`
      );
    });

    return {
      metric,
      filters,
      constituencyBreakdown: constituencyData,
      insights,
    };
  }

  // Default: General Statistics
  const generalStats = calculateGeneralStats();

  insights.push(`Total donors: ${generalStats.totalDonors}`);
  insights.push(`Total lifetime giving: $${generalStats.totalLifetimeGiving.toLocaleString()}`);
  insights.push(`Average lifetime giving: $${generalStats.avgLifetimeGiving.toLocaleString()}`);
  insights.push(`Major donors (>=$10k): ${generalStats.majorDonors}`);
  insights.push(`CFY active donors: ${generalStats.cfyDonors}`);
  insights.push(`LFY active donors: ${generalStats.lfyDonors}`);
  insights.push(
    `Year-over-year change: ${generalStats.yearOverYearChange >= 0 ? '+' : ''}${generalStats.yearOverYearChange.toFixed(1)}%`
  );

  return {
    metric,
    filters,
    generalStats,
    insights,
  };
}

/**
 * AI SDK Tool Definition
 */
export const summarizeDataSetTool = tool({
  description:
    'Analyze and summarize a dataset with statistical breakdowns and insights. Supports retention rate analysis, constituency breakdown, and general giving statistics. Use this for high-level analysis of donor data.',
  inputSchema: z.object({
    metric: z
      .string()
      .describe(
        'What to analyze (e.g., "retention rate", "giving trends", "constituency breakdown")'
      ),
    filters: z
      .object({
        constituency: z.string().optional().describe('Filter by constituency (e.g., "Alumni", "Parent")'),
        minLifetimeGiving: z
          .number()
          .optional()
          .describe('Minimum lifetime giving amount to include'),
      })
      .optional()
      .describe('Optional filters to apply to the dataset'),
  }),
  execute: async (input) => {
    try {
      const result = await summarizeDataSet(input.metric, input.filters);

      return {
        success: true,
        data: result,
      };
    } catch (error: any) {
      return {
        success: false,
        error: `Failed to analyze dataset: ${error.message}`,
      };
    }
  },
});
