#!/usr/bin/env node

import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs/promises';
import dotenv from 'dotenv';

dotenv.config({ path: '/Users/omairnasri/Documents/repos/risely-boilterplate/.env.local' });

const PROMPT = `Create an exhaustive prospect research report (~10 pages) for university fundraising.

PROSPECT: John Wren
CONTEXT: CEO of Omnicom Group, major advertising holding company executive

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

async function main() {
  console.log('🔬 [Gemini Deep Research] John Wren...');

  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY!);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: PROMPT }] }],
    tools: [{ googleSearch: {} }],
  });

  const text = result.response.text();
  console.log(`✅ Completed: ${text.length} chars`);

  await fs.writeFile('/Users/omairnasri/Downloads/gemini-deep-research-john-wren.md', text);
  console.log('Saved: gemini-deep-research-john-wren.md');
}

main().catch(console.error);
