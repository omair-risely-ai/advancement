/**
 * Search Donors Tool
 * Search donors by name with fuzzy matching
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors, mockContacts } from '../../data';
import { Donor, DonorGridResult, DonorGridItem } from '../../types';
import { formatCurrency, calculateGivingPattern, parseLocation, generateReasonToInvestigate } from '../../utils';

/**
 * Search donors by name (fuzzy matching)
 */
export const searchDonorsTool = tool({
  description: 'Search donors by name with fuzzy matching. Use for looking up specific people by first name, last name, or organization name.',

  inputSchema: z.object({
    query: z.string().describe('Name to search for (first name, last name, or organization)'),
    limit: z.number().optional().describe('Maximum results to return (default: 10)'),
  }),

  execute: async ({ query, limit = 10 }): Promise<DonorGridResult> => {
    const searchTerms = query.toLowerCase().trim().split(/\s+/).filter(t => t.length > 0);

    // Search through mock donors
    const matchingDonors = mockDonors.filter(donor => {
      const firstName = (donor.firstName || '').toLowerCase();
      const lastName = (donor.lastName || '').toLowerCase();
      const orgName = (donor.organizationName || '').toLowerCase();
      const fullName = `${firstName} ${lastName}`.trim();

      // Check if any search term matches
      return searchTerms.some(term =>
        firstName.includes(term) ||
        lastName.includes(term) ||
        orgName.includes(term) ||
        fullName.includes(term)
      );
    });

    // Sort by lifetime giving (highest first)
    const sortedDonors = matchingDonors
      .sort((a, b) => b.lifetimeGiving - a.lifetimeGiving)
      .slice(0, limit);

    const results: DonorGridItem[] = sortedDonors.map(donor => {
      const pattern = calculateGivingPattern(donor);
      const location = parseLocation(donor.sfAddress);
      const contact = mockContacts.find(c => c.donorId === donor.id);

      return {
        id: donor.id,
        sfId: donor.sfId,
        name: donor.organizationName || `${donor.firstName || ''} ${donor.lastName || ''}`.trim(),
        constituency: donor.constituency,
        lifetimeGiving: donor.lifetimeGiving,
        lifetimeGivingFormatted: formatCurrency(donor.lifetimeGiving),
        lastGiftAmount: donor.lastGiftAmount,
        lastGiftDate: donor.lastGiftDate?.toISOString().split('T')[0],
        rfmScore: donor.rfmScore,
        givingPattern: pattern,
        assignedOfficer: donor.assignedOfficer,
        city: location.city,
        state: location.state,
        email: contact?.email || donor.primaryEmail,
        phone: contact?.phone || donor.primaryPhone,
      };
    });

    return {
      component: 'DonorGridCard',
      title: `Search Results: "${query}"`,
      subtitle: `Found ${results.length} matching donors`,
      donors: results,
      searchType: 'general',
      metadata: {
        source: 'donor_database',
        toolName: 'searchDonors',
        recordCount: results.length,
      },
    };
  },
});

export default searchDonorsTool;
