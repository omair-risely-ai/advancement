/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Visual Artifact Utilities
 *
 * Shared utilities for visual artifact tools.
 */

import { mockDonors, mockGifts, mockPledges } from '../../data';

/**
 * Generate a unique artifact ID
 */
export function generateId(): string {
  return `artifact-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Format currency with optional compact mode
 */
export function formatCurrency(amount: number, compact = false): string {
  if (compact) {
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(0)}K`;
    return `$${amount.toFixed(0)}`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Get current fiscal year (assumes July 1 start)
 */
export function getCurrentFiscalYear(): number {
  const today = new Date();
  const month = today.getMonth();
  const year = today.getFullYear();
  return month >= 6 ? year + 1 : year;
}

/**
 * Get fiscal year string (e.g., "FY25")
 */
export function getFiscalYearString(fy: number): string {
  return `FY${String(fy).slice(-2)}`;
}

/**
 * Get constituency from donor data
 */
export function getConstituency(donor: typeof mockDonors[0]): string {
  return donor.constituency || 'Unknown';
}

/**
 * Visual artifact tool props interface
 */
export interface VisualArtifactToolProps {
  dataStream: {
    write: (data: {
      type: string;
      id: string;
      data: {
        status: 'processing' | 'success' | 'error';
        artifactType: string;
        title: string;
        props: any;
        error?: string;
      };
    }) => void;
  };
}

/**
 * Get mock donors with computed fields
 */
export function getMockDonorsWithComputed() {
  return mockDonors.map(donor => ({
    ...donor,
    lifetimeGiving: donor.lifetimeGiving || 0,
    cfyGiving: donor.cfyGiving || 0,
    lfyGiving: donor.lfyGiving || 0,
    rfmScore: donor.rfmScore || Math.floor(Math.random() * 40) + 40,
    velocityScore: donor.velocityScore || Math.floor(Math.random() * 20) - 10,
    consistencyScore: donor.consistencyScore || Math.floor(Math.random() * 50) + 30,
  }));
}

/**
 * Get mock gifts with computed fields
 */
export function getMockGiftsWithComputed() {
  return mockGifts.map(gift => ({
    ...gift,
    giftDate: gift.giftDate ? new Date(gift.giftDate) : new Date(),
    acknowledged: gift.acknowledged ?? Math.random() > 0.3,
    receiptSentDate: gift.acknowledged ? new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000) : null,
  }));
}

/**
 * Get mock pledges with computed fields
 */
export function getMockPledgesWithComputed() {
  return mockPledges.map(pledge => ({
    ...pledge,
    dueDate: pledge.dueDate ? new Date(pledge.dueDate) : new Date(),
    amountDue: pledge.amountDue || pledge.pledgeAmount || 0,
    amountPaid: pledge.amountPaid || 0,
    isOverdue: new Date(pledge.dueDate) < new Date() && (pledge.amountPaid || 0) < (pledge.amountDue || pledge.pledgeAmount || 0),
  }));
}
