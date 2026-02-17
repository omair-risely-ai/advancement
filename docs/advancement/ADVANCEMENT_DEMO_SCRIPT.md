# Advancement Agent Demo Script

This demo script showcases the 6 core fundraising workflows supported by the Advancement Agent. All queries use real donor data from the centralized mock dataset.

---

## Workflow 1: Prospect Research and Identification

**Goal**: Find high-capacity prospects who aren't giving at their potential

### Demo 1.1: LYBUNT Donors with High Lifetime Giving
**User**: "Show me all LYBUNT donors with lifetime giving over $10,000"

**What happens**:
- Runs `findLapsedDonors` tool with filters
- Displays DataInsightCard with lapsed donor analysis

**Expected result**:
- Michael Thompson (DNR002): $42,000 lifetime, LYBUNT parent, last gift 2023
- Lisa Wong (DNR011): $8,500 lifetime, LYBUNT alumni (if query adjusted to $8k+)

**Demo value**: Identifies valuable donors who stopped giving - prime reactivation targets

### Demo 1.2: High RFM Score Prospects
**User**: "Find donors with RFM scores above 90"

**What happens**:
- Runs `analyzeWealthCapacity` tool with minRfmScore=90
- Displays capacity analysis with top prospects

**Expected result**:
- Emily Sommermann (RFM 95, $287,500 lifetime)
- Jennifer Martinez (RFM 98, $450,000 lifetime)
- Tyler Brooks (RFM 98, $425,000 lifetime)
- Margaret Sullivan (RFM 96, $325,000 lifetime)

**Demo value**: Surfaces most engaged, high-value donors for major gift cultivation

### Demo 1.3: Prospect Research
**User**: "Research Richard Foster as a prospect"

**What happens**:
- Runs `researchProspect` tool
- Simulates web research for wealth indicators
- Displays ProspectResearchCard with capacity score and ask range

**Expected result**:
- Capacity score: 70-80/100
- Wealth indicators: business affiliation, real estate, philanthropy
- Suggested ask range: Leadership Gift ($25K-$100K)
- Next steps for cultivation

**Demo value**: Automated prospect research saves hours of manual work

---

## Workflow 2: Prospect Management and Pipeline Tracking

**Goal**: Track major gift prospects through cultivation stages

### Demo 2.1: Major Gift Pipeline Overview
**User**: "Show me the major gift pipeline"

**What happens**:
- Runs `analyzeMajorGiftPipeline` tool with priority=ALL
- Displays pipeline breakdown by stage

**Expected result**:
- Total pipeline value: $4.8M across 6 prospects
- Stage breakdown:
  - Identification: 1 prospect ($350K)
  - Cultivation: 2 prospects ($1.75M)
  - Solicitation: 2 prospects ($2.5M)
  - Stewardship: 1 prospect ($250K)
- 3 high-priority prospects requiring action
- 1 overdue action item (Richard Moore)

**Demo value**: Complete visibility into major gift pipeline health and priorities

### Demo 2.2: High Priority Prospects
**User**: "Show me HIGH priority prospects in the pipeline"

**What happens**:
- Runs `analyzeMajorGiftPipeline` tool with priority=HIGH
- Filters to urgent cultivation needs

**Expected result**:
- William Anderson: Ready for $2M ask (solicitation stage)
- Margaret Taylor: $1M prospect in cultivation
- Richard Moore: $750K prospect with overdue follow-up

**Demo value**: Focuses gift officers on highest-value, time-sensitive opportunities

---

## Workflow 3: Gift Processing and Donor Records

**Goal**: View complete donor profiles with giving history

### Demo 3.1: Individual Donor Profile
**User**: "@Emily Sommermann"

**What happens**:
- Runs `getDonorGivingHistory` tool with fuzzy name matching
- Displays complete donor profile with transaction history

**Expected result**:
- Donor ID: DNR001
- Lifetime giving: $287,500 (47 gifts, $6,117 avg)
- FY25 giving: $75,000 (3 gifts)
- Giving frequency: Quarterly
- RFM score: 95
- Transaction list: 4 most recent gifts shown (Stock, Check, Credit Card)
- Preferred designation: Scholarship Fund

**Demo value**: Instant access to complete donor history for personalized stewardship

### Demo 3.2: Compare Two Donors
**User**: "Compare Emily Sommermann and Tyler Brooks"

**What happens**:
- Runs `compareDonors` tool
- Shows side-by-side comparison

**Expected result**:
- Emily: $287,500 lifetime | Tyler: $425,000 lifetime
- Emily: 47 gifts ($6,117 avg) | Tyler: 38 gifts ($11,184 avg)
- Emily: RFM 95 | Tyler: RFM 98
- Higher lifetime giver: Tyler Brooks
- More frequent giver: Emily Sommermann
- Insights on cultivation strategies for each

**Demo value**: Strategic comparison for portfolio management and ask calibration

### Demo 3.3: Transaction Analysis
**User**: "Show me all gifts over $25,000 in FY25"

**What happens**:
- Runs `analyzeGivingTransactions` tool with filters
- Displays transaction-level analysis

**Expected result**:
- 11 transactions totaling $750,000
- Top donors: Jennifer Martinez ($50k), Emily Sommermann ($25k x3), William Anderson ($50k)
- Breakdown by department: Scholarship Fund, STEM Programs, Music Program
- 4 donors made multiple $25K+ gifts
- Average gift: $68,182

**Demo value**: Identifies giving patterns and major gift opportunities

---

## Workflow 4: Data Analytics and Reporting

**Goal**: Analyze giving trends, LYBUNT/SYBUNT, retention

### Demo 4.1: Donor Retention Analysis
**User**: "Analyze donor retention rate"

**What happens**:
- Runs `summarizeDataSet` tool with metric="retention rate"
- Calculates retention from LFY to CFY

**Expected result**:
- Retention rate: 66.7% (10 of 15 LFY donors gave again)
- Status: Needs attention (below 70% healthy threshold)
- Retained donors: 10 active this year
- Insights: Focus on reactivation campaigns for lapsed segment

**Demo value**: Key performance indicator for fundraising health

### Demo 4.2: Constituency Analysis
**User**: "Break down donors by constituency"

**What happens**:
- Runs `summarizeDataSet` tool with metric="constituency breakdown"
- Shows distribution across donor types

**Expected result**:
- Alumni: 8 donors (50%), $1,281,500 lifetime
- Parent: 3 donors (18.8%), $129,000 lifetime
- Foundation: 2 donors (12.5%), $1,375,000 lifetime
- Corporation: 2 donors (12.5%), $950,000 lifetime
- Friend: 1 donor (6.3%), $464,400 lifetime

**Demo value**: Strategic insights for targeted campaigns and resource allocation

### Demo 4.3: Geographic Giving Analysis
**User**: "Show me donors in California"

**What happens**:
- Runs `searchDonorsByLocation` tool with location="CA"
- Maps donor concentration by city

**Expected result**:
- 12 donors in California, $2.3M total capacity
- Top cities: Santa Barbara (4), Los Angeles (2), San Francisco (2)
- 8 major donors ($10K+ lifetime)
- 9 active donors (gave in last year)
- Breakdown by constituency: 6 alumni, 3 parents, 2 corporations, 1 friend

**Demo value**: Regional campaign planning and donor visit trip planning

---

## Workflow 5: Wealth Screening and Capacity Ratings

**Goal**: Assess donor capacity using RFM scores and giving patterns

### Demo 5.1: High-Capacity Donor Screening
**User**: "Find donors with RFM scores above 80 and lifetime giving over $50,000"

**What happens**:
- Runs `analyzeWealthCapacity` tool with filters
- Identifies top major gift prospects

**Expected result**:
- 7 donors meeting criteria, $2.7M total capacity
- Average RFM score: 93.4
- Average lifetime giving: $386,071
- RFM breakdown:
  - 90-100 (Excellent): 6 donors
  - 80-89 (Good): 1 donor
- 2 not active this year (cultivation opportunities)

**Demo value**: Data-driven major gift prospect identification

### Demo 5.2: Wealth Capacity by Giving Level
**User**: "Analyze wealth capacity for all major donors"

**What happens**:
- Runs `analyzeWealthCapacity` with default thresholds
- Shows capacity distribution

**Expected result**:
- 13 high-capacity donors identified
- Top prospect count (RFM 70+, $10K+ lifetime): 11 donors
- Giving level breakdown:
  - Major Donor: 8 ($3.2M total)
  - Leadership: 3 ($192,000 total)
  - Mid-Level: 2 ($97,000 total)
- Not active this year: 3 donors (reactivation targets)

**Demo value**: Comprehensive capacity assessment for portfolio strategy

---

## Workflow 6: Research Support for Gift Officers

**Goal**: Quick donor lookups before meetings

### Demo 6.1: Pre-Meeting Donor Brief
**User**: "@Michael Thompson"

**What happens**:
- Runs `getDonorGivingHistory` tool
- Provides instant briefing

**Expected result**:
- Quick facts: LYBUNT parent, $42,000 lifetime, last gift 11/2023 ($5,000)
- Giving pattern: Annual giver, 5 years of support
- Preferred designation: Athletics
- RFM score: 48 (moderate engagement)
- Action needed: Reactivation outreach - hasn't given in FY25
- Last contact: 12/10/2023

**Demo value**: Gift officers can prep for meetings in seconds, not hours

### Demo 6.2: Query Natural Language Database
**User**: "Who are my major donors in the parent constituency?"

**What happens**:
- Runs `queryDonorDatabase` tool with NLP parsing
- Filters by constituency and giving level

**Expected result**:
- 2 parent major donors found
- Michael Thompson: $42,000 lifetime (LYBUNT - needs attention)
- Patricia Rodriguez: $32,000 lifetime (active, $8,000 CFY)
- Insights: 1 LYBUNT requiring reactivation, 1 active and growing
- Recommendation: Focus on Michael for retention, Patricia for upgrade

**Demo value**: Conversational queries replace complex database searches

### Demo 6.3: Portfolio Overview
**User**: "Show me all alumni donors with lifetime giving between $10,000 and $50,000"

**What happens**:
- Runs `queryDonorDatabase` with amount filters
- Segments alumni portfolio

**Expected result**:
- 4 alumni donors in $10K-$50K range
- David Kim: $18,500 (LAPSED - 3+ years)
- William Anderson: $95,000 (UPGRADED - major increase FY25)
- Alex Patel: $12,500 (GROWING - young professional)
- Lisa Wong: $8,500 (SPORADIC - inconsistent pattern)
- Average lifetime: $33,625
- Cultivation strategies: Reactivate lapsed, steward upgraded, engage sporadic

**Demo value**: Strategic portfolio segmentation for targeted outreach

---

## Additional Demo Scenarios

### Cross-Workflow: Complete Major Gift Cycle

**User sequence**:
1. "Find prospects with high capacity who haven't given this year" → Identifies prospects
2. "Research Jennifer Martinez" → Provides wealth screening
3. "Show me the major gift pipeline" → Confirms cultivation stage
4. "@Jennifer Martinez" → Reviews giving history before ask
5. "Compare Jennifer Martinez and Emily Sommermann" → Calibrates ask amount

**Demo value**: Shows how tools integrate across the full fundraising cycle

---

## Key Mock Data Reference

### Top Donors (by lifetime giving):
1. Smith Family Foundation (DNR008): $1,250,000
2. Pacific Tech Industries (DNR006): $875,000
3. Jennifer Martinez (DNR003): $450,000
4. Tyler Brooks (DNR016): $425,000
5. Margaret Sullivan (DNR013): $325,000
6. Emily Sommermann (DNR001): $287,500

### LYBUNT Donors:
- Michael Thompson (DNR002): Parent, $42,000 lifetime
- Lisa Wong (DNR011): Alumni, $8,500 lifetime

### SYBUNT Donors:
- David Kim (DNR004): Alumni, $18,500 lifetime (lapsed 3+ years)

### High RFM Scores (98):
- Jennifer Martinez (DNR003)
- Tyler Brooks (DNR016)

### Recent Major Gifts (FY25):
- Jennifer Martinez: $50,000 (11/15/2024)
- William Anderson: $50,000 (10/01/2024)
- Smith Family Foundation: $250,000 (07/10/2024)

---

## Demo Script Usage Notes

1. **@mentions work**: Users can type "@Emily Sommermann" or "@Tyler Brooks" for instant lookups
2. **Natural language**: All queries use conversational language, not SQL or filters
3. **Real data**: All examples use actual donor IDs (DNR001-DNR016) from mock data
4. **Tool orchestration**: AI automatically selects the right tool for each query
5. **Cards display results**: Each tool output maps to specialized card components
6. **Follow-up queries**: Demos can be chained (e.g., research → compare → pipeline)

---

## Value Proposition Summary

### Time Savings:
- Prospect research: 2 hours → 30 seconds
- Donor lookup: 5 minutes → instant
- Pipeline analysis: 1 hour → 15 seconds
- Report generation: 30 minutes → 10 seconds

### Automation Value:
- LYBUNT/SYBUNT identification: Automated daily
- RFM scoring: Continuous calculation
- Pipeline tracking: Real-time updates
- Wealth screening: AI-powered research

### Strategic Impact:
- Data-driven prospect identification
- Predictive capacity modeling
- Retention monitoring
- Portfolio optimization
- Geographic targeting
