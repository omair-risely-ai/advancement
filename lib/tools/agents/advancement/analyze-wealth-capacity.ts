/**
 * Tool: analyze_wealth_capacity
 *
 * Analyze wealth capacity indicators for donors.
 * Supports both single-donor lookup and portfolio-wide analysis.
 *
 * Used by: AdvancementAgent
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors } from '@/lib/mock-data/donors';

/**
 * Wealth indicator types for prospect research
 */
interface WealthIndicator {
  type: 'real_estate' | 'business_affiliation' | 'board_membership' | 'philanthropy' | 'public_records';
  description: string;
  estimatedValue?: string;
  confidence: 'verified' | 'likely' | 'possible';
  source: string;
}

/**
 * Generate wealth indicators based on donor data
 */
function generateWealthIndicators(donor: typeof mockDonors[0]): WealthIndicator[] {
  const indicators: WealthIndicator[] = [];

  // Philanthropy indicator from giving history
  if (donor.lifetime_giving >= 100000) {
    indicators.push({
      type: 'philanthropy',
      description: `Confirmed major donor with ${donor.total_gift_count} gifts over ${Math.round((Date.now() - new Date(donor.first_gift_date).getTime()) / (365.25 * 24 * 60 * 60 * 1000))} years`,
      estimatedValue: `$${donor.lifetime_giving.toLocaleString()} lifetime giving`,
      confidence: 'verified',
      source: 'Institutional Database',
    });
  } else if (donor.lifetime_giving >= 25000) {
    indicators.push({
      type: 'philanthropy',
      description: `Consistent mid-level donor with history of ${donor.total_gift_count} gifts`,
      estimatedValue: `$${donor.lifetime_giving.toLocaleString()} lifetime giving`,
      confidence: 'verified',
      source: 'Institutional Database',
    });
  }

  // Business affiliation based on employer
  if (donor.employer) {
    indicators.push({
      type: 'business_affiliation',
      description: `${donor.job_title || 'Professional'} at ${donor.employer}`,
      confidence: 'verified',
      source: 'Donor Profile',
    });
  }

  // Real estate indicator based on location
  if (donor.city && donor.state) {
    const highValueAreas = ['Santa Barbara', 'La Jolla', 'Newport Beach', 'Beverly Hills', 'Palo Alto', 'San Francisco'];
    const isHighValueArea = highValueAreas.some(area => donor.city?.includes(area));
    if (isHighValueArea) {
      indicators.push({
        type: 'real_estate',
        description: `Primary residence in ${donor.city}, ${donor.state} (high-value market)`,
        estimatedValue: 'Premium real estate market',
        confidence: 'likely',
        source: 'Address Records',
      });
    }
  }

  // Board membership for high-capacity donors
  if (donor.capacity_rating && donor.capacity_rating >= 500000) {
    indicators.push({
      type: 'board_membership',
      description: 'Likely board member or executive leadership role',
      confidence: 'possible',
      source: 'Capacity Research',
    });
  }

  return indicators;
}

/**
 * Calculate suggested ask range based on capacity and giving history
 */
function calculateAskRange(donor: typeof mockDonors[0]): { min: number; max: number; label: string } {
  const capacity = donor.capacity_rating || donor.lifetime_giving * 3;
  const lastGift = donor.last_gift_amount || donor.avg_gift_size;

  // Base calculation on capacity and recent giving
  const baseMin = Math.max(lastGift * 1.25, capacity * 0.02);
  const baseMax = Math.min(capacity * 0.1, lastGift * 5);

  // Round to nice numbers
  const min = Math.round(baseMin / 1000) * 1000;
  const max = Math.round(baseMax / 1000) * 1000;

  let label = 'Standard cultivation ask';
  if (max >= 100000) label = 'Major gift range';
  else if (max >= 25000) label = 'Leadership gift range';
  else if (max >= 10000) label = 'Mid-level gift range';

  return { min: Math.max(min, 1000), max: Math.max(max, min * 2), label };
}

/**
 * Generate next steps based on donor profile
 */
function generateNextSteps(donor: typeof mockDonors[0]): string[] {
  const steps: string[] = [];

  // Check if LYBUNT
  if (donor.lfy_giving > 0 && donor.cfy_giving === 0) {
    steps.push('Schedule re-engagement call - donor gave last year but not this year');
  }

  // Check giving level and suggest appropriate outreach
  if (donor.giving_level === 'Major' || donor.lifetime_giving >= 100000) {
    steps.push('Schedule one-on-one meeting with development officer');
    steps.push('Prepare personalized impact report highlighting previous gift designations');
  } else if (donor.giving_level === 'Leadership' || donor.lifetime_giving >= 25000) {
    steps.push('Add to major gift prospect pipeline for cultivation');
    steps.push('Invite to upcoming campus event or donor reception');
  }

  // Check recency
  const daysSinceLastGift = donor.last_gift_date
    ? Math.floor((Date.now() - new Date(donor.last_gift_date).getTime()) / (24 * 60 * 60 * 1000))
    : 999;

  if (daysSinceLastGift > 365) {
    steps.push('Review engagement history and plan personal outreach');
  }

  // Add general next step
  steps.push('Research additional wealth indicators through external screening');

  return steps.slice(0, 5);
}

/**
 * Single donor capacity analysis result
 */
interface SingleDonorResult {
  success: boolean;
  mode: 'single';
  data: {
    donorId: string;
    donorName: string;
    email: string;
    companyName?: string;
    location?: string;
    capacityScore: number;
    suggestedAskRange: { min: number; max: number; label: string };
    indicators: WealthIndicator[];
    nextSteps: string[];
    researchDate: string;
  };
}

/**
 * Portfolio analysis result
 */
interface PortfolioResult {
  success: boolean;
  mode: 'portfolio';
  data: {
    donors: Array<{
      id: string;
      name: string;
      email: string;
      lifetimeGiving: number;
      lastGiftDate: string;
      lastGiftAmount: number;
      constituency: string;
      location: string;
      givingLevel: string;
      rfmScore: number;
      cfyGiving: number;
      avgGiftSize: number;
    }>;
    summary: {
      totalCount: number;
      totalCapacity: number;
      avgCapacity: number;
      avgRfmScore: number;
      topProspectCount: number;
      notActiveThisYear: number;
    };
    breakdowns: {
      byRfmRange: Array<{
        range: string;
        count: number;
        totalValue: number;
        percentage: number;
      }>;
      byGivingLevel: Array<{
        level: string;
        count: number;
        totalValue: number;
        percentage: number;
      }>;
    };
  };
}

type AnalysisResult = SingleDonorResult | PortfolioResult | { success: false; error: string };

/**
 * Implementation function
 */
export async function analyzeWealthCapacity(params: {
  donorName?: string;
  minRfmScore?: number;
  minLifetimeGiving?: number;
  limit?: number;
}): Promise<AnalysisResult> {
  const { donorName, minRfmScore = 50, minLifetimeGiving = 5000, limit = 100 } = params;

  // Single donor mode
  if (donorName) {
    const searchName = donorName.toLowerCase().trim();
    const donor = mockDonors.find((d) => {
      const fullName = d.organization_name || `${d.first_name || ''} ${d.last_name || ''}`.trim();
      return fullName.toLowerCase().includes(searchName) ||
             searchName.includes(fullName.toLowerCase());
    });

    if (!donor) {
      return { success: false, error: `Donor "${donorName}" not found in database` };
    }

    const fullName = donor.organization_name || `${donor.first_name || ''} ${donor.last_name || ''}`.trim();

    return {
      success: true,
      mode: 'single',
      data: {
        donorId: donor.donor_id,
        donorName: fullName,
        email: donor.primary_email || '',
        companyName: donor.employer || undefined,
        location: donor.city && donor.state ? `${donor.city}, ${donor.state}` : undefined,
        capacityScore: donor.rfm_score || 50,
        suggestedAskRange: calculateAskRange(donor),
        indicators: generateWealthIndicators(donor),
        nextSteps: generateNextSteps(donor),
        researchDate: new Date().toISOString(),
      },
    };
  }

  // Filter high-capacity donors from centralized data
  let filteredDonors = mockDonors
    .filter((d) => d.rfm_score >= minRfmScore && d.lifetime_giving >= minLifetimeGiving)
    .map((d) => ({
      id: d.donor_id,
      name: d.organization_name || `${d.first_name || ''} ${d.last_name || ''}`.trim(),
      email: d.primary_email || '',
      lifetimeGiving: d.lifetime_giving,
      lastGiftDate: d.last_gift_date,
      lastGiftAmount: d.last_gift_amount,
      constituency: d.constituency,
      location: `${d.city}, ${d.state}`,
      givingLevel: d.giving_level,
      rfmScore: d.rfm_score,
      cfyGiving: d.cfy_giving,
      avgGiftSize: d.avg_gift_size,
    }));

  filteredDonors = filteredDonors
    .sort((a, b) => b.rfmScore - a.rfmScore || b.lifetimeGiving - a.lifetimeGiving)
    .slice(0, limit);

  const totalCount = filteredDonors.length;
  const totalCapacity = filteredDonors.reduce(
    (sum, d) => sum + d.lifetimeGiving,
    0
  );
  const avgCapacity = totalCount > 0 ? totalCapacity / totalCount : 0;
  const avgRfmScore =
    totalCount > 0
      ? filteredDonors.reduce((sum, d) => sum + d.rfmScore, 0) / totalCount
      : 0;
  const topProspectCount = filteredDonors.filter(
    (d) => d.rfmScore >= 70 && d.lifetimeGiving >= 10000
  ).length;
  const notActiveThisYear = filteredDonors.filter(
    (d) => d.cfyGiving === 0
  ).length;

  // Breakdown by RFM range
  const rfmRanges = [
    { min: 80, max: 100, label: '80-100 (Excellent)' },
    { min: 60, max: 79, label: '60-79 (Good)' },
    { min: 40, max: 59, label: '40-59 (Fair)' },
    { min: 0, max: 39, label: '0-39 (Poor)' },
  ];

  const byRfmRange = rfmRanges.map(({ min, max, label }) => {
    const donors = filteredDonors.filter(
      (d) => d.rfmScore >= min && d.rfmScore <= max
    );
    return {
      range: label,
      count: donors.length,
      totalValue: donors.reduce((sum, d) => sum + d.lifetimeGiving, 0),
      percentage: totalCount > 0 ? (donors.length / totalCount) * 100 : 0,
    };
  });

  // Breakdown by giving level
  const givingLevelGroups = filteredDonors.reduce(
    (acc, donor) => {
      const level = donor.givingLevel;
      if (!acc[level]) {
        acc[level] = { count: 0, totalValue: 0 };
      }
      acc[level].count++;
      acc[level].totalValue += donor.lifetimeGiving;
      return acc;
    },
    {} as Record<string, { count: number; totalValue: number }>
  );

  const byGivingLevel = Object.entries(givingLevelGroups)
    .map(([level, data]) => ({
      level,
      count: data.count,
      totalValue: data.totalValue,
      percentage: (data.count / totalCount) * 100,
    }))
    .sort((a, b) => b.totalValue - a.totalValue);

  return {
    success: true,
    mode: 'portfolio',
    data: {
      donors: filteredDonors,
      summary: {
        totalCount,
        totalCapacity,
        avgCapacity,
        avgRfmScore,
        topProspectCount,
        notActiveThisYear,
      },
      breakdowns: {
        byRfmRange,
        byGivingLevel,
      },
    },
  };
}

/**
 * AI SDK Tool Definition
 */
export const analyzeWealthCapacityTool = tool({
  description:
    'Analyze wealth capacity indicators for donors. Can analyze a SPECIFIC donor by name (returns prospect research card with capacity score, suggested ask range, and wealth indicators) OR analyze the portfolio (returns list of high-capacity donors). Use this for wealth screening, prospect research, and capacity analysis.',
  inputSchema: z.object({
    donorName: z
      .string()
      .optional()
      .describe(
        'Name of a specific donor to analyze. When provided, returns detailed prospect research including capacity score, suggested ask range, wealth indicators, and next steps. Leave empty for portfolio-wide analysis.'
      ),
    minRfmScore: z
      .number()
      .optional()
      .default(50)
      .describe(
        'For portfolio analysis only: Minimum RFM score (0-100). Default: 50.'
      ),
    minLifetimeGiving: z
      .number()
      .optional()
      .default(5000)
      .describe(
        'For portfolio analysis only: Minimum lifetime giving. Default: $5000.'
      ),
    limit: z
      .number()
      .optional()
      .default(100)
      .describe('For portfolio analysis only: Maximum results. Default: 100.'),
  }),
  execute: async (input) => {
    const result = await analyzeWealthCapacity(input);
    return result;
  },
});
