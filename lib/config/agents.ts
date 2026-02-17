// Agent Configuration for Macro Agents Menu

export type ColorScheme = 'violet' | 'emerald' | 'blue' | 'amber' | 'rose';

export interface AgentConfig {
  id: string;
  name: string;
  title: string;
  description: string;
  route: string;
  avatar: string;
  colorScheme: ColorScheme;
  capabilities: string[];
  isEnabled: boolean;
}

export const agents: AgentConfig[] = [
  {
    id: 'advisor',
    name: 'Advisor',
    title: 'AI Advisor',
    description: 'Your intelligent academic advising assistant',
    route: '/chat/advisor',
    avatar: '/agents/advisor.png',
    colorScheme: 'violet',
    capabilities: [
      'Degree planning & audit',
      'Early alert triage',
      'Meeting preparation',
      'Student risk analysis',
    ],
    isEnabled: true,
  },
  {
    id: 'admissions',
    name: 'Admissions',
    title: 'AI Admissions',
    description: 'Manage your enrollment pipeline and prospects',
    route: '/chat/admissions',
    avatar: '/agents/admissions.png',
    colorScheme: 'emerald',
    capabilities: [
      'Pipeline management',
      'Lead scoring & triage',
      'Outreach drafting',
      'Opportunity discovery',
    ],
    isEnabled: true,
  },
  {
    id: 'career',
    name: 'Career',
    title: 'AI Career',
    description: 'Career guidance and job placement support',
    route: '/chat/career',
    avatar: '/agents/career.png',
    colorScheme: 'blue',
    capabilities: [
      'Career exploration',
      'Resume building',
      'Interview preparation',
      'Internship matching',
    ],
    isEnabled: true,
  },
  {
    id: 'registrar',
    name: 'Registrar',
    title: 'AI Registrar',
    description: 'Course registration and academic records',
    route: '/chat/registrar',
    avatar: '/agents/registrar.png',
    colorScheme: 'amber',
    capabilities: [
      'Course registration',
      'Transcript management',
      'Academic calendar',
      'Policy guidance',
    ],
    isEnabled: true,
  },
  {
    id: 'advancement',
    name: 'Advancement',
    title: 'AI Advancement',
    description: 'Donor relations and alumni engagement',
    route: '/chat/advancement',
    avatar: '/agents/advancements.png',
    colorScheme: 'rose',
    capabilities: [
      'Donor management',
      'Fundraising support',
      'Alumni outreach',
      'Campaign planning',
    ],
    isEnabled: true,
  },
];

export function getEnabledAgents(): AgentConfig[] {
  return agents.filter((agent) => agent.isEnabled);
}

export function getAgentById(id: string): AgentConfig | undefined {
  return agents.find((agent) => agent.id === id);
}

// Color mapping for Tailwind classes (light/dark mode compatible)
export const colorSchemeClasses: Record<ColorScheme, {
  bg: string;
  bgHover: string;
  border: string;
  borderHover: string;
  text: string;
  textDark: string;
  glow: string;
  dot: string;
}> = {
  violet: {
    bg: 'bg-violet-50 dark:bg-violet-500/10',
    bgHover: 'hover:bg-violet-100 dark:hover:bg-violet-500/20',
    border: 'border-violet-200 dark:border-violet-500/20',
    borderHover: 'hover:border-violet-400 dark:hover:border-violet-500/50',
    text: 'text-violet-600 dark:text-violet-400',
    textDark: 'text-violet-700 dark:text-violet-300',
    glow: 'shadow-violet-200 dark:shadow-violet-500/20',
    dot: 'bg-violet-500',
  },
  emerald: {
    bg: 'bg-emerald-50 dark:bg-emerald-500/10',
    bgHover: 'hover:bg-emerald-100 dark:hover:bg-emerald-500/20',
    border: 'border-emerald-200 dark:border-emerald-500/20',
    borderHover: 'hover:border-emerald-400 dark:hover:border-emerald-500/50',
    text: 'text-emerald-600 dark:text-emerald-400',
    textDark: 'text-emerald-700 dark:text-emerald-300',
    glow: 'shadow-emerald-200 dark:shadow-emerald-500/20',
    dot: 'bg-emerald-500',
  },
  blue: {
    bg: 'bg-blue-50 dark:bg-blue-500/10',
    bgHover: 'hover:bg-blue-100 dark:hover:bg-blue-500/20',
    border: 'border-blue-200 dark:border-blue-500/20',
    borderHover: 'hover:border-blue-400 dark:hover:border-blue-500/50',
    text: 'text-blue-600 dark:text-blue-400',
    textDark: 'text-blue-700 dark:text-blue-300',
    glow: 'shadow-blue-200 dark:shadow-blue-500/20',
    dot: 'bg-blue-500',
  },
  amber: {
    bg: 'bg-amber-50 dark:bg-amber-500/10',
    bgHover: 'hover:bg-amber-100 dark:hover:bg-amber-500/20',
    border: 'border-amber-200 dark:border-amber-500/20',
    borderHover: 'hover:border-amber-400 dark:hover:border-amber-500/50',
    text: 'text-amber-600 dark:text-amber-400',
    textDark: 'text-amber-700 dark:text-amber-300',
    glow: 'shadow-amber-200 dark:shadow-amber-500/20',
    dot: 'bg-amber-500',
  },
  rose: {
    bg: 'bg-rose-50 dark:bg-rose-500/10',
    bgHover: 'hover:bg-rose-100 dark:hover:bg-rose-500/20',
    border: 'border-rose-200 dark:border-rose-500/20',
    borderHover: 'hover:border-rose-400 dark:hover:border-rose-500/50',
    text: 'text-rose-600 dark:text-rose-400',
    textDark: 'text-rose-700 dark:text-rose-300',
    glow: 'shadow-rose-200 dark:shadow-rose-500/20',
    dot: 'bg-rose-500',
  },
};
