/**
 * Prospect Research Tools Index
 *
 * Deep AI-powered prospect research using OpenAI o3.
 */

export * from './types';
export * from './deep-research';

import { createDeepProspectResearchTool } from './deep-research';

/**
 * Create prospect research tools with dataStream context
 */
export const createProspectResearchTools = (dataStream: { write: (data: any) => void }) => ({
  deepProspectResearch: createDeepProspectResearchTool({ dataStream }),
});

export default createProspectResearchTools;
