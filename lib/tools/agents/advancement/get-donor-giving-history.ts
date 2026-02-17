/**
 * Tool: get_donor_giving_history
 *
 * Get complete giving history for a specific donor by name.
 * Shows all transactions, lifetime stats, and giving patterns.
 *
 * Used by: AdvancementAgent
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors } from '@/lib/mock-data/donors';
import { mockDonations } from '@/lib/mock-data/donations';

/**
 * Find donor by name or ID with fuzzy matching
 */
function findDonorByNameOrId(searchTerm: string) {
  const normalizedQuery = searchTerm.trim().toLowerCase();

  // Check if it's a donor ID (starts with DNR)
  if (normalizedQuery.startsWith('dnr')) {
    const donor = mockDonors.find(d => d.donor_id.toLowerCase() === normalizedQuery);
    if (donor) return donor;
  }

  const nameParts = normalizedQuery.split(/\s+/);

  // Score each candidate
  const scoredCandidates = mockDonors.map(donor => {
    const candidateFullName = (
      donor.organization_name ||
      `${donor.first_name || ''} ${donor.last_name || ''}`.trim()
    ).toLowerCase();

    let score = 0;

    // Exact match (highest score)
    if (candidateFullName === normalizedQuery) {
      score += 1000;
    }

    // Starts with query (high score)
    if (candidateFullName.startsWith(normalizedQuery)) {
      score += 500;
    }

    // Both first and last name match (high score)
    if (nameParts.length >= 2 && donor.first_name && donor.last_name) {
      const candidateFirst = donor.first_name.toLowerCase();
      const candidateLast = donor.last_name.toLowerCase();
      const queryFirst = nameParts[0];
      const queryLast = nameParts.slice(1).join(' ');

      if (candidateFirst === queryFirst && candidateLast === queryLast) {
        score += 800;
      } else if (candidateFirst.startsWith(queryFirst) && candidateLast.startsWith(queryLast)) {
        score += 400;
      } else if (candidateFirst.includes(queryFirst) && candidateLast.includes(queryLast)) {
        score += 200;
      }
    }

    // Contains query (medium score)
    if (candidateFullName.includes(normalizedQuery)) {
      score += 100;
    }

    // Word-level matches (lower score)
    const candidateWords = candidateFullName.split(/\s+/);
    nameParts.forEach(queryPart => {
      candidateWords.forEach(candidateWord => {
        if (candidateWord === queryPart) {
          score += 50;
        } else if (candidateWord.startsWith(queryPart)) {
          score += 25;
        } else if (candidateWord.includes(queryPart)) {
          score += 10;
        }
      });
    });

    // Penalize length difference
    const lengthDiff = Math.abs(candidateFullName.length - normalizedQuery.length);
    score -= lengthDiff * 2;

    return { donor, score, candidateFullName };
  });

  // Sort by score (descending) and return best match
  scoredCandidates.sort((a, b) => b.score - a.score);

  return scoredCandidates.length > 0 && scoredCandidates[0].score > 0
    ? scoredCandidates[0].donor
    : null;
}

/**
 * Get fiscal year from date
 */
function getFiscalYear(dateString: string): string {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = date.getMonth();

  // Assuming fiscal year starts July 1
  if (month >= 6) { // July (6) through December (11)
    return `FY${(year + 1).toString().slice(-2)}`;
  } else {
    return `FY${year.toString().slice(-2)}`;
  }
}

/**
 * Implementation function
 */
export async function getDonorGivingHistory(donorName: string): Promise<{
  donorId: string;
  donorName: string;
  email: string;
  constituency: string;
  stats: {
    totalGifts: number;
    lifetimeGiving: number;
    avgGiftSize: number;
    firstGiftDate: string;
    lastGiftDate: string;
    givingFrequency: string;
    cfyGiftCount: number;
    lfyGiftCount: number;
    largestGift: number;
  };
  transactions: Array<{
    amount: number;
    giftDate: string;
    fiscalYear: string;
    designation: string;
    type: string;
  }>;
} | null> {
  const donor = findDonorByNameOrId(donorName);

  if (!donor) {
    return null;
  }

  const donorFullName =
    donor.organization_name || `${donor.first_name || ''} ${donor.last_name || ''}`.trim();

  // Get all transactions for this donor
  const transactions = mockDonations
    .filter(d => d.donor_id === donor.donor_id)
    .sort((a, b) => new Date(b.gift_date).getTime() - new Date(a.gift_date).getTime())
    .map(txn => ({
      amount: txn.amount,
      giftDate: txn.gift_date,
      fiscalYear: txn.fiscal_year,
      designation: txn.designation || txn.department || 'General',
      type: txn.type,
    }));

  return {
    donorId: donor.donor_id,
    donorName: donorFullName,
    email: donor.primary_email || '',
    constituency: donor.constituency,
    stats: {
      totalGifts: donor.total_gift_count,
      lifetimeGiving: donor.lifetime_giving,
      avgGiftSize: donor.avg_gift_size,
      firstGiftDate: donor.first_gift_date || '',
      lastGiftDate: donor.last_gift_date || '',
      givingFrequency: donor.giving_frequency || 'unknown',
      cfyGiftCount: donor.cfy_gift_count || 0,
      lfyGiftCount: donor.lfy_gift_count || 0,
      largestGift: donor.largest_gift,
    },
    transactions,
  };
}

/**
 * AI SDK Tool Definition
 */
export const getDonorGivingHistoryTool = tool({
  description:
    'Get complete giving history for a specific donor by name or donor ID. Shows all transactions, lifetime stats, and giving patterns. Use this when you need detailed information about a specific donor.',
  inputSchema: z.object({
    donorName: z
      .string()
      .describe('Donor name or donor ID to search for (e.g., "David Kim", "DNR004", "Smith Foundation")'),
  }),
  execute: async (input) => {
    try {
      const result = await getDonorGivingHistory(input.donorName);

      if (!result) {
        return {
          success: false,
          error: `No donor found matching "${input.donorName}". Try a different search term or use queryDonorDatabase to search.`,
        };
      }

      return {
        success: true,
        data: result,
      };
    } catch (error: any) {
      return {
        success: false,
        error: `Failed to fetch donor giving history: ${error.message}`,
      };
    }
  },
});
