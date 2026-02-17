/**
 * Tool: draft_solicitation_email
 *
 * Drafts a solicitation email asking a donor for a gift. Personalized based on
 * giving history and capacity, with calculated ask amounts based on past giving.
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
  avgGiftSize: number;
  lfyGiving: number; // Last fiscal year giving
  cfyGiving: number; // Current fiscal year giving
  lastGiftDate: string;
}

/**
 * Find donor by name using centralized mock data
 */
function findDonorByName(donorName: string): DonorProfile | null {
  const normalizedQuery = donorName.toLowerCase().trim();
  const nameParts = normalizedQuery.split(/\s+/);

  // Find best matching donor
  const donor = mockDonors.find((d) => {
    const fullName = d.organization_name || `${d.first_name || ''} ${d.last_name || ''}`.trim();
    const normalizedFullName = fullName.toLowerCase();

    // Exact match
    if (normalizedFullName === normalizedQuery) return true;

    // First and last name match
    if (nameParts.length >= 2 && d.first_name && d.last_name) {
      const firstMatch = d.first_name.toLowerCase().includes(nameParts[0]);
      const lastMatch = d.last_name.toLowerCase().includes(nameParts[nameParts.length - 1]);
      if (firstMatch && lastMatch) return true;
    }

    // Partial match
    if (normalizedFullName.includes(normalizedQuery)) return true;

    return false;
  });

  if (!donor) return null;

  // Calculate years giving from first gift date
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
    avgGiftSize: donor.avg_gift_size,
    lfyGiving: donor.lfy_giving || 0,
    cfyGiving: donor.cfy_giving || 0,
    lastGiftDate: donor.last_gift_date,
  };
}

/**
 * Implementation function
 */
export async function draftSolicitationEmail(
  donorName: string,
  askAmount?: number,
  campaign?: string
): Promise<EmailDraft | null> {
  // Find donor
  const donor = findDonorByName(donorName);

  if (!donor) {
    return null;
  }

  const campaignName = campaign || 'Annual Fund';

  // Calculate suggested ask if not provided
  const suggestedAsk =
    askAmount ||
    Math.max(
      donor.lastGiftAmount * 1.25,
      donor.avgGiftSize * 1.5,
      donor.lfyGiving * 1.1,
      100
    );
  const roundedAsk = Math.ceil(suggestedAsk / 50) * 50; // Round to nearest $50

  // Donor context
  const isLYBUNT = donor.lfyGiving > 0 && donor.cfyGiving === 0; // Last Year But Unfortunately Not This year
  const isMajorDonor = donor.lifetimeGiving >= 10000;

  // Draft email paragraphs based on donor segment
  let openingParagraph = '';
  let askParagraph = '';
  let closingParagraph = '';

  if (isLYBUNT) {
    openingParagraph = `I hope this message finds you well! I'm reaching out because I noticed you haven't yet made your annual gift this year. ${donor.yearsGiving > 5 ? `Your ${donor.yearsGiving} years of support have been so meaningful to our students.` : 'Your support means so much to us.'}`;
    askParagraph = `Would you consider renewing your support with a gift of $${roundedAsk.toLocaleString()} to the ${campaignName}? ${campaignName === 'Annual Fund' ? 'Every dollar directly supports our students and keeps our institution accessible and excellent.' : `Your gift will make an immediate impact on ${campaignName.toLowerCase()}.`}`;
    closingParagraph = `I know life gets busy, and giving decisions are never made lightly. If this isn't the right time, I completely understand. But if you're able to continue your partnership with us, we would be deeply grateful.`;
  } else if (isMajorDonor) {
    openingParagraph = `Thank you for being such an incredible partner to our institution. Your lifetime giving of $${donor.lifetimeGiving.toLocaleString()} has transformed countless students' lives, and I'm grateful for your vision and generosity.`;
    askParagraph = `As we look ahead, I wanted to personally invite you to consider a gift of $${roundedAsk.toLocaleString()} to the ${campaignName}. This level of support would ${campaignName === 'Scholarship Fund' ? 'provide full-tuition scholarships for deserving students' : campaignName === 'Annual Fund' ? 'ensure we can maintain our commitment to excellence and accessibility' : `significantly advance our work in ${campaignName.toLowerCase()}`}.`;
    closingParagraph = `I'd love to connect in person or by phone to discuss how your support is making a difference and share our vision for the future. Would you be open to a conversation in the coming weeks?`;
  } else {
    openingParagraph = `Thank you for your continued support of our institution. ${donor.yearsGiving > 3 ? `Your ${donor.yearsGiving} years of partnership have been instrumental in our mission.` : `We're grateful to have you as part of our community.`}`;
    askParagraph = `I'm writing to ask if you would consider a gift of $${roundedAsk.toLocaleString()} to the ${campaignName} this year. ${campaignName === 'Annual Fund' ? `Your support directly impacts student scholarships, faculty development, and campus resources.` : `This gift would make a meaningful impact on ${campaignName.toLowerCase()}.`}`;
    closingParagraph = `Every gift matters, regardless of size. If $${roundedAsk.toLocaleString()} feels too high, any amount you're comfortable with will make a real difference. Thank you for considering this request.`;
  }

  // Build email subject
  const subject = isLYBUNT
    ? `Renewing Your Partnership`
    : `A Personal Request for ${campaignName}`;

  // Build email body
  const body = `Dear ${donor.firstName},

${openingParagraph}

${askParagraph}

${closingParagraph}

With gratitude for your partnership,

[Your Name]
Director of Advancement
[Institution Name]
(555) 555-5555
advancement@institution.edu

P.S. You can make your gift online at [institution.edu/give] or reply to this email for assistance.`;

  // Create preview text (first 100 chars)
  const preview = openingParagraph.substring(0, 100) + '...';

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
export const draftSolicitationEmailTool = tool({
  description:
    'Draft a solicitation email asking a donor for a gift. Personalized based on giving history and capacity. Automatically calculates ask amount based on past giving patterns (1.25x last gift OR 1.5x avg gift OR 1.1x last year).',
  inputSchema: z.object({
    donorName: z
      .string()
      .describe('Donor name (e.g., "Emily Sommermann", "John Smith")'),
    askAmount: z
      .number()
      .optional()
      .describe('Suggested ask amount (optional, will calculate based on history)'),
    campaign: z
      .string()
      .optional()
      .describe('Campaign or fund to highlight (e.g., "Annual Fund", "Scholarship Campaign")'),
  }),
  execute: async (input) => {
    const email = await draftSolicitationEmail(
      input.donorName,
      input.askAmount,
      input.campaign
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
