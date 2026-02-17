/**
 * Tool: search_donors_by_location
 *
 * Find donors in a specific location (state or city).
 * Useful for travel planning and regional campaigns.
 *
 * Used by: AdvancementAgent
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors } from '@/lib/mock-data/donors';

// State name to abbreviation mapping
const stateNameToAbbr: Record<string, string> = {
  'alabama': 'AL', 'alaska': 'AK', 'arizona': 'AZ', 'arkansas': 'AR',
  'california': 'CA', 'colorado': 'CO', 'connecticut': 'CT', 'delaware': 'DE',
  'florida': 'FL', 'georgia': 'GA', 'hawaii': 'HI', 'idaho': 'ID',
  'illinois': 'IL', 'indiana': 'IN', 'iowa': 'IA', 'kansas': 'KS',
  'kentucky': 'KY', 'louisiana': 'LA', 'maine': 'ME', 'maryland': 'MD',
  'massachusetts': 'MA', 'michigan': 'MI', 'minnesota': 'MN', 'mississippi': 'MS',
  'missouri': 'MO', 'montana': 'MT', 'nebraska': 'NE', 'nevada': 'NV',
  'new hampshire': 'NH', 'new jersey': 'NJ', 'new mexico': 'NM', 'new york': 'NY',
  'north carolina': 'NC', 'north dakota': 'ND', 'ohio': 'OH', 'oklahoma': 'OK',
  'oregon': 'OR', 'pennsylvania': 'PA', 'rhode island': 'RI', 'south carolina': 'SC',
  'south dakota': 'SD', 'tennessee': 'TN', 'texas': 'TX', 'utah': 'UT',
  'vermont': 'VT', 'virginia': 'VA', 'washington': 'WA', 'west virginia': 'WV',
  'wisconsin': 'WI', 'wyoming': 'WY',
};

/**
 * Implementation function
 */
export async function searchDonorsByLocation(params: {
  location: string;
  minLifetimeGiving?: number;
  limit?: number;
}): Promise<{
  success: boolean;
  data?: {
    donors: Array<{
      id: string;
      name: string;
      email: string;
      lifetimeGiving: number;
      lastGiftDate: string;
      lastGiftAmount: number;
      constituency: string;
      location: string;
      state: string;
      city: string;
      givingLevel: string;
    }>;
    summary: {
      totalCount: number;
      totalCapacity: number;
      avgGiving: number;
      majorDonorCount: number;
      activeDonorCount: number;
    };
    breakdowns: {
      byCities: Array<{ city: string; count: number; totalValue: number }>;
      byConstituency: Array<{ type: string; count: number; totalValue: number }>;
    };
  };
  error?: string;
}> {
  const { location, minLifetimeGiving, limit = 100 } = params;

  // Normalize location for case-insensitive matching
  const normalizedLocation = location.toLowerCase();

  // Convert state name to abbreviation if provided (e.g., "California" -> "CA")
  const stateAbbr = stateNameToAbbr[normalizedLocation];

  // Filter donors by location from centralized data
  let filteredDonors = mockDonors
    .filter(
      (donor) =>
        `${donor.city}, ${donor.state}`.toLowerCase().includes(normalizedLocation) ||
        donor.state.toLowerCase() === normalizedLocation ||
        donor.city.toLowerCase().includes(normalizedLocation) ||
        // Also match if user typed full state name (e.g., "California" matches "CA")
        (stateAbbr && donor.state.toUpperCase() === stateAbbr)
    )
    .map((d) => ({
      id: d.donor_id,
      name: d.organization_name || `${d.first_name || ''} ${d.last_name || ''}`.trim(),
      email: d.primary_email || '',
      lifetimeGiving: d.lifetime_giving,
      lastGiftDate: d.last_gift_date,
      lastGiftAmount: d.last_gift_amount,
      constituency: d.constituency,
      location: `${d.city}, ${d.state}`,
      state: d.state,
      city: d.city,
      givingLevel: d.giving_level,
    }));

  if (minLifetimeGiving) {
    filteredDonors = filteredDonors.filter(
      (donor) => donor.lifetimeGiving >= minLifetimeGiving
    );
  }

  filteredDonors = filteredDonors.slice(0, limit);

  if (filteredDonors.length === 0) {
    return {
      success: false,
      error: `No donors found in location: ${location}`,
    };
  }

  // Calculate summary statistics
  const totalCount = filteredDonors.length;
  const totalCapacity = filteredDonors.reduce(
    (sum, d) => sum + d.lifetimeGiving,
    0
  );
  const avgGiving = totalCount > 0 ? totalCapacity / totalCount : 0;
  const majorDonorCount = filteredDonors.filter(
    (d) => d.lifetimeGiving >= 10000
  ).length;

  // Active donors (gave in last year)
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  const activeDonorCount = filteredDonors.filter((d) => {
    const lastGift = new Date(d.lastGiftDate);
    return lastGift >= oneYearAgo;
  }).length;

  // Breakdown by city
  const cityGroups = filteredDonors.reduce(
    (acc, donor) => {
      const city = donor.city;
      if (!acc[city]) {
        acc[city] = { count: 0, totalValue: 0 };
      }
      acc[city].count++;
      acc[city].totalValue += donor.lifetimeGiving;
      return acc;
    },
    {} as Record<string, { count: number; totalValue: number }>
  );

  const byCities = Object.entries(cityGroups)
    .map(([city, data]) => ({
      city,
      count: data.count,
      totalValue: data.totalValue,
    }))
    .sort((a, b) => b.totalValue - a.totalValue);

  // Breakdown by constituency
  const constituencyGroups = filteredDonors.reduce(
    (acc, donor) => {
      const type = donor.constituency;
      if (!acc[type]) {
        acc[type] = { count: 0, totalValue: 0 };
      }
      acc[type].count++;
      acc[type].totalValue += donor.lifetimeGiving;
      return acc;
    },
    {} as Record<string, { count: number; totalValue: number }>
  );

  const byConstituency = Object.entries(constituencyGroups)
    .map(([type, data]) => ({
      type,
      count: data.count,
      totalValue: data.totalValue,
    }))
    .sort((a, b) => b.count - a.count);

  return {
    success: true,
    data: {
      donors: filteredDonors,
      summary: {
        totalCount,
        totalCapacity,
        avgGiving,
        majorDonorCount,
        activeDonorCount,
      },
      breakdowns: {
        byCities,
        byConstituency,
      },
    },
  };
}

/**
 * AI SDK Tool Definition
 */
export const searchDonorsByLocationTool = tool({
  description:
    'Find donors in a specific location (state or city). Useful for planning donor visits, regional events, and geographic campaign targeting. Provides donor counts, capacity metrics, and engagement levels by location.',
  inputSchema: z.object({
    location: z
      .string()
      .describe(
        'State (e.g., "CA", "California") or city (e.g., "Santa Barbara", "New York")'
      ),
    minLifetimeGiving: z
      .number()
      .optional()
      .describe(
        'Minimum lifetime giving to include (e.g., 5000 for $5000+). Leave empty for all donors.'
      ),
    limit: z
      .number()
      .optional()
      .default(100)
      .describe('Maximum number of results to return (default: 100)'),
  }),
  execute: async (input) => {
    const result = await searchDonorsByLocation(input);
    return result;
  },
});
