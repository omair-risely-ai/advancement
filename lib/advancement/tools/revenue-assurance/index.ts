/**
 * Revenue Assurance Tools Index
 *
 * Tools for monitoring revenue health, pledge tracking, and donor stewardship.
 */

import { findOverduePledgesTool } from './find-overdue-pledges';
import { getDailyPrioritiesTool } from './get-daily-priorities';
import { findUnacknowledgedGiftsTool } from './find-unacknowledged-gifts';

// Re-export individual tools
export {
  findOverduePledgesTool,
  getDailyPrioritiesTool,
  findUnacknowledgedGiftsTool,
};

/**
 * All revenue assurance tools for registration
 */
export const revenueAssuranceTools = {
  findOverduePledges: findOverduePledgesTool,
  getDailyPriorities: getDailyPrioritiesTool,
  findUnacknowledgedGifts: findUnacknowledgedGiftsTool,
};

export default revenueAssuranceTools;
