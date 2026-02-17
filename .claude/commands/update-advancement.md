# Update Advancement Agent

This skill tracks the migration of the advancement system from the westmont-university repository to risely-boilterplate.

## Status: COMPLETE

The advancement module has been successfully migrated and is now self-contained at:
- **Module**: `/lib/advancement/` - Types, data, utils, and tools
- **Components**: `/components/advancement/` - Re-exported cards

## Module Structure

```
lib/advancement/
├── index.ts              # Main module exports
├── types/
│   └── index.ts          # Comprehensive TypeScript types (Donor, Giving, Pledge, etc.)
├── data/
│   ├── index.ts          # Data exports and aggregations
│   ├── donors.ts         # 20+ mock donors (various profiles)
│   ├── giving.ts         # Mock giving/donation records
│   └── pledges.ts        # Mock pledge data
├── utils/
│   └── index.ts          # Helper functions (formatting, calculations)
└── tools/
    ├── index.ts          # Tools registry (11 tools total)
    ├── prospect-discovery/
    │   ├── index.ts
    │   ├── search-donors.ts
    │   ├── get-donor-profile.ts
    │   ├── find-lybunt-donors.ts
    │   ├── find-unassigned-donors.ts
    │   ├── detect-giving-crescendo.ts
    │   └── query-by-location.ts
    ├── revenue-assurance/
    │   ├── index.ts
    │   ├── find-overdue-pledges.ts
    │   ├── get-daily-priorities.ts
    │   └── find-unacknowledged-gifts.ts
    └── outreach/
        ├── index.ts
        ├── draft-thank-you-email.ts
        └── draft-solicitation-email.ts

components/advancement/
├── index.ts              # Component exports
└── cards/
    └── index.ts          # Re-exports from main cards directory
```

## Tools Implemented (11 total)

### Prospect Discovery (6 tools)
- `searchDonors` - Fuzzy name search
- `getDonorProfile` - Comprehensive profile with capacity analysis
- `findLYBUNTDonors` - LYBUNT detection with urgency scoring
- `findUnassignedDonors` - Donors without gift officers
- `detectGivingCrescendo` - YoY growth detection
- `queryByLocation` - Geographic donor search

### Revenue Assurance (3 tools)
- `findOverduePledges` - Overdue pledge tracking
- `getDailyPriorities` - Daily action items
- `findUnacknowledgedGifts` - Stewardship tracking

### Outreach (2 tools)
- `draftThankYouEmail` - Thank you email generation
- `draftSolicitationEmail` - Ask email generation

## Cards Available

All cards are re-exported from the main cards directory:
- DonorGridCard
- DonorGivingHistoryCard
- EmailPreviewCard
- OverduePledgesCard
- ProspectResearchCard
- AdvancementRundownCard
- CampaignPerformanceCard
- DataInsightCard
- DataTableCard
- InsightReportCard
- MajorGiftPipelineCard
- PatternDeviationCard
- TrendAnalysisCard
- ErrorCard

## Usage

```typescript
// Import tools for chat route
import { advancementTools } from '@/lib/advancement';

// Import types
import { Donor, Giving, Pledge } from '@/lib/advancement';

// Import cards
import { DonorGridCard, EmailPreviewCard } from '@/components/advancement/cards';
```

## Migration Checklist

### Phase 1: Mock Data Foundation
- [x] Create comprehensive donor mock data with all required fields
- [x] Create giving/donation mock data
- [x] Create pledge tracking mock data
- [x] Create contact/account mock data

### Phase 2: Tools Migration
- [x] Port prospect discovery tools (6 tools)
- [x] Port revenue assurance tools (3 tools)
- [x] Port outreach tools (2 tools)
- [x] Create tools index and registry

### Phase 3: UI Components
- [x] Re-export advancement cards from main cards directory
- [x] Create advancementCardRegistry

### Phase 4: Integration
- [x] Update advancement chat route (`/api/chat/advancement`)
- [x] Update system prompts for new tools
- [x] Build passes with no errors

## Key Design Decisions

- **Self-contained module**: All advancement code lives in `/lib/advancement/`
- **Mock data**: All database queries replaced with in-memory mock data
- **Card re-exports**: Cards live in main `/components/cards/` but are re-exported for module access
- **AI SDK v5**: Tools use current `tool()` wrapper pattern with Zod schemas
- **No Prisma/DB**: Complete independence from database layer
