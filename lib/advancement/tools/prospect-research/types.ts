/**
 * Prospect Research Types
 *
 * Types for the deep prospect research agent.
 */

export interface ProspectResearchBrief {
  // Header Information
  header: {
    name: string;
    credentials?: string;
    title?: string;
    organization?: string;
    age?: string;
    spouse?: string;
    address?: string;
    email?: string;
    capacityRating?: string;
    totalGiving: string;
    mostRecentGift: string;
    capacity: string;
    estimatedAssets: string;
  };

  // Background & Career
  background: {
    summary: string;
    career: CareerEntry[];
    education: EducationEntry[];
    family?: string;
  };

  // Wealth Indicators
  wealth: {
    summary: string;
    compensation?: string;
    stockHoldings?: string;
    realEstate?: string;
    otherAssets?: string;
    indicators: WealthIndicator[];
  };

  // Philanthropy
  philanthropy: {
    summary: string;
    totalEstimatedGiving?: string;
    gifts: PhilanthropicGift[];
    focus_areas?: string[];
  };

  // Board Memberships & Affiliations
  affiliations: {
    current: Affiliation[];
    former: Affiliation[];
  };

  // Institution-Specific Information
  institutionConnection: {
    affiliations: string[];
    contactHistory: ContactEntry[];
    notableConnections: string[];
  };

  // Recent News & Events
  news: NewsItem[];

  // AI-Generated Insights
  insights: {
    engagementStrategy: string[];
    talkingPoints: string[];
    askAmount?: string;
    askTiming?: string;
    potentialConcerns?: string[];
    connectionOpportunities?: string[];
  };

  // Next Steps
  nextSteps: ActionItem[];

  // Metadata
  metadata: {
    generatedAt: string;
    model: string;
    sources: string[];
    confidence: 'high' | 'medium' | 'low';
    dataGaps?: string[];
  };

  // Raw markdown output (for direct Perplexity responses)
  _rawMarkdown?: string;
}

export interface CareerEntry {
  title: string;
  organization: string;
  period?: string;
  description?: string;
  current?: boolean;
}

export interface EducationEntry {
  degree: string;
  institution: string;
  year?: string;
  honors?: string;
}

export interface WealthIndicator {
  type: 'compensation' | 'stock' | 'real_estate' | 'business' | 'inheritance' | 'other';
  description: string;
  estimatedValue?: string;
  source?: string;
  year?: string;
}

export interface PhilanthropicGift {
  recipient: string;
  amount?: string;
  year?: string;
  purpose?: string;
  source?: string;
}

export interface Affiliation {
  organization: string;
  role: string;
  period?: string;
  type?: 'board' | 'advisory' | 'membership' | 'volunteer' | 'other';
}

export interface ContactEntry {
  date: string;
  type: string;
  summary: string;
  outcome?: string;
  nextAction?: string;
}

export interface NewsItem {
  headline: string;
  source: string;
  date: string;
  summary: string;
  url?: string;
  relevance: 'high' | 'medium' | 'low';
}

export interface ActionItem {
  action: string;
  priority: 'high' | 'medium' | 'low';
  deadline?: string;
  owner?: string;
  notes?: string;
}

export interface ResearchQuery {
  prospectName: string;
  organization?: string;
  additionalContext?: string;
}

export interface WebSearchResult {
  query: string;
  category: 'career' | 'wealth' | 'philanthropy' | 'news' | 'affiliations' | 'general';
  results: {
    title: string;
    url: string;
    snippet: string;
  }[];
}
