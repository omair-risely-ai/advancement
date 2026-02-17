"use client";

import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  pdf,
} from "@react-pdf/renderer";

// Styles matching the Response/Streamdown component
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: "Helvetica",
    fontSize: 11,
    lineHeight: 1.6,
    color: "#1a1a1a",
  },
  header: {
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
  },
  title: {
    fontSize: 24,
    fontFamily: "Helvetica-Bold",
    marginBottom: 6,
    color: "#111111",
  },
  subtitle: {
    fontSize: 10,
    color: "#666666",
  },
  h1: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    marginTop: 20,
    marginBottom: 10,
    color: "#111111",
  },
  h2: {
    fontSize: 15,
    fontFamily: "Helvetica-Bold",
    marginTop: 16,
    marginBottom: 8,
    color: "#222222",
  },
  h3: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    marginTop: 12,
    marginBottom: 6,
    color: "#333333",
  },
  paragraph: {
    marginBottom: 10,
    textAlign: "justify" as const,
  },
  listItem: {
    flexDirection: "row",
    marginBottom: 4,
    paddingLeft: 10,
  },
  listBullet: {
    width: 15,
    fontSize: 11,
  },
  listContent: {
    flex: 1,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
    marginVertical: 12,
  },
  // Table styles
  table: {
    marginVertical: 12,
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 4,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#d1d5db",
  },
  tableRowLast: {
    flexDirection: "row",
  },
  tableHeader: {
    backgroundColor: "#f3f4f6",
  },
  tableCell: {
    flex: 1,
    padding: 8,
    fontSize: 9,
  },
  tableCellHeader: {
    flex: 1,
    padding: 8,
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
  },
  tableCellBorder: {
    borderLeftWidth: 1,
    borderLeftColor: "#d1d5db",
  },
  // Status badges
  badge: {
    fontSize: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 4,
  },
  badgeCritical: {
    backgroundColor: "#fef2f2",
    color: "#dc2626",
  },
  badgeWarning: {
    backgroundColor: "#fffbeb",
    color: "#d97706",
  },
  badgeSuccess: {
    backgroundColor: "#f0fdf4",
    color: "#16a34a",
  },
  badgeInfo: {
    backgroundColor: "#eff6ff",
    color: "#2563eb",
  },
  // Bold text
  bold: {
    fontFamily: "Helvetica-Bold",
  },
  // Italic text
  italic: {
    fontFamily: "Helvetica-Oblique",
  },
});

// Parse markdown content into blocks
interface ContentBlock {
  type: "h1" | "h2" | "h3" | "paragraph" | "listItem" | "divider" | "table";
  content: string;
  tableData?: { headers: string[]; rows: string[][] };
}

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

function parseMarkdown(content: string): ContentBlock[] {
  const lines = content.split("\n");
  const blocks: ContentBlock[] = [];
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

  for (const line of lines) {
    const trimmed = line.trim();

    // Check for table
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

    if (!trimmed) {
      flushParagraph();
      continue;
    }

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

    if (trimmed === "---" || trimmed === "***" || trimmed === "___") {
      flushParagraph();
      blocks.push({ type: "divider", content: "" });
      continue;
    }

    const numberedMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);
    const bulletMatch = trimmed.match(/^[-*]\s+(.+)$/);

    if (numberedMatch) {
      flushParagraph();
      blocks.push({ type: "listItem", content: `${numberedMatch[1]}. ${numberedMatch[2]}` });
      continue;
    }

    if (bulletMatch) {
      flushParagraph();
      blocks.push({ type: "listItem", content: bulletMatch[1] });
      continue;
    }

    currentParagraph.push(trimmed);
  }

  flushParagraph();
  flushTable();
  return blocks;
}

// Clean and format text (handle bold, italic, links, emojis)
function formatText(text: string): React.ReactNode[] {
  // First clean emojis
  const cleaned = text
    .replace(/🔴|⛔|❌/g, "[!]")
    .replace(/🟡|⚠️|⚡/g, "[!]")
    .replace(/🟢|✅|✓/g, "[OK]")
    .replace(/🔵|ℹ️/g, "[i]")
    .replace(/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, "");

  // Split by bold markers
  const parts: React.ReactNode[] = [];
  const boldRegex = /\*\*(.+?)\*\*/g;
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = boldRegex.exec(cleaned)) !== null) {
    if (match.index > lastIndex) {
      parts.push(cleaned.slice(lastIndex, match.index));
    }
    parts.push(
      <Text key={key++} style={styles.bold}>
        {match[1]}
      </Text>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < cleaned.length) {
    parts.push(cleaned.slice(lastIndex));
  }

  // Clean remaining markdown
  return parts.map((part, i) => {
    if (typeof part === "string") {
      return part
        .replace(/\[(.+?)\]\(.+?\)/g, "$1") // Remove links but keep text
        .replace(/__(.+?)__/g, "$1")
        .replace(/_(.+?)_/g, "$1")
        .replace(/`(.+?)`/g, "$1");
    }
    return part;
  });
}

// Table component
function PDFTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <View style={styles.table}>
      {/* Header row */}
      <View style={[styles.tableRow, styles.tableHeader]}>
        {headers.map((header, i) => (
          <Text
            key={i}
            style={[
              styles.tableCellHeader,
              i > 0 ? styles.tableCellBorder : {},
            ]}
          >
            {formatText(header)}
          </Text>
        ))}
      </View>
      {/* Data rows */}
      {rows.map((row, rowIndex) => (
        <View
          key={rowIndex}
          style={rowIndex === rows.length - 1 ? styles.tableRowLast : styles.tableRow}
        >
          {row.map((cell, cellIndex) => (
            <Text
              key={cellIndex}
              style={[
                styles.tableCell,
                cellIndex > 0 ? styles.tableCellBorder : {},
              ]}
            >
              {formatText(cell)}
            </Text>
          ))}
        </View>
      ))}
    </View>
  );
}

// Main PDF Document component
interface PDFDocumentProps {
  title: string;
  content: string;
}

export function PDFDocumentComponent({ title, content }: PDFDocumentProps) {
  const blocks = parseMarkdown(content);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>
            Generated: {new Date().toLocaleDateString()}
          </Text>
        </View>

        {/* Content */}
        {blocks.map((block, index) => {
          switch (block.type) {
            case "h1":
              return (
                <Text key={index} style={styles.h1}>
                  {formatText(block.content)}
                </Text>
              );
            case "h2":
              return (
                <Text key={index} style={styles.h2}>
                  {formatText(block.content)}
                </Text>
              );
            case "h3":
              return (
                <Text key={index} style={styles.h3}>
                  {formatText(block.content)}
                </Text>
              );
            case "paragraph":
              return (
                <Text key={index} style={styles.paragraph}>
                  {formatText(block.content)}
                </Text>
              );
            case "listItem":
              return (
                <View key={index} style={styles.listItem}>
                  <Text style={styles.listBullet}>•</Text>
                  <Text style={styles.listContent}>
                    {formatText(block.content)}
                  </Text>
                </View>
              );
            case "divider":
              return <View key={index} style={styles.divider} />;
            case "table":
              if (block.tableData) {
                return (
                  <PDFTable
                    key={index}
                    headers={block.tableData.headers}
                    rows={block.tableData.rows}
                  />
                );
              }
              return null;
            default:
              return null;
          }
        })}
      </Page>
    </Document>
  );
}

// Generate PDF blob
export async function generatePDFBlob(
  title: string,
  content: string
): Promise<Blob> {
  const doc = <PDFDocumentComponent title={title} content={content} />;
  const blob = await pdf(doc).toBlob();
  return blob;
}

// Download PDF
export async function downloadPDF(title: string, content: string): Promise<boolean> {
  try {
    const blob = await generatePDFBlob(title, content);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${title.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return true;
  } catch (error) {
    console.error("Failed to generate PDF:", error);
    return false;
  }
}
