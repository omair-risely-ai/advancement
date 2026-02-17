/**
 * Tool: draft_thank_you_email
 *
 * Drafts a personalized thank you email for a donor who recently made a gift.
 * Includes donor history and impact messaging tailored to donor segment.
 *
 * Used by: AdvancementAgent
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors } from '@/lib/mock-data/donors';

/**
 * Email object returned by outreach tools
 */
export interface EmailDraft {
  to: string[];
  from: string;
  subject: string;
  body: string;
  preview: string;
  donorId: string;
  donorName: string;
}

/**
 * Donor profile for generating personalized emails
 */
interface DonorProfile {
  donorId: string;
  name: string;
  firstName: string;
  email: string;
  lifetimeGiving: number;
  totalGifts: number;
  yearsGiving: number;
  lastGiftAmount: number;
  lastGiftDate: string;
  designation?: string;
}

/**
 * Find donor by name using centralized mock data
 */
function findDonorByName(donorName: string): DonorProfile | null {
  const normalizedQuery = donorName.toLowerCase().trim();
  const nameParts = normalizedQuery.split(/\s+/);

  const donor = mockDonors.find((d) => {
    const fullName = d.organization_name || `${d.first_name || ''} ${d.last_name || ''}`.trim();
    const normalizedFullName = fullName.toLowerCase();

    if (normalizedFullName === normalizedQuery) return true;
    if (nameParts.length >= 2 && d.first_name && d.last_name) {
      const firstMatch = d.first_name.toLowerCase().includes(nameParts[0]);
      const lastMatch = d.last_name.toLowerCase().includes(nameParts[nameParts.length - 1]);
      if (firstMatch && lastMatch) return true;
    }
    if (normalizedFullName.includes(normalizedQuery)) return true;
    return false;
  });

  if (!donor) return null;

  const firstGiftYear = donor.first_gift_date ? new Date(donor.first_gift_date).getFullYear() : new Date().getFullYear();
  const yearsGiving = new Date().getFullYear() - firstGiftYear + 1;

  return {
    donorId: donor.donor_id,
    name: donor.organization_name || `${donor.first_name || ''} ${donor.last_name || ''}`.trim(),
    firstName: donor.first_name || donor.organization_name?.split(' ')[0] || 'Friend',
    email: donor.primary_email || '',
    lifetimeGiving: donor.lifetime_giving,
    totalGifts: donor.total_gift_count,
    yearsGiving,
    lastGiftAmount: donor.last_gift_amount,
    lastGiftDate: donor.last_gift_date,
    designation: donor.preferred_designation,
  };
}

/**
 * Implementation function
 */
export async function draftThankYouEmail(
  donorName: string,
  giftAmount?: number,
  designation?: string
): Promise<EmailDraft | null> {
  // Find donor
  const donor = findDonorByName(donorName);

  if (!donor) {
    return null;
  }

  // Override with provided values if given
  const actualGiftAmount = giftAmount ?? donor.lastGiftAmount;
  const actualDesignation = designation ?? donor.designation;

  // Determine donor segment
  const isMajorDonor = donor.lifetimeGiving >= 10000;
  const isLongTime = donor.yearsGiving >= 10;
  const isFirstTime = donor.totalGifts === 1;
  const isUpgraded = actualGiftAmount > donor.lastGiftAmount * 1.5;

  // Draft email body based on donor segment
  let bodyParagraph1 = '';
  let bodyParagraph2 = '';
  let bodyParagraph3 = '';

  if (isFirstTime) {
    bodyParagraph1 = `Thank you for making your first gift to our institution! We are thrilled to welcome you to our community of supporters.`;
    bodyParagraph2 = `Your generous gift of $${actualGiftAmount.toLocaleString()}${actualDesignation ? ` to ${actualDesignation}` : ''} will make an immediate impact on our students and mission. First-time donors like you are essential to building momentum for our work.`;
    bodyParagraph3 = `We're excited to keep you updated on the difference your support is making. Thank you again for choosing to invest in our future.`;
  } else if (isUpgraded) {
    bodyParagraph1 = `Thank you for your incredible generosity! Your recent gift of $${actualGiftAmount.toLocaleString()}${actualDesignation ? ` to ${actualDesignation}` : ''} represents a significant increase in your support, and we are deeply grateful.`;
    bodyParagraph2 = `${isLongTime ? `As a ${donor.yearsGiving}-year supporter, ` : ''}Your expanded commitment comes at a critical time and will help us ${actualDesignation === 'Athletics' ? 'provide our student-athletes with the resources they need to excel' : actualDesignation === 'Scholarship Fund' ? 'ensure deserving students can afford an excellent education' : 'advance our mission in meaningful ways'}.`;
    bodyParagraph3 = `Your lifetime giving of $${donor.lifetimeGiving.toLocaleString()} reflects your deep partnership with us. Thank you for continuing to believe in our students and our mission.`;
  } else if (isLongTime) {
    bodyParagraph1 = `Thank you for your continued partnership with our institution. Your ${donor.yearsGiving} years of faithful support have been instrumental in shaping countless lives.`;
    bodyParagraph2 = `Your recent gift of $${actualGiftAmount.toLocaleString()}${actualDesignation ? ` to ${actualDesignation}` : ''} brings your lifetime giving to $${donor.lifetimeGiving.toLocaleString()}. That kind of consistency and generosity is rare, and we never take it for granted.`;
    bodyParagraph3 = `We are honored to have you as part of our family. Thank you for your steadfast commitment to our students and mission.`;
  } else if (isMajorDonor) {
    bodyParagraph1 = `Thank you for your extraordinary generosity. Your recent gift of $${actualGiftAmount.toLocaleString()}${actualDesignation ? ` to ${actualDesignation}` : ''} exemplifies the kind of transformational support that makes our institution special.`;
    bodyParagraph2 = `As a major donor with $${donor.lifetimeGiving.toLocaleString()} in lifetime giving, you are helping us provide an exceptional education. Your impact extends far beyond the classroom, shaping character and purpose in each student's life.`;
    bodyParagraph3 = `We would love to share more about how your support is making a difference. Please let us know if you'd like to visit campus or connect with students who are benefiting from donors like you.`;
  } else {
    bodyParagraph1 = `Thank you for your generous gift of $${actualGiftAmount.toLocaleString()}${actualDesignation ? ` to ${actualDesignation}` : ''}. We are grateful for your continued support.`;
    bodyParagraph2 = `Your ${donor.totalGifts > 1 ? `${donor.totalGifts} gifts totaling $${donor.lifetimeGiving.toLocaleString()}` : 'support'} ${actualDesignation === 'Scholarship Fund' ? 'is helping students access a quality education' : actualDesignation === 'Athletics' ? 'is empowering our student-athletes to compete and grow' : 'is directly advancing our mission'}. Every gift matters, and yours is making a real difference.`;
    bodyParagraph3 = `We're honored to have you as part of our community. Thank you for investing in our students' futures.`;
  }

  // Build email subject
  const subject = isFirstTime
    ? `Welcome to Our Community!`
    : isUpgraded
      ? `Thank You for Your Expanded Support`
      : `Thank You, ${donor.firstName}`;

  // Build email body
  const body = `Dear ${donor.firstName},

${bodyParagraph1}

${bodyParagraph2}

${bodyParagraph3}

With gratitude,

[Your Name]
Director of Advancement
[Institution Name]
(555) 555-5555
advancement@institution.edu`;

  // Create preview text (first 100 chars of body)
  const preview = bodyParagraph1.substring(0, 100) + '...';

  return {
    to: [donor.email],
    from: 'advancement@institution.edu',
    subject,
    body,
    preview,
    donorId: donor.donorId,
    donorName: donor.name,
  };
}

/**
 * AI SDK Tool Definition
 */
export const draftThankYouEmailTool = tool({
  description:
    'Draft a personalized thank you email for a donor who recently made a gift. Includes donor history and impact messaging tailored to their giving segment (first-time, major donor, long-time supporter, etc.).',
  inputSchema: z.object({
    donorName: z
      .string()
      .describe('Donor name (e.g., "Emily Sommermann", "John Smith")'),
    giftAmount: z
      .number()
      .optional()
      .describe('Recent gift amount (optional, will use last gift if not provided)'),
    designation: z
      .string()
      .optional()
      .describe('What the gift was designated for (e.g., "Athletics", "Scholarship Fund")'),
  }),
  execute: async (input) => {
    const email = await draftThankYouEmail(
      input.donorName,
      input.giftAmount,
      input.designation
    );

    if (!email) {
      return {
        success: false,
        error: `Could not find donor: "${input.donorName}". Please check the name and try again.`,
      };
    }

    return {
      success: true,
      data: email,
    };
  },
});
