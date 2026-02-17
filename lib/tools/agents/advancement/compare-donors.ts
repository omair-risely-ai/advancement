/**
 * Tool: compare_donors
 *
 * Compare two donors side-by-side.
 * Shows giving history, patterns, and key differences.
 *
 * Used by: AdvancementAgent
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors } from '@/lib/mock-data/donors';

/**
 * Helper function to find donor by name
 */
function findDonorByName(name: string) {
  const normalizedName = name.toLowerCase().trim();

  // Try to match organization name first
  const orgMatch = mockDonors.find(
    (d) => d.organization_name?.toLowerCase().includes(normalizedName)
  );
  if (orgMatch) return orgMatch;

  // Try to match first + last name
  const nameMatch = mockDonors.find((d) => {
    const fullName = `${d.first_name || ''} ${d.last_name || ''}`.toLowerCase().trim();
    return fullName.includes(normalizedName) || normalizedName.includes(fullName);
  });
  if (nameMatch) return nameMatch;

  // Try last name only
  const lastNameMatch = mockDonors.find(
    (d) => d.last_name?.toLowerCase().includes(normalizedName)
  );
  return lastNameMatch || null;
}

/**
 * Implementation function
 */
export async function compareDonors(params: {
  donor1Name: string;
  donor2Name: string;
}): Promise<{
  success: boolean;
  data?: {
    donor1: {
      name: string;
      lifetimeGiving: number;
      totalGifts: number;
      avgGift: number;
      lastGiftDate: string;
      lastGiftAmount: number;
      cfyGiving: number;
      lfyGiving: number;
      rfmScore: number;
      constituency: string;
      location: string;
    };
    donor2: {
      name: string;
      lifetimeGiving: number;
      totalGifts: number;
      avgGift: number;
      lastGiftDate: string;
      lastGiftAmount: number;
      cfyGiving: number;
      lfyGiving: number;
      rfmScore: number;
      constituency: string;
      location: string;
    };
    comparison: {
      lifetimeGivingDiff: number;
      totalGiftsDiff: number;
      avgGiftDiff: number;
      cfyGivingDiff: number;
      lfyGivingDiff: number;
      rfmScoreDiff: number;
      higherLifetimeGiver: string;
      higherEngagement: string;
      moreFrequentGiver: string;
    };
  };
  error?: string;
}> {
  const { donor1Name, donor2Name } = params;

  const donor1 = findDonorByName(donor1Name);
  const donor2 = findDonorByName(donor2Name);

  if (!donor1) {
    return {
      success: false,
      error: `Could not find donor: "${donor1Name}". Available donors: ${mockDonors.map((d) => d.organization_name || `${d.first_name} ${d.last_name}`).join(', ')}`,
    };
  }

  if (!donor2) {
    return {
      success: false,
      error: `Could not find donor: "${donor2Name}". Available donors: ${mockDonors.map((d) => d.organization_name || `${d.first_name} ${d.last_name}`).join(', ')}`,
    };
  }

  const d1Name =
    donor1.organization_name ||
    `${donor1.first_name || ''} ${donor1.last_name || ''}`.trim();
  const d2Name =
    donor2.organization_name ||
    `${donor2.first_name || ''} ${donor2.last_name || ''}`.trim();

  const donor1Data = {
    name: d1Name,
    lifetimeGiving: donor1.lifetime_giving,
    totalGifts: donor1.total_gift_count,
    avgGift: donor1.avg_gift_size,
    lastGiftDate: donor1.last_gift_date,
    lastGiftAmount: donor1.last_gift_amount,
    cfyGiving: donor1.cfy_giving,
    lfyGiving: donor1.lfy_giving,
    rfmScore: donor1.rfm_score,
    constituency: donor1.constituency,
    location: `${donor1.city}, ${donor1.state}`,
  };

  const donor2Data = {
    name: d2Name,
    lifetimeGiving: donor2.lifetime_giving,
    totalGifts: donor2.total_gift_count,
    avgGift: donor2.avg_gift_size,
    lastGiftDate: donor2.last_gift_date,
    lastGiftAmount: donor2.last_gift_amount,
    cfyGiving: donor2.cfy_giving,
    lfyGiving: donor2.lfy_giving,
    rfmScore: donor2.rfm_score,
    constituency: donor2.constituency,
    location: `${donor2.city}, ${donor2.state}`,
  };

  const comparison = {
    lifetimeGivingDiff: Math.abs(donor1.lifetime_giving - donor2.lifetime_giving),
    totalGiftsDiff: Math.abs(donor1.total_gift_count - donor2.total_gift_count),
    avgGiftDiff: Math.abs(donor1.avg_gift_size - donor2.avg_gift_size),
    cfyGivingDiff: Math.abs(donor1.cfy_giving - donor2.cfy_giving),
    lfyGivingDiff: Math.abs(donor1.lfy_giving - donor2.lfy_giving),
    rfmScoreDiff: Math.abs(donor1.rfm_score - donor2.rfm_score),
    higherLifetimeGiver:
      donor1.lifetime_giving > donor2.lifetime_giving
        ? d1Name
        : donor2.lifetime_giving > donor1.lifetime_giving
          ? d2Name
          : 'Equal',
    higherEngagement:
      donor1.rfm_score > donor2.rfm_score
        ? d1Name
        : donor2.rfm_score > donor1.rfm_score
          ? d2Name
          : 'Equal',
    moreFrequentGiver:
      donor1.total_gift_count > donor2.total_gift_count
        ? d1Name
        : donor2.total_gift_count > donor1.total_gift_count
          ? d2Name
          : 'Equal',
  };

  return {
    success: true,
    data: {
      donor1: donor1Data,
      donor2: donor2Data,
      comparison,
    },
  };
}

/**
 * AI SDK Tool Definition
 */
export const compareDonorsTool = tool({
  description:
    'Compare two donors side-by-side showing their giving history, patterns, and key differences. Use to understand relative donor capacity, engagement levels, and giving behaviors for strategic cultivation planning.',
  inputSchema: z.object({
    donor1Name: z
      .string()
      .describe(
        'First donor name (can be first name, last name, full name, or organization name)'
      ),
    donor2Name: z
      .string()
      .describe(
        'Second donor name (can be first name, last name, full name, or organization name)'
      ),
  }),
  execute: async (input) => {
    const result = await compareDonors(input);
    return result;
  },
});
