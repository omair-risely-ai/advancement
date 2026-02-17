/**
 * Prospect Discovery Tools Index
 *
 * Tools for finding and researching donors and prospects.
 */

import { searchDonorsTool } from './search-donors';
import { getDonorProfileTool } from './get-donor-profile';
import { findLYBUNTDonorsTool } from './find-lybunt-donors';
import { findUnassignedDonorsTool } from './find-unassigned-donors';
import { detectGivingCrescendoTool } from './detect-giving-crescendo';
import { queryByLocationTool } from './query-by-location';

// Re-export individual tools
export {
  searchDonorsTool,
  getDonorProfileTool,
  findLYBUNTDonorsTool,
  findUnassignedDonorsTool,
  detectGivingCrescendoTool,
  queryByLocationTool,
};

/**
 * All prospect discovery tools for registration
 */
export const prospectDiscoveryTools = {
  searchDonors: searchDonorsTool,
  getDonorProfile: getDonorProfileTool,
  findLYBUNTDonors: findLYBUNTDonorsTool,
  findUnassignedDonors: findUnassignedDonorsTool,
  detectGivingCrescendo: detectGivingCrescendoTool,
  queryByLocation: queryByLocationTool,
};

export default prospectDiscoveryTools;
