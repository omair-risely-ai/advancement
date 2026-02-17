/**
 * Tool: draft_lapsed_donor_email
 *
 * Drafts a re-engagement email for a lapsed donor. Warm, understanding tone
 * focused on rekindling the relationship without making an immediate ask.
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
  lastGiftDate: Date;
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
    lastGiftDate: new Date(donor.last_gift_date),
  };
}

/**
 * Implementation function
 */
export async function draftLapsedDonorEmail(
  donorName: string,
  yearsLapsed?: number
): Promise<EmailDraft | null> {
  // Find donor
  const donor = findDonorByName(donorName);

  if (!donor) {
    return null;
  }

  // Calculate years lapsed
  const calculatedYearsLapsed = Math.floor(
    (Date.now() - donor.lastGiftDate.getTime()) / (1000 * 60 * 60 * 24 * 365)
  );
  const yearsGone = yearsLapsed ?? calculatedYearsLapsed;

  // Format last gift date
  const lastDate = donor.lastGiftDate.toISOString().split('T')[0];

  // Build email subject
  const subject = `We Miss You, ${donor.firstName}`;

  // Build email body
  const body = `Dear ${donor.firstName},

I was reviewing our donor records recently and noticed it's been ${yearsGone} ${yearsGone === 1 ? 'year' : 'years'} since your last gift to our institution. I wanted to reach out personally because your ${donor.yearsGiving > 5 ? `${donor.yearsGiving} years of` : ''} support meant so much to us, and we genuinely miss having you as part of our active donor community.

Life gets busy, priorities shift, and I understand that giving decisions are deeply personal. There's no judgment—just genuine appreciation for the $${donor.lifetimeGiving.toLocaleString()} you've invested in our students over the years. That generosity hasn't been forgotten.

I'm writing because I'd love to reconnect and hear how you're doing. If your season of giving has passed, I completely understand and respect that. But if there's something that's kept you from giving that we could address—or if you'd simply like to hear what's happening on campus—I'd welcome the chance to talk.

Our institution is thriving. We're seeing tremendous growth in student success, faculty innovation, and community impact. ${donor.yearsGiving > 5 ? 'Your early support helped build that foundation.' : 'Your support contributed to that momentum.'}

Would you be open to a brief conversation? No ask, no pressure—just a chance to reconnect and share what's happening. You can reply to this email or call me directly at (555) 555-5555.

Whether or not you choose to give again, thank you for what you've already done for our students. It has made a lasting difference.

Warmly,

[Your Name]
Director of Advancement
[Institution Name]
(555) 555-5555
advancement@institution.edu`;

  // Create preview text (first 100 chars)
  const preview = `I was reviewing our donor records recently and noticed it's been ${yearsGone} ${yearsGone === 1 ? 'year' : 'years'} since your last gift...`;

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
export const draftLapsedDonorEmailTool = tool({
  description:
    'Draft a re-engagement email for a lapsed donor. Uses warm, understanding tone focused on rekindling the relationship. NO direct ask in this email - relationship first. Gives donor permission to decline while inviting conversation.',
  inputSchema: z.object({
    donorName: z
      .string()
      .describe('Donor name (e.g., "Emily Sommermann", "Michael Roberts")'),
    yearsLapsed: z
      .number()
      .optional()
      .describe('Years since last gift (optional, will calculate automatically)'),
  }),
  execute: async (input) => {
    const email = await draftLapsedDonorEmail(
      input.donorName,
      input.yearsLapsed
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
