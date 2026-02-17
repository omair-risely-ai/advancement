#!/usr/bin/env node

/**
 * o3 Deep Research Test
 * Testing different API approaches to get o3 working for prospect research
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

const RESEARCH_PROMPT = (prospectName: string, prospectContext: string) => `You are an expert advancement/development researcher creating an exhaustive prospect research report for a major university fundraising campaign. Your report must be extremely detailed, well-sourced, and professionally formatted.

PROSPECT: ${prospectName}
CONTEXT: ${prospectContext}

Create a comprehensive prospect research report (~10 pages) with the following structure. EVERY fact must have an inline citation in the format [Source: Name](URL) with actual hyperlinked URLs.

## REQUIRED SECTIONS:

### 1. HEADER SUMMARY TABLE
Create a markdown table with these exact fields:
| Field | Information |
|-------|-------------|
| Full Name | Name with any credentials/titles |
| Age | Current age |
| Spouse | Spouse name if public |
| Primary Residence | Address/location |
| Current Title | Position |
| Organization | Company/Organization |
| Education | All degrees, institutions, graduation years |
| Capacity Rating | A1 ($10M+), A2 ($1-10M), B ($100K-1M), C ($10K-100K), or D (<$10K) |
| Documented Giving | Known philanthropic gifts |
| Giving Capacity | Estimated annual giving capacity range |
| Estimated Net Worth | Range with methodology note |

### 2. BACKGROUND
- 3-4 detailed paragraphs about personal and professional history
- Each fact must have [Source: Name](URL) inline citation
- Include family information (spouse, children if public)
- Career history table

### 3. WEALTH ANALYSIS
Must include these subsections with specific dollar amounts and sources:
- Source of Wealth narrative with citations
- SEC Executive Compensation table (if public company)
- Stock Holdings table
- Real Estate Holdings with addresses, prices, values
- Other Assets
- Net Worth Estimate (low/mid/high)
- Wealth Indicators with hyperlinked sources

### 4. PHILANTHROPY
- Total Estimated Giving
- Documented Major Gifts table
- Named Gifts and Honors
- Family Foundation details
- Giving Capacity Analysis table
- Philanthropic Focus Areas

### 5. BOARD MEMBERSHIPS AND AFFILIATIONS
Table of current positions and honors

### 6. RECENT NEWS (Last 12 months)
Table with Date, Headline (hyperlinked), Source, Summary

### 7. ENGAGEMENT STRATEGY
- Key Connection Points
- Recommended Cultivation Approach
- Potential Ask Amounts table
- Key Talking Points

### 8. NEXT STEPS
Prioritized action items with [HIGH/MEDIUM/LOW] tags

### 9. METADATA AND SOURCES
- List ALL sources with hyperlinked URLs

CRITICAL: Every factual claim must have an inline [Source: Name](URL) citation. Generate the most comprehensive report possible.`;

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Approach 1: Chat Completions API with web_search tool
async function testChatCompletionsWithWebSearch(prospect: typeof PROSPECTS[0]) {
  console.log(`\n📝 Approach 1: Chat Completions API with web_search...`);

  try {
    const response = await openai.chat.completions.create({
      model: 'o3',
      messages: [
        {
          role: 'user',
          content: RESEARCH_PROMPT(prospect.name, prospect.context)
        }
      ],
      // @ts-ignore - web_search may not be in types yet
      tools: [
        {
          type: 'web_search',
        }
      ],
      max_completion_tokens: 16000,
    });

    const text = response.choices[0]?.message?.content || '';
    console.log(`   Result: ${text.length} chars`);
    return { approach: 'chat_completions_web_search', text, success: text.length > 500 };
  } catch (error: any) {
    console.log(`   Error: ${error.message}`);
    return { approach: 'chat_completions_web_search', text: '', success: false, error: error.message };
  }
}

// Approach 2: Chat Completions API without tools (use knowledge)
async function testChatCompletionsNoTools(prospect: typeof PROSPECTS[0]) {
  console.log(`\n📝 Approach 2: Chat Completions API without tools...`);

  try {
    const response = await openai.chat.completions.create({
      model: 'o3',
      messages: [
        {
          role: 'user',
          content: RESEARCH_PROMPT(prospect.name, prospect.context)
        }
      ],
      max_completion_tokens: 16000,
    });

    const text = response.choices[0]?.message?.content || '';
    console.log(`   Result: ${text.length} chars`);
    return { approach: 'chat_completions_no_tools', text, success: text.length > 500 };
  } catch (error: any) {
    console.log(`   Error: ${error.message}`);
    return { approach: 'chat_completions_no_tools', text: '', success: false, error: error.message };
  }
}

// Approach 3: Responses API with web_search_preview (original approach, for comparison)
async function testResponsesAPI(prospect: typeof PROSPECTS[0]) {
  console.log(`\n📝 Approach 3: Responses API with web_search_preview...`);

  try {
    // @ts-ignore
    const response = await openai.responses.create({
      model: 'o3',
      input: RESEARCH_PROMPT(prospect.name, prospect.context),
      tools: [{ type: 'web_search_preview' }],
    });

    // @ts-ignore
    const text = response.output_text || response.output?.[0]?.content?.[0]?.text || '';
    console.log(`   Result: ${text.length} chars`);
    return { approach: 'responses_api', text, success: text.length > 500 };
  } catch (error: any) {
    console.log(`   Error: ${error.message}`);
    return { approach: 'responses_api', text: '', success: false, error: error.message };
  }
}

// Approach 4: Responses API with higher reasoning effort
async function testResponsesAPIHighEffort(prospect: typeof PROSPECTS[0]) {
  console.log(`\n📝 Approach 4: Responses API with high reasoning effort...`);

  try {
    // @ts-ignore
    const response = await openai.responses.create({
      model: 'o3',
      input: RESEARCH_PROMPT(prospect.name, prospect.context),
      tools: [{ type: 'web_search_preview' }],
      reasoning: { effort: 'high' },
    });

    // @ts-ignore
    const text = response.output_text || response.output?.[0]?.content?.[0]?.text || '';
    console.log(`   Result: ${text.length} chars`);
    return { approach: 'responses_api_high_effort', text, success: text.length > 500 };
  } catch (error: any) {
    console.log(`   Error: ${error.message}`);
    return { approach: 'responses_api_high_effort', text: '', success: false, error: error.message };
  }
}

// Approach 5: Check available models first
async function checkAvailableModels() {
  console.log(`\n🔍 Checking available models...`);

  try {
    const models = await openai.models.list();
    const o3Models = models.data.filter(m => m.id.includes('o3') || m.id.includes('o1'));
    console.log(`   Found o-series models:`);
    o3Models.forEach(m => console.log(`   - ${m.id}`));
    return o3Models.map(m => m.id);
  } catch (error: any) {
    console.log(`   Error listing models: ${error.message}`);
    return [];
  }
}

async function main() {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('                    o3 RESEARCH API TEST');
  console.log('═══════════════════════════════════════════════════════════════');

  // First, check what models are available
  const availableModels = await checkAvailableModels();

  // Test with first prospect
  const prospect = PROSPECTS[0]; // John Wren
  console.log(`\n📋 Testing with: ${prospect.name}`);
  console.log('───────────────────────────────────────────────────────────────');

  const results: any[] = [];

  // Try each approach
  results.push(await testChatCompletionsWithWebSearch(prospect));
  results.push(await testChatCompletionsNoTools(prospect));
  results.push(await testResponsesAPI(prospect));
  results.push(await testResponsesAPIHighEffort(prospect));

  console.log('\n═══════════════════════════════════════════════════════════════');
  console.log('                         RESULTS');
  console.log('═══════════════════════════════════════════════════════════════');

  for (const result of results) {
    const status = result.success ? '✅' : '❌';
    console.log(`\n${status} ${result.approach}`);
    if (result.error) {
      console.log(`   Error: ${result.error}`);
    } else if (result.text) {
      console.log(`   Length: ${result.text.length} chars`);
      console.log(`   Preview: ${result.text.substring(0, 200)}...`);
    }
  }

  // If any approach succeeded, use it for both prospects
  const successfulApproach = results.find(r => r.success);

  if (successfulApproach) {
    console.log(`\n✅ Found working approach: ${successfulApproach.approach}`);
    console.log('   Generating reports for both prospects...');

    // Save the first one
    const filename1 = `o3-${PROSPECTS[0].filename}.md`;
    await fs.writeFile(path.join(DOWNLOADS_DIR, filename1), successfulApproach.text);
    console.log(`   Saved: ${filename1}`);

    // Generate for second prospect using the same approach
    let result2: any;
    switch (successfulApproach.approach) {
      case 'chat_completions_web_search':
        result2 = await testChatCompletionsWithWebSearch(PROSPECTS[1]);
        break;
      case 'chat_completions_no_tools':
        result2 = await testChatCompletionsNoTools(PROSPECTS[1]);
        break;
      case 'responses_api':
        result2 = await testResponsesAPI(PROSPECTS[1]);
        break;
      case 'responses_api_high_effort':
        result2 = await testResponsesAPIHighEffort(PROSPECTS[1]);
        break;
    }

    if (result2?.success) {
      const filename2 = `o3-${PROSPECTS[1].filename}.md`;
      await fs.writeFile(path.join(DOWNLOADS_DIR, filename2), result2.text);
      console.log(`   Saved: ${filename2}`);
    }
  } else {
    console.log('\n❌ No working approach found for o3');
    console.log('   Available models:', availableModels.join(', ') || 'none found');
  }

  console.log('\n═══════════════════════════════════════════════════════════════');
}

main().catch(console.error);
