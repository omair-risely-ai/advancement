/**
 * Draft Solicitation Email Tool
 * Generate a personalized ask email for a donor
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors, mockContacts } from '../../data';
import { EmailDraft } from '../../types';
import { formatCurrency, getDonorDisplayName, calculateGivingPattern } from '../../utils';

/**
 * Draft a solicitation/ask email for a donor
 */
export const draftSolicitationEmailTool = tool({
  description: 'Draft a personalized solicitation email to request a gift from a donor. Considers giving history and capacity.',

  inputSchema: z.object({
    donorId: z.string().optional().describe('Donor ID'),
    donorName: z.string().optional().describe('Donor name to look up'),
    askAmount: z.number().optional().describe('Suggested ask amount (will calculate if not provided)'),
    designation: z.string().optional().describe('Fund or program to support'),
    campaign: z.string().optional().describe('Campaign name if applicable'),
    senderName: z.string().optional().describe('Name of the sender/gift officer'),
    senderTitle: z.string().optional().describe('Title of the sender'),
  }),

  execute: async ({
    donorId,
    donorName,
    askAmount,
    designation,
    campaign,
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
    const pattern = calculateGivingPattern(donor);

    // Calculate suggested ask amount if not provided
    let suggestedAsk = askAmount;
    if (!suggestedAsk) {
      const lastGift = donor.lastGiftAmount || 0;
      const avgGift = donor.avgGiftSize || lastGift;

      if (pattern === 'crescendo') {
        // Growing donor - ask for upgrade
        suggestedAsk = Math.round(lastGift * 1.25 / 100) * 100;
      } else if (pattern === 'lybunt') {
        // LYBUNT - ask for same as LFY
        suggestedAsk = donor.lfyGiving || avgGift;
      } else if (pattern === 'consistent') {
        // Consistent - slight upgrade
        suggestedAsk = Math.round(avgGift * 1.1 / 100) * 100;
      } else {
        // Default to average gift
        suggestedAsk = avgGift || 1000;
      }
    }

    const displayName = getDonorDisplayName(donor);
    const firstName = donor.firstName || displayName.split(' ')[0];
    const email = contact?.email || donor.primaryEmail || 'donor@email.com';
    const targetDesignation = designation || donor.latestGiftDesignation || 'Annual Fund';

    // Generate personalized email
    const subject = campaign
      ? `Join Us in ${campaign}`
      : `An Invitation to Make a Difference`;

    // Customize message based on giving pattern
    let openingLine = '';
    let connectionLine = '';

    if (pattern === 'lybunt') {
      openingLine = `I hope this message finds you well. We've missed your partnership this year and wanted to reach out personally.`;
      connectionLine = `Your previous support${donor.lfyGiving ? ` of ${formatCurrency(donor.lfyGiving)} last year` : ''} made a real difference, and we hope you'll consider renewing that commitment.`;
    } else if (pattern === 'crescendo') {
      openingLine = `I hope you're doing well. Your growing partnership with our institution has been truly inspiring.`;
      connectionLine = `Your consistent and increasing support demonstrates your deep commitment to our mission.`;
    } else if (donor.numberOfFYsGave && donor.numberOfFYsGave >= 5) {
      openingLine = `I hope this message finds you well. As one of our most loyal supporters over ${donor.numberOfFYsGave} years, I wanted to reach out personally.`;
      connectionLine = `Your ongoing generosity has helped countless students and programs thrive.`;
    } else {
      openingLine = `I hope you're doing well. I'm reaching out to share an exciting opportunity to make a meaningful impact.`;
      connectionLine = `Your past support has helped us achieve great things, and we're grateful for your partnership.`;
    }

    const body = `Dear ${firstName},

${openingLine}

${connectionLine}

${campaign
  ? `This year, we're launching ${campaign}, an ambitious initiative to strengthen our programs and support our students. Your gift will directly contribute to this important effort.`
  : `We're reaching out to invite you to consider a gift to ${targetDesignation}. Your support directly impacts students and helps us continue our mission of excellence.`}

${suggestedAsk
  ? `A gift of ${formatCurrency(suggestedAsk)} would make a significant impact and help us reach our goals.`
  : `A gift at any level would be deeply appreciated.`}

${targetDesignation === 'Scholarship Fund'
  ? 'Scholarship support is especially meaningful as it opens doors for students who might otherwise be unable to pursue their dreams.'
  : targetDesignation === 'Annual Fund'
    ? 'Gifts to the Annual Fund provide flexible resources that allow us to respond quickly to emerging needs and opportunities.'
    : `Your support of ${targetDesignation} helps ensure we can continue to provide excellent programs and experiences.`}

I would welcome the opportunity to discuss this further or answer any questions you might have. Please feel free to reach out at your convenience.

Thank you for considering this request and for your continued partnership.

Warm regards,

${senderName}
${senderTitle}`;

    const emailDraft: EmailDraft = {
      to: email,
      from: `${senderName} <advancement@institution.edu>`,
      subject,
      body,
      donorId: donor.id,
      donorName: displayName,
      emailType: 'solicitation',
    };

    return {
      component: 'EmailPreviewCard',
      title: 'Solicitation Email Draft',
      subtitle: `For ${displayName}`,
      email: emailDraft,
      donor: {
        id: donor.id,
        name: displayName,
        lifetimeGiving: donor.lifetimeGiving,
        lastGiftAmount: donor.lastGiftAmount,
        givingPattern: pattern,
      },
      ask: {
        amount: suggestedAsk,
        amountFormatted: formatCurrency(suggestedAsk || 0),
        designation: targetDesignation,
        campaign,
      },
      metadata: {
        source: 'email_generator',
        toolName: 'draftSolicitationEmail',
        recordCount: 1,
      },
    };
  },
});

export default draftSolicitationEmailTool;
