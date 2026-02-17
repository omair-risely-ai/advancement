/**
 * Tool: query_donor_database
 *
 * Query the donor database using natural language. Understands LYBUNT, SYBUNT,
 * major donors, and other advancement terms.
 *
 * Used by: AdvancementAgent
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors } from '@/lib/mock-data/donors';

/**
 * Parse natural language query and filter donors
 */
function parseQueryAndFilterDonors(query: string, limit: number) {
  const lowerQuery = query.toLowerCase();
  let filteredDonors = [...mockDonors];

  // LYBUNT (Last Year But Unfortunately Not This year)
  if (lowerQuery.includes('lybunt') || lowerQuery.includes('last year but not this')) {
    filteredDonors = filteredDonors.filter(d => d.is_lybunt);
  }

  // SYBUNT (Some Years But Unfortunately Not This year)
  if (lowerQuery.includes('sybunt') || lowerQuery.includes('some years but not this')) {
    filteredDonors = filteredDonors.filter(d => d.is_sybunt);
  }

  // Major donors
  if (lowerQuery.includes('major donor')) {
    filteredDonors = filteredDonors.filter(d => d.is_major_donor);
  }

  // Amount filtering
  const amountMatch = lowerQuery.match(/over\s+\$?([\d,]+)/i) || lowerQuery.match(/>\s+\$?([\d,]+)/i);
  if (amountMatch) {
    const amount = parseFloat(amountMatch[1].replace(/,/g, ''));
    filteredDonors = filteredDonors.filter(d => d.lifetime_giving > amount);
  }

  const underMatch = lowerQuery.match(/under\s+\$?([\d,]+)/i) || lowerQuery.match(/<\s+\$?([\d,]+)/i);
  if (underMatch) {
    const amount = parseFloat(underMatch[1].replace(/,/g, ''));
    filteredDonors = filteredDonors.filter(d => d.lifetime_giving < amount);
  }

  // Constituency filtering
  if (lowerQuery.includes('alumni')) {
    filteredDonors = filteredDonors.filter(d => d.constituency === 'alumni');
  }
  if (lowerQuery.includes('parent')) {
    filteredDonors = filteredDonors.filter(d => d.constituency === 'parent');
  }
  if (lowerQuery.includes('foundation')) {
    filteredDonors = filteredDonors.filter(d => d.constituency === 'foundation');
  }

  // Sort by lifetime giving (descending)
  filteredDonors.sort((a, b) => b.lifetime_giving - a.lifetime_giving);

  return filteredDonors.slice(0, limit);
}

/**
 * Implementation function
 */
export async function queryDonorDatabase(
  query: string,
  limit: number = 100
): Promise<{
  interpretation: string;
  donors: Array<{
    id: string;
    name: string;
    firstName?: string;
    lastName?: string;
    organizationName?: string;
    email: string;
    constituency: string;
    lifetimeGiving: number;
    lastGiftDate: string;
    lastGiftAmount: number;
    givingLevel: string;
    location: string;
    cfyGiving: number;
    lfyGiving: number;
  }>;
  totalCount: number;
  totalValue: number;
  avgValue: number;
  breakdownByRegion: Array<{ region: string; count: number; totalValue: number; percentage: number }>;
  breakdownByConstituency: Array<{ type: string; count: number; totalValue: number; percentage: number }>;
  insights: string[];
}> {
  const filteredDonors = parseQueryAndFilterDonors(query, limit);

  // Map to output format
  const donors = filteredDonors.map(d => ({
    id: d.donor_id,
    name: d.organization_name || `${d.first_name || ''} ${d.last_name || ''}`.trim(),
    firstName: d.first_name,
    lastName: d.last_name,
    organizationName: d.organization_name,
    email: d.primary_email || '',
    constituency: d.constituency,
    lifetimeGiving: d.lifetime_giving,
    lastGiftDate: d.last_gift_date,
    lastGiftAmount: d.last_gift_amount,
    givingLevel: d.giving_level,
    location: `${d.city}, ${d.state}`,
    cfyGiving: d.cfy_giving,
    lfyGiving: d.lfy_giving,
  }));

  const totalCount = donors.length;
  const totalValue = donors.reduce((sum, d) => sum + d.lifetimeGiving, 0);
  const avgValue = totalCount > 0 ? totalValue / totalCount : 0;

  // Group by location/region
  const byRegion = donors.reduce((acc, d) => {
    const region = d.location || 'Unknown';
    if (!acc[region]) {
      acc[region] = { count: 0, total: 0 };
    }
    acc[region].count++;
    acc[region].total += d.lifetimeGiving;
    return acc;
  }, {} as Record<string, { count: number; total: number }>);

  const breakdownByRegion = Object.entries(byRegion)
    .map(([region, stats]) => ({
      region,
      count: stats.count,
      totalValue: stats.total,
      percentage: (stats.count / totalCount) * 100,
    }))
    .sort((a, b) => b.count - a.count);

  // Group by constituency
  const byConstituency = donors.reduce((acc, d) => {
    const type = d.constituency || 'Unknown';
    if (!acc[type]) {
      acc[type] = { count: 0, total: 0 };
    }
    acc[type].count++;
    acc[type].total += d.lifetimeGiving;
    return acc;
  }, {} as Record<string, { count: number; total: number }>);

  const breakdownByConstituency = Object.entries(byConstituency)
    .map(([type, stats]) => ({
      type,
      count: stats.count,
      totalValue: stats.total,
      percentage: (stats.count / totalCount) * 100,
    }))
    .sort((a, b) => b.count - a.count);

  // Generate insights
  const insights: string[] = [];

  const majorDonors = donors.filter(d => d.lifetimeGiving >= 10000);
  if (majorDonors.length > 0) {
    insights.push(`${majorDonors.length} are Major Donors (lifetime >= $10k)`);
  }

  const topRegion = breakdownByRegion[0];
  if (topRegion && topRegion.count > 0) {
    insights.push(`${topRegion.count} donors in ${topRegion.region} (${topRegion.percentage.toFixed(1)}%)`);
  }

  const lapsed = donors.filter(d => {
    const lastGiftDate = new Date(d.lastGiftDate);
    const twoYearsAgo = new Date();
    twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);
    return lastGiftDate < twoYearsAgo;
  });
  if (lapsed.length > 0) {
    insights.push(`${lapsed.length} are lapsed (no gift in 2+ years)`);
  }

  const interpretation = `Query: "${query}" - Found ${totalCount} matching donors`;

  return {
    interpretation,
    donors,
    totalCount,
    totalValue,
    avgValue,
    breakdownByRegion,
    breakdownByConstituency,
    insights,
  };
}

/**
 * AI SDK Tool Definition
 */
export const queryDonorDatabaseTool = tool({
  description:
    'Query the donor database using natural language. Understands LYBUNT (Last Year But Unfortunately Not This year), SYBUNT (Some Years But Unfortunately Not This year), major donors, and other advancement terms. Use this to find donors matching specific criteria.',
  inputSchema: z.object({
    query: z
      .string()
      .describe('Natural language query (e.g., "Who gave over $5k last year but nothing this year?", "Show me LYBUNT donors", "Find major donors in California")'),
    limit: z
      .number()
      .optional()
      .default(100)
      .describe('Maximum number of results to return'),
  }),
  execute: async (input) => {
    try {
      const result = await queryDonorDatabase(input.query, input.limit);

      return {
        success: true,
        data: result,
      };
    } catch (error: any) {
      return {
        success: false,
        error: `Failed to query donor database: ${error.message}`,
      };
    }
  },
});
