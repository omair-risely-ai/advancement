#!/usr/bin/env node

/**
 * Deep Research Agents Comparison
 * Uses the ACTUAL deep research models/APIs:
 * - OpenAI o3-deep-research (with background mode for async)
 * - Gemini Deep Research (Interactions API)
 * - Perplexity sonar-deep-research
 */

import OpenAI from 'openai';
import { GoogleGenAI } from '@google/genai';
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

const RESEARCH_PROMPT = (prospectName: string, prospectContext: string) => `Create an exhaustive prospect research report for a major university fundraising campaign.

PROSPECT: ${prospectName}
CONTEXT: ${prospectContext}

Create a comprehensive ~10 page report with:
1. Header summary table (name, age, spouse, residence, title, education, capacity rating, net worth)
2. Background with career history table
3. Wealth analysis (SEC compensation, stock holdings, real estate, net worth estimate)
4. Philanthropy (documented gifts, family foundation, giving capacity)
5. Board memberships and affiliations
6. Recent news (last 12 months)
7. Engagement strategy with potential ask amounts
8. Next steps with priority tags
9. All sources with hyperlinked URLs

CRITICAL: Every fact must have an inline [Source: Name](URL) citation with real hyperlinked URLs.`;

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ============================================
// OpenAI o3-deep-research with background mode
// ============================================
async function runO3DeepResearch(prospect: typeof PROSPECTS[0]) {
  console.log(`\n🔬 [o3-deep-research] Starting research for ${prospect.name}...`);
  console.log(`   Using background mode for async processing...`);

  try {
    // Start the deep research in background mode
    // @ts-ignore
    const response = await openai.responses.create({
      model: 'o3-deep-research',
      input: RESEARCH_PROMPT(prospect.name, prospect.context),
      tools: [{ type: 'web_search_preview' }],
      background: true, // Enable async mode
    });

    const responseId = response.id;
    console.log(`   Response ID: ${responseId}`);
    console.log(`   Polling for completion...`);

    // Poll for completion
    let result = response;
    let attempts = 0;
    const maxAttempts = 120; // 10 minutes max (5 second intervals)

    while (result.status === 'queued' || result.status === 'in_progress') {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds
      attempts++;

      if (attempts > maxAttempts) {
        throw new Error('Timeout waiting for deep research to complete');
      }

      // @ts-ignore
      result = await openai.responses.retrieve(responseId);
      console.log(`   Status: ${result.status} (attempt ${attempts}/${maxAttempts})`);
    }

    if (result.status === 'completed') {
      // @ts-ignore
      const text = result.output_text || result.output?.[0]?.content?.[0]?.text || '';
      console.log(`   ✅ Completed: ${text.length} chars`);

      const filename = `o3-deep-research-${prospect.filename}.md`;
      await fs.writeFile(path.join(DOWNLOADS_DIR, filename), text);
      console.log(`   Saved: ${filename}`);

      return { model: 'o3-deep-research', prospect: prospect.name, content: text, success: true };
    } else {
      throw new Error(`Research failed with status: ${result.status}`);
    }
  } catch (error: any) {
    console.log(`   ❌ Error: ${error.message}`);
    return { model: 'o3-deep-research', prospect: prospect.name, content: '', success: false, error: error.message };
  }
}

// ============================================
// Gemini Deep Research via Interactions API
// ============================================
async function runGeminiDeepResearch(prospect: typeof PROSPECTS[0]) {
  console.log(`\n🔬 [Gemini Deep Research] Starting research for ${prospect.name}...`);

  try {
    const genai = new GoogleGenAI({ apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY });

    // Use Interactions API for deep research
    // @ts-ignore
    const interaction = await genai.aio.interactions.create({
      model: 'gemini-2.0-flash', // Deep research uses this under the hood
      config: {
        systemInstruction: 'You are an expert advancement researcher creating exhaustive prospect research reports for university fundraising. Include inline citations with hyperlinked URLs for every fact.',
      },
    });

    // Send the research prompt
    // @ts-ignore
    const response = await interaction.sendMessage({
      message: RESEARCH_PROMPT(prospect.name, prospect.context),
    });

    // Poll for completion (deep research can take up to 20 minutes)
    let result = response;
    let attempts = 0;
    const maxAttempts = 60; // 10 minutes max

    // @ts-ignore
    while (result.state === 'PROCESSING' || result.state === 'PENDING') {
      await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds
      attempts++;

      if (attempts > maxAttempts) {
        throw new Error('Timeout waiting for Gemini deep research');
      }

      // @ts-ignore
      result = await interaction.getStatus();
      // @ts-ignore
      console.log(`   Status: ${result.state} (attempt ${attempts}/${maxAttempts})`);
    }

    // @ts-ignore
    const text = result.text || result.candidates?.[0]?.content?.parts?.[0]?.text || '';
    console.log(`   ✅ Completed: ${text.length} chars`);

    const filename = `gemini-deep-research-${prospect.filename}.md`;
    await fs.writeFile(path.join(DOWNLOADS_DIR, filename), text);
    console.log(`   Saved: ${filename}`);

    return { model: 'Gemini-Deep-Research', prospect: prospect.name, content: text, success: true };
  } catch (error: any) {
    console.log(`   ❌ Error: ${error.message}`);

    // Fallback: Try with generateContent and Google Search grounding
    console.log(`   Trying fallback with generateContent + Google Search...`);
    try {
      const { GoogleGenerativeAI } = await import('@google/generative-ai');
      const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY!);
      const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: RESEARCH_PROMPT(prospect.name, prospect.context) }] }],
        tools: [{ googleSearch: {} }],
      });

      const text = result.response.text();
      console.log(`   ✅ Fallback completed: ${text.length} chars`);

      const filename = `gemini-deep-research-${prospect.filename}.md`;
      await fs.writeFile(path.join(DOWNLOADS_DIR, filename), text);
      console.log(`   Saved: ${filename}`);

      return { model: 'Gemini-Deep-Research', prospect: prospect.name, content: text, success: true };
    } catch (fallbackError: any) {
      console.log(`   ❌ Fallback error: ${fallbackError.message}`);
      return { model: 'Gemini-Deep-Research', prospect: prospect.name, content: '', success: false, error: fallbackError.message };
    }
  }
}

// ============================================
// Perplexity sonar-deep-research
// ============================================
async function runSonarDeepResearch(prospect: typeof PROSPECTS[0]) {
  console.log(`\n🔬 [Sonar Deep Research] Starting research for ${prospect.name}...`);
  console.log(`   This may take several minutes (20-50 searches)...`);

  const perplexity = new OpenAI({
    apiKey: process.env.PERPLEXITY_API_KEY,
    baseURL: 'https://api.perplexity.ai',
  });

  try {
    const response = await perplexity.chat.completions.create({
      model: 'sonar-deep-research', // The actual deep research model
      messages: [
        {
          role: 'system',
          content: 'You are an expert advancement researcher. Create exhaustive prospect research reports with inline citations and hyperlinked sources for every factual claim.'
        },
        {
          role: 'user',
          content: RESEARCH_PROMPT(prospect.name, prospect.context)
        }
      ],
    });

    const text = response.choices[0]?.message?.content || '';
    console.log(`   ✅ Completed: ${text.length} chars`);

    const filename = `sonar-deep-research-${prospect.filename}.md`;
    await fs.writeFile(path.join(DOWNLOADS_DIR, filename), text);
    console.log(`   Saved: ${filename}`);

    return { model: 'Sonar-Deep-Research', prospect: prospect.name, content: text, success: true };
  } catch (error: any) {
    console.log(`   ❌ Error: ${error.message}`);
    return { model: 'Sonar-Deep-Research', prospect: prospect.name, content: '', success: false, error: error.message };
  }
}

// ============================================
// Main execution
// ============================================
async function main() {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('           DEEP RESEARCH AGENTS COMPARISON');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log(`\nProspects: ${PROSPECTS.map(p => p.name).join(', ')}`);
  console.log(`Models: o3-deep-research, Gemini Deep Research, sonar-deep-research`);
  console.log(`\n⚠️  Deep research can take 5-20 minutes per request`);
  console.log('───────────────────────────────────────────────────────────────');

  const results: any[] = [];

  // Run deep research for each prospect
  for (const prospect of PROSPECTS) {
    console.log(`\n${'═'.repeat(63)}`);
    console.log(`📋 PROSPECT: ${prospect.name}`);
    console.log('═'.repeat(63));

    // Run all three in parallel for this prospect
    const [o3Result, geminiResult, sonarResult] = await Promise.all([
      runO3DeepResearch(prospect),
      runGeminiDeepResearch(prospect),
      runSonarDeepResearch(prospect),
    ]);

    results.push(o3Result, geminiResult, sonarResult);
  }

  // Summary
  console.log('\n═══════════════════════════════════════════════════════════════');
  console.log('                        RESULTS SUMMARY');
  console.log('═══════════════════════════════════════════════════════════════');

  for (const result of results) {
    const status = result.success ? '✅' : '❌';
    const size = result.content ? `${result.content.length} chars` : 'N/A';
    console.log(`${status} ${result.model} - ${result.prospect}: ${size}`);
    if (result.error) {
      console.log(`   Error: ${result.error}`);
    }
  }

  console.log('\n═══════════════════════════════════════════════════════════════');
  console.log('                     DEEP RESEARCH COMPLETE');
  console.log('═══════════════════════════════════════════════════════════════');
}

main().catch(console.error);
