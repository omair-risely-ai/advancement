/**
 * Tool: draft_follow_up_email
 *
 * Drafts a tactful follow-up email for a donor with an overdue pledge
 * or missed gift. Provides personalized, donor-appropriate messaging
 * based on the type of concern and donor history.
 *
 * Used by: AdvancementAgent, DonorRelationsAgent
 */

import { tool } from 'ai';
import { z } from 'zod';

/**
 * Email draft data structure
 */
export interface EmailDraft {
  to: string;
  from: string;
  subject: string;
  body: string;
  donorId: string;
  donorName: string;
  concernType: 'overdue_pledge' | 'pattern_deviation' | 'general_checkin';
}

/**
 * Implementation function
 */
export async function draftFollowUpEmail(
  donorId: string,
  concern: 'overdue_pledge' | 'pattern_deviation' | 'general_checkin'
): Promise<{
  success: boolean;
  data?: EmailDraft;
  error?: string;
}> {
  try {
    // MOCK IMPLEMENTATION
    // In production, this would fetch donor details from your CRM
    // and use their giving history to personalize the message

    // Mock donor lookup
    const mockDonors: Record<string, any> = {
      DNR001: {
        firstName: 'John',
        lastName: 'Smith',
        email: 'john.smith@example.com',
        lifetimeGiving: 750000,
        lastGiftAmount: 250000,
        yearsOfGiving: 12,
        constituency: 'alumni',
      },
      DNR006: {
        firstName: 'Patricia',
        lastName: 'Williams',
        email: 'patricia.williams@example.com',
        lifetimeGiving: 380000,
        lastGiftAmount: 50000,
        yearsOfGiving: 8,
        constituency: 'parent',
      },
      DNR010: {
        firstName: 'Jennifer',
        lastName: 'Garcia',
        email: 'jennifer.garcia@example.com',
        lifetimeGiving: 32000,
        lastGiftAmount: 5000,
        yearsOfGiving: 6,
        constituency: 'alumni',
      },
    };

    const donor = mockDonors[donorId];

    if (!donor) {
      return {
        success: false,
        error: `Donor with ID ${donorId} not found`,
      };
    }

    let subject = '';
    let body = '';
    const from = 'Advancement Office <advancement@university.edu>';
    const to = `${donor.firstName} ${donor.lastName} <${donor.email}>`;

    if (concern === 'overdue_pledge') {
      subject = 'Checking in on your pledge commitment';
      body = `Dear ${donor.firstName},

I hope this message finds you well! I wanted to reach out regarding your generous pledge commitment to our institution.

${donor.yearsOfGiving > 5 ? `Your faithful support over the past ${donor.yearsOfGiving} years has been transformational for our students.` : 'Your support has made a real impact on our students.'} We noticed there may be an outstanding balance on your pledge, and I wanted to connect personally to see if there's anything we can help with.

We understand that circumstances can change, and we're here to work with you. Whether it's adjusting the payment schedule, discussing alternative arrangements, or simply providing an update on how your gift is making a difference, we're happy to help.

Could we schedule a brief call to discuss? I'd love to give you an update on the impact of your generosity and answer any questions you might have.

With deep gratitude for your partnership,

Advancement Office
University Development
advancement@university.edu | (555) 123-4567`;
    } else if (concern === 'pattern_deviation') {
      subject = "We've missed you - checking in";
      body = `Dear ${donor.firstName},

I hope this note finds you well! I realized we haven't connected in a while, and I wanted to reach out personally.

${donor.yearsOfGiving > 5 ? `Your faithful support over the past ${donor.yearsOfGiving} years has been such a blessing to our students.` : 'Your support has made a real impact on our students.'} I noticed you haven't made a gift this fiscal year yet, and I wanted to make sure everything is okay.

Your past gifts, including your $${donor.lastGiftAmount.toLocaleString()} gift last year, have helped ${donor.constituency === 'alumni' ? 'your fellow alumni and current students' : 'our students'} thrive and succeed.

Is there anything I can help with? I'd love to give you an update on how your past gifts are making a difference, or answer any questions you might have about our programs and initiatives.

Could we find time for a brief call? I'd enjoy catching up and sharing some exciting news about recent developments.

With gratitude,

Advancement Office
University Development
advancement@university.edu | (555) 123-4567`;
    } else {
      // general_checkin
      subject = 'Staying connected - University update';
      body = `Dear ${donor.firstName},

I hope you're doing well! I wanted to reach out personally to share some exciting updates and to thank you for your continued support.

${donor.lifetimeGiving >= 100000 ? 'Your transformational generosity' : 'Your faithful support'} has helped us achieve remarkable things:
- Record enrollment and student success rates
- Expanded scholarship opportunities reaching more students
- New programs and facilities enhancing the student experience
- Growing endowment securing our institution's future

I'd love to give you a more personal update and hear how you're doing. Would you have time for a brief call in the coming weeks?

Thank you for being such an important part of our community.

Warmest regards,

Advancement Office
University Development
advancement@university.edu | (555) 123-4567`;
    }

    return {
      success: true,
      data: {
        to,
        from,
        subject,
        body,
        donorId,
        donorName: `${donor.firstName} ${donor.lastName}`,
        concernType: concern,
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
export const draftFollowUpEmailTool = tool({
  description:
    'Draft a tactful follow-up email for a donor with an overdue pledge or missed gift. Generates personalized, donor-appropriate messaging based on the concern type and donor giving history. Use this to facilitate sensitive donor communications.',
  inputSchema: z.object({
    donorId: z.string().describe('The donor ID (e.g., DNR001)'),
    concern: z
      .enum(['overdue_pledge', 'pattern_deviation', 'general_checkin'])
      .describe(
        'Type of follow-up: overdue_pledge (pledge balance outstanding), pattern_deviation (stopped giving pattern), general_checkin (stewardship touchpoint)'
      ),
  }),
  execute: async (input) => {
    const result = await draftFollowUpEmail(input.donorId, input.concern);

    if (!result.success) {
      return {
        success: false,
        error: result.error || 'Failed to draft follow-up email',
      };
    }

    return {
      success: true,
      data: result.data,
    };
  },
});
