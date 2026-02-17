/**
 * Tool: draft_event_invite_email
 *
 * Drafts an event invitation email for donors. Personalized based on donor
 * segment (major vs general) and event type (exclusive vs community).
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
  };
}

/**
 * Implementation function
 */
export async function draftEventInviteEmail(
  donorName: string,
  eventName: string,
  eventDate: string,
  eventLocation?: string,
  isExclusiveEvent?: boolean
): Promise<EmailDraft | null> {
  // Find donor
  const donor = findDonorByName(donorName);

  if (!donor) {
    return null;
  }

  const isExclusive = isExclusiveEvent ?? false;

  // Determine if major donor
  const isMajorDonor = donor.lifetimeGiving >= 10000;

  // Draft email paragraphs based on donor segment and event type
  let openingParagraph = '';
  let eventDescription = '';

  if (isExclusive || isMajorDonor) {
    openingParagraph = `You are personally invited to ${eventName}, an exclusive gathering for our most valued supporters. This special evening is our way of saying thank you for your extraordinary partnership with our institution.`;
    eventDescription = `The evening will include a gourmet dinner, remarks from our leadership, and an intimate conversation about the future of our institution. This is a unique opportunity to connect with fellow donors who share your commitment to excellence in education.`;
  } else {
    openingParagraph = `We would be delighted to have you join us for ${eventName}! This special event is a celebration of our community and the incredible impact donors like you are making.`;
    eventDescription = `The event will feature updates from campus leadership, student testimonies, and the chance to connect with other members of our community. It's always inspiring to gather with those who share our mission.`;
  }

  // Build email subject
  const subject =
    isExclusive || isMajorDonor
      ? `Personal Invitation: ${eventName}`
      : `You're Invited: ${eventName}`;

  // Build email body
  const body = `Dear ${donor.firstName},

${openingParagraph}

**${eventName}**
**Date:** ${eventDate}
${eventLocation ? `**Location:** ${eventLocation}` : ''}
${isExclusive || isMajorDonor ? '**Attire:** Business Casual' : ''}

${eventDescription}

${isExclusive || isMajorDonor ? `Space is limited, and we've reserved a seat specifically for you.` : 'We hope you can join us!'} Please RSVP by [RSVP Date] by replying to this email or calling (555) 555-5555.

${isMajorDonor && isExclusive ? `As a donor who has contributed $${donor.lifetimeGiving.toLocaleString()} to our institution, your presence would mean a great deal to us.` : 'We look forward to seeing you there!'}

Warmly,

[Your Name]
Director of Advancement
[Institution Name]
(555) 555-5555
advancement@institution.edu

---

**Can't Make It?**
If you're unable to attend but would like to stay connected, please let us know. We'd love to find another time to update you on what's happening at our institution.`;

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
export const draftEventInviteEmailTool = tool({
  description:
    'Draft an event invitation email for donors. Personalized based on donor segment (major vs general supporter) and event type (exclusive/VIP vs general community event). Adjusts tone and messaging accordingly.',
  inputSchema: z.object({
    donorName: z
      .string()
      .describe('Donor name (e.g., "Emily Sommermann", "Sarah Johnson")'),
    eventName: z
      .string()
      .describe('Event name (e.g., "Homecoming 2025", "President\'s Dinner")'),
    eventDate: z
      .string()
      .describe('Event date (e.g., "October 15, 2025", "Friday, March 8 at 6:00 PM")'),
    eventLocation: z
      .string()
      .optional()
      .describe('Event location (e.g., "Campus Center Ballroom", "Hotel del Coronado")'),
    isExclusiveEvent: z
      .boolean()
      .optional()
      .describe('Is this a VIP/exclusive event? (default: false)'),
  }),
  execute: async (input) => {
    const email = await draftEventInviteEmail(
      input.donorName,
      input.eventName,
      input.eventDate,
      input.eventLocation,
      input.isExclusiveEvent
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
