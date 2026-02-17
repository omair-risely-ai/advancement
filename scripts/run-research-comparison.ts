#!/usr/bin/env node

/**
 * Deep Research Agent Comparison Test
 * Tests 4 different AI models on prospect research for 2 individuals
 * Generates 8 exhaustive research documents
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';
import fs from 'fs/promises';
import path from 'path';
import dotenv from 'dotenv';

// Load environment variables from the project
dotenv.config({ path: '/Users/omairnasri/Documents/repos/risely-boilterplate/.env.local' });

const DOWNLOADS_DIR = '/Users/omairnasri/Downloads';

// Test prospects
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

// Detailed research prompt matching reference PDF format
const RESEARCH_PROMPT = (prospectName, prospectContext) => `You are an expert advancement/development researcher creating an exhaustive prospect research report for a major university fundraising campaign. Your report must be extremely detailed, well-sourced, and professionally formatted.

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
- Career history table:

| Period | Position | Organization |
|--------|----------|--------------|
| Year-Year | Title | Company |

### 3. WEALTH ANALYSIS
Must include these subsections with specific dollar amounts and sources:

**Source of Wealth**
Narrative with citations explaining primary wealth sources.

**SEC Executive Compensation** (if public company executive)
| Year | Total Comp | Base Salary | Stock Awards | Bonus |
|------|------------|-------------|--------------|-------|

**Stock Holdings**
| Type | Shares | Value | Vesting/Notes |
|------|--------|-------|---------------|

**Real Estate Holdings**
For each property:
- Address
- Purchase price and date
- Current estimated value
- Source with hyperlink

**Other Assets**
- Deferred compensation
- Pension/retirement
- Private investments

**Net Worth Estimate**
- Low/Mid/High estimates
- Liquid vs illiquid breakdown
- Methodology explanation

**Wealth Indicators**
Bulleted list with hyperlinked sources (private jets, yachts, art collections, etc.)

### 4. PHILANTHROPY
**Total Estimated Giving**: $X million

**Documented Major Gifts**
| Year | Amount | Organization | Purpose |
|------|--------|--------------|---------|

**Named Gifts and Honors**
Buildings, programs, endowments named after them.

**Other Supported Organizations**
List with amounts if known.

**Family Foundation**
- Foundation name
- Assets
- Annual giving
- Focus areas

**Giving Capacity Analysis**
| Gift Type | Amount | Rationale |
|-----------|--------|-----------|
| Immediate Gift | $X | Based on... |
| Major Gift (3-5 yr pledge) | $X | Based on... |
| Planned Gift | $X | Based on... |

**Philanthropic Focus Areas**
Ranked list of interests.

### 5. BOARD MEMBERSHIPS AND AFFILIATIONS
| Role | Organization | Since | Notes |
|------|--------------|-------|-------|

**Honors and Recognition**
| Year | Honor | Organization |
|------|-------|--------------|

### 6. RECENT NEWS (Last 12 months)
| Date | Headline | Source | Summary |
|------|----------|--------|---------|

Each headline should be a hyperlink to the article.

### 7. ENGAGEMENT STRATEGY

**Key Connection Points**
Numbered list of specific cultivation angles.

**Analysis: Prior Giving History**
- Known gifts to similar institutions
- Why they may/may not have given before

**Considerations and Risks**
- Potential objections
- Timing considerations
- Competitive asks

**Recommended Cultivation Approach**
Step-by-step engagement plan with timeline.

**Potential Ask Amounts**
| Ask Type | Amount | Justification |
|----------|--------|---------------|
| Initial | $X | ... |
| Major | $X | ... |
| Planned | $X | ... |

**Timing Recommendations**
Specific windows for cultivation and solicitation.

**Connection Opportunities**
Events, peer connections, board positions.

**Key Talking Points**
5-7 specific conversation starters with supporting facts.

### 8. NEXT STEPS
Prioritized action items with [HIGH], [MEDIUM], [LOW] priority tags.

### 9. METADATA
- Prepared by: [Model Name]
- Date: ${new Date().toISOString().split('T')[0]}
- Confidence Level: High/Medium/Low
- Data Gaps: List any information that could not be found

### 10. SOURCES
List ALL sources used with full hyperlinked URLs in format:
- [Source Name](https://full-url.com/path)

## CRITICAL REQUIREMENTS:
1. EVERY factual claim must have an inline [Source: Name](URL) citation
2. All dollar amounts must be specific (not "millions" but "$X.X million")
3. All dates must be specific (month/year when possible)
4. Source URLs must be real, verifiable links
5. Tables must use proper markdown formatting
6. News items must link to actual articles
7. Focus on advancement/fundraising perspective throughout

Generate the most comprehensive, well-sourced report possible.`;

// Scoring function to evaluate report quality
function scoreReport(content, modelName) {
  const scores = {
    model: modelName,
    sections: 0,
    tables: 0,
    inlineCitations: 0,
    hyperlinks: 0,
    dollarAmounts: 0,
    specificDates: 0,
    wordCount: 0,
    total: 0
  };

  // Count sections (## headers)
  const sectionMatches = content.match(/^##\s+/gm);
  scores.sections = sectionMatches ? sectionMatches.length : 0;

  // Count tables (| at start of line followed by content)
  const tableRowMatches = content.match(/^\|[^|]+\|/gm);
  scores.tables = tableRowMatches ? Math.floor(tableRowMatches.length / 3) : 0; // Estimate tables by rows/3

  // Count inline citations [Source: ...]
  const citationMatches = content.match(/\[Source:[^\]]+\]/gi);
  scores.inlineCitations = citationMatches ? citationMatches.length : 0;

  // Count hyperlinks [text](url)
  const hyperlinkMatches = content.match(/\[[^\]]+\]\(https?:\/\/[^)]+\)/g);
  scores.hyperlinks = hyperlinkMatches ? hyperlinkMatches.length : 0;

  // Count dollar amounts ($X,XXX or $X.X million/billion)
  const dollarMatches = content.match(/\$[\d,]+(?:\.\d+)?(?:\s*(?:million|billion|M|B))?/gi);
  scores.dollarAmounts = dollarMatches ? dollarMatches.length : 0;

  // Count specific dates (YYYY, Month YYYY, MM/YYYY)
  const dateMatches = content.match(/(?:(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+)?\d{4}|(?:\d{1,2}\/\d{4})/gi);
  scores.specificDates = dateMatches ? dateMatches.length : 0;

  // Word count
  scores.wordCount = content.split(/\s+/).length;

  // Calculate total score (weighted)
  scores.total = (
    scores.sections * 5 +
    scores.tables * 10 +
    scores.inlineCitations * 3 +
    scores.hyperlinks * 4 +
    scores.dollarAmounts * 2 +
    scores.specificDates * 1 +
    Math.min(scores.wordCount / 100, 50) // Cap word count contribution
  );

  return scores;
}

// Gemini Deep Research with Google Search grounding
async function runGeminiResearch(prospect) {
  console.log(`\n🔵 Running Gemini Deep Research for ${prospect.name}...`);

  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY);

  const model = genAI.getGenerativeModel({
    model: 'gemini-2.0-flash',
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 16000,
    },
  });

  try {
    // Use Google Search grounding
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: RESEARCH_PROMPT(prospect.name, prospect.context) }] }],
      tools: [{ googleSearch: {} }],
    });

    const response = await result.response;
    const text = response.text();

    const filename = `gemini-${prospect.filename}.md`;
    const filepath = path.join(DOWNLOADS_DIR, filename);
    await fs.writeFile(filepath, text);
    console.log(`   ✅ Saved: ${filename} (${text.length} chars)`);

    return { model: 'Gemini', prospect: prospect.name, content: text, success: true };
  } catch (error) {
    console.error(`   ❌ Gemini error: ${error.message}`);
    return { model: 'Gemini', prospect: prospect.name, content: '', success: false, error: error.message };
  }
}

// OpenAI o3 Deep Research with web search
async function runO3Research(prospect) {
  console.log(`\n🟢 Running o3 Deep Research for ${prospect.name}...`);

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  try {
    const response = await openai.responses.create({
      model: 'o3',
      input: RESEARCH_PROMPT(prospect.name, prospect.context),
      tools: [{ type: 'web_search_preview' }],
    });

    const text = response.output_text || response.output?.[0]?.content?.[0]?.text || '';

    const filename = `o3-${prospect.filename}.md`;
    const filepath = path.join(DOWNLOADS_DIR, filename);
    await fs.writeFile(filepath, text);
    console.log(`   ✅ Saved: ${filename} (${text.length} chars)`);

    return { model: 'o3', prospect: prospect.name, content: text, success: true };
  } catch (error) {
    console.error(`   ❌ o3 error: ${error.message}`);
    return { model: 'o3', prospect: prospect.name, content: '', success: false, error: error.message };
  }
}

// OpenAI o4-mini Deep Research with web search
async function runO4MiniResearch(prospect) {
  console.log(`\n🟡 Running o4-mini Deep Research for ${prospect.name}...`);

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  try {
    const response = await openai.responses.create({
      model: 'o4-mini',
      input: RESEARCH_PROMPT(prospect.name, prospect.context),
      tools: [{ type: 'web_search_preview' }],
    });

    const text = response.output_text || response.output?.[0]?.content?.[0]?.text || '';

    const filename = `o4-mini-${prospect.filename}.md`;
    const filepath = path.join(DOWNLOADS_DIR, filename);
    await fs.writeFile(filepath, text);
    console.log(`   ✅ Saved: ${filename} (${text.length} chars)`);

    return { model: 'o4-mini', prospect: prospect.name, content: text, success: true };
  } catch (error) {
    console.error(`   ❌ o4-mini error: ${error.message}`);
    return { model: 'o4-mini', prospect: prospect.name, content: '', success: false, error: error.message };
  }
}

// Perplexity Sonar Deep Research
async function runSonarResearch(prospect) {
  console.log(`\n🟣 Running Sonar (Perplexity) Deep Research for ${prospect.name}...`);

  const perplexity = new OpenAI({
    apiKey: process.env.PERPLEXITY_API_KEY,
    baseURL: 'https://api.perplexity.ai',
  });

  try {
    const response = await perplexity.chat.completions.create({
      model: 'sonar-pro',
      messages: [
        {
          role: 'system',
          content: 'You are an expert advancement researcher. Provide exhaustive, well-sourced prospect research reports with inline citations and hyperlinked sources.'
        },
        {
          role: 'user',
          content: RESEARCH_PROMPT(prospect.name, prospect.context)
        }
      ],
      max_tokens: 16000,
    });

    const text = response.choices[0]?.message?.content || '';

    const filename = `sonar-${prospect.filename}.md`;
    const filepath = path.join(DOWNLOADS_DIR, filename);
    await fs.writeFile(filepath, text);
    console.log(`   ✅ Saved: ${filename} (${text.length} chars)`);

    return { model: 'Sonar', prospect: prospect.name, content: text, success: true };
  } catch (error) {
    console.error(`   ❌ Sonar error: ${error.message}`);
    return { model: 'Sonar', prospect: prospect.name, content: '', success: false, error: error.message };
  }
}

// Main execution
async function main() {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('           DEEP RESEARCH AGENT COMPARISON TEST');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log(`\nProspects: ${PROSPECTS.map(p => p.name).join(', ')}`);
  console.log(`Models: Gemini, o3, o4-mini, Sonar (Perplexity)`);
  console.log(`Output: ${DOWNLOADS_DIR}`);
  console.log('\n───────────────────────────────────────────────────────────────');

  const results = [];
  const startTime = Date.now();

  // Run all research in sequence (to avoid rate limits)
  for (const prospect of PROSPECTS) {
    console.log(`\n📋 Researching: ${prospect.name}`);
    console.log('───────────────────────────────────────────────────────────────');

    results.push(await runGeminiResearch(prospect));
    results.push(await runO3Research(prospect));
    results.push(await runO4MiniResearch(prospect));
    results.push(await runSonarResearch(prospect));
  }

  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000 / 60).toFixed(2);

  console.log('\n═══════════════════════════════════════════════════════════════');
  console.log('                        RESULTS SUMMARY');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log(`\nTotal time: ${duration} minutes`);
  console.log('\nGenerated files:');

  const successCount = results.filter(r => r.success).length;
  results.forEach(r => {
    const status = r.success ? '✅' : '❌';
    console.log(`  ${status} ${r.model} - ${r.prospect}`);
  });

  console.log(`\nSuccess rate: ${successCount}/${results.length}`);

  // Score each successful report
  console.log('\n═══════════════════════════════════════════════════════════════');
  console.log('                      SCORING METRICS');
  console.log('═══════════════════════════════════════════════════════════════');

  const scores = [];
  for (const result of results) {
    if (result.success && result.content) {
      const score = scoreReport(result.content, `${result.model} - ${result.prospect}`);
      scores.push(score);
    }
  }

  // Print detailed scores
  console.log('\n┌─────────────────────────────┬──────────┬────────┬───────────┬───────────┬─────────┬───────┬───────────┬────────┐');
  console.log('│ Model - Prospect            │ Sections │ Tables │ Citations │ Hyperlink │ $Amts   │ Dates │ WordCount │ TOTAL  │');
  console.log('├─────────────────────────────┼──────────┼────────┼───────────┼───────────┼─────────┼───────┼───────────┼────────┤');

  for (const score of scores) {
    const name = score.model.substring(0, 27).padEnd(27);
    console.log(`│ ${name} │ ${String(score.sections).padStart(8)} │ ${String(score.tables).padStart(6)} │ ${String(score.inlineCitations).padStart(9)} │ ${String(score.hyperlinks).padStart(9)} │ ${String(score.dollarAmounts).padStart(7)} │ ${String(score.specificDates).padStart(5)} │ ${String(score.wordCount).padStart(9)} │ ${String(score.total.toFixed(0)).padStart(6)} │`);
  }
  console.log('└─────────────────────────────┴──────────┴────────┴───────────┴───────────┴─────────┴───────┴───────────┴────────┘');

  // Aggregate by model
  console.log('\n═══════════════════════════════════════════════════════════════');
  console.log('                  AGGREGATE SCORES BY MODEL');
  console.log('═══════════════════════════════════════════════════════════════');

  const modelAggregates = {};
  for (const score of scores) {
    const modelName = score.model.split(' - ')[0];
    if (!modelAggregates[modelName]) {
      modelAggregates[modelName] = { total: 0, count: 0, sections: 0, tables: 0, citations: 0, hyperlinks: 0, words: 0 };
    }
    modelAggregates[modelName].total += score.total;
    modelAggregates[modelName].sections += score.sections;
    modelAggregates[modelName].tables += score.tables;
    modelAggregates[modelName].citations += score.inlineCitations;
    modelAggregates[modelName].hyperlinks += score.hyperlinks;
    modelAggregates[modelName].words += score.wordCount;
    modelAggregates[modelName].count++;
  }

  const sortedModels = Object.entries(modelAggregates)
    .map(([name, data]) => ({
      name,
      avgTotal: data.total / data.count,
      avgSections: data.sections / data.count,
      avgTables: data.tables / data.count,
      avgCitations: data.citations / data.count,
      avgHyperlinks: data.hyperlinks / data.count,
      avgWords: data.words / data.count
    }))
    .sort((a, b) => b.avgTotal - a.avgTotal);

  console.log('\nRanking (by average total score):');
  sortedModels.forEach((model, i) => {
    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '  ';
    console.log(`\n${medal} #${i + 1}: ${model.name}`);
    console.log(`   Average Score: ${model.avgTotal.toFixed(1)}`);
    console.log(`   Avg Sections: ${model.avgSections.toFixed(1)} | Avg Tables: ${model.avgTables.toFixed(1)}`);
    console.log(`   Avg Citations: ${model.avgCitations.toFixed(1)} | Avg Hyperlinks: ${model.avgHyperlinks.toFixed(1)}`);
    console.log(`   Avg Word Count: ${model.avgWords.toFixed(0)}`);
  });

  console.log('\n═══════════════════════════════════════════════════════════════');
  console.log('                     COMPARISON COMPLETE');
  console.log('═══════════════════════════════════════════════════════════════');
}

main().catch(console.error);
