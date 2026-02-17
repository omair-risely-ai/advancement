/**
 * Advancement Module Utilities
 *
 * Helper functions for formatting, calculations, and data processing.
 */

import { Donor, GivingPattern } from '../types';

// =============================================================================
// CURRENCY FORMATTING
// =============================================================================

/**
 * Format a number as currency (USD)
 */
export function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format a number with commas
 */
export function formatNumber(num: number | null | undefined): string {
  if (num === null || num === undefined) return '0';
  return new Intl.NumberFormat('en-US').format(num);
}

// =============================================================================
// DATE FORMATTING
// =============================================================================

/**
 * Format a date as YYYY-MM-DD
 */
export function formatDate(date: Date | string | null | undefined): string | null {
  if (!date) return null;
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toISOString().split('T')[0];
}

/**
 * Format a date as Month Day, Year
 */
export function formatDateLong(date: Date | string | null | undefined): string | null {
  if (!date) return null;
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Calculate days since a date
 */
export function daysSince(date: Date | string | null | undefined): number {
  if (!date) return 999;
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  return Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Calculate months since a date
 */
export function monthsSince(date: Date | string | null | undefined): number {
  if (!date) return 999;
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  return Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24 * 30));
}

// =============================================================================
// GIVING PATTERN CALCULATIONS
// =============================================================================

/**
 * Calculate giving pattern based on fiscal year giving
 */
export function calculateGivingPattern(donor: Partial<Donor>): GivingPattern {
  const cfy = donor.cfyGiving || 0;
  const lfy = donor.lfyGiving || 0;
  const x2fy = donor.x2fyGiving || 0;
  const x3fy = donor.x3fyGiving || 0;

  // Crescendo: Increasing year-over-year
  if (cfy > lfy && lfy > x2fy && x2fy > x3fy && x3fy > 0) {
    return 'crescendo';
  }

  // Consistent: Has given in multiple recent years
  if (cfy > 0 && lfy > 0 && x2fy > 0) {
    return 'consistent';
  }

  // LYBUNT: Gave last year but not this year
  if (lfy > 0 && cfy === 0) {
    return 'lybunt';
  }

  // SYBUNT: Gave some years ago but not last year or this year
  if (x2fy > 0 && lfy === 0 && cfy === 0) {
    return 'sybunt';
  }

  // Lapsed: No recent giving
  if (cfy === 0 && lfy === 0 && x2fy === 0) {
    return 'lapsed';
  }

  // New: Only has CFY giving
  if (cfy > 0 && lfy === 0 && x2fy === 0 && !donor.firstGiftDate) {
    return 'new';
  }

  return 'sporadic';
}

// =============================================================================
// ADDRESS/LOCATION PARSING
// =============================================================================

interface ParsedLocation {
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
}

/**
 * Parse an address string into components
 */
export function parseLocation(address: string | null | undefined): ParsedLocation {
  if (!address) return {};

  // Format: "123 Main St, City, ST 12345" or "City, ST 12345"
  const parts = address.split(',').map(p => p.trim());

  if (parts.length >= 3) {
    const lastPart = parts[parts.length - 1];
    const stateZipMatch = lastPart.match(/([A-Z]{2})\s*(\d{5})?/);

    return {
      street: parts.slice(0, -2).join(', '),
      city: parts[parts.length - 2],
      state: stateZipMatch ? stateZipMatch[1] : undefined,
      zip: stateZipMatch ? stateZipMatch[2] : undefined,
    };
  }

  if (parts.length === 2) {
    const lastPart = parts[1];
    const stateZipMatch = lastPart.match(/([A-Z]{2})\s*(\d{5})?/);

    return {
      city: parts[0],
      state: stateZipMatch ? stateZipMatch[1] : undefined,
      zip: stateZipMatch ? stateZipMatch[2] : undefined,
    };
  }

  return {};
}

// =============================================================================
// REASON GENERATION
// =============================================================================

/**
 * Generate a reason to investigate/prioritize a donor
 */
export function generateReasonToInvestigate(
  donor: Partial<Donor>,
  pattern: GivingPattern
): string {
  const reasons: string[] = [];
  const lifetime = donor.lifetimeGiving || 0;
  const rfm = donor.rfmScore || 0;
  const velocity = donor.velocityScore || 0;

  if (pattern === 'crescendo') {
    reasons.push('Giving has increased consistently year-over-year');
  }

  if (lifetime > 100000) {
    reasons.push(`Major donor with ${formatCurrency(lifetime)} lifetime giving`);
  } else if (lifetime > 50000) {
    reasons.push(`Strong giving history (${formatCurrency(lifetime)} lifetime)`);
  } else if (lifetime > 10000) {
    reasons.push(`Growing donor (${formatCurrency(lifetime)} lifetime)`);
  }

  if (rfm > 80) {
    reasons.push(`Very high RFM score (${rfm}) indicates strong engagement`);
  } else if (rfm > 70) {
    reasons.push(`High RFM score (${rfm}) indicates good engagement`);
  }

  if (velocity > 2) {
    reasons.push(`Strong giving velocity (+${velocity}) shows momentum`);
  } else if (velocity > 1) {
    reasons.push(`Positive giving velocity (+${velocity}) shows growth`);
  }

  if (!donor.assignedOfficer) {
    reasons.push('Currently unassigned - opportunity for cultivation');
  }

  if (pattern === 'lybunt') {
    reasons.push('Gave last year but not this year - needs outreach');
  }

  if (pattern === 'sybunt') {
    reasons.push('Lapsed donor - reactivation opportunity');
  }

  return reasons.length > 0
    ? reasons.join('. ') + '.'
    : 'Potential prospect worth investigating.';
}

// =============================================================================
// DONOR NAME FORMATTING
// =============================================================================

/**
 * Get display name for a donor
 */
export function getDonorDisplayName(donor: Partial<Donor>): string {
  if (donor.organizationName) {
    return donor.organizationName;
  }
  return `${donor.firstName || ''} ${donor.lastName || ''}`.trim() || 'Unknown Donor';
}

// =============================================================================
// TIER CALCULATIONS
// =============================================================================

/**
 * Calculate donor tier based on lifetime giving
 */
export function calculateDonorTier(lifetimeGiving: number): string {
  if (lifetimeGiving >= 100000) return 'Major Donor';
  if (lifetimeGiving >= 25000) return 'Leadership';
  if (lifetimeGiving >= 10000) return 'Mid-Level';
  if (lifetimeGiving >= 1000) return 'Annual';
  return 'First-Time';
}

// =============================================================================
// RFM CALCULATIONS
// =============================================================================

/**
 * Calculate a simple RFM score based on available data
 */
export function calculateRFMScore(
  lastGiftDate: Date | null | undefined,
  frequency: number,
  monetary: number
): number {
  let score = 0;

  // Recency (0-40 points)
  const days = daysSince(lastGiftDate);
  if (days <= 30) score += 40;
  else if (days <= 90) score += 35;
  else if (days <= 180) score += 30;
  else if (days <= 365) score += 20;
  else if (days <= 730) score += 10;

  // Frequency (0-30 points)
  if (frequency >= 12) score += 30;
  else if (frequency >= 4) score += 25;
  else if (frequency >= 2) score += 15;
  else if (frequency >= 1) score += 10;

  // Monetary (0-30 points)
  if (monetary >= 100000) score += 30;
  else if (monetary >= 50000) score += 25;
  else if (monetary >= 10000) score += 20;
  else if (monetary >= 1000) score += 15;
  else if (monetary > 0) score += 5;

  return score;
}
