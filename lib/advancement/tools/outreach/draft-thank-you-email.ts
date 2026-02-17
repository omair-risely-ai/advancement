/**
 * Draft Thank You Email Tool
 * Generate a personalized thank you email for a donor
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors, mockContacts, mockGiving } from '../../data';
import { EmailDraft } from '../../types';
import { formatCurrency, getDonorDisplayName } from '../../utils';

/**
 * Draft a thank you email for a recent gift
 */
export const draftThankYouEmailTool = tool({
  description: 'Draft a personalized thank you email for a donor after receiving a gift. Include gift amount, designation, and impact.',

  inputSchema: z.object({
    donorId: z.string().optional().describe('Donor ID'),
    donorName: z.string().optional().describe('Donor name to look up'),
    giftAmount: z.number().optional().describe('Gift amount (optional - will use most recent if not specified)'),
    designation: z.string().optional().describe('Gift designation'),
    senderName: z.string().optional().describe('Name of the sender/gift officer'),
    senderTitle: z.string().optional().describe('Title of the sender'),
  }),

  execute: async ({
    donorId,
    donorName,
    giftAmount,
    designation,
    senderName = 'Development Team',
    senderTitle = 'Office of Advancement',
  }) => {
    // Find donor
    let donor;
    if (donorId) {
      donor = mockDonors.find(d => d.id === donorId);
    } else if (donorName) {
      const nameLower = donorName.toLowerCase();
      donor = mockDonors.find(d => {
        const fullName = `${d.firstName || ''} ${d.lastName || ''}`.toLowerCase();
        return fullName.includes(nameLower) || (d.organizationName || '').toLowerCase().includes(nameLower);
      });
    }

    if (!donor) {
      return {
        component: 'ErrorCard',
        message: `Donor not found: ${donorName || donorId}`,
        suggestion: 'Please check the donor name or ID and try again.',
      };
    }

    const contact = mockContacts.find(c => c.donorId === donor.id);

    // Get gift details
    let amount = giftAmount;
    let giftDesignation = designation;

    if (!amount) {
      const recentGift = mockGiving
        .filter(g => g.donorId === donor.id)
        .sort((a, b) => (b.giftDate?.getTime() || 0) - (a.giftDate?.getTime() || 0))[0];

      if (recentGift) {
        amount = recentGift.amount;
        giftDesignation = giftDesignation || recentGift.designationText;
      }
    }

    const displayName = getDonorDisplayName(donor);
    const firstName = donor.firstName || displayName.split(' ')[0];
    const email = contact?.email || donor.primaryEmail || 'donor@email.com';

    // Generate personalized email
    const subject = `Thank You for Your Generous Gift${giftDesignation ? ` to ${giftDesignation}` : ''}`;

    const body = `Dear ${firstName},

On behalf of everyone at our institution, I want to express our heartfelt gratitude for your generous gift${amount ? ` of ${formatCurrency(amount)}` : ''}${giftDesignation ? ` to ${giftDesignation}` : ''}.

Your support makes a tremendous difference. ${giftDesignation === 'Scholarship Fund'
  ? 'Your gift directly helps students achieve their educational dreams by providing crucial financial assistance.'
  : giftDesignation === 'Athletics'
    ? 'Your contribution supports our student-athletes and helps maintain our commitment to excellence both on and off the field.'
    : giftDesignation?.includes('Music') || giftDesignation?.includes('Arts')
      ? 'Your generosity helps nurture artistic talent and enriches our campus community through the arts.'
      : 'Your generosity helps us continue our mission of providing an excellent education and transformative experiences for our students.'}

${donor.numberOfFYsGave && donor.numberOfFYsGave > 5
  ? `We are especially grateful for your ${donor.numberOfFYsGave} years of loyal support. Donors like you form the foundation of our community.`
  : donor.totalGiftCount === 1
    ? 'We are delighted to welcome you to our community of supporters.'
    : 'We truly appreciate your continued partnership.'}

If you have any questions about how your gift is being used or would like to learn more about our programs, please don't hesitate to reach out. I would welcome the opportunity to connect.

With sincere appreciation,

${senderName}
${senderTitle}`;

    const emailDraft: EmailDraft = {
      to: email,
      from: `${senderName} <advancement@institution.edu>`,
      subject,
      body,
      donorId: donor.id,
      donorName: displayName,
      emailType: 'thank_you',
    };

    return {
      component: 'EmailPreviewCard',
      title: 'Thank You Email Draft',
      subtitle: `For ${displayName}`,
      email: emailDraft,
      donor: {
        id: donor.id,
        name: displayName,
        lifetimeGiving: donor.lifetimeGiving,
        yearsOfGiving: donor.numberOfFYsGave,
      },
      gift: amount ? {
        amount,
        amountFormatted: formatCurrency(amount),
        designation: giftDesignation,
      } : undefined,
      metadata: {
        source: 'email_generator',
        toolName: 'draftThankYouEmail',
        recordCount: 1,
      },
    };
  },
});

export default draftThankYouEmailTool;
