/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Deep Prospect Research Tool
 *
 * Uses Perplexity sonar-deep-research for comprehensive multi-step research (20-50 searches).
 * Generates detailed research briefs with hyperlinked citations.
 *
 * REUSABLE: Supports custom prompts and section selection for different use cases.
 */

import { z } from 'zod';
import { tool } from 'ai';
import OpenAI from 'openai';
import type { ProspectResearchBrief } from './types';
import { generateId } from '../visual-artifacts/utils';

// Lazy-initialized clients (prevents build-time errors when env vars are missing)
let tavilyClient: ReturnType<typeof tavily> | null = null;
let perplexityClient: OpenAI | null = null;

function getTavilyClient() {
  if (!tavilyClient && process.env.TAVILY_API_KEY) {
    tavilyClient = tavily({ apiKey: process.env.TAVILY_API_KEY });
  }
  return tavilyClient;
}

function getPerplexityClient() {
  if (!perplexityClient && process.env.PERPLEXITY_API_KEY) {
    perplexityClient = new OpenAI({
      apiKey: process.env.PERPLEXITY_API_KEY,
      baseURL: 'https://api.perplexity.ai',
    });
  }
  return perplexityClient;
}

// =============================================================================
// FORMAT OPTIONS SCHEMA
// =============================================================================

/**
 * Available sections that can be included/excluded
 */
export const RESEARCH_SECTIONS = [
  'header',         // Summary table with key facts
  'background',     // Career history, education, family
  'wealth',         // Compensation, stock holdings, real estate, net worth
  'philanthropy',   // Charitable giving, foundation, giving capacity
  'affiliations',   // Board memberships, honors
  'news',           // Recent news and events
  'strategy',       // Cultivation strategy (no timelines)
  'sources',        // List of all sources used
] as const;

export type ResearchSection = typeof RESEARCH_SECTIONS[number];

/**
 * Format options for customizing research output
 */
export const formatOptionsSchema = z.object({
  // Custom prompt overrides the default advancement template
  customPrompt: z.string().optional().describe('Custom prompt that overrides default. Use {name}, {organization}, {context} placeholders.'),

  // Fine-tuning options
  sections: z.array(z.enum(RESEARCH_SECTIONS)).optional().describe('Which sections to include. If omitted, all sections are included.'),
  depth: z.enum(['brief', 'standard', 'exhaustive']).default('exhaustive').describe('How detailed the research should be'),
  outputFormat: z.enum(['markdown', 'json']).default('markdown').describe('Output format'),
  additionalInstructions: z.string().optional().describe('Additional instructions appended to the prompt'),
}).optional();

export type FormatOptions = z.infer<typeof formatOptionsSchema>;

// =============================================================================
// SECTION TEMPLATES
// =============================================================================

/**
 * Section content for building prompts
 */
const SECTION_TEMPLATES: Record<ResearchSection, string> = {
  header: `### HEADER SUMMARY TABLE
Create a table with key facts:
| Field | Information |
|-------|-------------|
| Full Name | (with credentials if found) |
| Age | (exact or estimated) |
| Spouse | (name if found) |
| Address | (primary residence) |
| Title | (current position) |
| Organization | (company name) |
| Education | (degrees, institutions, years) |
| Capacity Rating | A1 ($25M+), A2 ($10-24.99M), B ($5-9.99M), C ($1-4.99M), D (<$1M) |
| Documented Giving | (total known giving) |
| Giving Capacity | (estimated capacity) |
| Estimated Net Worth | (range with methodology) |`,

  background: `### BACKGROUND
- 3-4 detailed paragraphs about career, achievements, and personal history
- EVERY fact must have an inline citation like: "He joined Omnicom in 1986 [Bloomberg](https://bloomberg.com/...)"
- Family information (spouse, children, family business connections)
- **Career History Table**:
| Period | Position | Organization | Source |
|--------|----------|--------------|--------|
(List ALL positions found chronologically with source links)`,

  wealth: `### WEALTH ANALYSIS
Search extensively for financial information. CITE EVERY FIGURE.

**Source of Wealth**: Primary wealth source explanation with citation

**SEC Executive Compensation** (for public company executives):
Search SEC EDGAR for DEF 14A proxy statements. Create table:
| Year | Total Compensation | Base Salary | Stock Awards | Bonus | Source |
|------|-------------------|-------------|--------------|-------|--------|
(Include 3-5 years if available, with link to SEC filing for each row)

**Stock Holdings**:
Search Form 4 filings and proxy statements. Create table:
| Type | Shares | Value | Source |
|------|--------|-------|--------|
(Include common stock, options, RSUs, PSUs with SEC filing links)

**Real Estate Holdings**:
For EACH property found, include inline citation:
- Full address [Source](url)
- Purchase price and year [Source](url)
- Estimated current value [Source](url)

**Other Assets**: Art collections, yachts, private jets - each with citation

**Net Worth Estimate**:
- Liquid assets (public stocks, cash): $X [Source](url)
- Illiquid assets (real estate, private holdings): $X [Source](url)
- Total estimated range: $X - $Y
- Methodology explanation with sources`,

  philanthropy: `### PHILANTHROPY
Search thoroughly for ALL charitable activity. CITE EVERY GIFT.

**Total Estimated Lifetime Giving**: $X across all institutions

**Documented Major Gifts Table**:
| Institution | Amount | Year | Purpose | Source |
|-------------|--------|------|---------|--------|
(List EVERY gift found with source link - press releases, news articles, 990 filings)

**Named Gifts**: Buildings, programs, endowments named after them - each with citation

**Family Foundation** (if exists):
- Name [GuideStar/Candid](url)
- Assets: $X (from 990 filing) [990 Filing](url)
- Annual giving: $X [990 Filing](url)
- Focus areas

**Other Supported Organizations**: List all nonprofits with citations

**Giving Capacity Analysis** (based on wealth data above):
- Estimated capacity: $X-Y based on X% of liquid net worth

**Philanthropic Focus Areas**: Education, healthcare, arts, etc.`,

  affiliations: `### BOARD MEMBERSHIPS AND AFFILIATIONS
**Current Positions**:
| Role | Organization | Since | Source |
|------|--------------|-------|--------|
(Include source link for each position)

**Former Positions**: List previous board service with citations

**Honors and Recognition**:
| Award | Organization | Year | Source |
|-------|--------------|------|--------|`,

  news: `### RECENT NEWS (Last 12-24 months)
For each news item:
- Date
- [Headline as hyperlink](source URL)
- Brief summary`,

  strategy: `### CULTIVATION STRATEGY
Based on the factual research above, provide:

**Key Connection Points**: Numbered list of strongest cultivation angles based on their interests, affiliations, and philanthropy

**Potential Ask Amounts** (based on giving capacity analysis):
- Initial/cultivation gift: $X-Y
- Major gift target: $X-Y
- Planned gift potential: $X-Y

**Key Talking Points**: Conversation topics based on their documented interests and affiliations

**Considerations**: Any sensitivities or factors to be aware of based on the research

DO NOT include specific timelines or dates for cultivation steps.`,

  sources: `### SOURCES
List ALL sources used with hyperlinked URLs:
- [Source Name](https://url)`,
};

/**
 * Default configuration for advancement/fundraising research
 */
const DEFAULT_CONFIG = {
  title: 'Prospect Research Report',
  context: `You are an expert prospect researcher for nonprofit advancement/fundraising.
Your goal is to compile FACTUAL, WELL-SOURCED information about a prospect's wealth and philanthropic history.
Focus on WEALTH INDICATORS, PHILANTHROPIC HISTORY, and GIVING CAPACITY.
DO NOT suggest specific timelines or dates for cultivation - only provide factual research and strategy based on the data.`,
  sections: ['header', 'background', 'wealth', 'philanthropy', 'affiliations', 'news', 'strategy', 'sources'] as ResearchSection[],
  depthInstructions: {
    brief: 'Create a 2-3 page summary focusing on key wealth indicators and giving capacity.',
    standard: 'Create a 5-6 page report with detailed wealth analysis.',
    exhaustive: 'Create an EXHAUSTIVE 10+ page report. Include EVERY detail found with inline citations.',
  },
};

// =============================================================================
// PROMPT BUILDER
// =============================================================================

interface PromptBuilderParams {
  name: string;
  organization?: string;
  context?: string;
  formatOptions?: FormatOptions;
}

/**
 * Build the research prompt based on format options
 */
function buildResearchPrompt(params: PromptBuilderParams): string {
  const { name, organization, context, formatOptions } = params;
  const options = formatOptions || {};

  // If custom prompt provided, use it with placeholder substitution
  if (options.customPrompt) {
    let prompt = options.customPrompt
      .replace(/\{name\}/g, name)
      .replace(/\{organization\}/g, organization || '')
      .replace(/\{context\}/g, context || '');

    // Append additional instructions if provided
    if (options.additionalInstructions) {
      prompt += `\n\n## ADDITIONAL REQUIREMENTS:\n${options.additionalInstructions}`;
    }

    return prompt;
  }

  // Use default advancement configuration
  const depth = options.depth || 'exhaustive';
  const sections = options.sections || DEFAULT_CONFIG.sections;

  // Build the prompt
  const lines: string[] = [];

  // Header
  lines.push(`# ${DEFAULT_CONFIG.title}`);
  lines.push('');
  lines.push(DEFAULT_CONFIG.context);
  lines.push('');
  lines.push(DEFAULT_CONFIG.depthInstructions[depth]);
  lines.push('');

  // Subject info
  lines.push('## RESEARCH SUBJECT');
  lines.push(`**Name**: ${name}`);
  if (organization) lines.push(`**Organization**: ${organization}`);
  if (context) lines.push(`**Additional Context**: ${context}`);
  lines.push('');

  // Instructions
  lines.push('## RESEARCH INSTRUCTIONS');
  lines.push('Search extensively for ALL available information. Include EVERY fact with specific details.');
  lines.push('');

  // Required sections
  lines.push('## REQUIRED SECTIONS');
  lines.push('');

  for (const section of sections) {
    if (SECTION_TEMPLATES[section]) {
      lines.push(SECTION_TEMPLATES[section]);
      lines.push('');
    }
  }

  // Output format requirements
  lines.push('## CRITICAL REQUIREMENTS');
  lines.push('');
  lines.push('### INLINE CITATIONS (MANDATORY)');
  lines.push('- EVERY fact, figure, and claim MUST have an inline hyperlinked citation immediately after it');
  lines.push('- Format: "John Smith earned $15.2 million in 2024 [SEC DEF 14A](https://sec.gov/...)"');
  lines.push('- Do NOT group citations at the end of paragraphs - cite INLINE after each fact');
  lines.push('- Every dollar amount, date, property, gift, and position must be cited');
  lines.push('');
  lines.push('### OTHER REQUIREMENTS');
  lines.push('1. Include SPECIFIC dollar amounts, dates, share counts - never vague language');
  lines.push('2. If data is not found, OMIT that field rather than saying "not found"');
  lines.push('3. Search deeply and use your full research capabilities');
  lines.push('4. DO NOT suggest specific timelines or dates for cultivation steps');
  lines.push('5. Strategy section should be based on factual research findings only');

  if (options.outputFormat === 'json') {
    lines.push('6. Output as valid JSON matching a structured schema');
  } else {
    lines.push('6. Output as well-formatted Markdown with tables where appropriate');
  }

  // Additional instructions
  if (options.additionalInstructions) {
    lines.push('');
    lines.push('## ADDITIONAL REQUIREMENTS');
    lines.push(options.additionalInstructions);
  }

  return lines.join('\n');
}

// =============================================================================
// RESEARCH EXECUTION
// =============================================================================

interface ResearchToolProps {
  dataStream: {
    write: (data: any) => void;
  };
}

/**
 * Convert Perplexity's numbered citations [1], [2] to hyperlinks [1](url)
 * Perplexity returns citations as a separate array, not inline
 */
function injectCitationLinks(content: string, citations: string[]): string {
  if (!citations || citations.length === 0) return content;

  let result = content;

  // Replace [1], [2], etc. with [1](url), [2](url)
  // Handle various formats: [1], [1, 2], [1][2], etc.
  for (let i = 0; i < citations.length; i++) {
    const num = i + 1;
    const url = citations[i];

    if (!url) continue;

    // Get domain for display
    let domain = url;
    try {
      domain = new URL(url).hostname.replace('www.', '');
    } catch {
      // Keep original if not valid URL
    }

    // Replace standalone [N] with hyperlink
    // Use word boundary to avoid replacing [10] when looking for [1]
    const pattern = new RegExp(`\\[${num}\\](?!\\()`, 'g');
    result = result.replace(pattern, `[[${num}]](${url})`);
  }

  return result;
}

/**
 * Parse Perplexity response into structured brief
 */
function parsePerplexityResponse(
  response: string,
  citations: string[],
  prospectName: string,
  organization?: string
): ProspectResearchBrief {
  // Inject citation hyperlinks into the response
  const contentWithLinks = injectCitationLinks(response, citations);

  // Extract header data from markdown tables
  const ageMatch = contentWithLinks.match(/\|\s*Age\s*\|\s*([^|]+)\s*\|/i);
  const titleMatch = response.match(/\|\s*Title\s*\|\s*([^|]+)\s*\|/i);
  const capacityMatch = response.match(/\|\s*Capacity Rating\s*\|\s*([^|]+)\s*\|/i);
  const netWorthMatch = response.match(/\|\s*(?:Estimated Net Worth|Net Worth)\s*\|\s*([^|]+)\s*\|/i);
  const givingMatch = response.match(/\|\s*(?:Documented Giving|Total Giving)\s*\|\s*([^|]+)\s*\|/i);
  const givingCapacityMatch = response.match(/\|\s*(?:Giving Capacity|Key Metric)\s*\|\s*([^|]+)\s*\|/i);

  return {
    header: {
      name: prospectName,
      title: titleMatch?.[1]?.trim() || (organization ? `Executive at ${organization}` : 'Unknown'),
      organization: organization || 'Unknown',
      age: ageMatch?.[1]?.trim(),
      capacityRating: capacityMatch?.[1]?.trim(),
      totalGiving: givingMatch?.[1]?.trim() || 'See report',
      mostRecentGift: 'See detailed report',
      capacity: givingCapacityMatch?.[1]?.trim() || 'See report',
      estimatedAssets: netWorthMatch?.[1]?.trim() || 'See report',
    },
    background: {
      summary: 'See detailed report below.',
      career: [],
      education: [],
    },
    wealth: {
      summary: 'See detailed report below.',
      indicators: [],
    },
    philanthropy: {
      summary: 'See detailed report below.',
      gifts: [],
    },
    affiliations: {
      current: [],
      former: [],
    },
    institutionConnection: {
      affiliations: [],
      contactHistory: [],
      notableConnections: [],
    },
    news: [],
    insights: {
      engagementStrategy: ['See detailed engagement strategy in report'],
      talkingPoints: [],
    },
    nextSteps: [],
    metadata: {
      generatedAt: new Date().toISOString(),
      model: 'perplexity sonar-deep-research',
      sources: citations,
      confidence: 'high',
    },
    _rawMarkdown: contentWithLinks,
  };
}

/**
 * Format brief as markdown
 */
function formatBriefAsMarkdown(brief: ProspectResearchBrief): string {
  if (brief._rawMarkdown) {
    let markdown = brief._rawMarkdown;

    // Add sources section with all citation URLs
    if (Array.isArray(brief.metadata?.sources) && brief.metadata.sources.length > 0) {
      markdown += '\n\n---\n\n';
      markdown += '## Sources\n\n';
      brief.metadata.sources.forEach((url, index) => {
        if (url) {
          let domain = url;
          try {
            domain = new URL(url).hostname.replace('www.', '');
          } catch {
            // Keep original
          }
          markdown += `${index + 1}. [${domain}](${url})\n`;
        }
      });
    }

    // Add metadata footer
    markdown += '\n\n---\n\n';
    markdown += `**PREPARED BY**: AI Research Assistant\n`;
    markdown += `**DATE**: ${new Date(brief.metadata?.generatedAt || new Date()).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}\n`;
    markdown += `**MODEL**: ${brief.metadata?.model || 'perplexity sonar-deep-research'}\n`;
    markdown += `**CONFIDENCE**: ${brief.metadata?.confidence || 'high'}\n`;
    markdown += `**CLASSIFICATION**: CONFIDENTIAL — For Internal Advancement Use Only\n`;

    return markdown;
  }

  // Fallback for structured briefs
  const lines: string[] = [];
  const name = brief.header?.name || 'Unknown';

  lines.push(`# ${name.toUpperCase()}`);
  lines.push('');
  lines.push('## Summary');
  lines.push('');
  lines.push('| Field | Information |');
  lines.push('|-------|-------------|');
  lines.push(`| **Name** | ${brief.header?.name || 'Unknown'} |`);
  if (brief.header?.title) lines.push(`| **Title** | ${brief.header.title} |`);
  if (brief.header?.organization) lines.push(`| **Organization** | ${brief.header.organization} |`);
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push(`**Generated**: ${new Date().toLocaleDateString()}`);

  return lines.join('\n');
}

/**
 * Perform deep research using Perplexity sonar-deep-research
 */
async function performDeepResearch(
  prospectName: string,
  organization: string | undefined,
  additionalContext: string | undefined,
  formatOptions: FormatOptions | undefined,
  onProgress?: (status: string) => void
): Promise<{ content: string; citations: string[] }> {
  if (!process.env.PERPLEXITY_API_KEY) {
    throw new Error('PERPLEXITY_API_KEY not configured');
  }

  const prompt = buildResearchPrompt({
    name: prospectName,
    organization,
    context: additionalContext,
    formatOptions,
  });

  onProgress?.('Starting deep research with Perplexity sonar-deep-research...');

  const response = await perplexityClient.chat.completions.create({
    model: 'sonar-deep-research',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 16000,
  });

  const content = response.choices[0]?.message?.content || '';
  const citations = (response as any).citations || (response as any).sources || [];

  onProgress?.(`Research complete: ${content.length} characters, ${citations.length} citations`);

  return { content, citations };
}

// =============================================================================
// TOOL DEFINITION
// =============================================================================

/**
 * Create the Deep Prospect Research tool
 */
export const createDeepProspectResearchTool = ({ dataStream }: ResearchToolProps) =>
  tool({
    description: `Perform deep prospect research for fundraising/advancement using Perplexity AI.
Use when user says "research [name]", "deep research on [name]", "prospect brief for [name]", etc.
Generates comprehensive donor research including wealth analysis, philanthropy history, and engagement strategy.
Searches the web extensively (20-50 searches) for real information.`,

    inputSchema: z.object({
      prospectName: z.string().describe('Full name of the person to research'),
      organization: z.string().optional().describe('Company or organization associated with the person'),
      additionalContext: z.string().optional().describe('Additional context like title, location, or specific interests'),
      formatOptions: formatOptionsSchema,
    }),

    execute: async ({ prospectName, organization, additionalContext, formatOptions }) => {
      const documentId = generateId();
      const title = `${DEFAULT_CONFIG.title}: ${prospectName}`;

      // Check for Perplexity API key
      if (!process.env.PERPLEXITY_API_KEY) {
        console.error('[DeepResearch] PERPLEXITY_API_KEY not configured');
        dataStream.write({
          type: 'data-createDocument',
          id: documentId,
          data: {
            status: 'error',
            content: `# Configuration Error\n\nPerplexity API key not configured. Please add PERPLEXITY_API_KEY to your environment variables.`,
            title,
          },
        });
        return {
          documentId,
          title,
          error: 'PERPLEXITY_API_KEY not configured',
          message: 'Please configure Perplexity API key for deep research',
        };
      }

      // Send processing state
      dataStream.write({
        type: 'data-createDocument',
        id: documentId,
        data: {
          status: 'processing',
          content: undefined,
          title,
        },
      });

      try {
        console.log('[DeepResearch] Starting research for:', prospectName);

        const { content, citations } = await performDeepResearch(
          prospectName,
          organization,
          additionalContext,
          formatOptions,
          (status) => console.log('[DeepResearch]', status)
        );

        console.log('[DeepResearch] Complete:', content.length, 'chars,', citations.length, 'citations');

        // Parse and format
        const brief = parsePerplexityResponse(content, citations, prospectName, organization);
        const markdownContent = formatBriefAsMarkdown(brief);

        // Stream the document
        dataStream.write({
          type: 'data-createDocument',
          id: documentId,
          data: {
            status: 'success',
            content: markdownContent,
            title,
          },
        });

        return {
          documentId,
          title,
          prospectName,
          capacity: brief.header?.capacity || 'See report',
          estimatedAssets: brief.header?.estimatedAssets || 'See report',
          confidence: brief.metadata?.confidence || 'high',
          citationCount: citations.length,
          message: `Generated prospect research brief for ${prospectName} using ${citations.length} sources.`,
        };
      } catch (error: any) {
        console.error('[DeepResearch] Error:', error);

        dataStream.write({
          type: 'data-createDocument',
          id: documentId,
          data: {
            status: 'error',
            content: `# Research Error\n\nFailed to generate research for ${prospectName}.\n\n**Error**: ${error.message}\n\n## Troubleshooting\n- Verify PERPLEXITY_API_KEY is set correctly\n- Check API quotas and rate limits`,
            title,
          },
        });

        return {
          documentId,
          title,
          error: error.message,
          message: `Failed to generate research: ${error.message}`,
        };
      }
    },
  });

// =============================================================================
// EXPORTS
// =============================================================================

export const deepProspectResearchTool = createDeepProspectResearchTool;
export default createDeepProspectResearchTool;

// Export types and utilities for external use
export { buildResearchPrompt, DEFAULT_CONFIG, SECTION_TEMPLATES };
