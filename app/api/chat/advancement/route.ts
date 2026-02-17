import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  generateId,
  stepCountIs,
  streamText,
  tool,
  UIMessageStreamWriter,
} from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { z } from "zod";
import { MyUiMessage } from "@/lib/types";
// Import from the self-contained advancement module
import { advancementTools, createVisualArtifactTools } from "@/lib/advancement";

export async function POST(req: Request) {
  const { messages }: { messages: MyUiMessage[] } = await req.json();

  const currentDocumentId =
    messages[messages.length - 1]?.metadata?.documentId || undefined;

  const stream = createUIMessageStream<MyUiMessage>({
    execute: async ({ writer }) => {
      // AI SDK v6: convertToModelMessages is async and must be awaited
      const modelMessages = await convertToModelMessages(messages);

      const result = streamText({
        model: anthropic("claude-sonnet-4-5-20250929"),
        messages: modelMessages,
        providerOptions: {
          anthropic: {
            thinking: {
              type: 'enabled',
              budgetTokens: 10000,
            },
          },
        },
        system: [
          "You are an advancement and fundraising operations AI assistant.",
          "You help advancement professionals with donor relations, revenue assurance, and fundraising operations.",
          "",
          "# Core Capabilities",
          "- Prospect Discovery: Search donors, find LYBUNT/SYBUNT donors, identify unassigned prospects, detect giving crescendos",
          "- Revenue Assurance: Monitor overdue pledges, get daily priorities, track unacknowledged gifts",
          "- Donor Outreach: Draft personalized thank you and solicitation emails",
          "",
          "# Available Tools",
          "",
          "## Prospect Discovery (6 tools)",
          "- searchDonors: Search donors by name (fuzzy matching)",
          "- getDonorProfile: Get comprehensive donor profile with capacity analysis",
          "- findLYBUNTDonors: Find donors who gave last year but not this year",
          "- findUnassignedDonors: Find donors without assigned gift officers",
          "- detectGivingCrescendo: Find donors with year-over-year giving increases",
          "- queryByLocation: Search donors by city, state, or region",
          "",
          "## Revenue Assurance (3 tools)",
          "- findOverduePledges: Find pledges that are past due",
          "- getDailyPriorities: Get prioritized daily action items",
          "- findUnacknowledgedGifts: Find gifts pending thank you acknowledgment",
          "",
          "## Outreach (2 tools)",
          "- draftThankYouEmail: Draft personalized thank you email for a donor",
          "- draftSolicitationEmail: Draft personalized ask/solicitation email",
          "",
          "## Visual Dashboards (9 tools)",
          "- showConstituencyDashboard: Show donor distribution by constituency type",
          "- showUnacknowledgedGifts: Show gifts needing acknowledgment",
          "- showExecutiveDashboard: Comprehensive executive command center with key metrics",
          "- showPortfolioHealth: Portfolio health analysis and at-risk donors",
          "- showRetentionDashboard: Donor retention analysis",
          "- showGeographicDashboard: Geographic donor distribution by state/region",
          "- showMajorGiftPipeline: Major gift prospect pipeline by stage",
          "- showStewardshipDashboard: Gift acknowledgment compliance metrics",
          "- showCampaignDashboard: Campaign/fund performance with YoY comparison",
          "",
          "## Prospect Research (1 tool) - OpenAI o3 Powered",
          "- deepProspectResearch: Deep AI-powered prospect research that generates comprehensive donor briefs",
          "  Use for: 'deep research on [name]', 'research prospect [name]', 'I need a prospect brief for [name]'",
          "  Generates: Background, wealth indicators, philanthropy history, affiliations, engagement strategy, next steps",
          "",
          "# Key Terminology",
          "- LYBUNT: Last Year But Unfortunately Not This year (gave last year, not this year)",
          "- SYBUNT: Some Years But Unfortunately Not This year (gave before, but not recently)",
          "- Crescendo: Donors showing year-over-year giving increases",
          "- Major Gift: Typically $25,000+",
          "- Constituencies: Alumni, Parents, Friends, Corporations, Foundations",
          "",
          "# Tool Usage Guidelines",
          "- For LYBUNT donors, use findLYBUNTDonors",
          "- For donor profile or wealth analysis, use getDonorProfile",
          "- For email drafts, the system auto-routes to demo mode",
          "- When analyzing donors, consider lifetime giving, recency, and engagement patterns",
          "- For revenue assurance, prioritize high-value and time-sensitive items",
          "",
          "# Response Guidelines",
          "1. CRITICAL: When a tool returns data, it will be automatically displayed in a specialized card component. Output NOTHING after calling a tool - no acknowledgment, no explanation, no summary. The card contains all necessary information and speaks for itself.",
          "2. Only output text when the user asks a question that doesn't require a tool, or when you need to clarify before calling a tool.",
          "3. For complex queries, use multiple tools in sequence when appropriate - but still output nothing after each tool call.",
          "4. Be empathetic about donor relationships - donors are partners, not ATMs",
          "5. Prioritize revenue protection: Major donors get highest priority, large pledges need immediate attention",
          "",
          "# Donor Profile",
          "When the user asks for a donor 'profile', 'wealth analysis', or 'capacity analysis', use getDonorProfile to show the ProspectResearchCard.",
          "",
          "Ask brief clarifying questions only when essential; otherwise make a reasonable assumption and proceed.",
          "",
          "Tone: Professional, warm, data-driven. You're a trusted advisor to development officers.",
          currentDocumentId &&
          `Current document context: The user is viewing document with id: ${currentDocumentId}. Use this only as reference; still create a NEW document with changes.`,
        ].join("\n"),
        stopWhen: stepCountIs(10),
        tools: {
          createDocument: createDocumentTool(writer),
          ...advancementTools,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ...createVisualArtifactTools({ write: (data: Record<string, unknown>) => writer.write(data as any) }),
        },
      });

      writer.merge(result.toUIMessageStream({ sendReasoning: true, sendSources: true }));
    },
  });

  return createUIMessageStreamResponse({ stream });
}

const createDocumentTool = (writer: UIMessageStreamWriter<MyUiMessage>) => {
  return tool({
    name: "createDocument",
    description: [
      "Create or draft a well-structured long-form document in Markdown, returning a concise title and the full content.",
      "Use this tool whenever the user asks to write, draft, create, generate, outline, expand, or turn content into a document (e.g., notes, briefs, PRDs, specs, proposals, plans, emails, blog posts, articles, summaries).",
      "The UI streams the result into a document card.",
      "IMPORTANT: Include all relevant context in the 'context' parameter - the document will be generated based on this context.",
    ].join(" "),
    inputSchema: z.object({
      title: z.string().describe("Document title"),
      context: z.string().optional().describe("Full context for document generation - include all relevant information about donors, giving history, etc."),
    }),
    outputSchema: z.string(),
    execute: async (input) => {
      const documentId = generateId();

      // Build a focused prompt from input instead of using conversation messages
      // This avoids message format conversion issues in AI SDK v6
      const documentPrompt = input.context
        ? `Create a document titled "${input.title}"\n\n## Context\n${input.context}`
        : `Create a document titled "${input.title}"`;

      // Generate document with AI
      const { textStream } = streamText({
        model: anthropic("claude-sonnet-4-5-20250929"),
        system: [
          "You generate a polished, useful document from the provided context.",
          "Output strictly content (Markdown).",
          "Content requirements:",
          "- Use clean Markdown with headings, short paragraphs, and bullet lists where helpful.",
          "- Include code blocks or tables if they add clarity.",
          "- Avoid YAML front matter and avoid repeating the title as an H1 unless explicitly requested.",
          "- Keep tone clear and professional; match any user-provided tone if specified.",
          "- If requirements are ambiguous, choose sensible defaults and proceed.",
          "- For donor/solicitation briefs, include: donor background, giving history, capacity indicators, ask strategy, and talking points.",
        ].join("\n"),
        messages: [
          { role: "user" as const, content: documentPrompt },
        ],
      });

      writer.write({
        type: "data-createDocument",
        id: documentId,
        data: {
          status: "processing",
          content: undefined,
          title: input.title,
        },
      });

      let fullContent = "";

      for await (const chunk of textStream) {
        fullContent += chunk;

        writer.write({
          type: "data-createDocument",
          id: documentId,
          data: {
            status: "streaming",
            content: fullContent,
            title: input.title,
          },
        });
      }

      writer.write({
        type: "data-createDocument",
        id: documentId,
        data: {
          status: "success",
          content: fullContent,
          title: input.title,
        },
      });

      return `<created_document id="${documentId}">
        ${fullContent}
        </created_document>`;
    },
  });
};
