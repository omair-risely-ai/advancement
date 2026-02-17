#!/usr/bin/env node

/**
 * o3-deep-research Model Test
 * This is the dedicated deep research model from OpenAI
 */

import OpenAI from 'openai';
import fs from 'fs/promises';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: '/Users/omairnasri/Documents/repos/risely-boilterplate/.env.local' });

const DOWNLOADS_DIR = '/Users/omairnasri/Downloads';

const PROSPECTS = [
  {
    name: 'John Wren',
    context: 'CEO of Omnicom Group, major advertising holding company executive',
    filename: 'john-wren'
  },
  {
    name: 'Ben Ashkenazy',
    context: 'Founder/CEO of Ashkenazy Acquisition Corporation, real estate investor',
    filename: 'ben-ashkenazy'
  }
];

const RESEARCH_PROMPT = (prospectName: string, prospectContext: string) => `You are an expert advancement/development researcher creating an exhaustive prospect research report for a major university fundraising campaign.

PROSPECT: ${prospectName}
CONTEXT: ${prospectContext}

Create a comprehensive prospect research report (~10 pages) with the following structure. EVERY fact must have an inline citation in the format [Source: Name](URL) with actual hyperlinked URLs.

## REQUIRED SECTIONS:

### 1. HEADER SUMMARY TABLE
| Field | Information |
|-------|-------------|
| Full Name | Name with credentials |
| Age | Current age |
| Spouse | Spouse name if public |
| Primary Residence | Address/location |
| Current Title | Position |
| Organization | Company |
| Education | Degrees, institutions, years |
| Capacity Rating | A1 ($10M+), A2 ($1-10M), B ($100K-1M), C ($10K-100K), D (<$10K) |
| Documented Giving | Known gifts |
| Giving Capacity | Annual capacity range |
| Estimated Net Worth | Range with methodology |

### 2. BACKGROUND
- 3-4 detailed paragraphs with inline citations
- Career history table with Period, Position, Organization

### 3. WEALTH ANALYSIS
- Source of Wealth narrative
- SEC Executive Compensation table (Year, Total Comp, Base, Stock, Bonus)
- Stock Holdings table (Type, Shares, Value, Vesting)
- Real Estate Holdings (Address, purchase price, current value, source)
- Net Worth Estimate (Low/Mid/High, liquid vs illiquid)
- Wealth Indicators with hyperlinked sources

### 4. PHILANTHROPY
- Total Estimated Giving
- Documented Major Gifts table
- Named Gifts and Honors
- Family Foundation details
- Giving Capacity Analysis table (Immediate/Major/Planned amounts)

### 5. BOARD MEMBERSHIPS AND AFFILIATIONS
Table of roles, organizations, dates

### 6. RECENT NEWS
Table with Date, Headline (hyperlinked), Source, Summary

### 7. ENGAGEMENT STRATEGY
- Key Connection Points
- Potential Ask Amounts table
- Key Talking Points

### 8. NEXT STEPS
Prioritized [HIGH/MEDIUM/LOW] action items

### 9. SOURCES
All sources with hyperlinked URLs

CRITICAL: Every fact needs [Source: Name](URL) inline citation.`;

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function runO3DeepResearch(prospect: typeof PROSPECTS[0]) {
  console.log(`\n🔬 Running o3-deep-research for ${prospect.name}...`);

  try {
    // o3-deep-research requires web_search_preview tool
    // @ts-ignore
    const response = await openai.responses.create({
      model: 'o3-deep-research',
      input: RESEARCH_PROMPT(prospect.name, prospect.context),
      tools: [{ type: 'web_search_preview' }],
    });

    // @ts-ignore
    const text = response.output_text || response.output?.[0]?.content?.[0]?.text || JSON.stringify(response, null, 2);
    console.log(`   ✅ Result: ${text.length} chars`);

    const filename = `o3-deep-research-${prospect.filename}.md`;
    await fs.writeFile(path.join(DOWNLOADS_DIR, filename), text);
    console.log(`   Saved: ${filename}`);

    return { prospect: prospect.name, content: text, success: text.length > 500 };
  } catch (error: any) {
    console.log(`   ❌ Responses API error: ${error.message}`);

    // Try Chat Completions API as fallback
    console.log(`   Trying Chat Completions API...`);
    try {
      const response = await openai.chat.completions.create({
        model: 'o3-deep-research',
        messages: [{ role: 'user', content: RESEARCH_PROMPT(prospect.name, prospect.context) }],
        max_completion_tokens: 32000,
      });

      const text = response.choices[0]?.message?.content || '';
      console.log(`   ✅ Chat API Result: ${text.length} chars`);

      const filename = `o3-deep-research-${prospect.filename}.md`;
      await fs.writeFile(path.join(DOWNLOADS_DIR, filename), text);
      console.log(`   Saved: ${filename}`);

      return { prospect: prospect.name, content: text, success: text.length > 500 };
    } catch (chatError: any) {
      console.log(`   ❌ Chat API error: ${chatError.message}`);
      return { prospect: prospect.name, content: '', success: false, error: chatError.message };
    }
  }
}

async function main() {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('              o3-deep-research MODEL TEST');
  console.log('═══════════════════════════════════════════════════════════════');

  for (const prospect of PROSPECTS) {
    await runO3DeepResearch(prospect);
  }

  console.log('\n═══════════════════════════════════════════════════════════════');
  console.log('                        COMPLETE');
  console.log('═══════════════════════════════════════════════════════════════');
}

main().catch(console.error);
