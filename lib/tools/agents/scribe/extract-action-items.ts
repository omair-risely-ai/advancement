import { tool } from "ai";
import { z } from "zod";
import type { ActionItem } from "../../types";

/**
 * Extracts action items from meeting notes or transcript text
 * Uses pattern matching to identify commitments, tasks, and deadlines
 */
export async function extractActionItems(meeting_text: string): Promise<ActionItem[]> {
  try {
    const actionItems: ActionItem[] = [];

    // Convert to lowercase for pattern matching
    const text = meeting_text.toLowerCase();
    const lines = meeting_text.split('\n');

    // Action verb patterns that indicate tasks
    const actionVerbs = [
      'schedule', 'register', 'submit', 'complete', 'attend', 'meet with',
      'contact', 'apply', 'research', 'create', 'update', 'send', 'review',
      'prepare', 'join', 'visit', 'talk to', 'discuss with', 'follow up',
      'sign up', 'enroll', 'drop', 'add', 'withdraw', 'order', 'pay'
    ];

    // Priority indicators
    const highPriorityWords = ['urgent', 'immediately', 'asap', 'critical', 'important', 'must'];
    const lowPriorityWords = ['when you can', 'eventually', 'optionally', 'if possible'];

    // Assignee indicators
    const studentIndicators = ['you should', 'you need to', 'you will', 'student will', 'make sure you'];
    const advisorIndicators = ['i will', 'i\'ll', 'i need to', 'advisor will', 'let me'];

    // Date patterns (simple)
    const datePattern = /\d{4}-\d{2}-\d{2}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* \d{1,2}/i;

    lines.forEach(line => {
      const lowerLine = line.toLowerCase();

      // Check if line contains an action verb
      const hasActionVerb = actionVerbs.some(verb => lowerLine.includes(verb));

      if (hasActionVerb) {
        // Determine assignee
        let assignee: 'student' | 'advisor' | 'other' = 'student';
        if (advisorIndicators.some(indicator => lowerLine.includes(indicator))) {
          assignee = 'advisor';
        } else if (!studentIndicators.some(indicator => lowerLine.includes(indicator)) &&
                   !lowerLine.includes('you')) {
          assignee = 'other';
        }

        // Determine priority
        let priority: 'high' | 'medium' | 'low' = 'medium';
        if (highPriorityWords.some(word => lowerLine.includes(word))) {
          priority = 'high';
        } else if (lowPriorityWords.some(word => lowerLine.includes(word))) {
          priority = 'low';
        }

        // Extract due date if present
        const dateMatch = line.match(datePattern);
        const due_date = dateMatch ? normalizeDateString(dateMatch[0]) : undefined;

        // Clean up the line to get just the action item
        let item = line
          .replace(/^[-*•]\s*/, '') // Remove bullet points
          .replace(/^(student|advisor|you|i) (will|should|need to|must)\s*/i, '') // Remove subject/modal
          .trim();

        // Remove quotes if present
        item = item.replace(/^["']|["']$/g, '');

        // Only add if item is substantial (more than just the action verb)
        if (item.length > 10 && !item.toLowerCase().startsWith('advisor:') && !item.toLowerCase().startsWith('student:')) {
          actionItems.push({
            item,
            assignee,
            due_date,
            priority,
          });
        }
      }
    });

    // Also check for explicit TODO or ACTION items
    const todoPattern = /(?:todo|action item|task):\s*(.+)/gi;
    let match;
    while ((match = todoPattern.exec(meeting_text)) !== null) {
      const item = match[1].trim();
      if (item.length > 5) {
        actionItems.push({
          item,
          assignee: 'student', // Default to student
          priority: 'medium',
        });
      }
    }

    return actionItems;
  } catch (error) {
    console.error("Error extracting action items:", error);
    return [];
  }
}

/**
 * Helper to normalize date strings
 */
function normalizeDateString(dateStr: string): string {
  // If already in YYYY-MM-DD format, return as is
  if (/\d{4}-\d{2}-\d{2}/.test(dateStr)) {
    return dateStr;
  }

  // Try to parse month day format (e.g., "Nov 25")
  const monthMap: { [key: string]: string } = {
    jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
    jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12'
  };

  const monthMatch = dateStr.match(/([a-z]+)\w*\s+(\d{1,2})/i);
  if (monthMatch) {
    const month = monthMap[monthMatch[1].toLowerCase().substring(0, 3)];
    const day = monthMatch[2].padStart(2, '0');
    const year = new Date().getFullYear(); // Assume current year
    return `${year}-${month}-${day}`;
  }

  return dateStr;
}

/**
 * AI SDK Tool Definition
 */
export const extractActionItemsTool = tool({
  description: `Extracts action items from meeting notes or transcript text.
  Analyzes text to identify:
  - Tasks and commitments
  - Who is responsible (student, advisor, other)
  - Priority levels based on keywords
  - Due dates when mentioned

  Use this to automatically parse meeting transcripts or notes and create
  structured action items for follow-up.`,
  inputSchema: z.object({
    meeting_text: z.string().describe(`The meeting notes or transcript text to analyze.
    Can include full conversation transcripts, bullet-pointed notes, or summary text.
    The tool will identify action verbs and commitment language to extract tasks.`),
  }),
  execute: async ({ meeting_text }) => {
    const actionItems = await extractActionItems(meeting_text);

    if (actionItems.length === 0) {
      return {
        success: true,
        count: 0,
        message: "No action items found in the provided text.",
        action_items: [],
      };
    }

    // Summarize by assignee
    const byAssignee = {
      student: actionItems.filter(a => a.assignee === 'student').length,
      advisor: actionItems.filter(a => a.assignee === 'advisor').length,
      other: actionItems.filter(a => a.assignee === 'other').length,
    };

    // Summarize by priority
    const byPriority = {
      high: actionItems.filter(a => a.priority === 'high').length,
      medium: actionItems.filter(a => a.priority === 'medium').length,
      low: actionItems.filter(a => a.priority === 'low').length,
    };

    return {
      success: true,
      count: actionItems.length,
      message: `Extracted ${actionItems.length} action items from meeting text.`,
      action_items: actionItems,
      summary: {
        by_assignee: byAssignee,
        by_priority: byPriority,
        items_with_dates: actionItems.filter(a => a.due_date).length,
      },
    };
  },
});
