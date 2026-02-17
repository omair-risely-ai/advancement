/**
 * Mock Giving/Donation Data for Advancement Module
 *
 * Individual gift transactions linked to donors.
 */

import { Giving } from '../types';

// Helper to create dates
const daysAgo = (days: number): Date => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
};

const monthsAgo = (months: number): Date => {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  return d;
};

// =============================================================================
// MOCK GIVING RECORDS
// =============================================================================

export const mockGiving: Giving[] = [
  // Emily Sommermann's gifts (DNR001)
  {
    id: 'GFT001',
    donorId: 'DNR001',
    amount: 25000,
    giftDate: daysAgo(45),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Scholarship Fund',
    fund: 'scholarship',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT001',
  },
  {
    id: 'GFT002',
    donorId: 'DNR001',
    amount: 25000,
    giftDate: monthsAgo(4),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Athletics',
    fund: 'athletics',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT002',
  },
  {
    id: 'GFT003',
    donorId: 'DNR001',
    amount: 25000,
    giftDate: monthsAgo(6),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Music Program',
    fund: 'music',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT003',
  },
  {
    id: 'GFT004',
    donorId: 'DNR001',
    amount: 20000,
    giftDate: monthsAgo(14),
    stage: 'Completed',
    fiscalYear: 'FY24',
    designationText: 'Scholarship Fund',
    fund: 'scholarship',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT004',
  },
  {
    id: 'GFT005',
    donorId: 'DNR001',
    amount: 15000,
    giftDate: monthsAgo(16),
    stage: 'Completed',
    fiscalYear: 'FY24',
    designationText: 'Westmont Fund',
    fund: 'westmont_fund',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT005',
  },
  {
    id: 'GFT006',
    donorId: 'DNR001',
    amount: 15000,
    giftDate: monthsAgo(18),
    stage: 'Completed',
    fiscalYear: 'FY24',
    designationText: 'Athletics',
    fund: 'athletics',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT006',
  },

  // Marcus Kurschat's gifts (DNR002)
  {
    id: 'GFT007',
    donorId: 'DNR002',
    amount: 50000,
    giftDate: daysAgo(30),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'STEM Programs',
    fund: 'stem',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT007',
  },
  {
    id: 'GFT008',
    donorId: 'DNR002',
    amount: 75000,
    giftDate: monthsAgo(5),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Capital Campaign',
    fund: 'capital',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT008',
  },
  {
    id: 'GFT009',
    donorId: 'DNR002',
    amount: 25000,
    giftDate: monthsAgo(14),
    stage: 'Completed',
    fiscalYear: 'FY24',
    designationText: 'Scholarship Fund',
    fund: 'scholarship',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT009',
  },

  // Smith Family Foundation gifts (DNR003)
  {
    id: 'GFT010',
    donorId: 'DNR003',
    amount: 250000,
    giftDate: daysAgo(120),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Scholarship Fund',
    fund: 'scholarship',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT010',
  },
  {
    id: 'GFT011',
    donorId: 'DNR003',
    amount: 200000,
    giftDate: monthsAgo(16),
    stage: 'Completed',
    fiscalYear: 'FY24',
    designationText: 'Scholarship Fund',
    fund: 'scholarship',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT011',
  },

  // Pacific Tech Industries gifts (DNR004)
  {
    id: 'GFT012',
    donorId: 'DNR004',
    amount: 100000,
    giftDate: daysAgo(90),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'STEM Programs',
    fund: 'stem',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT012',
  },
  {
    id: 'GFT013',
    donorId: 'DNR004',
    amount: 100000,
    giftDate: monthsAgo(6),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Engineering Programs',
    fund: 'engineering',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT013',
  },

  // Margaret Sullivan's gifts (DNR005)
  {
    id: 'GFT014',
    donorId: 'DNR005',
    amount: 5000,
    giftDate: daysAgo(15),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Music Program',
    fund: 'music',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT014',
  },
  {
    id: 'GFT015',
    donorId: 'DNR005',
    amount: 5000,
    giftDate: monthsAgo(4),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Music Program',
    fund: 'music',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT015',
  },
  {
    id: 'GFT016',
    donorId: 'DNR005',
    amount: 5000,
    giftDate: monthsAgo(8),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Westmont Fund',
    fund: 'westmont_fund',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT016',
  },

  // LYBUNT gifts (historical) - Michael Thompson (DNR006)
  {
    id: 'GFT017',
    donorId: 'DNR006',
    amount: 5000,
    giftDate: monthsAgo(14),
    stage: 'Completed',
    fiscalYear: 'FY24',
    designationText: 'Athletics',
    fund: 'athletics',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT017',
  },
  {
    id: 'GFT018',
    donorId: 'DNR006',
    amount: 5000,
    giftDate: monthsAgo(18),
    stage: 'Completed',
    fiscalYear: 'FY24',
    designationText: 'Athletics',
    fund: 'athletics',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT018',
  },

  // Alex Patel's gifts - Crescendo pattern (DNR011)
  {
    id: 'GFT019',
    donorId: 'DNR011',
    amount: 3000,
    giftDate: daysAgo(60),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'STEM Programs',
    fund: 'stem',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT019',
  },
  {
    id: 'GFT020',
    donorId: 'DNR011',
    amount: 2500,
    giftDate: monthsAgo(6),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Annual Fund',
    fund: 'annual',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT020',
  },
  {
    id: 'GFT021',
    donorId: 'DNR011',
    amount: 2500,
    giftDate: monthsAgo(14),
    stage: 'Completed',
    fiscalYear: 'FY24',
    designationText: 'Annual Fund',
    fund: 'annual',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT021',
  },

  // William Anderson's upgrade gift (DNR012)
  {
    id: 'GFT022',
    donorId: 'DNR012',
    amount: 50000,
    giftDate: daysAgo(30),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Music Program',
    fund: 'music',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT022',
  },
  {
    id: 'GFT023',
    donorId: 'DNR012',
    amount: 25000,
    giftDate: monthsAgo(4),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Music Program',
    fund: 'music',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT023',
  },

  // Jennifer Martinez's recent gifts (DNR014)
  {
    id: 'GFT024',
    donorId: 'DNR014',
    amount: 6000,
    giftDate: daysAgo(45),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Scholarship Fund',
    fund: 'scholarship',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT024',
  },
  {
    id: 'GFT025',
    donorId: 'DNR014',
    amount: 6000,
    giftDate: monthsAgo(5),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Scholarship Fund',
    fund: 'scholarship',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT025',
  },

  // Denver donors' gifts (DNR015, DNR016)
  {
    id: 'GFT026',
    donorId: 'DNR015',
    amount: 4000,
    giftDate: daysAgo(60),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Annual Fund',
    fund: 'annual',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT026',
  },
  {
    id: 'GFT027',
    donorId: 'DNR015',
    amount: 4000,
    giftDate: monthsAgo(6),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Annual Fund',
    fund: 'annual',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT027',
  },
  {
    id: 'GFT028',
    donorId: 'DNR016',
    amount: 15000,
    giftDate: daysAgo(90),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Scholarship Fund',
    fund: 'scholarship',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT028',
  },

  // Monthly sustainer gifts (DNR018 - Robert Johnson)
  ...Array.from({ length: 12 }, (_, i) => ({
    id: `GFT_MONTHLY_${i + 1}`,
    donorId: 'DNR018',
    amount: 100,
    giftDate: monthsAgo(i),
    stage: 'Completed' as const,
    fiscalYear: i < 6 ? 'FY25' : 'FY24',
    designationText: 'Unrestricted',
    fund: 'unrestricted',
    acknowledged: true,
    receipted: true,
    sfId: `SF_GFT_MONTHLY_${i + 1}`,
  })),

  // Sophia Chen's first gift (DNR017)
  {
    id: 'GFT029',
    donorId: 'DNR017',
    amount: 500,
    giftDate: daysAgo(180),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Annual Fund',
    fund: 'annual',
    acknowledged: true,
    receipted: true,
    sfId: 'SF_GFT029',
  },

  // Unacknowledged gifts (for findUnacknowledgedGifts tool)
  {
    id: 'GFT030',
    donorId: 'DNR002',
    amount: 15000,
    giftDate: daysAgo(7),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Scholarship Fund',
    fund: 'scholarship',
    acknowledged: false, // Not acknowledged!
    receipted: true,
    sfId: 'SF_GFT030',
  },
  {
    id: 'GFT031',
    donorId: 'DNR005',
    amount: 2500,
    giftDate: daysAgo(10),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Music Program',
    fund: 'music',
    acknowledged: false, // Not acknowledged!
    receipted: true,
    sfId: 'SF_GFT031',
  },
  {
    id: 'GFT032',
    donorId: 'DNR014',
    amount: 3000,
    giftDate: daysAgo(5),
    stage: 'Completed',
    fiscalYear: 'FY25',
    designationText: 'Annual Fund',
    fund: 'annual',
    acknowledged: false, // Not acknowledged!
    receipted: true,
    sfId: 'SF_GFT032',
  },
];

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

export function getGivingByDonorId(donorId: string): Giving[] {
  return mockGiving.filter(g => g.donorId === donorId);
}

export function getUnacknowledgedGifts(): Giving[] {
  return mockGiving.filter(g => !g.acknowledged);
}

export function getGiftsByFund(fund: string): Giving[] {
  return mockGiving.filter(g => g.fund === fund);
}

export function getGiftsByFiscalYear(fiscalYear: string): Giving[] {
  return mockGiving.filter(g => g.fiscalYear === fiscalYear);
}

export function getRecentGifts(days: number): Giving[] {
  const cutoff = daysAgo(days);
  return mockGiving.filter(g => g.giftDate && g.giftDate >= cutoff);
}

export function getTotalGivingByFund(): Record<string, number> {
  const totals: Record<string, number> = {};
  mockGiving.forEach(g => {
    const fund = g.fund || 'other';
    totals[fund] = (totals[fund] || 0) + g.amount;
  });
  return totals;
}

export default mockGiving;
