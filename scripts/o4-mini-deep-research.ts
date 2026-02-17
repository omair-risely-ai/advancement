#!/usr/bin/env node

/**
 * o4-mini-deep-research test
 */

import OpenAI from 'openai';
import fs from 'fs/promises';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: '/Users/omairnasri/Documents/repos/risely-boilterplate/.env.local' });

const DOWNLOADS_DIR = '/Users/omairnasri/Downloads';
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const PROSPECTS = [
  { name: 'John Wren', context: 'CEO of Omnicom Group', filename: 'john-wren' },
  { name: 'Ben Ashkenazy', context: 'Founder/CEO of Ashkenazy Acquisition Corporation', filename: 'ben-ashkenazy' }
];

const RESEARCH_PROMPT = (name: string, context: string) => `Create an exhaustive prospect research report (~10 pages) for university fundraising.

PROSPECT: ${name}
CONTEXT: ${context}

Include:
1. Header summary table (name, age, spouse, residence, title, education, capacity rating, net worth)
2. Background with career history table
3. Wealth analysis (SEC compensation, stock holdings, real estate, net worth estimate)
4. Philanthropy (documented gifts, family foundation, giving capacity)
5. Board memberships and affiliations
6. Recent news (last 12 months)
7. Engagement strategy with potential ask amounts
8. All sources with hyperlinked URLs

CRITICAL: Every fact must have inline [Source: Name](URL) citation.`;

async function runO4MiniDeepResearch(prospect: typeof PROSPECTS[0]) {
  console.log(`\n🔬 [o4-mini-deep-research] ${prospect.name}...`);
  console.log(`   20-minute timeout enabled`);

  try {
    // @ts-ignore
    const response = await openai.responses.create({
      model: 'o4-mini-deep-research',
      input: RESEARCH_PROMPT(prospect.name, prospect.context),
      tools: [{ type: 'web_search_preview' }],
      background: true,
    });

    const responseId = response.id;
    console.log(`   Response ID: ${responseId}`);

    let result = response;
    let attempts = 0;
    const maxAttempts = 240; // 20 minutes (5-second intervals)

    while (result.status === 'queued' || result.status === 'in_progress') {
      await new Promise(resolve => setTimeout(resolve, 5000));
      attempts++;

      if (attempts % 12 === 0) { // Log every minute
        console.log(`   Status: ${result.status} (${Math.floor(attempts * 5 / 60)} min)`);
      }

      if (attempts > maxAttempts) {
        throw new Error('Timeout after 20 minutes');
      }

      // @ts-ignore
      result = await openai.responses.retrieve(responseId);
    }

    if (result.status === 'completed') {
      // @ts-ignore
      const text = result.output_text || result.output?.[0]?.content?.[0]?.text || '';
      console.log(`   ✅ Completed: ${text.length} chars`);

      const filename = `o4-mini-deep-research-${prospect.filename}.md`;
      await fs.writeFile(path.join(DOWNLOADS_DIR, filename), text);
      console.log(`   Saved: ${filename}`);
      return true;
    } else {
      console.log(`   ❌ Status: ${result.status}`);
      return false;
    }
  } catch (error: any) {
    console.log(`   ❌ Error: ${error.message}`);
    return false;
  }
}

async function main() {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('         o4-mini-deep-research (20-minute timeout)');
  console.log('═══════════════════════════════════════════════════════════════');

  for (const prospect of PROSPECTS) {
    await runO4MiniDeepResearch(prospect);
  }

  console.log('\n═══════════════════════════════════════════════════════════════');
}

main().catch(console.error);
