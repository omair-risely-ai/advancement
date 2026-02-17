/**
 * Advancement Mock Data Index
 *
 * Centralized exports for all advancement mock data.
 */

// Donors
export * from './donors';
export { mockDonors, mockContacts } from './donors';

// Giving/Donations
export * from './giving';
export { mockGiving } from './giving';
// Alias for visual artifact tools that expect mockGifts
export { mockGiving as mockGifts } from './giving';

// Pledges
export * from './pledges';
export { mockPledges } from './pledges';

// Campaign and Fund data
export const mockCampaigns = [
  {
    id: 'CMP001',
    name: 'Annual Fund FY25',
    description: 'Annual unrestricted giving campaign',
    goal: 2500000,
    raised: 1875000,
    donorCount: 1250,
    startDate: new Date('2024-07-01'),
    endDate: new Date('2025-06-30'),
    status: 'active' as const,
  },
  {
    id: 'CMP002',
    name: 'Capital Campaign - Building the Future',
    description: 'Multi-year campaign for facilities and endowment',
    goal: 100000000,
    raised: 68500000,
    donorCount: 425,
    startDate: new Date('2022-01-01'),
    endDate: new Date('2027-12-31'),
    status: 'active' as const,
  },
  {
    id: 'CMP003',
    name: 'STEM Excellence Initiative',
    description: 'Funding for STEM programs and facilities',
    goal: 15000000,
    raised: 12750000,
    donorCount: 185,
    startDate: new Date('2023-07-01'),
    endDate: new Date('2026-06-30'),
    status: 'active' as const,
  },
  {
    id: 'CMP004',
    name: 'Scholarship Challenge',
    description: 'Matching gift campaign for student scholarships',
    goal: 5000000,
    raised: 4250000,
    donorCount: 320,
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31'),
    status: 'active' as const,
  },
];

export const mockFunds = [
  {
    id: 'FND001',
    name: 'Westmont Fund',
    code: 'WF',
    department: 'Annual Giving',
    type: 'Unrestricted',
    totalGiving: 875000,
    donorCount: 650,
  },
  {
    id: 'FND002',
    name: 'Scholarship Fund',
    code: 'SCH',
    department: 'Financial Aid',
    type: 'Restricted',
    totalGiving: 2150000,
    donorCount: 285,
  },
  {
    id: 'FND003',
    name: 'Athletics Fund',
    code: 'ATH',
    department: 'Athletics',
    type: 'Restricted',
    totalGiving: 625000,
    donorCount: 425,
  },
  {
    id: 'FND004',
    name: 'Music Program Fund',
    code: 'MUS',
    department: 'Music',
    type: 'Restricted',
    totalGiving: 485000,
    donorCount: 175,
  },
  {
    id: 'FND005',
    name: 'STEM Programs',
    code: 'STEM',
    department: 'Sciences',
    type: 'Restricted',
    totalGiving: 1250000,
    donorCount: 95,
  },
  {
    id: 'FND006',
    name: 'Capital Campaign',
    code: 'CAP',
    department: 'Major Gifts',
    type: 'Capital',
    totalGiving: 12500000,
    donorCount: 125,
  },
];

// Daily priorities mock data
export const mockDailyPriorities = [
  {
    id: 'PRI001',
    priority: 'high' as const,
    donorId: 'DNR006',
    donorName: 'Michael Thompson',
    reason: 'LYBUNT - Gave $10K last year, no gift this year. Parent with graduating student.',
    amount: 10000,
    email: 'mthompson@gmail.com',
    phone: '949-555-0202',
  },
  {
    id: 'PRI002',
    priority: 'high' as const,
    donorId: 'DNR004',
    donorName: 'Pacific Tech Industries',
    reason: 'Overdue pledge payment - $100K balance, 90 days overdue',
    amount: 100000,
    email: 'giving@pacifictech.com',
    phone: '650-555-0606',
  },
  {
    id: 'PRI003',
    priority: 'medium' as const,
    donorId: 'DNR014',
    donorName: 'Jennifer Martinez',
    reason: 'High value donor ($28K lifetime) with no assigned officer - needs cultivation',
    amount: 12000,
    email: 'jen.martinez@sbfoundation.org',
    phone: '805-555-0303',
  },
  {
    id: 'PRI004',
    priority: 'medium' as const,
    donorId: 'DNR012',
    donorName: 'William Anderson',
    reason: 'Recent major upgrade ($50K gift) - send personal thank you and stewardship report',
    amount: 50000,
    email: 'w.anderson@andersonlaw.com',
    phone: '858-555-1010',
  },
  {
    id: 'PRI005',
    priority: 'low' as const,
    donorId: 'DNR002',
    donorName: 'Marcus Kurschat',
    reason: 'Unacknowledged $15K gift from 7 days ago - send thank you',
    amount: 15000,
    email: 'marcus.kurschat@investco.com',
    phone: '310-555-0202',
  },
];

// Contact reports mock data
export const mockContactReports = [
  {
    id: 'CR001',
    accountId: 'ACC001',
    date: new Date('2024-11-15'),
    subject: 'Cultivation Visit - Campus Tour',
    description: 'Met with Emily Sommermann for campus tour and lunch. Discussed potential scholarship naming opportunity.',
    type: 'Meeting',
    author: 'Reed Sheard',
    sfId: 'SF_CR001',
  },
  {
    id: 'CR002',
    accountId: 'ACC002',
    date: new Date('2024-11-10'),
    subject: 'Phone Call - Pledge Payment',
    description: 'Called Pacific Tech to discuss pledge payment schedule. CFO confirmed next payment in December.',
    type: 'Call',
    author: 'Neil Anderson',
    sfId: 'SF_CR002',
  },
  {
    id: 'CR003',
    accountId: 'ACC003',
    date: new Date('2024-10-25'),
    subject: 'Foundation Board Meeting',
    description: 'Attended Smith Family Foundation board meeting. Presented impact report on scholarship recipients.',
    type: 'Meeting',
    author: 'Reed Sheard',
    sfId: 'SF_CR003',
  },
];
