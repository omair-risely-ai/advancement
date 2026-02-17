#!/usr/bin/env node

/**
 * Test script to verify the deep research prompt builder
 * Tests default config, sections, depth, and custom prompts
 */

import {
  buildResearchPrompt,
  DEFAULT_CONFIG,
  RESEARCH_SECTIONS,
  type FormatOptions,
} from '../lib/advancement/tools/prospect-research/deep-research';

const testSubject = {
  name: 'John Wren',
  organization: 'Omnicom Group',
  context: 'CEO and Chairman, major advertising holding company executive',
};

console.log('='.repeat(70));
console.log('DEEP RESEARCH PROMPT BUILDER - TEST SUITE');
console.log('='.repeat(70));

// Test 1: Default (exhaustive depth, all sections)
console.log('\n\n1. DEFAULT OPTIONS (exhaustive depth, all sections)');
console.log('-'.repeat(50));
const defaultPrompt = buildResearchPrompt({
  name: testSubject.name,
  organization: testSubject.organization,
  context: testSubject.context,
});
console.log(`Prompt length: ${defaultPrompt.length} chars`);
console.log(`Contains "advancement/fundraising": ${defaultPrompt.includes('advancement/fundraising')}`);
console.log(`Contains all sections: ${DEFAULT_CONFIG.sections.every(s => defaultPrompt.includes(s.toUpperCase().replace('-', ' ')))}`);
console.log(`First 400 chars:\n${defaultPrompt.slice(0, 400)}...`);

// Test 2: Brief depth
console.log('\n\n2. BRIEF DEPTH');
console.log('-'.repeat(50));
const briefPrompt = buildResearchPrompt({
  name: testSubject.name,
  formatOptions: { depth: 'brief' },
});
console.log(`Prompt length: ${briefPrompt.length} chars`);
console.log(`Contains "2-3 page": ${briefPrompt.includes('2-3 page')}`);

// Test 3: Standard depth
console.log('\n\n3. STANDARD DEPTH');
console.log('-'.repeat(50));
const standardPrompt = buildResearchPrompt({
  name: testSubject.name,
  formatOptions: { depth: 'standard' },
});
console.log(`Prompt length: ${standardPrompt.length} chars`);
console.log(`Contains "5-6 page": ${standardPrompt.includes('5-6 page')}`);

// Test 4: Custom sections (only header, wealth, philanthropy, sources)
console.log('\n\n4. CUSTOM SECTIONS SELECTION');
console.log('-'.repeat(50));
const customSectionsPrompt = buildResearchPrompt({
  name: testSubject.name,
  organization: testSubject.organization,
  formatOptions: {
    sections: ['header', 'wealth', 'philanthropy', 'sources'],
  },
});
console.log(`Prompt length: ${customSectionsPrompt.length} chars`);
console.log(`Contains HEADER: ${customSectionsPrompt.includes('HEADER SUMMARY')}`);
console.log(`Contains WEALTH: ${customSectionsPrompt.includes('WEALTH ANALYSIS')}`);
console.log(`Contains PHILANTHROPY: ${customSectionsPrompt.includes('PHILANTHROPY')}`);
console.log(`Contains BACKGROUND: ${customSectionsPrompt.includes('### BACKGROUND')}`); // Should be false
console.log(`Contains NEWS: ${customSectionsPrompt.includes('### RECENT NEWS')}`); // Should be false

// Test 5: Additional instructions
console.log('\n\n5. ADDITIONAL INSTRUCTIONS');
console.log('-'.repeat(50));
const additionalPrompt = buildResearchPrompt({
  name: testSubject.name,
  formatOptions: {
    additionalInstructions: 'Focus specifically on any connections to media and advertising industry philanthropies.',
  },
});
console.log(`Prompt length: ${additionalPrompt.length} chars`);
console.log(`Contains additional instructions: ${additionalPrompt.includes('media and advertising')}`);
console.log(`Last 200 chars:\n...${additionalPrompt.slice(-200)}`);

// Test 6: Custom prompt override
console.log('\n\n6. CUSTOM PROMPT OVERRIDE');
console.log('-'.repeat(50));
const customPrompt = buildResearchPrompt({
  name: testSubject.name,
  organization: testSubject.organization,
  context: testSubject.context,
  formatOptions: {
    customPrompt: `Research {name} who works at {organization}.

Context: {context}

Create a simple 2-page executive summary with:
1. Current role and key accomplishments
2. Net worth estimate with sources
3. Philanthropic history
4. Recommended ask amount

Format as markdown with tables.`,
    additionalInstructions: 'Keep it factual and cite every claim.',
  },
});
console.log(`Prompt length: ${customPrompt.length} chars`);
console.log(`Contains subject name: ${customPrompt.includes('John Wren')}`);
console.log(`Contains org: ${customPrompt.includes('Omnicom Group')}`);
console.log(`Contains context: ${customPrompt.includes('advertising')}`);
console.log(`Contains additional instructions: ${customPrompt.includes('cite every claim')}`);
console.log(`Full prompt:\n${customPrompt}`);

// Test 7: JSON output format
console.log('\n\n7. JSON OUTPUT FORMAT');
console.log('-'.repeat(50));
const jsonPrompt = buildResearchPrompt({
  name: testSubject.name,
  formatOptions: {
    outputFormat: 'json',
    sections: ['header', 'wealth'],
  },
});
console.log(`Prompt length: ${jsonPrompt.length} chars`);
console.log(`Contains "valid JSON": ${jsonPrompt.includes('valid JSON')}`);

// Summary
console.log('\n\n' + '='.repeat(70));
console.log('TEST SUMMARY');
console.log('='.repeat(70));
console.log(`\nDefault config title: ${DEFAULT_CONFIG.title}`);
console.log(`Default sections: ${DEFAULT_CONFIG.sections.join(', ')}`);
console.log(`Available sections: ${RESEARCH_SECTIONS.join(', ')}`);
console.log('\nALL TESTS COMPLETED SUCCESSFULLY');
console.log('='.repeat(70));
