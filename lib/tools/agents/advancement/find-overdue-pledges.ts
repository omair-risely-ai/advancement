/**
 * Tool: find_overdue_pledges
 *
 * Finds overdue pledges that need follow-up to protect revenue.
 * Identifies donors with outstanding pledge balances that haven't made
 * recent payments, helping prioritize outreach efforts.
 *
 * Used by: AdvancementAgent, RevenueAssuranceAgent
 */

import { tool } from 'ai';
import { z } from 'zod';

/**
 * Pledge data structure
 */
export interface OverduePledge {
  pledgeId: string;
  donorId: string;
  donorName: string;
  donorEmail: string;
  donorTier: 'Major' | 'Mid-Level' | 'Annual';
  balance: number;
  originalAmount: number;
  amountPaid: number;
  daysOverdue: number;
  designation: string;
  fiscalYear: string;
  lastPaymentDate?: string;
  lastContactDate?: string;
}

/**
 * Implementation function
 */
export async function findOverduePledges(
  minAmount: number = 1000,
  daysOverdue: number = 90
): Promise<{
  success: boolean;
  data?: {
    pledges: OverduePledge[];
    totalOverdueAmount: number;
    count: number;
    highPriorityCount: number;
  };
  error?: string;
}> {
  try {
    // MOCK IMPLEMENTATION
    // In production, this would query your advancement/fundraising database

    const mockPledges: OverduePledge[] = [
      {
        pledgeId: 'PLG001',
        donorId: 'DNR001',
        donorName: 'John Smith',
        donorEmail: 'john.smith@example.com',
        donorTier: 'Major',
        balance: 250000,
        originalAmount: 500000,
        amountPaid: 250000,
        daysOverdue: 180,
        designation: 'Capital Campaign',
        fiscalYear: 'FY2024',
        lastPaymentDate: '2024-06-15',
        lastContactDate: '2024-08-20',
      },
      {
        pledgeId: 'PLG002',
        donorId: 'DNR002',
        donorName: 'Sarah Johnson',
        donorEmail: 'sarah.johnson@example.com',
        donorTier: 'Major',
        balance: 150000,
        originalAmount: 200000,
        amountPaid: 50000,
        daysOverdue: 275,
        designation: 'Endowment Fund',
        fiscalYear: 'FY2023',
        lastPaymentDate: '2024-03-10',
      },
      {
        pledgeId: 'PLG003',
        donorId: 'DNR003',
        donorName: 'Michael Chen',
        donorEmail: 'michael.chen@example.com',
        donorTier: 'Mid-Level',
        balance: 45000,
        originalAmount: 75000,
        amountPaid: 30000,
        daysOverdue: 120,
        designation: 'Athletics',
        fiscalYear: 'FY2024',
        lastPaymentDate: '2024-08-05',
        lastContactDate: '2024-09-15',
      },
      {
        pledgeId: 'PLG004',
        donorId: 'DNR004',
        donorName: 'Emily Davis',
        donorEmail: 'emily.davis@example.com',
        donorTier: 'Mid-Level',
        balance: 30000,
        originalAmount: 50000,
        amountPaid: 20000,
        daysOverdue: 365,
        designation: 'Scholarship Fund',
        fiscalYear: 'FY2023',
        lastPaymentDate: '2023-12-15',
      },
      {
        pledgeId: 'PLG005',
        donorId: 'DNR005',
        donorName: 'Robert Wilson',
        donorEmail: 'robert.wilson@example.com',
        donorTier: 'Annual',
        balance: 5000,
        originalAmount: 10000,
        amountPaid: 5000,
        daysOverdue: 95,
        designation: 'Annual Fund',
        fiscalYear: 'FY2024',
        lastPaymentDate: '2024-09-10',
        lastContactDate: '2024-10-01',
      },
    ];

    // Filter by criteria
    const filteredPledges = mockPledges.filter(
      pledge => pledge.balance >= minAmount && pledge.daysOverdue >= daysOverdue
    );

    // Sort by balance (highest first)
    filteredPledges.sort((a, b) => b.balance - a.balance);

    const totalOverdueAmount = filteredPledges.reduce(
      (sum, pledge) => sum + pledge.balance,
      0
    );

    const highPriorityCount = filteredPledges.filter(
      pledge => pledge.balance >= 100000 || pledge.daysOverdue >= 365
    ).length;

    return {
      success: true,
      data: {
        pledges: filteredPledges,
        totalOverdueAmount,
        count: filteredPledges.length,
        highPriorityCount,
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
export const findOverduePledgesTool = tool({
  description:
    'Find overdue pledges that need follow-up to protect revenue. Identifies donors with outstanding pledge balances that haven\'t made recent payments. Use this to prioritize donor outreach and revenue assurance efforts.',
  inputSchema: z.object({
    minAmount: z
      .number()
      .optional()
      .default(1000)
      .describe('Minimum pledge balance amount in dollars (default: 1000)'),
    daysOverdue: z
      .number()
      .optional()
      .default(90)
      .describe('Minimum days since last payment (default: 90)'),
  }),
  execute: async (input) => {
    const result = await findOverduePledges(input.minAmount, input.daysOverdue);

    if (!result.success) {
      return {
        success: false,
        error: result.error || 'Failed to find overdue pledges',
      };
    }

    return {
      success: true,
      data: result.data,
    };
  },
});
