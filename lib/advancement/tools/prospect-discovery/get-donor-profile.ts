/**
 * Get Donor Profile Tool
 * PRIMARY tool for looking up donor details
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors, mockContacts, mockGiving, mockPledges } from '../../data';
import { formatCurrency, calculateGivingPattern, parseLocation } from '../../utils';

/**
 * Get comprehensive donor profile
 */
export const getDonorProfileTool = tool({
  description: 'PRIMARY TOOL for looking up a donor. Get comprehensive donor profile including contact info, giving history, pledges. Use this for "tell me about [donor]", "who is [donor]", "look up [donor]", or any general donor inquiry.',

  inputSchema: z.object({
    donorName: z.string().optional().describe('Donor name to look up'),
    donorId: z.string().optional().describe('Donor ID'),
  }),

  execute: async ({ donorName, donorId }) => {
    let donor;

    if (donorId) {
      donor = mockDonors.find(d => d.id === donorId || d.sfId === donorId);
    } else if (donorName) {
      const terms = donorName.toLowerCase().trim().split(/\s+/);

      // Try exact match first
      donor = mockDonors.find(d => {
        const fullName = `${d.firstName || ''} ${d.lastName || ''}`.toLowerCase().trim();
        const orgName = (d.organizationName || '').toLowerCase();
        return fullName === donorName.toLowerCase() || orgName === donorName.toLowerCase();
      });

      // Try fuzzy match
      if (!donor) {
        donor = mockDonors.find(d => {
          const firstName = (d.firstName || '').toLowerCase();
          const lastName = (d.lastName || '').toLowerCase();
          const orgName = (d.organizationName || '').toLowerCase();

          if (terms.length >= 2) {
            return firstName.includes(terms[0]) && lastName.includes(terms[terms.length - 1]);
          }
          return firstName.includes(terms[0]) || lastName.includes(terms[0]) || orgName.includes(terms[0]);
        });
      }
    }

    if (!donor) {
      return {
        component: 'ErrorCard',
        message: `Donor not found: ${donorName || donorId}`,
        suggestion: 'Try searching with a different name or check the spelling.',
      };
    }

    const pattern = calculateGivingPattern(donor);
    const location = parseLocation(donor.sfAddress);
    const contact = mockContacts.find(c => c.donorId === donor.id);
    const donorGiving = mockGiving.filter(g => g.donorId === donor.id);
    const donorPledges = mockPledges.filter(p => p.donorId === donor.id);

    // Gift history
    const gifts = donorGiving
      .sort((a, b) => (b.giftDate?.getTime() || 0) - (a.giftDate?.getTime() || 0))
      .slice(0, 50)
      .map(g => ({
        id: g.id,
        date: g.giftDate?.toISOString().split('T')[0],
        amount: g.amount,
        amountFormatted: formatCurrency(g.amount),
        designation: g.designationText || 'General',
        fiscalYear: g.fiscalYear,
        stage: g.stage,
      }));

    // Fiscal year breakdown
    const fiscalYearGiving = {
      cfy: { label: 'Current FY', amount: donor.cfyGiving || 0 },
      lfy: { label: 'Last FY', amount: donor.lfyGiving || 0 },
      x2fy: { label: '2 Years Ago', amount: donor.x2fyGiving || 0 },
      x3fy: { label: '3 Years Ago', amount: donor.x3fyGiving || 0 },
      x4fy: { label: '4 Years Ago', amount: donor.x4fyGiving || 0 },
    };

    // Active pledges
    const activePledges = donorPledges
      .filter(p => p.status === 'active' || p.status === 'overdue')
      .map(p => ({
        id: p.id,
        date: p.pledgeDate?.toISOString().split('T')[0],
        originalAmount: p.originalAmount,
        balance: p.balance,
        amountPaid: p.amountPaid,
        designation: p.designation,
        status: p.status,
        daysOverdue: p.daysOverdue,
      }));

    return {
      component: 'DonorProfileCard',
      donor: {
        id: donor.id,
        sfId: donor.sfId,
        name: donor.organizationName || `${donor.firstName || ''} ${donor.lastName || ''}`.trim(),
        firstName: donor.firstName,
        lastName: donor.lastName,
        organizationName: donor.organizationName,
        email: contact?.email || donor.primaryEmail,
        phone: contact?.phone || donor.primaryPhone,
        address: donor.sfAddress,
        city: location.city,
        state: location.state,
        constituency: donor.constituency,
        givingLevel: donor.givingLevel,
        assignedOfficer: donor.assignedOfficer,
        status: donor.status,
      },
      giving: {
        lifetimeGiving: donor.lifetimeGiving,
        lifetimeGivingFormatted: formatCurrency(donor.lifetimeGiving),
        totalGiftCount: donor.totalGiftCount || donorGiving.length,
        avgGiftSize: donor.avgGiftSize,
        avgGiftSizeFormatted: formatCurrency(donor.avgGiftSize || 0),
        firstGiftDate: donor.firstGiftDate?.toISOString().split('T')[0],
        lastGiftDate: donor.lastGiftDate?.toISOString().split('T')[0],
        lastGiftAmount: donor.lastGiftAmount,
        lastGiftAmountFormatted: formatCurrency(donor.lastGiftAmount || 0),
        largestGiftAmount: donor.largestGiftAmount,
        largestGiftAmountFormatted: formatCurrency(donor.largestGiftAmount || 0),
        fiscalYearGiving,
        givingPattern: pattern,
      },
      engagement: {
        rfmScore: donor.rfmScore,
        velocityScore: donor.velocityScore,
        consistencyScore: donor.consistencyScore,
        retentionPattern: donor.retentionPattern,
        numberOfFYsGave: donor.numberOfFYsGave,
      },
      flags: {
        isLYBUNT: donor.isLYBUNT,
        isSYBUNT: donor.isSYBUNT,
        isMajorDonor: donor.isMajorDonor,
        isActive: donor.isActive,
      },
      gifts,
      pledges: activePledges,
      totalGiftsInDB: donorGiving.length,
      metadata: {
        source: 'donor_database',
        toolName: 'getDonorProfile',
        recordCount: 1,
      },
    };
  },
});

export default getDonorProfileTool;
