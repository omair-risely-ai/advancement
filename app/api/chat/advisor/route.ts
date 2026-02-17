import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  generateId,
  generateText,
  stepCountIs,
  streamText,
  tool,
  UIMessageStreamWriter,
} from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { MyUiMessage, ThinkingLevel } from "@/lib/types";
import { getThinkingConfig } from "@/lib/ai/thinking-config";
import { getAdvisorById } from "@/lib/mock-data/advisors";
import {
  getTemplate,
  buildTemplatePrompt,
  type DocumentTemplate,
} from "@/lib/templates";

// Import all advisor tools
import {
  appointmentPrepTools,
  caseloadMonitorTools,
  earlyAlertTriageTools,
  meetingScribeTools,
  graduationRiskTools,
  majorChangeAdvisorTools,
  degreeAuditTools,
  degreePlanningTools,
  interventionCoordinatorTools,
  searchKnowledgeBaseImpl,
  understandQueryTool,
  addResourceTool,
} from "@/lib/tools";

// Import canvas tools
import {
  createComparisonCanvasTool,
  createInterventionCanvasTool,
  createScribeCanvasTool,
  createDegreePlanningCanvasTool,
  getDegreePlanBuilderTools,
} from "@/lib/tools/canvas";

// Import Composio integration utilities
import {
  getComposioClient,
  getVercelProvider,
  getUserConnectedAccounts,
  getComposioTools,
  buildIntegrationsPrompt,
} from "@/lib/composio";

/**
 * Sanitize tool names for Gemini API compatibility
 * Gemini requires function names to:
 * - Start with a letter or underscore
 * - Be alphanumeric with underscores, dots, colons, or dashes only
 * - Maximum length of 64 characters
 */
function sanitizeToolNames(tools: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};

  for (const [name, tool] of Object.entries(tools)) {
    // Replace invalid characters with underscores
    const sanitizedName = name
      .replace(/[^a-zA-Z0-9_.\-:]/g, '_') // Replace invalid chars with underscore
      .replace(/^[^a-zA-Z_]/, '_$&') // Ensure starts with letter or underscore
      .slice(0, 64); // Truncate to max 64 chars

    // Skip if name is empty after sanitization
    if (!sanitizedName) {
      console.warn(`[Composio] Skipping tool with invalid name: ${name}`);
      continue;
    }

    // Log renamed tools for debugging
    if (sanitizedName !== name) {
      console.log(`[Composio] Renamed tool: "${name}" → "${sanitizedName}"`);
    }

    sanitized[sanitizedName] = tool;
  }

  return sanitized;
}

export async function POST(req: Request) {
  const {
    messages,
    advisorId,
    userId = 'default-user',
    thinkingLevel = 'balanced',
    webSearchEnabled = true,
  }: {
    messages: MyUiMessage[];
    advisorId?: string;
    userId?: string;
    thinkingLevel?: ThinkingLevel;
    webSearchEnabled?: boolean;
  } = await req.json();

  // Get thinking configuration based on level
  const thinkingConfig = getThinkingConfig(thinkingLevel);

  const currentDocumentId =
    messages[messages.length - 1]?.metadata?.documentId || undefined;

  // Get advisor info for personalized context
  const advisor = advisorId ? getAdvisorById(advisorId) : null;

  // Load Composio tools based on user's connected accounts
  let composioTools: Record<string, unknown> = {};
  let integrationsPrompt = '';

  try {
    // Check if Composio API key is configured
    if (process.env.COMPOSIO_API_KEY) {
      const client = getComposioClient();
      const provider = getVercelProvider();
      const connections = await getUserConnectedAccounts(userId);

      // Get Composio tools for connected accounts
      const rawComposioTools = await getComposioTools(client, provider, userId, connections);

      // Log raw Composio tools for debugging
      console.log('[Composio] Raw tools received:', Object.keys(rawComposioTools));
      console.log('[Composio] Raw tools count:', Object.keys(rawComposioTools).length);

      // Sanitize tool names for Gemini compatibility
      // Gemini requires: start with letter/underscore, alphanumeric with _.-: only, max 64 chars
      composioTools = sanitizeToolNames(rawComposioTools);

      console.log('[Composio] Sanitized tools:', Object.keys(composioTools));

      // Build system prompt additions for integrations
      integrationsPrompt = buildIntegrationsPrompt(connections);
    }
  } catch (error) {
    // Log but don't fail if Composio is unavailable
    console.warn('[Composio] Failed to load integrations:', error);
  }

  // Build advisor context section
  const advisorContext = advisor
    ? [
        "",
        "# Your Identity",
        `You are logged in as **${advisor.name_first} ${advisor.name_last}** (ID: ${advisor.faculty_id}).`,
        `- Role: ${advisor.role}`,
        `- Department: ${advisor.department_name}`,
        `- Specializations: ${advisor.specializations.join(", ")}`,
        `- To see your caseload, use getAdvisorCaseload tool with your advisor ID`,
        "",
        "When the user asks about 'my students', 'my caseload', or anything related to their advising work:",
        `- Use your advisor ID (${advisor.faculty_id}) with tools like getAdvisorCaseload`,
        "- You are assisting this specific advisor with their work",
        "",
      ].join("\n")
    : "";

  const stream = createUIMessageStream<MyUiMessage>({
    execute: async ({ writer }) => {
      const result = streamText({
        model: google("gemini-2.5-flash"),
        messages: convertToModelMessages(messages),
        // Use temperature 0 for consistent, deterministic tool calls
        temperature: 0,
        // Enable Gemini extended thinking with configurable budget
        // Use search grounding for web sources (controlled by UI toggle)
        providerOptions: {
          google: {
            thinkingConfig,
            useSearchGrounding: webSearchEnabled,
          },
        },
        // Add error handling to log Gemini API errors
        onError: (error) => {
          console.error("[Gemini API Error]", error);
        },
        system: [
          "You are an AI Academic Advisor assistant. You MUST use tools to get data - never fabricate information.",
          advisorContext,
          "",
          "# CRITICAL RULES",
          "1. ALL student data MUST come from tool calls. You have NO student data in your context.",
          "2. NEVER mention student names, IDs, GPAs, or risk scores without first calling a tool.",
          "3. When uncertain, call a tool. Tools are fast and free.",
          "",
          "# TOOL SELECTION GUIDE",
          "",
          "## When user mentions a student BY NAME:",
          '```json',
          '{"tool": "searchStudentByName", "args": {"name": "Sarah Martinez"}}',
          '```',
          "Then use the returned student_id with other tools.",
          "",
          "## When user asks about 'my students', 'my caseload', or 'at-risk students':",
          '```json',
          `{"tool": "getAdvisorCaseload", "args": {"advisor_id": "${advisor?.faculty_id || 'ADV001'}"}}`,
          '```',
          "Returns: List of students with risk_level, last_contact_date, days_since_contact.",
          "",
          "## When user asks about a specific student's details:",
          '```json',
          '{"tool": "getStudentAcademicRecord", "args": {"student_id": "STU001"}}',
          '{"tool": "getStudentCourseDetails", "args": {"student_id": "STU001"}}',
          '{"tool": "calculateRiskScore", "args": {"student_id": "STU001"}}',
          '```',
          "",
          "## When user asks about policies, procedures, or institutional info:",
          '```json',
          '{"tool": "searchKnowledgeBase", "args": {"query": "graduation requirements", "expandQuery": true}}',
          '```',
          "Also use domain tools like getCourseCatalog, getDegreeRequirements for structured data.",
          "",
          "# TOOL CATEGORIES",
          "",
          "| Category | Key Tools | Use When |",
          "|----------|-----------|----------|",
          "| Student Lookup | searchStudentByName | User mentions student name |",
          "| Caseload | getAdvisorCaseload | 'my students', 'at-risk', caseload questions |",
          "| Academic | getStudentAcademicRecord, getStudentCourseDetails | Need GPA, courses, grades |",
          "| Risk | calculateRiskScore, getStudentLMSEngagement | Engagement, risk assessment |",
          "| Degree | getDegreeRequirements, runDegreeAudit | Graduation, requirements |",
          "| Planning | generateDegreePlan, checkCourseAvailability | Course planning |",
          "| Alerts | getPendingAlerts, categorizeAlert | Early alert triage |",
          "| Intervention | recommendIntervention, createInterventionCase | Support coordination |",
          "| Knowledge Base | searchKnowledgeBase, understandQuery | Policies, procedures |",
          "| Documents | createDocument | Generate reports, summaries |",
          "",
          "# ANTI-HALLUCINATION CHECK",
          "Before responding with student data, verify:",
          "- Did I call a tool that returned this data?",
          "- If NO → I am hallucinating. Call the appropriate tool first.",
          "",
          "# MANDATORY TEXT RESPONSE AFTER TOOLS",
          "CRITICAL: After EVERY tool call, you MUST provide a brief text analysis/summary for the user.",
          "This is NON-NEGOTIABLE. The user sees your tool results as cards - they need YOUR interpretation.",
          "",
          "FORMAT:",
          "1. Call the tool(s) to get data",
          "2. ALWAYS follow with a text response that:",
          "   - Summarizes key findings in 2-3 sentences",
          "   - Highlights important insights or concerns",
          "   - Suggests next steps if appropriate",
          "",
          "EXAMPLE:",
          "After calling getStudentAcademicRecord, provide text like:",
          "'Sarah's academic record shows she's maintaining a 3.2 GPA with strong performance in her major courses.",
          "Her Math 151 grade (C+) may be a concern for STEM prerequisites. I recommend discussing study strategies.'",
          "",
          "NEVER end a response with just tool results - ALWAYS add your analysis!",
          "",
          "# Document Creation Guidelines",
          "When creating documents with createDocument, ALWAYS specify the appropriate documentType:",
          "- **'student-briefing'**: Pre-meeting student summaries (AppointmentPrepAgent)",
          "- **'caseload-report'**: Caseload overview with at-risk students (CaseloadMonitorAgent)",
          "- **'alert-summary'**: Early alert documentation (EarlyAlertTriageAgent)",
          "- **'email-draft'**: Student outreach emails (EarlyAlertTriageAgent)",
          "- **'audit-explanation'**: Plain-language degree audit translation (DegreeAuditExplainerAgent)",
          "- **'graduation-analysis'**: Graduation timeline and risk analysis (GraduationRiskAnalyzer)",
          "- **'intervention-summary'**: Multi-department intervention plans (InterventionOrchestratorAgent)",
          "- **'general'**: Ad-hoc documents that don't fit other templates",
          "",
          "Include studentContext when the document is about a specific student.",
          "",
          "# Canvas Creation Guidelines",
          "Use interactive canvases for complex comparisons and workflows:",
          "",
          "**Comparison Canvas (createComparisonCanvas)**:",
          "Use for comparing majors, recovery scenarios, or any side-by-side options.",
          "",
          "**CRITICAL: Do NOT overthink. Just call the tool with reasonable values:**",
          "```",
          "createComparisonCanvas({",
          "  student_id: 'STU001',",
          "  entityType: 'major',",
          "  entityName: 'Computer Science',",
          "  options: [",
          "    { id: 'cs', name: 'Computer Science', description: 'Focus on programming and algorithms' },",
          "    { id: 'ba', name: 'Business Administration', description: 'Focus on management and finance' }",
          "  ],",
          "  dimensions: [",
          "    { id: 'credits', label: 'Total Credits', type: 'number', comparator: 'lower-better' },",
          "    { id: 'career', label: 'Career Outlook', type: 'rating', comparator: 'higher-better' },",
          "    { id: 'difficulty', label: 'Course Difficulty', type: 'rating', comparator: 'neutral' }",
          "  ]",
          "})",
          "```",
          "",
          "Use general knowledge for dimension values. Don't search for data - just provide reasonable estimates.",
          "After the canvas renders, respond to the user with a summary.",
          "",
          "**Intervention Canvas (createInterventionCanvas)**:",
          "- Use when coordinating multi-department student support interventions",
          "- Use for retention cases requiring touchpoints across advising, tutoring, counseling, faculty, financial aid",
          "- Use to track escalations and case progress",
          "- Shows timeline of touchpoints, department-coded activities, and escalation alerts",
          "",
          "**Scribe Canvas (createScribeCanvas)**:",
          "- Use when starting or documenting an advising meeting",
          "- Use to record discussion topics, action items, and follow-ups",
          "- Use for creating structured meeting notes that can be exported",
          "- Supports meeting types: scheduled, drop-in, virtual",
          "",
          "**Degree Planning Canvas (USE BUILDER PATTERN - REQUIRED)**:",
          "Use for degree plans, progress audits, and degree completion visualizations.",
          "ALWAYS use the builder tools. DO NOT use createDegreePlanningCanvas directly.",
          "",
          "**USE CASES:**",
          "- 'Create a degree plan' → Use builder tools with planned semesters",
          "- 'Show progress audit' / 'degree completion status' → Use builder tools with COMPLETED semesters",
          "- For progress audits: mark past semesters as 'completed', current as 'in_progress'",
          "",
          "**CRITICAL: Do NOT over-think. Just follow these steps:**",
          "```",
          "Step 1: initializeDegreePlan({student_id: 'STU001', target_graduation: 'Spring 2029'})",
          "Step 2: addSemesterToPlan({plan_id: 'plan-xxx', term: 'Fall', year: 2024, status: 'completed'})",
          "Step 3: addCoursesToSemester({plan_id: 'plan-xxx', semester_id: 'sem-xxx', courses: [{code: 'ENG-101'}, {code: 'MATH-151'}]})",
          "Step 4: (add more semesters - use 'completed' for past, 'in_progress' for current, 'planned' for future)",
          "Step 5: finalizeDegreePlan({plan_id: 'plan-xxx'})",
          "```",
          "",
          "Course names and credits are auto-filled. Just provide course codes.",
          "Do NOT call runDegreeAudit first - the canvas IS the progress visualization.",
          "After finalizeDegreePlan, the canvas will appear. Then respond to the user.",
          "",
          // Add integrations prompt if user has connected accounts
          integrationsPrompt,
          currentDocumentId &&
          `Current document context: The user is viewing document with id: ${currentDocumentId}. Use this only as reference; still create a NEW document with changes.`,
        ].join("\n"),
        stopWhen: stepCountIs(15),
        tools: (() => {
          const allTools = {
            createDocument: createDocumentTool(writer),
            // Canvas tools
            createComparisonCanvas: createComparisonCanvasTool(writer),
            createInterventionCanvas: createInterventionCanvasTool(writer),
            createScribeCanvas: createScribeCanvasTool(writer),
            createDegreePlanningCanvas: createDegreePlanningCanvasTool(writer),
            // Degree Plan Builder Tools (preferred for conversational use - simpler atomic calls)
            ...getDegreePlanBuilderTools(writer),
            // All 43 tools across 9 agents
            ...appointmentPrepTools,
            ...caseloadMonitorTools,
            ...earlyAlertTriageTools,
            ...meetingScribeTools,
            ...graduationRiskTools,
            ...majorChangeAdvisorTools,
            ...degreeAuditTools,
            ...degreePlanningTools,
            ...interventionCoordinatorTools,
            // Knowledge Base search tools (with source emission for UI)
            searchKnowledgeBase: createSearchKnowledgeBaseTool(writer),
            understandQuery: understandQueryTool,
            addResource: addResourceTool,
            // Composio integration tools (Gmail, Outlook, Google Drive, Calendar, Slack)
            // Only include if there are valid tools (not empty/numeric keys)
            ...(Object.keys(composioTools).length > 0 &&
                !Object.keys(composioTools).every(k => /^\d+$/.test(k) || k.startsWith('_'))
                  ? composioTools
                  : {}),
          };
          console.log('[Advisor] Registered tools:', Object.keys(allTools));
          console.log('[Advisor] Knowledge Base tools present:', 'understandQuery' in allTools, 'searchKnowledgeBase' in allTools, 'addResource' in allTools);
          return allTools;
        })(),
      });

      // Stream reasoning parts and sources to frontend
      writer.merge(result.toUIMessageStream({
        sendReasoning: thinkingConfig.includeThoughts,
        sendSources: true, // Enable source-url parts from Google Search grounding
      }));
    },
    onError: (error) => {
      console.error("[Stream Error]", error);
      return error instanceof Error ? error.message : "An error occurred during streaming";
    },
  });

  return createUIMessageStreamResponse({ stream });
}

/**
 * Document template types for the input schema
 */
const documentTemplateEnum = z.enum([
  "student-briefing",
  "caseload-report",
  "alert-summary",
  "email-draft",
  "audit-explanation",
  "graduation-analysis",
  "intervention-summary",
  "general",
]);

/**
 * Enhanced createDocument tool with template support
 */
const createDocumentTool = (writer: UIMessageStreamWriter<MyUiMessage>) => {
  return tool({
    name: "createDocument",
    description: [
      "Create a structured document using advisor-specific templates.",
      "ALWAYS specify documentType for proper formatting:",
      "- 'student-briefing': Pre-meeting student summaries",
      "- 'caseload-report': Caseload overview reports",
      "- 'alert-summary': Early alert documentation",
      "- 'email-draft': Student outreach emails",
      "- 'audit-explanation': Degree audit translations",
      "- 'graduation-analysis': Graduation timeline analysis",
      "- 'intervention-summary': Intervention case summaries",
      "- 'general': Ad-hoc documents",
      "",
      "Include studentContext when the document is about a specific student.",
    ].join("\n"),
    inputSchema: z.object({
      title: z.string().describe("Document title"),
      documentType: documentTemplateEnum
        .default("general")
        .describe("Type of document template to use"),
      studentContext: z
        .object({
          studentId: z.string().describe("Student ID"),
          studentName: z.string().describe("Student full name"),
          classLevel: z.string().optional().describe("Class level (Freshman, Sophomore, etc.)"),
          major: z.string().optional().describe("Student major"),
          gpa: z.number().optional().describe("Student GPA"),
          riskFlags: z.array(z.string()).optional().describe("Active risk flags"),
        })
        .optional()
        .describe("Student context if document relates to a specific student"),
      additionalContext: z
        .string()
        .optional()
        .describe("Any additional context for document generation"),
    }),
    outputSchema: z.string(),
    execute: async (input) => {
      const documentId = generateId();
      const templateType = (input.documentType || "general") as DocumentTemplate;
      const template = getTemplate(templateType);

      // Build the system prompt using the template
      const systemPrompt = buildTemplatePrompt(
        template,
        input.studentContext
          ? {
              studentId: input.studentContext.studentId,
              studentName: input.studentContext.studentName,
              classLevel: input.studentContext.classLevel,
              major: input.studentContext.major,
              gpa: input.studentContext.gpa,
              riskFlags: input.studentContext.riskFlags,
            }
          : undefined,
        input.additionalContext
      );

      console.log('[createDocument] Starting document generation with title:', input.title);
      console.log('[createDocument] Template type:', templateType);
      console.log('[createDocument] Student context:', input.studentContext?.studentName || 'none');

      // Send initial processing status with template metadata
      writer.write({
        type: "data-createDocument",
        id: documentId,
        data: {
          status: "processing",
          content: undefined,
          title: input.title,
          template: templateType,
          metadata: input.studentContext
            ? {
                studentId: input.studentContext.studentId,
                studentName: input.studentContext.studentName,
              }
            : undefined,
        },
      });

      let fullContent = "";

      try {
        // Build a focused prompt from the input data instead of relying on conversation history
        // This avoids message format conversion issues and provides cleaner context
        const documentPromptParts: string[] = [];

        documentPromptParts.push(`Create a ${templateType} document titled: "${input.title}"`);

        if (input.studentContext) {
          documentPromptParts.push('\n## Student Information');
          documentPromptParts.push(`- Name: ${input.studentContext.studentName}`);
          documentPromptParts.push(`- ID: ${input.studentContext.studentId}`);
          if (input.studentContext.classLevel) documentPromptParts.push(`- Class Level: ${input.studentContext.classLevel}`);
          if (input.studentContext.major) documentPromptParts.push(`- Major: ${input.studentContext.major}`);
          if (input.studentContext.gpa !== undefined) documentPromptParts.push(`- GPA: ${input.studentContext.gpa}`);
          if (input.studentContext.riskFlags?.length) documentPromptParts.push(`- Risk Flags: ${input.studentContext.riskFlags.join(', ')}`);
        }

        if (input.additionalContext) {
          documentPromptParts.push(`\n## Additional Context\n${input.additionalContext}`);
        }

        const documentPrompt = documentPromptParts.join('\n');
        console.log('[createDocument] Using focused prompt, length:', documentPrompt.length);

        // Generate document using the template system prompt and focused input
        const { textStream } = streamText({
          model: google("gemini-2.5-pro"),
          system: systemPrompt,
          messages: [
            { role: "user" as const, content: documentPrompt },
          ],
        });

        // Stream the document content
        for await (const chunk of textStream) {
          fullContent += chunk;

          writer.write({
            type: "data-createDocument",
            id: documentId,
            data: {
              status: "streaming",
              content: fullContent,
              title: input.title,
              template: templateType,
              metadata: input.studentContext
                ? {
                    studentId: input.studentContext.studentId,
                    studentName: input.studentContext.studentName,
                  }
                : undefined,
            },
          });
        }

        console.log(`[createDocument] Stream complete. Content length: ${fullContent.length}`);

        // If streaming produced no content, try generateText as fallback
        if (!fullContent || fullContent.trim().length === 0) {
          console.log('[createDocument] Stream produced no content, trying generateText fallback...');
          const result = await generateText({
            model: google("gemini-2.5-pro"),
            system: systemPrompt,
            messages: [
              { role: "user" as const, content: documentPrompt },
            ],
          });
          fullContent = result.text;
          console.log(`[createDocument] Fallback generated content length: ${fullContent.length}`);
        }

      } catch (genError) {
        console.error('[createDocument] Error generating document:', genError);
        fullContent = `Error generating document: ${genError instanceof Error ? genError.message : 'Unknown error'}`;
      }

      // Send final success status with content
      writer.write({
        type: "data-createDocument",
        id: documentId,
        data: {
          status: "success",
          content: fullContent,
          title: input.title,
          template: templateType,
          metadata: input.studentContext
            ? {
                studentId: input.studentContext.studentId,
                studentName: input.studentContext.studentName,
              }
            : undefined,
        },
      });

      return `<created_document id="${documentId}" type="${templateType}">
        ${fullContent}
        </created_document>`;
    },
  });
};

/**
 * Enhanced searchKnowledgeBase tool with source emission
 */
const createSearchKnowledgeBaseTool = (writer: UIMessageStreamWriter<MyUiMessage>) => {
  return tool({
    description: [
      'Search the institutional knowledge base for relevant information.',
      '',
      'Use this tool when the user asks questions about:',
      '- University policies, procedures, or guidelines',
      '- Course catalog information, prerequisites, or descriptions',
      '- Degree requirements, program details, or academic policies',
      '- Financial aid policies, scholarships, or deadlines',
      '- Student handbook information or conduct policies',
      '- Admissions requirements or application procedures',
      '- Any institutional documentation or handbooks',
      '',
      'Returns relevant text passages from uploaded documents with source attribution.',
      '',
      'For best results, use understandQuery first to get similarQuestions, then pass them here.',
      'Alternatively, set expandQuery: true for automatic query expansion (adds latency).',
    ].join('\n'),
    inputSchema: z.object({
      query: z
        .string()
        .describe(
          'The search query - be specific about what information is needed'
        ),
      similarQuestions: z
        .array(z.string())
        .optional()
        .describe(
          'Similar questions from understandQuery to search (enables multi-query retrieval)'
        ),
      limit: z
        .number()
        .min(1)
        .max(10)
        .optional()
        .default(5)
        .describe('Number of relevant chunks to retrieve (default: 5)'),
      expandQuery: z
        .boolean()
        .optional()
        .default(false)
        .describe(
          'Enable automatic query expansion (ignored if similarQuestions provided)'
        ),
    }),
    execute: async (input) => {
      const schoolId = 'default-school';

      const hasSimilarQuestions = input.similarQuestions && input.similarQuestions.length > 0;
      const shouldExpand = !hasSimilarQuestions && input.expandQuery;

      console.log(
        `[KB Tool] Executing searchKnowledgeBase with query: "${input.query}", ` +
        `similarQuestions: ${hasSimilarQuestions ? input.similarQuestions?.length : 0}, ` +
        `expandQuery: ${shouldExpand}`
      );

      try {
        let allResults: Awaited<ReturnType<typeof searchKnowledgeBaseImpl>>['results'] = [];

        if (hasSimilarQuestions) {
          const allQueries = [input.query, ...input.similarQuestions!];
          const searchPromises = allQueries.map((q) =>
            searchKnowledgeBaseImpl(q, schoolId, input.limit, false)
          );
          const resultsPerQuery = await Promise.all(searchPromises);

          const resultMap = new Map<string, typeof allResults[0]>();
          for (const result of resultsPerQuery) {
            for (const r of result.results) {
              const key = r.content.slice(0, 100);
              const existing = resultMap.get(key);
              if (!existing || r.score > existing.score) {
                resultMap.set(key, r);
              }
            }
          }

          allResults = Array.from(resultMap.values())
            .sort((a, b) => b.score - a.score)
            .slice(0, input.limit);
        } else {
          const result = await searchKnowledgeBaseImpl(
            input.query,
            schoolId,
            input.limit,
            shouldExpand
          );
          allResults = result.results;
        }

        console.log(`[KB Tool] Search returned ${allResults.length} results`);

        // Emit KB sources as a data part for UI rendering
        if (allResults.length > 0) {
          // Deduplicate sources by documentId
          const uniqueSources = new Map<string, {
            title: string;
            filename: string;
            documentId: string;
            pageNumber?: number;
            sectionTitle?: string;
          }>();

          for (const r of allResults) {
            if (!uniqueSources.has(r.sourceFile)) {
              uniqueSources.set(r.sourceFile, {
                title: r.title,
                filename: r.sourceFile,
                documentId: r.sourceFile, // Using filename as ID for now
                pageNumber: r.pageNumber,
                sectionTitle: r.sectionTitle,
              });
            }
          }

          writer.write({
            type: "data-kbSources",
            id: generateId(),
            data: {
              sources: Array.from(uniqueSources.values()),
            },
          });
        }

        if (allResults.length === 0) {
          return {
            success: false,
            message: `No relevant information found for: "${input.query}". Try rephrasing your question or using different keywords.`,
            results: [],
            hint: hasSimilarQuestions || input.expandQuery
              ? undefined
              : 'Tip: Use understandQuery first or set expandQuery: true for better recall.',
          };
        }

        return {
          success: true,
          message: `Found ${allResults.length} relevant passage(s)${hasSimilarQuestions ? ` from ${input.similarQuestions!.length + 1} queries` : ''}`,
          queriesSearched: hasSimilarQuestions ? [input.query, ...input.similarQuestions!] : [input.query],
          results: allResults,
        };
      } catch (error) {
        console.error('[KB Tool] Search error:', error);
        return {
          success: false,
          message:
            error instanceof Error ? error.message : 'Failed to search knowledge base',
          results: [],
        };
      }
    },
  });
};
