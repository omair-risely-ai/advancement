/**
 * Advancement Prompts Library
 *
 * Pre-built prompts for common advancement queries and workflows.
 * Organized by category for easy discovery.
 */

export interface PromptItem {
  id: string;
  title: string;
  description: string;
  prompt: string;
  category: string;
  tags: string[];
  icon?: string;
}

export interface PromptCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export const advancementPromptCategories: PromptCategory[] = [
  {
    id: "donor-lookup",
    name: "Donor Lookup",
    icon: "search",
    description: "Find and review donor information"
  },
  {
    id: "gift-analysis",
    name: "Gift Analysis",
    icon: "trending-up",
    description: "Analyze giving patterns and trends"
  },
  {
    id: "stewardship",
    name: "Donor Stewardship",
    icon: "heart",
    description: "Acknowledge gifts and maintain relationships"
  },
  {
    id: "portfolio-management",
    name: "Portfolio Management",
    icon: "briefcase",
    description: "Manage donor portfolios and assignments"
  },
  {
    id: "revenue-assurance",
    name: "Revenue Assurance",
    icon: "shield-alert",
    description: "Identify risks and overdue pledges"
  },
  {
    id: "prospect-research",
    name: "Prospect Research",
    icon: "binoculars",
    description: "Research wealth indicators and capacity"
  },
  {
    id: "email-outreach",
    name: "Email & Outreach",
    icon: "mail",
    description: "Draft donor communications"
  },
  {
    id: "reporting",
    name: "Reports & Analytics",
    icon: "file-text",
    description: "Generate fundraising reports"
  },
  {
    id: "board-alumni",
    name: "Board & Alumni",
    icon: "graduation-cap",
    description: "Engage board members and alumni"
  },
  {
    id: "special-queries",
    name: "Advanced Queries",
    icon: "sparkles",
    description: "Complex multi-tool workflows"
  },
  {
    id: "quick-actions",
    name: "Quick Actions",
    icon: "zap",
    description: "Common one-step tasks"
  },
  {
    id: "industry-terms",
    name: "Industry Terms",
    icon: "book-open",
    description: "LYBUNT, SYBUNT, and advancement terminology"
  },
  {
    id: "scholarship-stewardship",
    name: "Scholarship Stewardship",
    icon: "graduation-cap",
    description: "Manage scholarships, awardees, and thank-you letters"
  },
  {
    id: "compliance-tracking",
    name: "Compliance & Reporting",
    icon: "clipboard-check",
    description: "Track overdue reports and stewardship deadlines"
  },
  {
    id: "impact-reports",
    name: "Impact Reports",
    icon: "file-heart",
    description: "Generate donor impact reports and student stories"
  },
  {
    id: "executive-assistant",
    name: "Executive Assistant",
    icon: "briefcase",
    description: "VP-level reports: fundraising summary, MGO activity, pipeline analysis"
  }
];

export const advancementPrompts: PromptItem[] = [
  // === DONOR LOOKUP ===
  {
    id: "donor-profile",
    title: "Donor Full Profile",
    description: "Get comprehensive information about a specific donor",
    prompt: "Give me a complete profile for [donor name] including giving history, engagement activities, and key statistics.",
    category: "donor-lookup",
    tags: ["profile", "donor", "history", "lookup"]
  },
  {
    id: "donor-giving-history",
    title: "Donor Giving History",
    description: "View complete giving timeline for a donor",
    prompt: "Show me the complete giving history for [donor name]. Include all gifts with amounts, dates, and designations.",
    category: "donor-lookup",
    tags: ["history", "gifts", "timeline", "transactions"]
  },
  {
    id: "search-donor-by-email",
    title: "Find Donor by Email",
    description: "Look up donor by email address",
    prompt: "Find the donor with email [email@example.com] and show me their profile and giving history.",
    category: "donor-lookup",
    tags: ["email", "search", "find"]
  },
  {
    id: "donors-by-location",
    title: "Donors in Location",
    description: "Find donors in a specific state or city",
    prompt: "Show me all donors in [state/city]. Include their lifetime giving and last gift date.",
    category: "donor-lookup",
    tags: ["location", "geography", "state", "city"]
  },

  // === GIFT ANALYSIS ===
  {
    id: "lybunt-analysis",
    title: "LYBUNT Donors",
    description: "Last Year But Unfortunately Not This year",
    prompt: "Who gave last year but not this year? Show me LYBUNT donors sorted by last gift amount.",
    category: "gift-analysis",
    tags: ["lybunt", "lapsed", "retention", "pattern"]
  },
  {
    id: "sybunt-analysis",
    title: "SYBUNT Donors",
    description: "Some Years But Unfortunately Not This year",
    prompt: "Find SYBUNT donors - those who gave in past years but not recently. Focus on those with lifetime giving over $5,000.",
    category: "gift-analysis",
    tags: ["sybunt", "lapsed", "reactivation"]
  },
  {
    id: "major-donors-analysis",
    title: "Major Donors ($10k+)",
    description: "Analyze donors with $10k+ lifetime giving",
    prompt: "Show me all major donors (lifetime giving >= $10,000). Include their latest gift date and constituency type.",
    category: "gift-analysis",
    tags: ["major", "capacity", "high-value"]
  },
  {
    id: "pattern-deviations",
    title: "Detect Pattern Changes",
    description: "Find donors whose giving patterns changed",
    prompt: "Identify donors whose giving has deviated from their usual patterns. Look for decreases, increases, or lapsed donors who typically give annually.",
    category: "gift-analysis",
    tags: ["patterns", "trends", "deviations", "changes"]
  },
  {
    id: "retention-rate",
    title: "Calculate Retention Rate",
    description: "Donor retention year-over-year",
    prompt: "What is the donor retention rate? Show me how many LFY donors gave again this year.",
    category: "gift-analysis",
    tags: ["retention", "rate", "metrics", "kpi"]
  },
  {
    id: "giving-by-constituency",
    title: "Giving by Constituency",
    description: "Break down giving by donor type",
    prompt: "Show me a constituency breakdown of all donors. How much has each group (alumni, parents, friends, etc.) given?",
    category: "gift-analysis",
    tags: ["constituency", "segmentation", "breakdown"]
  },

  // === STEWARDSHIP ===
  {
    id: "unacknowledged-gifts",
    title: "Unacknowledged Gifts",
    description: "Gifts needing thank you notes",
    prompt: "Show me all gifts from the past 7 days that haven't been acknowledged yet. Prioritize by gift amount.",
    category: "stewardship",
    tags: ["acknowledgment", "thank-you", "stewardship", "gifts"]
  },
  {
    id: "donors-needing-contact",
    title: "Donors Needing Contact",
    description: "Donors with no recent touchpoints",
    prompt: "Find major donors who haven't been contacted in over 6 months. Show me when they last gave and their lifetime value.",
    category: "stewardship",
    tags: ["contact", "touchpoints", "outreach", "engagement"]
  },

  // === PORTFOLIO MANAGEMENT ===
  {
    id: "portfolio-summary",
    title: "My Portfolio Overview",
    description: "Summary of donors in your portfolio",
    prompt: "Give me an overview of my donor portfolio. Show total donors, total capacity, and those needing attention.",
    category: "portfolio-management",
    tags: ["portfolio", "overview", "summary"]
  },
  {
    id: "prioritize-visits",
    title: "Prioritize Donor Visits",
    description: "Rank donors for in-person meetings",
    prompt: "Which donors should I prioritize for visits this month? Consider capacity, engagement, and time since last contact.",
    category: "portfolio-management",
    tags: ["visits", "prioritization", "meetings", "cultivation"]
  },

  // === REVENUE ASSURANCE ===
  {
    id: "overdue-pledges",
    title: "Find Overdue Pledges",
    description: "Pledges past their payment date",
    prompt: "Show me all overdue pledges with amounts over $1,000. Include donor names, amounts, and days overdue.",
    category: "revenue-assurance",
    tags: ["pledges", "overdue", "revenue", "risk"]
  },
  {
    id: "high-risk-revenue",
    title: "Revenue At Risk",
    description: "Identify at-risk donations",
    prompt: "What revenue is at risk today? Show me overdue pledges and donors who broke their giving patterns.",
    category: "revenue-assurance",
    tags: ["risk", "revenue", "pledges", "patterns"]
  },
  {
    id: "pledge-status",
    title: "Pledge Payment Status",
    description: "Track pledge fulfillment",
    prompt: "Show me the status of all active pledges. Which are on track, behind, or fully paid?",
    category: "revenue-assurance",
    tags: ["pledges", "status", "fulfillment"]
  },

  // === PROSPECT RESEARCH ===
  {
    id: "capacity-screening",
    title: "Wealth Capacity Analysis",
    description: "Analyze giving capacity indicators",
    prompt: "Run a wealth capacity analysis on [prospect name]. Look for RFM scores, giving history, and capacity indicators.",
    category: "prospect-research",
    tags: ["capacity", "wealth", "screening", "research"]
  },
  {
    id: "find-crescendo-donors",
    title: "Find Crescendo Donors",
    description: "Donors with consistently increasing giving",
    prompt: "Find crescendo donors - those whose giving has increased for 3+ consecutive years. These are highly engaged prospects.",
    category: "prospect-research",
    tags: ["crescendo", "increasing", "growth", "engagement"]
  },
  {
    id: "find-middle-tier",
    title: "Middle-Tier Hidden Gems",
    description: "Find $1k-$10k donors with high potential",
    prompt: "Find middle-tier prospects in the $1,000-$10,000 range with high capacity indicators. These are hidden gems worth cultivating.",
    category: "prospect-research",
    tags: ["middle-tier", "hidden-gems", "capacity", "cultivation"]
  },
  {
    id: "unassigned-high-value",
    title: "Unassigned High-Value Donors",
    description: "Find donors without gift officers",
    prompt: "Show me unassigned donors over $5,000 lifetime giving. These need to be assigned to gift officers.",
    category: "prospect-research",
    tags: ["unassigned", "portfolio", "opportunity"]
  },
  {
    id: "trip-planning",
    title: "Plan Donor Visits",
    description: "Generate trip recommendations for a region",
    prompt: "Plan my trip to [city/state]. Who should I visit? Prioritize by anchor donors, discovery prospects, and connectors.",
    category: "prospect-research",
    tags: ["trip", "travel", "visits", "planning"]
  },
  {
    id: "donor-profile-deep",
    title: "Deep Donor Profile",
    description: "Get comprehensive 90-field donor profile",
    prompt: "Get the full donor profile for [donor name]. Show me all 90+ fields including giving history, scores, retention patterns, and contact info.",
    category: "prospect-research",
    tags: ["profile", "comprehensive", "deep-dive"]
  },
  {
    id: "giving-summary",
    title: "Giving Summary & Pattern",
    description: "Summarize giving with pattern analysis",
    prompt: "Show me the giving summary for [donor name]. Include their giving pattern type (crescendo, consistent, lapsed, etc.) and trajectory.",
    category: "prospect-research",
    tags: ["summary", "pattern", "trajectory"]
  },
  {
    id: "research-prospect-web",
    title: "Web Research Prospect",
    description: "Research prospect online for wealth indicators",
    prompt: "Research [prospect name] using web search. Find wealth indicators, business affiliations, philanthropy, and board positions.",
    category: "prospect-research",
    tags: ["web", "research", "wealth", "intelligence"]
  },
  {
    id: "corporate-matching-check",
    title: "Check Corporate Matching",
    description: "Look up matching gift program",
    prompt: "Check if [company name] has a corporate matching gift program. What's the match ratio and maximum?",
    category: "prospect-research",
    tags: ["matching", "corporate", "employer"]
  },
  {
    id: "news-search",
    title: "Search News About Donor",
    description: "Find recent news mentions",
    prompt: "Search for recent news about [person/company name]. Look for philanthropy, business, and wealth indicators.",
    category: "prospect-research",
    tags: ["news", "press", "publicity", "current-events"]
  },

  // === EMAIL & OUTREACH ===
  {
    id: "draft-thank-you-email",
    title: "Draft Thank You Email",
    description: "Personalized donor acknowledgment",
    prompt: "Draft a thank you email for [donor name] who just gave $[amount] to [designation]. Make it personal and meaningful.",
    category: "email-outreach",
    tags: ["email", "thank-you", "acknowledgment", "stewardship"]
  },
  {
    id: "draft-solicitation-email",
    title: "Draft Solicitation Email",
    description: "Ask for a gift via email",
    prompt: "Draft a solicitation email for [donor name] asking for a gift to [campaign/fund]. Their last gift was $[amount].",
    category: "email-outreach",
    tags: ["email", "solicitation", "ask", "fundraising"]
  },
  {
    id: "draft-lapsed-donor-email",
    title: "Re-engage Lapsed Donor",
    description: "Win back a lapsed donor",
    prompt: "Draft a re-engagement email for [donor name] who last gave $[amount] on [date]. They've been a loyal donor for [X] years.",
    category: "email-outreach",
    tags: ["email", "lapsed", "re-engagement", "winback"]
  },
  {
    id: "draft-event-invite",
    title: "Draft Event Invitation",
    description: "Invite donor to an event",
    prompt: "Draft an event invitation for [event name] on [date]. Target [donor segment] and include RSVP details.",
    category: "email-outreach",
    tags: ["email", "event", "invitation", "engagement"]
  },

  // === REPORTING & ANALYTICS ===
  {
    id: "monthly-report",
    title: "Monthly Fundraising Report",
    description: "Comprehensive monthly summary",
    prompt: "Generate a monthly fundraising report for [month]. Include total raised, donor count, new donors, and top gifts.",
    category: "reporting",
    tags: ["report", "monthly", "metrics", "summary"]
  },
  {
    id: "fiscal-year-summary",
    title: "Fiscal Year Summary",
    description: "Year-end performance review",
    prompt: "Create a fiscal year summary for FY[year]. Compare to previous year and highlight key achievements.",
    category: "reporting",
    tags: ["fiscal-year", "annual", "summary", "performance"]
  },
  {
    id: "donor-statistics",
    title: "Donor Statistics Dashboard",
    description: "Key metrics at a glance",
    prompt: "Show me key donor statistics: total donors, active donors, retention rate, average gift size, and major donor count.",
    category: "reporting",
    tags: ["statistics", "metrics", "dashboard", "kpi"]
  },

  // === BOARD & ALUMNI ===
  {
    id: "alumni-engagement",
    title: "Alumni Giving Analysis",
    description: "Analyze alumni donor base",
    prompt: "Analyze alumni giving. How many alumni donors do we have? What's the participation rate by graduation year?",
    category: "board-alumni",
    tags: ["alumni", "participation", "class-year"]
  },
  {
    id: "recent-graduates",
    title: "Recent Graduate Outreach",
    description: "Engage young alumni",
    prompt: "Show me alumni who graduated in [year]. Which ones have given? Create an outreach strategy for non-donors.",
    category: "board-alumni",
    tags: ["young-alumni", "recent-grads", "outreach"]
  },

  // === ADVANCED QUERIES ===
  {
    id: "multi-year-analysis",
    title: "Multi-Year Giving Trends",
    description: "Analyze giving over multiple years",
    prompt: "Show me giving trends over the past 5 years. How has total giving, donor count, and average gift changed?",
    category: "special-queries",
    tags: ["trends", "multi-year", "analysis", "history"]
  },
  {
    id: "giving-frequency-analysis",
    title: "Giving Frequency Analysis",
    description: "How often do donors give?",
    prompt: "Analyze giving frequency. How many donors give monthly, annually, occasionally? What's the distribution?",
    category: "special-queries",
    tags: ["frequency", "cadence", "patterns"]
  },

  // === QUICK ACTIONS ===
  {
    id: "today-priorities",
    title: "Today's Priorities",
    description: "What needs attention today?",
    prompt: "What should I focus on today? Show me overdue pledges, pattern deviations, and donors needing contact.",
    category: "quick-actions",
    tags: ["priorities", "today", "focus", "dashboard"]
  },
  {
    id: "weekly-briefing",
    title: "Give me a Weekly Briefing",
    description: "This week's advancement summary",
    prompt: "Give me a weekly briefing. What happened this week in gifts, pledges, and donor activity?",
    category: "quick-actions",
    tags: ["weekly", "briefing", "summary", "recap"]
  },
  {
    id: "donor-quick-lookup",
    title: "Quick Donor Lookup",
    description: "Fast donor profile access",
    prompt: "[donor name]",
    category: "quick-actions",
    tags: ["quick", "lookup", "search"]
  },

  // === INDUSTRY TERMS ===
  {
    id: "explain-lybunt",
    title: "What is LYBUNT?",
    description: "Explanation of Last Year But Unfortunately Not This",
    prompt: "Explain LYBUNT and show me our current LYBUNT donors.",
    category: "industry-terms",
    tags: ["lybunt", "terminology", "education"]
  },
  {
    id: "explain-sybunt",
    title: "What is SYBUNT?",
    description: "Explanation of Some Years But Unfortunately Not This",
    prompt: "Explain SYBUNT and show me our SYBUNT list.",
    category: "industry-terms",
    tags: ["sybunt", "terminology", "education"]
  },
  {
    id: "major-donor-definition",
    title: "Major Donor Definition",
    description: "What qualifies as a major donor?",
    prompt: "What defines a major donor at Westmont? Show me our major donor criteria and current major donor count.",
    category: "industry-terms",
    tags: ["major", "definition", "criteria"]
  },
  {
    id: "giving-levels",
    title: "Giving Level Breakdown",
    description: "Explain donor tiers and levels",
    prompt: "Explain our donor giving levels (micro, small, mid-size, major, etc.). Show me the distribution of donors across levels.",
    category: "industry-terms",
    tags: ["levels", "tiers", "classification"]
  },

  // === SCHOLARSHIP STEWARDSHIP ===
  {
    id: "scholarship-awardees",
    title: "Scholarship Awardees",
    description: "See students receiving a specific scholarship",
    prompt: "Who receives the [scholarship name] scholarship?",
    category: "scholarship-stewardship",
    tags: ["scholarship", "awardees", "students", "recipients"]
  },
  {
    id: "scholarship-details",
    title: "Scholarship Details",
    description: "Get full details about a scholarship",
    prompt: "Tell me about the [scholarship name] scholarship.",
    category: "scholarship-stewardship",
    tags: ["scholarship", "details", "info", "fund"]
  },
  {
    id: "search-scholarships",
    title: "Search Scholarships",
    description: "Find scholarships by name or criteria",
    prompt: "Find scholarships with [term] in the name.",
    category: "scholarship-stewardship",
    tags: ["scholarship", "search", "find", "lookup"]
  },
  {
    id: "endowed-scholarships",
    title: "Endowed Scholarships",
    description: "List all endowed scholarships",
    prompt: "Show me all endowed scholarships.",
    category: "scholarship-stewardship",
    tags: ["scholarship", "endowed", "endowment", "list"]
  },
  {
    id: "scholarship-donors",
    title: "Scholarship Donors",
    description: "See who funds a specific scholarship",
    prompt: "Who funds the [scholarship name] scholarship?",
    category: "scholarship-stewardship",
    tags: ["scholarship", "donors", "funders", "giving"]
  },
  {
    id: "student-scholarships",
    title: "Student Scholarships",
    description: "See what scholarships a student receives",
    prompt: "What scholarships does [student name] receive?",
    category: "scholarship-stewardship",
    tags: ["student", "scholarships", "awards", "recipient"]
  },
  {
    id: "stewardship-dashboard",
    title: "Stewardship Dashboard",
    description: "Overview of scholarship stewardship status",
    prompt: "Show me the stewardship dashboard.",
    category: "scholarship-stewardship",
    tags: ["stewardship", "dashboard", "overview", "status"]
  },
  {
    id: "completed-thank-yous",
    title: "Completed Thank-Yous",
    description: "See thank-you letters that have been submitted",
    prompt: "Show completed thank-you letters.",
    category: "scholarship-stewardship",
    tags: ["thank-you", "completed", "letters", "stewardship"]
  },

  // === COMPLIANCE & REPORTING ===
  {
    id: "compliance-dashboard",
    title: "Compliance Dashboard",
    description: "Overview of all compliance issues",
    prompt: "Show me the compliance dashboard.",
    category: "compliance-tracking",
    tags: ["compliance", "dashboard", "overview", "status"]
  },
  {
    id: "compliance-status",
    title: "Compliance Status",
    description: "Check current stewardship compliance",
    prompt: "What's our stewardship compliance status?",
    category: "compliance-tracking",
    tags: ["compliance", "status", "stewardship", "check"]
  },
  {
    id: "overdue-reports",
    title: "Overdue Reports",
    description: "Scholarships with overdue stewardship reports",
    prompt: "Which scholarships need reports?",
    category: "compliance-tracking",
    tags: ["overdue", "reports", "stewardship", "deadline"]
  },
  {
    id: "overdue-stewardship-reports",
    title: "Overdue Stewardship Reports",
    description: "Show all overdue stewardship reports",
    prompt: "Show me overdue stewardship reports.",
    category: "compliance-tracking",
    tags: ["overdue", "stewardship", "reports", "late"]
  },
  {
    id: "missing-thank-yous",
    title: "Missing Thank-Yous",
    description: "Students who haven't submitted thank-you letters",
    prompt: "Which students need to write thank-you letters?",
    category: "compliance-tracking",
    tags: ["thank-you", "missing", "students", "pending"]
  },
  {
    id: "missing-thank-yous-scholarship",
    title: "Missing Thank-Yous by Scholarship",
    description: "Missing thank-yous for a specific scholarship",
    prompt: "Show me missing thank-yous for the [scholarship name] scholarship.",
    category: "compliance-tracking",
    tags: ["thank-you", "missing", "scholarship", "pending"]
  },
  {
    id: "upcoming-deadlines",
    title: "Upcoming Deadlines",
    description: "Reporting deadlines coming soon",
    prompt: "What reports are due soon?",
    category: "compliance-tracking",
    tags: ["deadlines", "upcoming", "reports", "due"]
  },
  {
    id: "stewardship-deadlines",
    title: "Stewardship Deadlines",
    description: "Show upcoming stewardship deadlines",
    prompt: "Show upcoming stewardship deadlines.",
    category: "compliance-tracking",
    tags: ["stewardship", "deadlines", "upcoming", "schedule"]
  },

  // === IMPACT REPORTS ===
  {
    id: "generate-impact-report",
    title: "Generate Impact Report",
    description: "Create full impact report for a scholarship",
    prompt: "Generate impact report for [scholarship name] scholarship.",
    category: "impact-reports",
    tags: ["impact", "report", "generate", "donor"]
  },
  {
    id: "create-donor-report",
    title: "Create Donor Report",
    description: "Generate donor report with financials and stories",
    prompt: "Create donor report for [scholarship name].",
    category: "impact-reports",
    tags: ["donor", "report", "create", "impact"]
  },
  {
    id: "scholarship-financials",
    title: "Scholarship Financials",
    description: "Financial summary for a scholarship",
    prompt: "Show financials for [scholarship name] scholarship.",
    category: "impact-reports",
    tags: ["financials", "scholarship", "summary", "fund"]
  },
  {
    id: "market-value-trend",
    title: "Market Value Trend",
    description: "View market value trends for a fund",
    prompt: "What's the market value trend for [scholarship name]?",
    category: "impact-reports",
    tags: ["market-value", "trend", "financials", "fund"]
  },
  {
    id: "student-stories",
    title: "Student Stories",
    description: "Get student quotes and stories for impact reports",
    prompt: "Get student stories for the [scholarship name] scholarship.",
    category: "impact-reports",
    tags: ["student", "stories", "quotes", "impact"]
  },
  {
    id: "impact-quotes",
    title: "Impact Quotes",
    description: "Student quotes for donor communications",
    prompt: "Show impact quotes for [fund name].",
    category: "impact-reports",
    tags: ["quotes", "impact", "student", "stories"]
  },

  // === EXECUTIVE ASSISTANT ===
  {
    id: "monthly-fundraising-report",
    title: "Monthly Fundraising Report",
    description: "Total raised by gift type and department",
    prompt: "Generate the monthly fundraising report for this month. Show total raised, breakdown by gift type (Annual, Major, Other), and top departments.",
    category: "executive-assistant",
    tags: ["report", "monthly", "fundraising", "executive", "summary"]
  },
  {
    id: "fiscal-year-summary-exec",
    title: "Fiscal Year Summary",
    description: "Year-end performance review",
    prompt: "Create a fiscal year summary for this fiscal year. Compare to previous year and highlight key achievements.",
    category: "executive-assistant",
    tags: ["fiscal-year", "annual", "summary", "performance", "executive"]
  },
  {
    id: "weekly-briefing-exec",
    title: "Give me a Weekly Briefing",
    description: "This week's advancement summary",
    prompt: "Give me a weekly briefing. What happened this week in gifts, pledges, and donor activity?",
    category: "executive-assistant",
    tags: ["weekly", "briefing", "summary", "recap", "executive"]
  },
  {
    id: "mgo-activity-summary",
    title: "MGO Activity Reports",
    description: "Contact reports and visits per MGO",
    prompt: "Show me the MGO activity summary for this month. How many contact reports did each gift officer file? Who is meeting the 40 reports/month target?",
    category: "executive-assistant",
    tags: ["mgo", "activity", "contact-reports", "visits", "metrics"]
  },
  {
    id: "executive-dashboard",
    title: "Give me the Executive Dashboard",
    description: "Full VP dashboard with all key metrics",
    prompt: "Give me the executive dashboard. Show monthly fundraising summary, MGO activity status, pipeline health, and year-over-year comparison.",
    category: "executive-assistant",
    tags: ["dashboard", "executive", "vp", "overview", "comprehensive"]
  },
];

// === UTILITY FUNCTIONS ===

/**
 * Get all prompts in a specific category
 */
export function getPromptsByCategory(categoryId: string): PromptItem[] {
  return advancementPrompts.filter(p => p.category === categoryId);
}

/**
 * Search prompts by query string (searches title, description, tags)
 */
export function searchPrompts(query: string): PromptItem[] {
  const normalized = query.toLowerCase().trim();
  if (!normalized) return advancementPrompts;

  return advancementPrompts.filter(p =>
    p.title.toLowerCase().includes(normalized) ||
    p.description.toLowerCase().includes(normalized) ||
    p.tags.some(tag => tag.toLowerCase().includes(normalized)) ||
    p.prompt.toLowerCase().includes(normalized)
  );
}

/**
 * Get a specific prompt by ID
 */
export function getPromptById(id: string): PromptItem | undefined {
  return advancementPrompts.find(p => p.id === id);
}

/**
 * Get prompts by tag
 */
export function getPromptsByTag(tag: string): PromptItem[] {
  const normalized = tag.toLowerCase();
  return advancementPrompts.filter(p =>
    p.tags.some(t => t.toLowerCase() === normalized)
  );
}

/**
 * Get all unique tags across prompts
 */
export function getAllTags(): string[] {
  const tags = new Set<string>();
  advancementPrompts.forEach(p => p.tags.forEach(t => tags.add(t)));
  return Array.from(tags).sort();
}

/**
 * Get category statistics
 */
export function getCategoryStats() {
  return advancementPromptCategories.map(cat => ({
    ...cat,
    promptCount: getPromptsByCategory(cat.id).length
  }));
}
