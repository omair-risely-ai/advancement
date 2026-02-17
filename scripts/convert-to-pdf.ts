#!/usr/bin/env node

import { mdToPdf } from 'md-to-pdf';
import fs from 'fs/promises';
import path from 'path';

const DOWNLOADS = '/Users/omairnasri/Downloads';

const FILES = [
  'o3-deep-research-john-wren.md',
  'o3-deep-research-ben-ashkenazy.md',
  'sonar-deep-research-john-wren.md',
  'sonar-deep-research-ben-ashkenazy.md',
  'gemini-deep-research-john-wren.md',
  'gemini-deep-research-ben-ashkenazy.md',
];

async function main() {
  console.log('Converting markdown files to PDF...\n');

  for (const file of FILES) {
    const mdPath = path.join(DOWNLOADS, file);
    const pdfPath = path.join(DOWNLOADS, file.replace('.md', '.pdf'));

    try {
      console.log(`📄 Converting: ${file}`);

      const pdf = await mdToPdf(
        { path: mdPath },
        {
          pdf_options: {
            format: 'Letter',
            margin: { top: '1in', bottom: '1in', left: '1in', right: '1in' },
            printBackground: true,
          },
          stylesheet: [],
          css: `
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 11pt; line-height: 1.5; }
            h1 { font-size: 20pt; border-bottom: 2px solid #333; padding-bottom: 8px; margin-top: 24px; }
            h2 { font-size: 16pt; color: #333; margin-top: 20px; }
            h3 { font-size: 13pt; color: #555; }
            table { border-collapse: collapse; width: 100%; margin: 16px 0; font-size: 10pt; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f5f5f5; font-weight: 600; }
            a { color: #0066cc; text-decoration: none; }
            code { background: #f5f5f5; padding: 2px 6px; border-radius: 3px; font-size: 10pt; }
            blockquote { border-left: 4px solid #ddd; margin: 16px 0; padding-left: 16px; color: #666; }
          `,
        }
      );

      if (pdf.content) {
        await fs.writeFile(pdfPath, pdf.content);
        console.log(`   ✅ Saved: ${file.replace('.md', '.pdf')}`);
      }
    } catch (error: any) {
      console.log(`   ❌ Error: ${error.message}`);
    }
  }

  console.log('\n✅ All conversions complete!');
}

main().catch(console.error);
