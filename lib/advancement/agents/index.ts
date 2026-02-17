/**
 * Advancement Agent Configuration
 *
 * Defines the advancement-specific agents and their prompt mappings.
 */

import { Briefcase, Users, Search, DollarSign, Gift, TrendingUp, type LucideIcon } from 'lucide-react';

export interface AdvancementAgent {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
  color: string;
  promptIds: string[];
  suggestedPrompts?: Array<{ id: string; title: string; description: string; prompt: string }>;
}

/**
 * Advancement agent definitions with their associated prompt IDs
 */
export const advancementAgents: AdvancementAgent[] = [
  {
    id: 'executive-assistant',
    icon: Briefcase,
    title: 'Executive Assistant',
    description: 'VP-level reports, board prep, MGO activity',
    color: 'slate',
    promptIds: [
      'monthly-fundraising-report',
      'fiscal-year-summary-exec',
      'weekly-briefing-exec',
      'mgo-activity-summary',
      'executive-dashboard',
    ],
  },
  {
    id: 'donor-relations',
    icon: Users,
    title: 'Donor Relations',
    description: 'Stewardship, acknowledgments, scholarships',
    color: 'purple',
    promptIds: [
      'unacknowledged-gifts',
      'donors-needing-contact',
      'draft-thank-you-email',
      'draft-solicitation-email',
      'draft-lapsed-donor-email',
      'draft-event-invite',
      'scholarship-awardees',
      'scholarship-details',
      'search-scholarships',
      'endowed-scholarships',
      'scholarship-donors',
      'student-scholarships',
      'stewardship-dashboard',
      'completed-thank-yous',
      'generate-impact-report',
      'create-donor-report',
      'scholarship-financials',
      'market-value-trend',
      'student-stories',
      'impact-quotes',
      'compliance-dashboard',
      'compliance-status',
      'overdue-reports',
      'overdue-stewardship-reports',
      'missing-thank-yous',
      'missing-thank-yous-scholarship',
      'upcoming-deadlines',
      'stewardship-deadlines',
    ],
  },
  {
    id: 'prospect-research',
    icon: Search,
    title: 'Prospect Research',
    description: 'Wealth screening, capacity analysis',
    color: 'blue',
    promptIds: [
      'capacity-screening',
      'find-crescendo-donors',
      'find-middle-tier',
      'unassigned-high-value',
      'trip-planning',
      'donor-profile-deep',
      'giving-summary',
      'research-prospect-web',
      'corporate-matching-check',
      'news-search',
    ],
  },
  {
    id: 'major-giving',
    icon: DollarSign,
    title: 'Major Giving',
    description: 'Pipeline, $10k+ donors, revenue assurance',
    color: 'emerald',
    promptIds: [
      'major-donors-analysis',
      'portfolio-summary',
      'prioritize-visits',
      'overdue-pledges',
      'high-risk-revenue',
      'pledge-status',
      'pattern-deviations',
      'today-priorities',
    ],
  },
  {
    id: 'planned-giving',
    icon: Gift,
    title: 'Planned Giving',
    description: 'Bequests, estate gifts, legacy society',
    color: 'amber',
    promptIds: [],
    suggestedPrompts: [
      {
        id: 'planned-giving-prospects',
        title: 'Find Planned Giving Prospects',
        description: 'Donors over 65 with high lifetime giving',
        prompt: 'Find donors over 65 with $50k+ lifetime giving who might be good planned giving prospects.',
      },
      {
        id: 'bequest-pipeline',
        title: 'Bequest Pipeline',
        description: 'Show prospects with bequest intentions',
        prompt: 'Show me prospects who have indicated bequest intentions or are in our legacy society.',
      },
      {
        id: 'legacy-society-members',
        title: 'Legacy Society Members',
        description: 'List current legacy society members',
        prompt: 'Who are members of our planned giving or legacy society? Show their giving history.',
      },
      {
        id: 'estate-gift-cultivation',
        title: 'Estate Gift Cultivation',
        description: 'Draft planned giving cultivation email',
        prompt: 'Draft a planned giving cultivation email for a loyal donor who might consider a bequest.',
      },
    ],
  },
  {
    id: 'annual-giving',
    icon: TrendingUp,
    title: 'Annual Giving',
    description: 'LYBUNT/SYBUNT, retention, alumni',
    color: 'rose',
    promptIds: [
      'lybunt-analysis',
      'sybunt-analysis',
      'retention-rate',
      'giving-by-constituency',
      'alumni-engagement',
      'recent-graduates',
      'multi-year-analysis',
      'giving-frequency-analysis',
      'explain-lybunt',
      'explain-sybunt',
      'major-donor-definition',
      'giving-levels',
    ],
  },
];

// Color mapping for agent cards
export const agentColorStyles: Record<string, { bg: string; text: string; hover: string; border: string; iconBg: string }> = {
  slate: {
    bg: 'bg-slate-50 dark:bg-slate-500/10',
    text: 'text-slate-600 dark:text-slate-400',
    hover: 'hover:bg-slate-100 dark:hover:bg-slate-500/20',
    border: 'border-slate-200 dark:border-slate-500/30',
    iconBg: 'bg-slate-100 dark:bg-slate-500/20',
  },
  purple: {
    bg: 'bg-purple-50 dark:bg-purple-500/10',
    text: 'text-purple-600 dark:text-purple-400',
    hover: 'hover:bg-purple-100 dark:hover:bg-purple-500/20',
    border: 'border-purple-200 dark:border-purple-500/30',
    iconBg: 'bg-purple-100 dark:bg-purple-500/20',
  },
  blue: {
    bg: 'bg-blue-50 dark:bg-blue-500/10',
    text: 'text-blue-600 dark:text-blue-400',
    hover: 'hover:bg-blue-100 dark:hover:bg-blue-500/20',
    border: 'border-blue-200 dark:border-blue-500/30',
    iconBg: 'bg-blue-100 dark:bg-blue-500/20',
  },
  emerald: {
    bg: 'bg-emerald-50 dark:bg-emerald-500/10',
    text: 'text-emerald-600 dark:text-emerald-400',
    hover: 'hover:bg-emerald-100 dark:hover:bg-emerald-500/20',
    border: 'border-emerald-200 dark:border-emerald-500/30',
    iconBg: 'bg-emerald-100 dark:bg-emerald-500/20',
  },
  amber: {
    bg: 'bg-amber-50 dark:bg-amber-500/10',
    text: 'text-amber-600 dark:text-amber-400',
    hover: 'hover:bg-amber-100 dark:hover:bg-amber-500/20',
    border: 'border-amber-200 dark:border-amber-500/30',
    iconBg: 'bg-amber-100 dark:bg-amber-500/20',
  },
  rose: {
    bg: 'bg-rose-50 dark:bg-rose-500/10',
    text: 'text-rose-600 dark:text-rose-400',
    hover: 'hover:bg-rose-100 dark:hover:bg-rose-500/20',
    border: 'border-rose-200 dark:border-rose-500/30',
    iconBg: 'bg-rose-100 dark:bg-rose-500/20',
  },
};

export default advancementAgents;
