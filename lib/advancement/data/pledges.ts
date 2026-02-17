/**
 * Mock Pledge Data for Advancement Module
 *
 * Active and overdue pledges for revenue assurance tools.
 */

import { Pledge } from '../types';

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
// MOCK PLEDGES
// =============================================================================

export const mockPledges: Pledge[] = [
  // OVERDUE PLEDGES

  // Major donor with overdue pledge
  {
    id: 'PLG001',
    donorId: 'DNR001',
    originalAmount: 100000,
    balance: 25000,
    amountPaid: 75000,
    pledgeDate: monthsAgo(24),
    designation: 'Capital Campaign',
    lastPaymentDate: monthsAgo(6),
    lastPaymentAmount: 25000,
    numberOfPayments: 3,
    daysOverdue: 45,
    neverPaid: false,
    fiscalYear: 'FY24',
    status: 'overdue',
  },

  // Corporate pledge overdue
  {
    id: 'PLG002',
    donorId: 'DNR004',
    originalAmount: 250000,
    balance: 100000,
    amountPaid: 150000,
    pledgeDate: monthsAgo(18),
    designation: 'STEM Building Fund',
    lastPaymentDate: monthsAgo(8),
    lastPaymentAmount: 50000,
    numberOfPayments: 3,
    daysOverdue: 90,
    neverPaid: false,
    fiscalYear: 'FY24',
    status: 'overdue',
  },

  // Never paid pledge (critical)
  {
    id: 'PLG003',
    donorId: 'DNR007',
    originalAmount: 10000,
    balance: 10000,
    amountPaid: 0,
    pledgeDate: monthsAgo(12),
    designation: 'Athletics',
    lastPaymentDate: undefined,
    lastPaymentAmount: undefined,
    numberOfPayments: 0,
    daysOverdue: 180,
    neverPaid: true,
    fiscalYear: 'FY24',
    status: 'overdue',
  },

  // Small overdue pledge
  {
    id: 'PLG004',
    donorId: 'DNR008',
    originalAmount: 15000,
    balance: 5000,
    amountPaid: 10000,
    pledgeDate: monthsAgo(14),
    designation: 'Business School',
    lastPaymentDate: monthsAgo(4),
    lastPaymentAmount: 5000,
    numberOfPayments: 2,
    daysOverdue: 30,
    neverPaid: false,
    fiscalYear: 'FY24',
    status: 'overdue',
  },

  // ACTIVE PLEDGES (on track)

  // Foundation multi-year pledge
  {
    id: 'PLG005',
    donorId: 'DNR003',
    originalAmount: 500000,
    balance: 300000,
    amountPaid: 200000,
    pledgeDate: monthsAgo(12),
    designation: 'Scholarship Endowment',
    lastPaymentDate: monthsAgo(2),
    lastPaymentAmount: 100000,
    numberOfPayments: 2,
    daysOverdue: 0,
    neverPaid: false,
    fiscalYear: 'FY25',
    status: 'active',
  },

  // Major donor active pledge
  {
    id: 'PLG006',
    donorId: 'DNR002',
    originalAmount: 200000,
    balance: 150000,
    amountPaid: 50000,
    pledgeDate: monthsAgo(6),
    designation: 'Capital Campaign',
    lastPaymentDate: monthsAgo(1),
    lastPaymentAmount: 50000,
    numberOfPayments: 1,
    daysOverdue: 0,
    neverPaid: false,
    fiscalYear: 'FY25',
    status: 'active',
  },

  // Corporate active pledge
  {
    id: 'PLG007',
    donorId: 'DNR004',
    originalAmount: 150000,
    balance: 100000,
    amountPaid: 50000,
    pledgeDate: monthsAgo(4),
    designation: 'Engineering Lab',
    lastPaymentDate: monthsAgo(1),
    lastPaymentAmount: 50000,
    numberOfPayments: 1,
    daysOverdue: 0,
    neverPaid: false,
    fiscalYear: 'FY25',
    status: 'active',
  },

  // Loyal donor pledge
  {
    id: 'PLG008',
    donorId: 'DNR005',
    originalAmount: 25000,
    balance: 15000,
    amountPaid: 10000,
    pledgeDate: monthsAgo(8),
    designation: 'Music Program',
    lastPaymentDate: monthsAgo(2),
    lastPaymentAmount: 5000,
    numberOfPayments: 2,
    daysOverdue: 0,
    neverPaid: false,
    fiscalYear: 'FY25',
    status: 'active',
  },

  // COMPLETED PLEDGES

  {
    id: 'PLG009',
    donorId: 'DNR001',
    originalAmount: 50000,
    balance: 0,
    amountPaid: 50000,
    pledgeDate: monthsAgo(36),
    designation: 'Scholarship Fund',
    lastPaymentDate: monthsAgo(12),
    lastPaymentAmount: 25000,
    numberOfPayments: 2,
    daysOverdue: 0,
    neverPaid: false,
    fiscalYear: 'FY23',
    status: 'completed',
  },

  {
    id: 'PLG010',
    donorId: 'DNR003',
    originalAmount: 200000,
    balance: 0,
    amountPaid: 200000,
    pledgeDate: monthsAgo(30),
    designation: 'Capital Campaign',
    lastPaymentDate: monthsAgo(6),
    lastPaymentAmount: 50000,
    numberOfPayments: 4,
    daysOverdue: 0,
    neverPaid: false,
    fiscalYear: 'FY23',
    status: 'completed',
  },
];

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

export function getOverduePledges(): Pledge[] {
  return mockPledges.filter(p => p.status === 'overdue' || (p.daysOverdue && p.daysOverdue > 0));
}

export function getActivePledges(): Pledge[] {
  return mockPledges.filter(p => p.status === 'active');
}

export function getPledgesByDonorId(donorId: string): Pledge[] {
  return mockPledges.filter(p => p.donorId === donorId);
}

export function getNeverPaidPledges(): Pledge[] {
  return mockPledges.filter(p => p.neverPaid);
}

export function getTotalPledgeBalance(): number {
  return mockPledges
    .filter(p => p.status === 'active' || p.status === 'overdue')
    .reduce((sum, p) => sum + p.balance, 0);
}

export function getTotalOverdueAmount(): number {
  return mockPledges
    .filter(p => p.status === 'overdue' || (p.daysOverdue && p.daysOverdue > 0))
    .reduce((sum, p) => sum + p.balance, 0);
}

export default mockPledges;
