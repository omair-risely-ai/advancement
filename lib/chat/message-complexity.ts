import type { MessageComplexityResult } from '@/lib/types';

/**
 * Message part type (simplified for detection)
 */
interface MessagePart {
  type: string;
  [key: string]: unknown;
}

/**
 * Check if a message part is a tool part
 */
function isToolPart(part: MessagePart): boolean {
  return part.type.startsWith('tool-');
}

/**
 * Analyze message parts to determine display complexity
 *
 * Decision logic:
 * - Simple reasoning (1 block, no tools) → Reasoning component
 * - Single tool call → ToolCardRenderer
 * - Complex (2+ tools OR reasoning+tools OR 2+ reasoning) → ChainOfThought
 */
export function analyzeMessageComplexity(parts: MessagePart[]): MessageComplexityResult {
  const reasoningParts = parts.filter(p => p.type === 'reasoning');
  const toolParts = parts.filter(p => isToolPart(p));

  const hasReasoning = reasoningParts.length > 0;
  const toolCount = toolParts.length;
  const reasoningPartCount = reasoningParts.length;

  // Determine if ChainOfThought should be used
  // Use ChainOfThought when:
  // 1. Multiple tool calls (2+)
  // 2. Reasoning AND tools combined
  // 3. Multiple reasoning segments (2+)
  const shouldUseChainOfThought =
    toolCount >= 2 ||
    (hasReasoning && toolCount >= 1) ||
    reasoningPartCount >= 2;

  return {
    shouldUseChainOfThought,
    hasReasoning,
    toolCount,
    reasoningPartCount,
  };
}

/**
 * Check if any message in the list has complex content
 * Useful for determining if ChainOfThought view should be available
 */
export function hasComplexContent(messages: Array<{ parts: MessagePart[] }>): boolean {
  return messages.some(msg => {
    const complexity = analyzeMessageComplexity(msg.parts);
    return complexity.shouldUseChainOfThought;
  });
}
