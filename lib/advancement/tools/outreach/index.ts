/**
 * Outreach Tools Index
 *
 * Email drafting tools for donor communication.
 */

import { draftThankYouEmailTool } from './draft-thank-you-email';
import { draftSolicitationEmailTool } from './draft-solicitation-email';

// Re-export individual tools
export {
  draftThankYouEmailTool,
  draftSolicitationEmailTool,
};

/**
 * All outreach tools for registration
 */
export const outreachTools = {
  draftThankYouEmail: draftThankYouEmailTool,
  draftSolicitationEmail: draftSolicitationEmailTool,
};

export default outreachTools;
