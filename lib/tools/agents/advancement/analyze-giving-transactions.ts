/**
 * Tool: analyze_giving_transactions
 *
 * Analyze individual giving transactions (not aggregate donor data).
 * Use for queries about specific gifts, transaction patterns, and fund analysis.
 *
 * Used by: AdvancementAgent
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonations } from '@/lib/mock-data/donations';
import { mockDonors } from '@/lib/mock-data/donors';

/**
 * Parse natural language query and filter transactions
 */
function parseQueryAndFilterTransactions(query: string, limit: number) {
  const lowerQuery = query.toLowerCase();
  // Map centralized data to include donor name for compatibility
  let filteredTransactions = mockDonations.map(txn => {
    const donor = mockDonors.find(d => d.donor_id === txn.donor_id);
    return {
      id: txn.transaction_id,
      donorId: txn.donor_id,
      donorName: donor?.organization_name || `${donor?.first_name || ''} ${donor?.last_name || ''}`.trim() || 'Unknown',
      constituency: donor?.constituency || 'Unknown',
      amount: txn.amount,
      giftDate: txn.gift_date,
      fiscalYear: txn.fiscal_year,
      department: txn.department || txn.designation || 'General',
      type: txn.type,
      email: donor?.primary_email || '',
    };
  });

  // Fiscal year filtering
  if (lowerQuery.includes('fy25') || lowerQuery.includes('2025') || lowerQuery.includes('current year')) {
    filteredTransactions = filteredTransactions.filter(t => t.fiscalYear === 'FY25');
  } else if (lowerQuery.includes('fy24') || lowerQuery.includes('2024') || lowerQuery.includes('last year')) {
    filteredTransactions = filteredTransactions.filter(t => t.fiscalYear === 'FY24');
  } else if (lowerQuery.includes('fy23') || lowerQuery.includes('2023')) {
    filteredTransactions = filteredTransactions.filter(t => t.fiscalYear === 'FY23');
  } else if (lowerQuery.includes('fy21')) {
    filteredTransactions = filteredTransactions.filter(t => t.fiscalYear === 'FY21');
  }

  // Amount filtering
  const amountMatch = lowerQuery.match(/over\s+\$?([\d,]+)/i) || lowerQuery.match(/>\s+\$?([\d,]+)/i);
  if (amountMatch) {
    const amount = parseFloat(amountMatch[1].replace(/,/g, ''));
    filteredTransactions = filteredTransactions.filter(t => t.amount > amount);
  }

  const underMatch = lowerQuery.match(/under\s+\$?([\d,]+)/i) || lowerQuery.match(/<\s+\$?([\d,]+)/i);
  if (underMatch) {
    const amount = parseFloat(underMatch[1].replace(/,/g, ''));
    filteredTransactions = filteredTransactions.filter(t => t.amount < amount);
  }

  // Department/fund filtering
  if (lowerQuery.includes('athletic')) {
    filteredTransactions = filteredTransactions.filter(t => t.department.toLowerCase().includes('athletic'));
  }
  if (lowerQuery.includes('music')) {
    filteredTransactions = filteredTransactions.filter(t => t.department.toLowerCase().includes('music'));
  }
  if (lowerQuery.includes('scholarship')) {
    filteredTransactions = filteredTransactions.filter(t => t.department.toLowerCase().includes('scholarship'));
  }

  // Type filtering
  if (lowerQuery.includes('capital')) {
    filteredTransactions = filteredTransactions.filter(t => t.type.toLowerCase().includes('capital'));
  }

  // Multiple gifts
  if (lowerQuery.includes('multiple gifts') || lowerQuery.includes('more than one')) {
    const donorGiftCounts = filteredTransactions.reduce((acc, t) => {
      acc[t.donorId] = (acc[t.donorId] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const multipleGiftDonorIds = Object.keys(donorGiftCounts).filter(id => donorGiftCounts[id] > 1);
    filteredTransactions = filteredTransactions.filter(t => multipleGiftDonorIds.includes(t.donorId));
  }

  // Sort by amount (descending)
  filteredTransactions.sort((a, b) => b.amount - a.amount);

  return filteredTransactions.slice(0, limit);
}

/**
 * Implementation function
 */
export async function analyzeGivingTransactions(
  query: string,
  limit: number = 100
): Promise<{
  transactions: typeof MOCK_TRANSACTIONS;
  totalCount: number;
  totalValue: number;
  avgValue: number;
  uniqueDonors: number;
  breakdownByDepartment: Array<{ type: string; count: number; totalValue: number; percentage: number }>;
  multipleGiftDonors: Array<{ donorId: string; donorName: string; count: number }>;
  insights: string[];
}> {
  const transactions = parseQueryAndFilterTransactions(query, limit);

  const totalCount = transactions.length;
  const totalValue = transactions.reduce((sum, t) => sum + t.amount, 0);
  const avgValue = totalCount > 0 ? totalValue / totalCount : 0;
  const uniqueDonors = new Set(transactions.map(t => t.donorId)).size;

  // Group by department
  const byDepartment = transactions.reduce((acc, t) => {
    const dept = t.department || 'Unknown';
    if (!acc[dept]) {
      acc[dept] = { count: 0, total: 0 };
    }
    acc[dept].count++;
    acc[dept].total += t.amount;
    return acc;
  }, {} as Record<string, { count: number; total: number }>);

  const breakdownByDepartment = Object.entries(byDepartment)
    .map(([dept, stats]) => ({
      type: dept,
      count: stats.count,
      totalValue: stats.total,
      percentage: (stats.count / totalCount) * 100,
    }))
    .sort((a, b) => b.totalValue - a.totalValue);

  // Find donors with multiple gifts
  const donorGiftCounts = transactions.reduce((acc, t) => {
    if (!acc[t.donorId]) {
      acc[t.donorId] = { donorId: t.donorId, donorName: t.donorName, count: 0 };
    }
    acc[t.donorId].count++;
    return acc;
  }, {} as Record<string, { donorId: string; donorName: string; count: number }>);

  const multipleGiftDonors = Object.values(donorGiftCounts)
    .filter(d => d.count > 1)
    .sort((a, b) => b.count - a.count);

  // Generate insights
  const insights: string[] = [];
  insights.push(`${uniqueDonors} unique donors`);
  insights.push(`Average gift: $${avgValue.toLocaleString()}`);

  if (multipleGiftDonors.length > 0) {
    insights.push(`${multipleGiftDonors.length} donors made multiple gifts`);
  }

  const topDept = breakdownByDepartment[0];
  if (topDept) {
    insights.push(`Top fund: ${topDept.type} ($${topDept.totalValue.toLocaleString()})`);
  }

  return {
    transactions,
    totalCount,
    totalValue,
    avgValue,
    uniqueDonors,
    breakdownByDepartment,
    multipleGiftDonors,
    insights,
  };
}

/**
 * AI SDK Tool Definition
 */
export const analyzeGivingTransactionsTool = tool({
  description:
    'Analyze individual giving transactions (not aggregate donor data). Use for queries like "Show me donors who made multiple gifts in FY25" or "Find all gifts over $1000 to Athletics". Returns transaction-level details including amounts, dates, departments, and gift types.',
  inputSchema: z.object({
    query: z
      .string()
      .describe('Natural language query about giving transactions (e.g., "Show me all gifts over $5000 in FY25", "Find multiple gifts to scholarship fund")'),
    limit: z
      .number()
      .optional()
      .default(100)
      .describe('Maximum number of transactions to return'),
  }),
  execute: async (input) => {
    try {
      const result = await analyzeGivingTransactions(input.query, input.limit);

      return {
        success: true,
        data: result,
      };
    } catch (error: any) {
      return {
        success: false,
        error: `Failed to analyze giving transactions: ${error.message}`,
      };
    }
  },
});
