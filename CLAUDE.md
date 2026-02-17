# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Risely SDK is an AI-powered academic advising platform built with Next.js 15, React 19, and Vercel AI SDK v5. It provides conversational AI assistance for university advisors with 44 tools across 9 specialized agent capabilities.

## Commands

```bash
# Development
npm run dev          # Start dev server with Turbopack (http://localhost:3000)

# Build and Production
npm run build        # Build for production with Turbopack
npm run start        # Start production server

# Linting
npm run lint         # Run ESLint
```

## Architecture

### Core Stack
- **Framework**: Next.js 15 with App Router and Turbopack
- **AI**: Vercel AI SDK v5 (`ai` package) with Google Gemini 2.5 models
- **UI**: Tailwind CSS v4, Radix UI primitives, shadcn/ui pattern
- **External Integrations**: Composio for Gmail, Google Calendar, Google Drive, Slack

### Key Directories

```
app/
├── api/chat/           # AI chat route handlers (advisor, career, registrar, etc.)
├── api/integrations/   # Composio OAuth connection endpoints
├── chat/               # Chat page routes (/chat/advisor, /chat/career, etc.)
├── library/            # Component library showcase
└── login/              # Authentication page

lib/
├── tools/              # AI tool implementations (44 tools across 9 agents)
│   ├── agents/         # Organized by agent type
│   │   ├── appointment-prep/
│   │   ├── caseload-monitor/
│   │   ├── degree-audit/
│   │   ├── degree-planning/
│   │   ├── early-alert-triage/
│   │   ├── graduation-risk/
│   │   ├── intervention/
│   │   ├── major-change/
│   │   └── scribe/
│   ├── canvas/         # Interactive canvas tools
│   └── shared/         # Shared utilities (risk-calculator, data-fetchers)
├── templates/          # Document generation templates
├── composio/           # External integrations (Gmail, Calendar, Drive, Slack)
├── mock-data/          # Mock student/advisor data
└── prompts/            # System prompts for agents

components/
├── cards/              # Generative UI card components (30+ card types)
├── canvas/             # Interactive canvas components
│   ├── comparison/     # Major/option comparison canvas
│   ├── degree-planning/# Degree planning canvas
│   ├── intervention/   # Intervention timeline canvas
│   └── scribe/         # Meeting scribe canvas
├── chat/               # Chat interface components
├── ai-elements/        # AI response components (message, tool, code-block)
├── ui/                 # Base UI components (button, input, etc.)
└── integrations/       # Composio integration UI
```

### AI Tool System

Tools are defined in `lib/tools/` and registered in `lib/tools/index.ts`. Each tool exports:
- A pure function (e.g., `getStudentAcademicRecord`)
- An AI SDK tool wrapper (e.g., `getStudentAcademicRecordTool`)

Tool collections are grouped by agent:
- `appointmentPrepTools` (6 tools)
- `caseloadMonitorTools` (3 tools)
- `earlyAlertTriageTools` (4 tools)
- `meetingScribeTools` (3 tools)
- `graduationRiskTools` (6 tools)
- `majorChangeAdvisorTools` (4 tools)
- `degreeAuditTools` (5 tools)
- `degreePlanningTools` (6 tools)
- `interventionCoordinatorTools` (5 tools)

### Generative UI Pattern

Tool outputs map to card components via `lib/tools/tool-card-mapping.tsx`. Cards are registered in `components/cards/index.tsx` with the `componentRegistry` object.

### Chat API Routes

Each chat route (`app/api/chat/*/route.ts`) uses `streamText` with Gemini and:
- Configurable thinking levels (minimal, balanced, thorough)
- Google Search grounding for web sources
- Document creation via `createDocument` tool
- Canvas creation via `create*Canvas` tools
- Composio integration tools (when connected)

### Path Aliases

Use `@/*` for imports from the project root (configured in `tsconfig.json`).

## Environment Variables

Required for full functionality:
- `GOOGLE_GENERATIVE_AI_API_KEY` - Gemini API access
- `COMPOSIO_API_KEY` - External integrations (optional)
