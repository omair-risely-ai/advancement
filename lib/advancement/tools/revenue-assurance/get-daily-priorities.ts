/**
 * Get Daily Priorities Tool
 * Generate prioritized action items for the day
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors, mockContacts, mockPledges, mockGiving, mockDailyPriorities } from '../../data';
import { DailyPriorityTask } from '../../types';
import { formatCurrency, getDonorDisplayName } from '../../utils';

/**
 * Get daily priorities for an advancement officer
 */
export const getDailyPrioritiesTool = tool({
  description: 'Get your daily prioritized action items including overdue pledges, LYBUNT donors needing outreach, unacknowledged gifts, and high-value prospects requiring attention.',

  inputSchema: z.object({
    officerName: z.string().optional().describe('Gift officer name to filter priorities'),
    includeAll: z.boolean().optional().describe('Include all priorities, not just assigned (default: true for demo)'),
    limit: z.number().optional().describe('Maximum items to return (default: 15)'),
  }),

  execute: async ({
    officerName,
    includeAll = true,
    limit = 15,
  }) => {
    const priorities: DailyPriorityTask[] = [];

    // 1. CRITICAL: Overdue pledges (especially never paid)
    const overduePledges = mockPledges.filter(p =>
      (p.status === 'overdue' || (p.daysOverdue && p.daysOverdue > 0)) &&
      p.balance > 0
    );

    for (const pledge of overduePledges.slice(0, 3)) {
      const donor = mockDonors.find(d => d.id === pledge.donorId);
      if (!donor) continue;

      // Skip if filtering by officer and not assigned
      if (officerName && !includeAll && donor.assignedOfficer !== officerName) continue;

      const contact = mockContacts.find(c => c.donorId === donor.id);

      priorities.push({
        id: `pledge-${pledge.id}`,
        priority: pledge.neverPaid ? 'high' : 'medium',
        donorId: donor.id,
        donorName: getDonorDisplayName(donor),
        reason: pledge.neverPaid
          ? `CRITICAL: Pledge of ${formatCurrency(pledge.originalAmount)} has NEVER been paid. Balance: ${formatCurrency(pledge.balance)}`
          : `Overdue pledge payment - ${formatCurrency(pledge.balance)} balance, ${pledge.daysOverdue} days overdue`,
        amount: pledge.balance,
        email: contact?.email || donor.primaryEmail,
        phone: contact?.phone || donor.primaryPhone,
        daysOverdue: pledge.daysOverdue,
      });
    }

    // 2. HIGH: LYBUNT donors (gave last year, not this year)
    const lybuntDonors = mockDonors.filter(d =>
      d.isLYBUNT &&
      (d.lfyGiving || 0) >= 1000 // Focus on significant givers
    );

    for (const donor of lybuntDonors.slice(0, 3)) {
      if (officerName && !includeAll && donor.assignedOfficer !== officerName) continue;

      const contact = mockContacts.find(c => c.donorId === donor.id);

      priorities.push({
        id: `lybunt-${donor.id}`,
        priority: (donor.lfyGiving || 0) >= 5000 ? 'high' : 'medium',
        donorId: donor.id,
        donorName: getDonorDisplayName(donor),
        reason: `LYBUNT - Gave ${formatCurrency(donor.lfyGiving || 0)} last year, no gift this year. ${donor.numberOfFYsGave || 0} years of giving history.`,
        amount: donor.lfyGiving || 0,
        email: contact?.email || donor.primaryEmail,
        phone: contact?.phone || donor.primaryPhone,
      });
    }

    // 3. MEDIUM: Unacknowledged gifts
    const unacknowledged = mockGiving.filter(g =>
      !g.acknowledged &&
      g.amount >= 1000
    );

    for (const gift of unacknowledged.slice(0, 3)) {
      const donor = mockDonors.find(d => d.id === gift.donorId);
      if (!donor) continue;

      if (officerName && !includeAll && donor.assignedOfficer !== officerName) continue;

      const contact = mockContacts.find(c => c.donorId === donor.id);
      const daysSinceGift = gift.giftDate
        ? Math.floor((new Date().getTime() - gift.giftDate.getTime()) / (1000 * 60 * 60 * 24))
        : 0;

      priorities.push({
        id: `unack-${gift.id}`,
        priority: daysSinceGift > 7 ? 'high' : 'medium',
        donorId: donor.id,
        donorName: getDonorDisplayName(donor),
        reason: `Unacknowledged ${formatCurrency(gift.amount)} gift from ${daysSinceGift} days ago - send thank you`,
        amount: gift.amount,
        email: contact?.email || donor.primaryEmail,
        phone: contact?.phone || donor.primaryPhone,
      });
    }

    // 4. MEDIUM: Unassigned high-value donors
    const unassigned = mockDonors.filter(d =>
      !d.assignedOfficer &&
      d.lifetimeGiving >= 10000 &&
      d.isActive
    );

    for (const donor of unassigned.slice(0, 2)) {
      const contact = mockContacts.find(c => c.donorId === donor.id);

      priorities.push({
        id: `unassigned-${donor.id}`,
        priority: donor.lifetimeGiving >= 25000 ? 'high' : 'medium',
        donorId: donor.id,
        donorName: getDonorDisplayName(donor),
        reason: `High-value donor (${formatCurrency(donor.lifetimeGiving)} lifetime) with no assigned officer - needs cultivation`,
        amount: donor.lifetimeGiving,
        email: contact?.email || donor.primaryEmail,
        phone: contact?.phone || donor.primaryPhone,
      });
    }

    // 5. LOW: Recent upgrade - stewardship
    const recentUpgrades = mockDonors.filter(d => {
      const cfy = d.cfyGiving || 0;
      const lfy = d.lfyGiving || 0;
      return lfy > 0 && cfy >= lfy * 2 && cfy >= 5000; // Doubled giving and significant
    });

    for (const donor of recentUpgrades.slice(0, 2)) {
      if (officerName && !includeAll && donor.assignedOfficer !== officerName) continue;

      const contact = mockContacts.find(c => c.donorId === donor.id);
      const increase = (donor.cfyGiving || 0) - (donor.lfyGiving || 0);

      priorities.push({
        id: `upgrade-${donor.id}`,
        priority: 'low',
        donorId: donor.id,
        donorName: getDonorDisplayName(donor),
        reason: `Recent upgrade - increased giving by ${formatCurrency(increase)} this year. Personal stewardship opportunity.`,
        amount: donor.cfyGiving || 0,
        email: contact?.email || donor.primaryEmail,
        phone: contact?.phone || donor.primaryPhone,
      });
    }

    // Sort by priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    priorities.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    const finalPriorities = priorities.slice(0, limit);
    const highCount = finalPriorities.filter(p => p.priority === 'high').length;
    const mediumCount = finalPriorities.filter(p => p.priority === 'medium').length;

    return {
      component: 'DailyPrioritiesCard',
      title: 'Daily Priorities',
      subtitle: officerName
        ? `Action items for ${officerName}`
        : 'Your prioritized action items for today',
      priorities: finalPriorities,
      summary: {
        total: finalPriorities.length,
        high: highCount,
        medium: mediumCount,
        low: finalPriorities.length - highCount - mediumCount,
      },
      reasoning: `You have ${highCount} high-priority items requiring immediate attention. Focus on overdue pledges and LYBUNT donors first.`,
      metadata: {
        source: 'advancement_database',
        toolName: 'getDailyPriorities',
        recordCount: finalPriorities.length,
        generatedAt: new Date().toISOString(),
      },
    };
  },
});

export default getDailyPrioritiesTool;
