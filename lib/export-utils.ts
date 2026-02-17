"use client";

import { jsPDF } from "jspdf";

/**
 * Export utilities for canvases and documents
 */

export type ExportFormat = "markdown" | "json" | "txt" | "pdf";

/**
 * Download a file with the given content
 */
function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Sanitize filename by removing invalid characters
 */
function sanitizeFilename(name: string): string {
  return name
    .replace(/[<>:"/\\|?*]/g, "-")
    .replace(/\s+/g, "_")
    .slice(0, 100);
}

/**
 * Export document content as Markdown
 */
export function exportDocumentAsMarkdown(
  title: string,
  content: string,
  metadata?: Record<string, unknown>
) {
  let markdown = `# ${title}\n\n`;

  if (metadata) {
    markdown += "---\n";
    for (const [key, value] of Object.entries(metadata)) {
      markdown += `${key}: ${JSON.stringify(value)}\n`;
    }
    markdown += "---\n\n";
  }

  markdown += content;

  const filename = `${sanitizeFilename(title)}.md`;
  downloadFile(markdown, filename, "text/markdown");
}

/**
 * Export document content as plain text
 */
export function exportDocumentAsText(title: string, content: string) {
  const text = `${title}\n${"=".repeat(title.length)}\n\n${content}`;
  const filename = `${sanitizeFilename(title)}.txt`;
  downloadFile(text, filename, "text/plain");
}

/**
 * Export canvas data as JSON
 */
export function exportCanvasAsJson(
  title: string,
  canvasType: string,
  data: unknown
) {
  const exportData = {
    title,
    canvasType,
    exportedAt: new Date().toISOString(),
    data,
  };

  const json = JSON.stringify(exportData, null, 2);
  const filename = `${sanitizeFilename(title)}_${canvasType}.json`;
  downloadFile(json, filename, "application/json");
}

/**
 * Export canvas data as Markdown (formatted for human reading)
 */
export function exportCanvasAsMarkdown(
  title: string,
  canvasType: string,
  data: unknown
) {
  let markdown = `# ${title}\n\n`;
  markdown += `**Canvas Type:** ${canvasType}\n`;
  markdown += `**Exported:** ${new Date().toLocaleString()}\n\n`;
  markdown += "---\n\n";

  // Format data based on canvas type
  markdown += formatCanvasDataAsMarkdown(canvasType, data);

  const filename = `${sanitizeFilename(title)}_${canvasType}.md`;
  downloadFile(markdown, filename, "text/markdown");
}

/**
 * Format canvas data as markdown based on type
 */
function formatCanvasDataAsMarkdown(canvasType: string, data: unknown): string {
  if (!data || typeof data !== "object") {
    return "```json\n" + JSON.stringify(data, null, 2) + "\n```\n";
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const d = data as any;

  switch (canvasType) {
    case "scribe":
      return formatScribeCanvas(d);
    case "comparison":
      return formatComparisonCanvas(d);
    case "degree-planning":
      return formatDegreePlanningCanvas(d);
    case "intervention":
      return formatInterventionCanvas(d);
    case "gpa-recovery":
      return formatGPARecoveryCanvas(d);
    case "progress-audit":
      return formatProgressAuditCanvas(d);
    default:
      return "```json\n" + JSON.stringify(data, null, 2) + "\n```\n";
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function formatScribeCanvas(data: any): string {
  let md = "";

  if (data.summary) {
    md += `## Summary\n\n${data.summary}\n\n`;
  }

  if (data.participants?.length > 0) {
    md += `## Participants\n\n`;
    for (const p of data.participants) {
      md += `- **${p.name}** (${p.role})\n`;
    }
    md += "\n";
  }

  if (data.topics?.length > 0) {
    md += `## Topics Discussed\n\n`;
    for (const topic of data.topics) {
      md += `### ${topic.title}\n\n`;
      if (topic.notes) md += `${topic.notes}\n\n`;
      if (topic.decisions?.length > 0) {
        md += `**Decisions:**\n`;
        for (const decision of topic.decisions) {
          md += `- ${decision}\n`;
        }
        md += "\n";
      }
    }
  }

  if (data.actionItems?.length > 0) {
    md += `## Action Items\n\n`;
    for (const item of data.actionItems) {
      const status = item.completed ? "✓" : "○";
      md += `- [${status}] ${item.task}`;
      if (item.assignee) md += ` *(${item.assignee})*`;
      if (item.dueDate) md += ` - Due: ${item.dueDate}`;
      md += "\n";
    }
    md += "\n";
  }

  if (data.followUp) {
    md += `## Follow-up\n\n`;
    if (data.followUp.nextMeeting) {
      md += `**Next Meeting:** ${data.followUp.nextMeeting}\n`;
    }
    if (data.followUp.notes) {
      md += `${data.followUp.notes}\n`;
    }
  }

  return md;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function formatComparisonCanvas(data: any): string {
  let md = "";

  if (data.title) {
    md += `## ${data.title}\n\n`;
  }

  if (data.scenarios?.length > 0) {
    for (const scenario of data.scenarios) {
      md += `### ${scenario.name}\n\n`;
      if (scenario.description) md += `${scenario.description}\n\n`;

      if (scenario.metrics) {
        md += `| Metric | Value |\n|--------|-------|\n`;
        for (const [key, value] of Object.entries(scenario.metrics)) {
          md += `| ${key} | ${value} |\n`;
        }
        md += "\n";
      }

      if (scenario.pros?.length > 0) {
        md += `**Pros:**\n`;
        for (const pro of scenario.pros) {
          md += `- ✓ ${pro}\n`;
        }
        md += "\n";
      }

      if (scenario.cons?.length > 0) {
        md += `**Cons:**\n`;
        for (const con of scenario.cons) {
          md += `- ✗ ${con}\n`;
        }
        md += "\n";
      }
    }
  }

  if (data.recommendation) {
    md += `## Recommendation\n\n${data.recommendation}\n`;
  }

  return md;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function formatDegreePlanningCanvas(data: any): string {
  let md = "";

  if (data.studentName) {
    md += `## Student: ${data.studentName}\n\n`;
  }

  if (data.major) {
    md += `**Major:** ${data.major}\n`;
  }
  if (data.expectedGraduation) {
    md += `**Expected Graduation:** ${data.expectedGraduation}\n`;
  }
  md += "\n";

  if (data.semesters?.length > 0) {
    md += `## Semester Plan\n\n`;
    for (const semester of data.semesters) {
      md += `### ${semester.name}\n\n`;
      if (semester.courses?.length > 0) {
        md += `| Course | Credits | Status |\n|--------|---------|--------|\n`;
        for (const course of semester.courses) {
          md += `| ${course.code} - ${course.name} | ${course.credits} | ${course.status || "Planned"} |\n`;
        }
        md += "\n";
      }
    }
  }

  if (data.totalCredits) {
    md += `**Total Credits:** ${data.totalCredits}\n`;
  }

  return md;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function formatInterventionCanvas(data: any): string {
  let md = "";

  if (data.studentName) {
    md += `## Student: ${data.studentName}\n\n`;
  }

  if (data.riskLevel) {
    md += `**Risk Level:** ${data.riskLevel}\n\n`;
  }

  if (data.concerns?.length > 0) {
    md += `## Concerns\n\n`;
    for (const concern of data.concerns) {
      md += `- ${concern}\n`;
    }
    md += "\n";
  }

  if (data.interventions?.length > 0) {
    md += `## Interventions\n\n`;
    for (const intervention of data.interventions) {
      md += `### ${intervention.type}\n`;
      md += `**Status:** ${intervention.status}\n`;
      if (intervention.assignedTo) md += `**Assigned to:** ${intervention.assignedTo}\n`;
      if (intervention.notes) md += `\n${intervention.notes}\n`;
      md += "\n";
    }
  }

  if (data.touchpoints?.length > 0) {
    md += `## Touchpoints\n\n`;
    for (const tp of data.touchpoints) {
      md += `- **${tp.date}** - ${tp.type}: ${tp.notes}\n`;
    }
    md += "\n";
  }

  return md;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function formatGPARecoveryCanvas(data: any): string {
  let md = "";

  if (data.student?.name) {
    md += `## Student: ${data.student.name}\n\n`;
  }

  md += `**Current GPA:** ${data.currentGPA?.toFixed(2) || "N/A"}\n`;
  md += `**Target GPA:** ${data.targetGPA?.toFixed(2) || "N/A"}\n`;
  md += `**Credits Completed:** ${data.creditsCompleted || "N/A"}\n\n`;

  if (data.scenarios?.length > 0) {
    md += `## Recovery Scenarios\n\n`;
    for (const scenario of data.scenarios) {
      md += `### ${scenario.name}\n\n`;
      if (scenario.description) md += `${scenario.description}\n\n`;

      md += `| Metric | Value |\n|--------|-------|\n`;
      md += `| Projected GPA | ${scenario.projectedGPA?.toFixed(2) || "N/A"} |\n`;
      md += `| Required Credits | ${scenario.requiredCredits || "N/A"} |\n`;
      md += `| Timeframe | ${scenario.timeframe || "N/A"} |\n`;
      md += `| Feasibility | ${scenario.feasibility || "N/A"} |\n\n`;

      if (scenario.semesterPlan?.length > 0) {
        md += `**Semester Plan:**\n\n`;
        for (const semester of scenario.semesterPlan) {
          md += `- **${semester.term}:** ${semester.credits} credits, Target GPA: ${semester.targetGPA?.toFixed(1) || "N/A"}\n`;
        }
        md += "\n";
      }
    }
  }

  if (data.recommendations?.length > 0) {
    md += `## Recommendations\n\n`;
    for (const rec of data.recommendations) {
      md += `- ${rec}\n`;
    }
    md += "\n";
  }

  return md;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function formatProgressAuditCanvas(data: any): string {
  let md = "";

  if (data.student?.name) {
    md += `## Student: ${data.student.name}\n\n`;
  }

  md += `**Major:** ${data.major || "N/A"}\n`;
  md += `**Catalog Year:** ${data.catalogYear || "N/A"}\n`;
  md += `**Expected Graduation:** ${data.expectedGraduation || "N/A"}\n\n`;

  if (data.overallProgress) {
    const progress = data.overallProgress;
    md += `## Overall Progress\n\n`;
    md += `| Metric | Value |\n|--------|-------|\n`;
    md += `| Completed | ${progress.completed} |\n`;
    md += `| In Progress | ${progress.inProgress} |\n`;
    md += `| Remaining | ${progress.remaining} |\n`;
    md += `| Total Required | ${progress.totalRequired} |\n`;
    md += `| Percent Complete | ${progress.percentComplete}% |\n\n`;
  }

  if (data.categories?.length > 0) {
    md += `## Requirements by Category\n\n`;
    for (const category of data.categories) {
      md += `### ${category.name}\n\n`;
      md += `**Progress:** ${category.completed}/${category.required} credits`;
      if (category.inProgress > 0) {
        md += ` (${category.inProgress} in progress)`;
      }
      md += "\n\n";

      if (category.requirements?.length > 0) {
        md += `| Requirement | Credits | Status | Satisfied By |\n|-------------|---------|--------|-------------|\n`;
        for (const req of category.requirements) {
          const status = req.status === "completed" ? "✓" : req.status === "in_progress" ? "→" : req.status === "waived" ? "~" : "○";
          md += `| ${req.name} | ${req.credits} | ${status} ${req.status} | ${req.satisfiedBy || "-"} |\n`;
        }
        md += "\n";
      }
    }
  }

  if (data.milestones?.length > 0) {
    md += `## Milestones\n\n`;
    for (const milestone of data.milestones) {
      const status = milestone.status === "completed" ? "✓" : milestone.status === "overdue" ? "!" : milestone.status === "at_risk" ? "⚠" : "○";
      md += `- [${status}] **${milestone.name}**`;
      if (milestone.dueDate) md += ` (Due: ${milestone.dueDate})`;
      md += "\n";
    }
    md += "\n";
  }

  if (data.alerts?.length > 0) {
    md += `## Alerts\n\n`;
    for (const alert of data.alerts) {
      const icon = alert.type === "error" ? "🔴" : alert.type === "warning" ? "🟡" : "🔵";
      md += `- ${icon} ${alert.message}`;
      if (alert.actionRequired) md += `\n  - *Action Required:* ${alert.actionRequired}`;
      md += "\n";
    }
    md += "\n";
  }

  return md;
}

/**
 * Get canvas content as markdown string (for PDF export)
 */
export function getCanvasMarkdown(
  title: string,
  canvasType: string,
  data: unknown
): string {
  let markdown = `# ${title}\n\n`;
  markdown += `**Canvas Type:** ${canvasType}\n`;
  markdown += `**Exported:** ${new Date().toLocaleString()}\n\n`;
  markdown += "---\n\n";
  markdown += formatCanvasDataAsMarkdown(canvasType, data);
  return markdown;
}

/**
 * Copy content to clipboard
 */
export async function copyToClipboard(content: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(content);
    return true;
  } catch (error) {
    console.error("Failed to copy to clipboard:", error);
    return false;
  }
}

/**
 * PDF rendering configuration
 */
const PDF_CONFIG = {
  pageWidth: 210, // A4 width in mm
  pageHeight: 297, // A4 height in mm
  marginLeft: 20,
  marginRight: 20,
  marginTop: 25,
  marginBottom: 20,
  lineHeight: 1.4,
  fonts: {
    title: { size: 20, style: "bold" as const },
    h1: { size: 16, style: "bold" as const },
    h2: { size: 14, style: "bold" as const },
    h3: { size: 12, style: "bold" as const },
    body: { size: 11, style: "normal" as const },
    small: { size: 9, style: "normal" as const },
  },
};

/**
 * Parse markdown content into structured blocks
 */
interface TextBlock {
  type: "h1" | "h2" | "h3" | "paragraph" | "listItem" | "divider" | "table";
  content: string;
  indent?: number;
  tableData?: { headers: string[]; rows: string[][] };
}

/**
 * Parse markdown table into structured data
 */
function parseMarkdownTable(lines: string[]): { headers: string[]; rows: string[][] } | null {
  if (lines.length < 2) return null;

  const parseRow = (line: string): string[] => {
    return line
      .split("|")
      .map(cell => cell.trim())
      .filter((cell, i, arr) => i > 0 && i < arr.length - 1 || (i === 0 && cell) || (i === arr.length - 1 && cell));
  };

  const headers = parseRow(lines[0]);
  if (headers.length === 0) return null;

  // Check if second line is separator (|---|---|)
  const separator = lines[1];
  if (!separator.match(/^\|?[\s-:|]+\|?$/)) return null;

  const rows: string[][] = [];
  for (let i = 2; i < lines.length; i++) {
    const row = parseRow(lines[i]);
    if (row.length > 0) {
      rows.push(row);
    }
  }

  return { headers, rows };
}

function parseMarkdownToBlocks(markdown: string): TextBlock[] {
  const lines = markdown.split("\n");
  const blocks: TextBlock[] = [];
  let currentParagraph: string[] = [];
  let tableLines: string[] = [];
  let inTable = false;

  const flushParagraph = () => {
    if (currentParagraph.length > 0) {
      const text = currentParagraph.join(" ").trim();
      if (text) {
        blocks.push({ type: "paragraph", content: text });
      }
      currentParagraph = [];
    }
  };

  const flushTable = () => {
    if (tableLines.length >= 2) {
      const tableData = parseMarkdownTable(tableLines);
      if (tableData) {
        blocks.push({ type: "table", content: "", tableData });
      }
    }
    tableLines = [];
    inTable = false;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Check if this is a table row
    const isTableRow = trimmed.startsWith("|") || (trimmed.includes("|") && !trimmed.startsWith("#"));
    const isTableSeparator = trimmed.match(/^\|?[\s-:|]+\|?$/) && trimmed.includes("-");

    if (isTableRow || (inTable && isTableSeparator)) {
      if (!inTable) {
        flushParagraph();
        inTable = true;
      }
      tableLines.push(trimmed);
      continue;
    } else if (inTable) {
      flushTable();
    }

    // Empty line - flush paragraph
    if (!trimmed) {
      flushParagraph();
      continue;
    }

    // Headings
    if (trimmed.startsWith("### ")) {
      flushParagraph();
      blocks.push({ type: "h3", content: trimmed.slice(4) });
      continue;
    }
    if (trimmed.startsWith("## ")) {
      flushParagraph();
      blocks.push({ type: "h2", content: trimmed.slice(3) });
      continue;
    }
    if (trimmed.startsWith("# ")) {
      flushParagraph();
      blocks.push({ type: "h1", content: trimmed.slice(2) });
      continue;
    }

    // Divider
    if (trimmed === "---" || trimmed === "***" || trimmed === "___") {
      flushParagraph();
      blocks.push({ type: "divider", content: "" });
      continue;
    }

    // List items (numbered or bulleted)
    const numberedMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);
    const bulletMatch = trimmed.match(/^[-*]\s+(.+)$/);

    if (numberedMatch) {
      flushParagraph();
      blocks.push({
        type: "listItem",
        content: `${numberedMatch[1]}. ${numberedMatch[2]}`,
        indent: 1
      });
      continue;
    }

    if (bulletMatch) {
      flushParagraph();
      blocks.push({
        type: "listItem",
        content: `• ${bulletMatch[1]}`,
        indent: 1
      });
      continue;
    }

    // Regular text - add to current paragraph
    currentParagraph.push(trimmed);
  }

  flushParagraph();
  flushTable();
  return blocks;
}

/**
 * Clean markdown formatting from text (bold, italic, links, etc.)
 * Also converts emojis to text representations for PDF compatibility
 */
function cleanMarkdownFormatting(text: string): string {
  return text
    // Remove bold **text** or __text__
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    // Remove italic *text* or _text_
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/_(.+?)_/g, "$1")
    // Convert links [text](url) to text
    .replace(/\[(.+?)\]\(.+?\)/g, "$1")
    // Remove inline code `code`
    .replace(/`(.+?)`/g, "$1")
    // Convert common emojis to text (jsPDF doesn't support emojis well)
    .replace(/🔴|⛔|❌/g, "[CRITICAL]")
    .replace(/🟡|⚠️|⚡/g, "[WARNING]")
    .replace(/🟢|✅|✓/g, "[OK]")
    .replace(/🔵|ℹ️/g, "[INFO]")
    .replace(/📊|📈|📉/g, "[CHART]")
    .replace(/📅|🗓️/g, "[DATE]")
    .replace(/📧|✉️/g, "[EMAIL]")
    .replace(/📞|☎️/g, "[PHONE]")
    .replace(/👤|👨|👩/g, "[PERSON]")
    .replace(/⏰|🕐/g, "[TIME]")
    .replace(/💡/g, "[TIP]")
    .replace(/📝/g, "[NOTE]")
    .replace(/🎯/g, "[TARGET]")
    // Remove any remaining emojis (basic pattern)
    .replace(/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, "")
    // Clean up extra spaces
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Export document as PDF using text-based rendering
 */
export async function exportDocumentAsPDF(
  _element: HTMLElement, // Keep for API compatibility but not used
  title: string,
  content?: string // Optional: pass markdown content directly
): Promise<boolean> {
  try {
    // Get content from element if not provided
    let markdownContent = content;
    if (!markdownContent && _element) {
      // Try to get text content from the element
      markdownContent = _element.innerText || _element.textContent || "";
    }

    if (!markdownContent) {
      console.error("No content to export");
      return false;
    }

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const { pageWidth, pageHeight, marginLeft, marginRight, marginTop, marginBottom, fonts } = PDF_CONFIG;
    const contentWidth = pageWidth - marginLeft - marginRight;
    let currentY = marginTop;

    // Helper to check if we need a new page
    const checkPageBreak = (neededHeight: number): void => {
      if (currentY + neededHeight > pageHeight - marginBottom) {
        pdf.addPage();
        currentY = marginTop;
      }
    };

    // Helper to render text with word wrap
    const renderText = (
      text: string,
      fontSize: number,
      fontStyle: "normal" | "bold",
      indent: number = 0
    ): void => {
      pdf.setFontSize(fontSize);
      pdf.setFont("helvetica", fontStyle);

      const cleanText = cleanMarkdownFormatting(text);
      const effectiveWidth = contentWidth - indent;
      const lines = pdf.splitTextToSize(cleanText, effectiveWidth);
      const lineHeightMm = (fontSize * PDF_CONFIG.lineHeight) / 2.83; // Convert pt to mm

      for (const line of lines) {
        checkPageBreak(lineHeightMm);
        pdf.text(line, marginLeft + indent, currentY);
        currentY += lineHeightMm;
      }
    };

    // Render document title
    pdf.setFontSize(fonts.title.size);
    pdf.setFont("helvetica", fonts.title.style);
    pdf.text(title, marginLeft, currentY);
    currentY += 8;

    // Render generation date
    pdf.setFontSize(fonts.small.size);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(128, 128, 128);
    pdf.text(`Generated: ${new Date().toLocaleDateString()}`, marginLeft, currentY);
    pdf.setTextColor(0, 0, 0);
    currentY += 10;

    // Render divider after title
    pdf.setDrawColor(200, 200, 200);
    pdf.line(marginLeft, currentY, pageWidth - marginRight, currentY);
    currentY += 8;

    // Parse and render content blocks
    const blocks = parseMarkdownToBlocks(markdownContent);

    for (const block of blocks) {
      switch (block.type) {
        case "h1":
          currentY += 4; // Extra spacing before heading
          checkPageBreak(12);
          renderText(block.content, fonts.h1.size, fonts.h1.style);
          currentY += 2; // Extra spacing after heading
          break;

        case "h2":
          currentY += 3;
          checkPageBreak(10);
          renderText(block.content, fonts.h2.size, fonts.h2.style);
          currentY += 1;
          break;

        case "h3":
          currentY += 2;
          checkPageBreak(8);
          renderText(block.content, fonts.h3.size, fonts.h3.style);
          currentY += 1;
          break;

        case "paragraph":
          checkPageBreak(8);
          renderText(block.content, fonts.body.size, fonts.body.style);
          currentY += 3; // Paragraph spacing
          break;

        case "listItem":
          checkPageBreak(6);
          renderText(block.content, fonts.body.size, fonts.body.style, 5);
          currentY += 1;
          break;

        case "divider":
          currentY += 3;
          checkPageBreak(4);
          pdf.setDrawColor(200, 200, 200);
          pdf.line(marginLeft, currentY, pageWidth - marginRight, currentY);
          currentY += 5;
          break;

        case "table":
          if (block.tableData) {
            currentY += 6; // Spacing before table
            const { headers, rows } = block.tableData;
            const colCount = headers.length;
            const colWidth = contentWidth / colCount;
            const cellPadding = 2;
            const rowHeight = 8; // Slightly taller rows

            // Check if table fits on current page (at least header + 1 row)
            checkPageBreak(rowHeight * 2 + 4);

            // Draw table header
            pdf.setFillColor(240, 240, 240);
            pdf.rect(marginLeft, currentY, contentWidth, rowHeight, "F");
            pdf.setDrawColor(180, 180, 180);
            pdf.rect(marginLeft, currentY, contentWidth, rowHeight, "S");

            pdf.setFontSize(9);
            pdf.setFont("helvetica", "bold");
            headers.forEach((header, i) => {
              const cellX = marginLeft + i * colWidth + cellPadding;
              const text = cleanMarkdownFormatting(header);
              const truncated = text.length > 20 ? text.slice(0, 18) + "..." : text;
              pdf.text(truncated, cellX, currentY + 5.5); // Vertically centered
              // Draw vertical lines
              if (i > 0) {
                pdf.line(marginLeft + i * colWidth, currentY, marginLeft + i * colWidth, currentY + rowHeight);
              }
            });
            currentY += rowHeight;

            // Draw table rows
            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(9);
            for (const row of rows) {
              checkPageBreak(rowHeight);

              pdf.setDrawColor(200, 200, 200);
              pdf.rect(marginLeft, currentY, contentWidth, rowHeight, "S");

              row.forEach((cell, i) => {
                const cellX = marginLeft + i * colWidth + cellPadding;
                const text = cleanMarkdownFormatting(cell);
                const truncated = text.length > 25 ? text.slice(0, 23) + "..." : text;
                pdf.text(truncated, cellX, currentY + 5.5); // Vertically centered
                // Draw vertical lines
                if (i > 0) {
                  pdf.line(marginLeft + i * colWidth, currentY, marginLeft + i * colWidth, currentY + rowHeight);
                }
              });
              currentY += rowHeight;
            }
            currentY += 8; // Spacing after table
          }
          break;
      }
    }

    // Download the PDF
    const filename = `${sanitizeFilename(title)}.pdf`;
    pdf.save(filename);

    return true;
  } catch (error) {
    console.error("Failed to generate PDF:", error);
    return false;
  }
}
