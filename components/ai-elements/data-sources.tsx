'use client';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import { DatabaseIcon, ChevronDownIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { useState } from 'react';

/**
 * Logo paths for data source systems
 * Uses icons from /public/integrations/ and /public/icons/
 */
const SOURCE_LOGOS: Record<string, string> = {
  // External integrations
  'Populi SIS': '/icons/populi.svg',
  'Canvas LMS': '/integrations/canvas.svg',
  'Salesforce': '/integrations/salesforce.svg',
  'Google Calendar': '/integrations/googlecalendar.svg',

  // Internal systems with matching icons
  'Calendar System': '/icons/calendar.svg',
  'Financial Aid System': '/icons/financial-wellness-help.svg',
  'Early Alert System': '/icons/alerts.svg',
  'Course Catalog': '/icons/course.svg',
  'Registration System': '/icons/course.svg',
  'Meeting Notes': '/icons/note.svg',
  'Graduation Analytics': '/icons/grad.svg',
  'Degree Audit System': '/icons/grad.svg',
  'Degree Planning': '/icons/grad.svg',
  'Advising System': '/icons/screen-users-solid.svg',
  'Academic Programs': '/icons/books-solid.svg',
  'Support Services': '/icons/lightbulb-on-solid.svg',
  'Risk Analytics': '/icons/ai-star.svg',
};

/**
 * Map tool names to their data source systems
 * IMPORTANT: Tool names must match exactly with the exported tool functions (without "Tool" suffix)
 * To list all tools, run: grep -r "export const.*Tool = tool" lib/tools
 */
const TOOL_SOURCE_MAP: Record<string, { system: string; icon?: string; description?: string }> = {
  // Student Information System (SIS) / Populi
  getStudentAcademicRecord: { system: 'Populi SIS', description: 'Student academic records' },
  getStudentCourseDetails: { system: 'Populi SIS', description: 'Course enrollment details' },
  getStudentAdvisingHistory: { system: 'Populi SIS', description: 'Advising session history' },
  searchStudentByName: { system: 'Populi SIS', description: 'Student directory' },
  getStudentDegreeStatus: { system: 'Populi SIS', description: 'Degree progress' },

  // Financial Aid System
  getStudentFinancialAidData: { system: 'Financial Aid System', description: 'Aid status and awards' },

  // Canvas LMS
  getStudentLMSEngagement: { system: 'Canvas LMS', description: 'Learning engagement data' },

  // Caseload / Advising System (Salesforce Student Success Hub)
  getAdvisorCaseload: { system: 'Salesforce', description: 'Advisor caseload data' },
  calculateRiskScore: { system: 'Risk Analytics', description: 'Risk score calculation' },

  // Early Alert System (Salesforce Education Cloud)
  getPendingAlerts: { system: 'Salesforce', description: 'Student alerts' },
  categorizeAlert: { system: 'Salesforce', description: 'Alert triage' },
  recommendAlertAction: { system: 'Salesforce', description: 'Action recommendations' },
  bulkAssignAlerts: { system: 'Salesforce', description: 'Alert assignments' },

  // Degree Audit System
  runDegreeAudit: { system: 'Degree Audit System', description: 'Degree requirements audit' },
  generateDegreeAuditReport: { system: 'Degree Audit System', description: 'Audit report generation' },
  verifyGraduationEligibility: { system: 'Degree Audit System', description: 'Graduation eligibility' },
  identifyMissingRequirements: { system: 'Degree Audit System', description: 'Missing requirements' },
  getDegreeRequirements: { system: 'Degree Audit System', description: 'Degree requirements' },

  // Course Catalog / Registration
  getCourseCatalog: { system: 'Course Catalog', description: 'Available courses' },
  checkCourseAvailability: { system: 'Registration System', description: 'Course availability' },
  checkCreditPace: { system: 'Registration System', description: 'Credit pace check' },
  checkSubstitutionEligibility: { system: 'Registration System', description: 'Substitution eligibility' },

  // Major/Program System
  analyzeMajorFit: { system: 'Academic Programs', description: 'Major fit analysis' },
  compareDegreeRequirements: { system: 'Academic Programs', description: 'Degree comparison' },
  generateTransitionPlan: { system: 'Academic Programs', description: 'Transition planning' },
  calculateMajorChangeImpact: { system: 'Academic Programs', description: 'Major change impact' },

  // Intervention / Support System (Salesforce Case Management)
  recommendIntervention: { system: 'Salesforce', description: 'Intervention recommendations' },
  createInterventionCase: { system: 'Salesforce', description: 'Case management' },
  trackInterventionProgress: { system: 'Salesforce', description: 'Progress tracking' },
  measureInterventionEffectiveness: { system: 'Salesforce', description: 'Effectiveness measurement' },
  coordinateMultiDepartmentSupport: { system: 'Salesforce', description: 'Multi-department coordination' },

  // Meeting / Notes System
  createMeetingNotes: { system: 'Meeting Notes', description: 'Session documentation' },
  extractActionItems: { system: 'Meeting Notes', description: 'Action items' },
  scheduleFollowUp: { system: 'Calendar System', description: 'Follow-up scheduling' },

  // Graduation Analysis
  calculateGraduationTimeline: { system: 'Graduation Analytics', description: 'Timeline analysis' },
  identifyBlockingCourses: { system: 'Graduation Analytics', description: 'Blocker identification' },
  generateRecoveryScenarios: { system: 'Graduation Analytics', description: 'Recovery planning' },

  // Degree Planning
  generateDegreePlan: { system: 'Degree Planning', description: 'Plan generation' },
  optimizeCourseSequence: { system: 'Degree Planning', description: 'Sequence optimization' },
  updatePlanAfterGrade: { system: 'Degree Planning', description: 'Plan updates' },
  suggestElectives: { system: 'Degree Planning', description: 'Elective suggestions' },
  validatePlanFeasibility: { system: 'Degree Planning', description: 'Plan validation' },
};

/**
 * Extract unique data sources from tool parts
 */
export function extractDataSources(parts: Array<{ type: string; state?: string }>): Array<{
  system: string;
  tools: string[];
  description?: string;
}> {
  const sourceMap = new Map<string, { tools: string[]; description?: string }>();

  for (const part of parts) {
    if (!part.type.startsWith('tool-')) continue;

    // Only include tools that have completed (output available)
    if (part.state !== 'output-available') continue;

    const toolName = part.type.replace('tool-', '');
    const sourceInfo = TOOL_SOURCE_MAP[toolName];

    if (sourceInfo) {
      const existing = sourceMap.get(sourceInfo.system);
      if (existing) {
        if (!existing.tools.includes(toolName)) {
          existing.tools.push(toolName);
        }
      } else {
        sourceMap.set(sourceInfo.system, {
          tools: [toolName],
          description: sourceInfo.description,
        });
      }
    }
  }

  return Array.from(sourceMap.entries()).map(([system, data]) => ({
    system,
    ...data,
  }));
}

export type DataSourcesProps = ComponentProps<'div'> & {
  sources: Array<{ system: string; tools: string[]; description?: string }>;
};

export const DataSources = ({ className, sources, ...props }: DataSourcesProps) => {
  const [isOpen, setIsOpen] = useState(false);

  if (sources.length === 0) return null;

  return (
    <Collapsible
      className={cn('not-prose mb-4 text-xs', className)}
      open={isOpen}
      onOpenChange={setIsOpen}
      {...props}
    >
      <CollapsibleTrigger className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
        <DatabaseIcon className="h-3.5 w-3.5" />
        <span className="font-medium">Data from {sources.length} source{sources.length !== 1 ? 's' : ''}</span>
        <ChevronDownIcon className={cn(
          "h-3.5 w-3.5 transition-transform",
          isOpen ? "rotate-180" : "rotate-0"
        )} />
      </CollapsibleTrigger>
      <CollapsibleContent
        className={cn(
          'mt-2 flex flex-wrap gap-2',
          'data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-top-2',
          'data-[state=open]:slide-in-from-top-2 outline-none',
          'data-[state=closed]:animate-out data-[state=open]:animate-in'
        )}
      >
        {sources.map((source) => (
          <DataSourceBadge key={source.system} source={source} />
        ))}
      </CollapsibleContent>
    </Collapsible>
  );
};

type DataSourceBadgeProps = {
  source: { system: string; tools: string[]; description?: string };
};

const DataSourceBadge = ({ source }: DataSourceBadgeProps) => {
  const badgeStyle = getSourceBadgeStyle(source.system);
  const logoPath = SOURCE_LOGOS[source.system];

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border',
        badgeStyle
      )}
      title={source.description || `Queried ${source.tools.length} endpoint(s)`}
    >
      {logoPath ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logoPath}
          alt={source.system}
          className="h-3.5 w-3.5 object-contain"
        />
      ) : (
        <DatabaseIcon className="h-3 w-3" />
      )}
      <span>{source.system}</span>
    </div>
  );
};

/**
 * Get badge styling based on source system type
 */
function getSourceBadgeStyle(system: string): string {
  const styles: Record<string, string> = {
    // Core SIS/LMS
    'Populi SIS': 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    'Canvas LMS': 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
    // CRM / Student Success
    'Salesforce': 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
    // Other systems
    'Financial Aid System': 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20',
    'Risk Analytics': 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    'Degree Audit System': 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20',
    'Course Catalog': 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    'Registration System': 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
    'Academic Programs': 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20',
    'Meeting Notes': 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
    'Calendar System': 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    'Graduation Analytics': 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    'Degree Planning': 'bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400 border-fuchsia-500/20',
  };

  return styles[system] || 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20';
}

DataSources.displayName = 'DataSources';
