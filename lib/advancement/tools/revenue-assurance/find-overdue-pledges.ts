/**
 * Find Overdue Pledges Tool
 * Identify pledges that are past due for payment
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockPledges, mockDonors, mockContacts } from '../../data';
import { OverduePledgeItem } from '../../types';
import { formatCurrency, calculateDonorTier, formatDate } from '../../utils';

/**
 * Find overdue pledges with donor information
 */
export const findOverduePledgesTool = tool({
  description: 'Find pledges that are overdue for payment. Returns pledge details with donor information and priority ranking.',

  inputSchema: z.object({
    minDaysOverdue: z.number().optional().describe('Minimum days overdue (default: 1)'),
    minBalance: z.number().optional().describe('Minimum balance to include (default: 0)'),
    includeNeverPaid: z.boolean().optional().describe('Include pledges that have never been paid (default: true)'),
    limit: z.number().optional().describe('Maximum results (default: 25)'),
  }),

  execute: async ({
    minDaysOverdue = 1,
    minBalance = 0,
    includeNeverPaid = true,
    limit = 25,
  }) => {
    // Filter overdue pledges
    let overduePledges = mockPledges.filter(pledge => {
      // Must have balance
      if (pledge.balance <= minBalance) return false;

      // Check days overdue
      const daysOverdue = pledge.daysOverdue || 0;
      if (daysOverdue < minDaysOverdue) return false;

      // Handle never paid filter
      if (!includeNeverPaid && pledge.neverPaid) return false;

      return true;
    });

    // Sort by priority: never paid first, then by balance
    overduePledges.sort((a, b) => {
      // Never paid are highest priority
      if (a.neverPaid && !b.neverPaid) return -1;
      if (!a.neverPaid && b.neverPaid) return 1;

      // Then by days overdue
      const daysA = a.daysOverdue || 0;
      const daysB = b.daysOverdue || 0;
      if (daysA !== daysB) return daysB - daysA;

      // Then by balance
      return b.balance - a.balance;
    });

    // Build results with donor information
    const results: OverduePledgeItem[] = overduePledges.slice(0, limit).map(pledge => {
      const donor = mockDonors.find(d => d.id === pledge.donorId);
      const contact = mockContacts.find(c => c.donorId === pledge.donorId);

      return {
        pledge: {
          id: pledge.id,
          balance: pledge.balance,
          designation: pledge.designation,
          daysOverdue: pledge.daysOverdue || 0,
          neverPaid: pledge.neverPaid || false,
          notes: pledge.neverPaid
            ? 'CRITICAL: This pledge has never received a payment'
            : `${pledge.daysOverdue} days since last payment was due`,
        },
        donor: {
          id: donor?.id || 'unknown',
          firstName: donor?.firstName || '',
          lastName: donor?.lastName || donor?.organizationName || 'Unknown',
          email: contact?.email || donor?.primaryEmail,
          tier: calculateDonorTier(donor?.lifetimeGiving || 0),
        },
        lastContact: donor?.lastGiftDate,
      };
    });

    const totalOverdue = results.reduce((sum, r) => sum + r.pledge.balance, 0);
    const neverPaidCount = results.filter(r => r.pledge.neverPaid).length;
    const criticalCount = results.filter(r => r.pledge.daysOverdue > 90 || r.pledge.neverPaid).length;

    return {
      component: 'OverduePledgesCard',
      title: 'Overdue Pledges',
      subtitle: `${results.length} pledges totaling ${formatCurrency(totalOverdue)} overdue`,
      pledges: results,
      summary: {
        totalPledges: results.length,
        totalOverdue,
        neverPaidCount,
        criticalCount,
        totalOverdueFormatted: formatCurrency(totalOverdue),
      },
      reasoning: neverPaidCount > 0
        ? `Found ${neverPaidCount} pledges that have never received payment - these require immediate attention.`
        : `Found ${results.length} overdue pledges. ${criticalCount} are more than 90 days overdue.`,
      metadata: {
        source: 'pledge_database',
        toolName: 'findOverduePledges',
        recordCount: results.length,
      },
    };
  },
});

export default findOverduePledgesTool;
