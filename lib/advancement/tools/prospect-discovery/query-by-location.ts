/**
 * Query By Location Tool
 * Find donors in a specific geographic area
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors, mockContacts } from '../../data';
import { DonorGridResult, DonorGridItem } from '../../types';
import { formatCurrency, calculateGivingPattern, parseLocation } from '../../utils';

/**
 * Query donors by location (city, state, or region)
 */
export const queryByLocationTool = tool({
  description: 'Find donors in a specific geographic area. Useful for planning visits or identifying regional giving patterns.',

  inputSchema: z.object({
    city: z.string().optional().describe('City name to search'),
    state: z.string().optional().describe('State abbreviation (e.g., CA, CO, NY)'),
    minLifetimeGiving: z.number().optional().describe('Minimum lifetime giving (default: 0)'),
    limit: z.number().optional().describe('Maximum results (default: 50)'),
  }),

  execute: async ({
    city,
    state,
    minLifetimeGiving = 0,
    limit = 50,
  }): Promise<DonorGridResult> => {
    if (!city && !state) {
      return {
        component: 'DonorGridCard',
        title: 'Location Search',
        subtitle: 'Please specify a city or state to search',
        donors: [],
        searchType: 'location',
        metadata: {
          source: 'donor_database',
          toolName: 'queryByLocation',
          recordCount: 0,
          status: 'error',
        },
      };
    }

    // Filter donors by location
    const locationDonors = mockDonors.filter(donor => {
      const address = donor.sfAddress || '';
      const addressLower = address.toLowerCase();

      // City match
      if (city && !addressLower.includes(city.toLowerCase())) {
        return false;
      }

      // State match
      if (state) {
        const statePattern = new RegExp(`\\b${state}\\b`, 'i');
        if (!statePattern.test(address)) {
          return false;
        }
      }

      // Minimum giving
      if (minLifetimeGiving > 0 && donor.lifetimeGiving < minLifetimeGiving) {
        return false;
      }

      return true;
    });

    // Sort by lifetime giving
    const sorted = locationDonors.sort((a, b) => b.lifetimeGiving - a.lifetimeGiving).slice(0, limit);

    const results: DonorGridItem[] = sorted.map(donor => {
      const pattern = calculateGivingPattern(donor);
      const location = parseLocation(donor.sfAddress);
      const contact = mockContacts.find(c => c.donorId === donor.id);

      return {
        id: donor.id,
        sfId: donor.sfId,
        name: donor.organizationName || `${donor.firstName || ''} ${donor.lastName || ''}`.trim(),
        email: contact?.email || donor.primaryEmail,
        phone: contact?.phone || donor.primaryPhone,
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
      };
    });

    const locationDesc = [city, state].filter(Boolean).join(', ');
    const totalValue = results.reduce((sum, r) => sum + r.lifetimeGiving, 0);

    return {
      component: 'DonorGridCard',
      title: `Donors in ${locationDesc}`,
      subtitle: `Found ${results.length} donors with ${formatCurrency(totalValue)} total lifetime giving`,
      donors: results,
      searchType: 'location',
      summary: {
        totalDonors: results.length,
        totalGiven: totalValue,
        totalGifts: results.length,
        avgGift: results.length > 0 ? Math.round(totalValue / results.length) : 0,
      },
      reasoning: `Found ${results.length} donors in ${locationDesc}. Consider grouping these donors for a regional visit or event.`,
      metadata: {
        source: 'donor_database',
        toolName: 'queryByLocation',
        recordCount: results.length,
        location: locationDesc,
      },
    };
  },
});

export default queryByLocationTool;
