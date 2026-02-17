/**
 * Tool-to-Card Mapping for Generative UI
 *
 * Maps tool outputs to their corresponding UI card components
 * following AI SDK v5 patterns for streaming UI.
 */

import React from 'react';
import { CaseloadSummaryCard } from '@/components/cards/CaseloadSummaryCard/CaseloadSummaryCard';
import AlertCard from '@/components/cards/AlertCard/AlertCard';
import ProgressCard from '@/components/cards/ProgressCard/ProgressCard';
import TimelineCard from '@/components/cards/TimelineCard/TimelineCard';
import SummaryCard from '@/components/cards/SummaryCard/SummaryCard';
import StudentAlertCard from '@/components/cards/StudentAlertCard/StudentAlertCard';
import InterventionHistoryCard from '@/components/cards/InterventionHistoryCard/InterventionHistoryCard';
import MetricSummaryCard from '@/components/cards/MetricSummaryCard/MetricSummaryCard';
import TableGridCard from '@/components/cards/TableGridCard/TableGridCard';
import PlanCard from '@/components/cards/PlanCard/PlanCard';
import ComparisonCard from '@/components/cards/ComparisonCard/ComparisonCard';
import ImpactCard from '@/components/cards/ImpactCard/ImpactCard';

// Advancement Cards
import AdvancementRundownCard from '@/components/cards/AdvancementRundownCard/AdvancementRundownCard';
import CampaignPerformanceCard from '@/components/cards/CampaignPerformanceCard/CampaignPerformanceCard';
import DataInsightCard from '@/components/cards/DataInsightCard/DataInsightCard';
import DataTableCard from '@/components/cards/DataTableCard/DataTableCard';
import DonorGivingHistoryCard from '@/components/cards/DonorGivingHistoryCard/DonorGivingHistoryCard';
import DonorGridCard from '@/components/cards/DonorGridCard/DonorGridCard';
import EmailPreviewCard from '@/components/cards/EmailPreviewCard/EmailPreviewCard';
import ErrorCard from '@/components/cards/ErrorCard/ErrorCard';
import MajorGiftPipelineCard from '@/components/cards/MajorGiftPipelineCard/MajorGiftPipelineCard';
import OverduePledgesCard from '@/components/cards/OverduePledgesCard/OverduePledgesCard';
import PatternDeviationCard from '@/components/cards/PatternDeviationCard/PatternDeviationCard';
import ProspectResearchCard from '@/components/cards/ProspectResearchCard/ProspectResearchCard';
import PortfolioOverviewCard from '@/components/cards/PortfolioOverviewCard/PortfolioOverviewCard';

// Tool output types (simplified - expand as needed)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ToolOutput = any;

interface ToolCardConfig {
  loadingText: string;
  render: (output: ToolOutput) => React.ReactNode;
}

/**
 * Maps tool names to their card configurations
 * Tool names match the keys in the tools object passed to streamText
 */
export const toolCardMapping: Record<string, ToolCardConfig> = {
  // ============================================================================
  // Document & Canvas Tools (suppress output - handled by dedicated cards)
  // ============================================================================

  createDocument: {
    loadingText: 'Creating document...',
    render: () => null, // Document output handled by DocumentCard in chat-panel
  },

  createCanvas: {
    loadingText: 'Creating canvas...',
    render: () => null, // Canvas output handled by CanvasCard in chat-panel
  },

  // ============================================================================
  // Agent 1: AppointmentPrepAgent Tools
  // ============================================================================

  getStudentAcademicRecord: {
    loadingText: 'Loading academic record...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      return (
        <SummaryCard
          title="Academic Record"
          metrics={[
            { label: 'Cumulative GPA', value: data.cumulative_gpa?.toFixed(2) || 'N/A' },
            { label: 'Term GPA', value: data.term_gpa?.toFixed(2) || 'N/A' },
            { label: 'Credits Completed', value: data.credits_completed || 0 },
            { label: 'Credits Remaining', value: data.credits_remaining || 0 },
            { label: 'Standing', value: data.academic_standing || 'N/A' },
            { label: 'Status', value: data.enrollment_status || 'N/A' },
          ]}
        />
      );
    },
  },

  getStudentCourseDetails: {
    loadingText: 'Loading course details...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      const courses = data.courses || [];

      // Transform row data to column-oriented format for TableGridCard
      const tableData = [
        { columnKey: 'course_code', data: courses.map((c: ToolOutput) => c.course_code || '') },
        { columnKey: 'course_name', data: courses.map((c: ToolOutput) => c.course_name || '') },
        { columnKey: 'grade', data: courses.map((c: ToolOutput) => c.current_grade || 'N/A') },
        { columnKey: 'engagement', data: courses.map((c: ToolOutput) => `${c.engagement_score || 0}%`) },
      ];

      return (
        <TableGridCard
          studentName={`Current Courses - ${data.term}`}
          columns={[
            { columnKey: 'course_code', columnLabel: 'Course' },
            { columnKey: 'course_name', columnLabel: 'Name' },
            { columnKey: 'grade', columnLabel: 'Grade' },
            { columnKey: 'engagement', columnLabel: 'Engagement' },
          ]}
          data={tableData}
        />
      );
    },
  },

  getStudentAdvisingHistory: {
    loadingText: 'Loading advising history...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      return (
        <div className="flex flex-col gap-3">
          <SummaryCard
            title="Advising History"
            metrics={[
              { label: 'Total Meetings', value: data.meetings?.length || 0 },
              { label: 'Open Alerts', value: data.alerts?.filter((a: ToolOutput) => a.status === 'open').length || 0 },
            ]}
          />
        </div>
      );
    },
  },

  getStudentFinancialAidData: {
    loadingText: 'Loading financial aid data...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      const hasHolds = data.holds && data.holds.length > 0;
      return (
        <div className="flex flex-col gap-3">
          <SummaryCard
            title="Financial Aid Summary"
            metrics={[
              { label: 'Outstanding Balance', value: `$${data.outstanding_balance?.toFixed(2) || '0.00'}` },
              { label: 'Active Holds', value: data.holds?.length || 0, color: hasHolds ? 'var(--error)' : undefined },
              { label: 'Aid Packages', value: data.aid_packages?.length || 0 },
            ]}
          />
          {hasHolds && (
            <AlertCard
              content={`Financial hold: ${data.holds[0].description}`}
              priority="critical"
            />
          )}
        </div>
      );
    },
  },

  getStudentDegreeStatus: {
    loadingText: 'Loading degree status...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      return (
        <div className="flex flex-col gap-3">
          <ProgressCard
            title="Degree Progress"
            current={data.completed_requirements || 0}
            total={data.total_requirements || 1}
            description={`${data.major} - ${data.on_track ? 'On Track' : 'Behind Schedule'}`}
          />
        </div>
      );
    },
  },

  // ============================================================================
  // Agent 2: CaseloadMonitorAgent Tools
  // ============================================================================

  getAdvisorCaseload: {
    loadingText: 'Loading advisor caseload...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      return (
        <CaseloadSummaryCard
          title="Advisor Caseload"
          totalStudents={data.total_students}
          totalAlerts={data.at_risk_count}
          criticalAlerts={data.critical_count}
        />
      );
    },
  },

  getStudentLMSEngagement: {
    loadingText: 'Loading LMS engagement data...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      return (
        <SummaryCard
          title="LMS Engagement"
          metrics={[
            { label: 'Overall Score', value: `${data.overall_engagement_score || data.engagement_score || 0}%`, color: (data.overall_engagement_score || data.engagement_score || 0) < 50 ? 'var(--error)' : undefined },
            { label: 'Total Logins', value: data.total_logins || 0 },
            { label: 'Submissions', value: data.assignment_submissions || 0 },
            { label: 'Discussion Posts', value: data.discussion_posts || 0 },
          ]}
        />
      );
    },
  },

  calculateRiskScore: {
    loadingText: 'Calculating risk score...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      return (
        <SummaryCard
          title="Risk Assessment"
          metrics={[
            { label: 'Overall Risk', value: data.overall_risk_level || 'N/A', color: data.overall_risk_level === 'critical' || data.overall_risk_level === 'high' ? 'var(--error)' : undefined },
            { label: 'Academic Risk', value: data.academic_risk_score || 0 },
            { label: 'Engagement Risk', value: data.engagement_risk_score || 0 },
            { label: 'Financial Risk', value: data.financial_risk_score || 0 },
          ]}
        />
      );
    },
  },

  // ============================================================================
  // Agent 3: EarlyAlertTriageAgent Tools
  // ============================================================================

  getOpenAlerts: {
    loadingText: 'Loading open alerts...',
    render: (output) => {
      if (!output.success || !output.alerts) return null;
      return (
        <div className="flex flex-col gap-2">
          <MetricSummaryCard
            title="Open Alerts"
            value={output.total || output.alerts.length}
          />
          {output.alerts.slice(0, 5).map((alert: ToolOutput, i: number) => (
            <AlertCard
              key={i}
              content={alert.description || alert.title}
              priority={alert.severity?.toLowerCase() || 'medium'}
            />
          ))}
        </div>
      );
    },
  },

  categorizeAlert: {
    loadingText: 'Categorizing alert...',
    render: (output) => {
      if (!output.success) return null;
      return (
        <SummaryCard
          title="Alert Categorization"
          metrics={[
            { label: 'Category', value: output.recommended_type || 'Unknown' },
            { label: 'Confidence', value: `${output.confidence_score || 0}%` },
            { label: 'Suggested Severity', value: output.suggested_severity || 'N/A' },
          ]}
          description={output.reasoning}
        />
      );
    },
  },

  // ============================================================================
  // Agent 5: GraduationRiskAnalyzer Tools
  // ============================================================================

  checkCreditPace: {
    loadingText: 'Checking credit pace...',
    render: (output) => {
      if (!output.success) return null;
      return (
        <ProgressCard
          title="Credit Pace"
          current={output.credits_completed || 0}
          total={output.credits_required || 120}
          description={output.on_pace ? 'On pace for graduation' : `Need ${output.credits_needed_per_semester} credits/semester`}
        />
      );
    },
  },

  calculateGraduationTimeline: {
    loadingText: 'Calculating graduation timeline...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      return (
        <TimelineCard
          title="Graduation Timeline"
          expected={{ date: data.expected_graduation, label: 'Expected' }}
          projected={{ date: data.projected_graduation, label: 'Projected' }}
          status={data.on_track ? 'on-track' : 'at-risk'}
          description={`${data.semesters_remaining} semesters remaining`}
        />
      );
    },
  },

  generateRecoveryScenarios: {
    loadingText: 'Generating recovery scenarios...',
    render: (output) => {
      if (!output.success || !output.scenarios) return null;
      return (
        <div className="flex flex-col gap-3">
          {output.scenarios.map((scenario: ToolOutput, i: number) => (
            <PlanCard
              key={i}
              title={`${scenario.scenario_name} - ${scenario.feasibility || 'N/A'}`}
              planType="recovery"
              steps={scenario.steps?.map((s: ToolOutput) => ({
                title: s.action || s.step || 'Action',
                description: scenario.description,
                date: scenario.projected_graduation,
              })) || []}
            />
          ))}
        </div>
      );
    },
  },

  // ============================================================================
  // Agent 6: MajorChangeAdvisorAgent Tools
  // ============================================================================

  analyzeMajorFit: {
    loadingText: 'Analyzing major fit...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      return (
        <div className="flex flex-col gap-3">
          <ProgressCard
            title={`${data.current_major} Fit Score`}
            current={data.fit_score || 0}
            total={100}
            variant="radial"
          />
          <SummaryCard
            title="Major Analysis"
            metrics={[
              { label: 'Major GPA', value: data.performance_in_major_courses?.major_gpa?.toFixed(2) || 'N/A' },
              { label: 'Overall GPA', value: data.performance_in_major_courses?.overall_gpa?.toFixed(2) || 'N/A' },
              { label: 'Courses Passed', value: data.performance_in_major_courses?.courses_passed || 0 },
            ]}
          />
        </div>
      );
    },
  },

  calculateMajorChangeImpact: {
    loadingText: 'Calculating major change impact...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      return (
        <ImpactCard
          title={`Impact: ${data.current_major} → ${data.proposed_major}`}
          metrics={[
            {
              label: 'Timeline',
              current: data.timeline_impact?.current_graduation || 'Current',
              impact: `+${data.timeline_impact?.additional_semesters || 0} semesters`,
              change: data.timeline_impact?.additional_semesters > 1 ? 'negative' : 'neutral'
            },
            {
              label: 'Financial',
              current: 'Base tuition',
              impact: `+$${data.financial_impact?.additional_tuition_cost?.toLocaleString() || 0}`,
              change: data.financial_impact?.additional_tuition_cost > 10000 ? 'negative' : 'neutral'
            },
            {
              label: 'Credits',
              current: `${data.financial_impact?.transferable_credits || 0} transferable`,
              impact: `${data.financial_impact?.lost_credits || 0} credits lost`,
              change: data.financial_impact?.lost_credits > 15 ? 'negative' : 'neutral'
            },
          ]}
        />
      );
    },
  },

  compareDegreeRequirements: {
    loadingText: 'Comparing degree requirements...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      return (
        <ComparisonCard
          title="Degree Requirements Comparison"
          options={[
            {
              title: 'Credit Analysis',
              metrics: [
                { label: 'Overlapping Credits', value: `${data.overlapping_credits || 0}`, highlight: true },
                { label: 'Additional Needed', value: `${data.additional_credits_needed || 0}` },
                { label: 'Wasted Credits', value: `${data.wasted_credits || 0}` },
              ],
            },
          ]}
        />
      );
    },
  },

  // ============================================================================
  // Agent 7: DegreeAuditAgent Tools
  // ============================================================================

  runDegreeAudit: {
    loadingText: 'Running degree audit...',
    render: (output) => {
      if (!output.success || !output.audit) return null;
      return (
        <div className="flex flex-col gap-3">
          <ProgressCard
            title="Degree Completion"
            current={output.completion_rate || 0}
            total={100}
            variant="radial"
            description={output.message}
          />
          <SummaryCard
            title="Requirements Summary"
            metrics={[
              { label: 'Complete', value: output.summary?.complete || 0, color: 'var(--success)' },
              { label: 'In Progress', value: output.summary?.in_progress || 0, color: 'var(--warning)' },
              { label: 'Not Started', value: output.summary?.not_started || 0, color: 'var(--text-tertiary)' },
            ]}
          />
        </div>
      );
    },
  },

  verifyGraduationEligibility: {
    loadingText: 'Verifying graduation eligibility...',
    render: (output) => {
      if (!output.success) return null;
      return (
        <div className="flex flex-col gap-3">
          <AlertCard
            content={output.is_eligible
              ? '✅ Student is eligible to graduate!'
              : `❌ ${output.blockers?.length || 0} blocker(s) preventing graduation`}
            priority={output.is_eligible ? 'success' : 'critical'}
          />
          {!output.is_eligible && output.blockers?.map((blocker: ToolOutput, i: number) => (
            <AlertCard
              key={i}
              content={`${blocker.type}: ${blocker.description}`}
              priority="high"
            />
          ))}
        </div>
      );
    },
  },

  // ============================================================================
  // Agent 8: DegreePlanningAgent Tools
  // ============================================================================

  generateDegreePlan: {
    loadingText: 'Generating degree plan...',
    render: (output) => {
      if (!output.success || !output.plan) return null;
      const plan = output.plan;
      return (
        <PlanCard
          title={`Degree Plan - Graduate ${plan.target_graduation}`}
          planType="semester"
          totalSteps={plan.total_semesters || plan.semesters?.length}
          steps={plan.semesters?.slice(0, 6).map((sem: ToolOutput) => ({
            title: `${sem.term} ${sem.year}`,
            description: `${sem.courses?.length || 0} courses (${sem.total_credits} credits)`,
            courses: sem.courses?.map((c: ToolOutput) => c.course_code || c) || [],
          })) || []}
        />
      );
    },
  },

  // ============================================================================
  // Agent 9: InterventionCoordinatorAgent Tools
  // ============================================================================

  recommendIntervention: {
    loadingText: 'Recommending intervention...',
    render: (output) => {
      if (!output.success) return null;
      return (
        <SummaryCard
          title="Intervention Recommendation"
          metrics={[
            { label: 'Type', value: output.intervention_type?.replace(/_/g, ' ') || 'N/A' },
            { label: 'Priority', value: output.priority || 'N/A', color: output.priority === 'urgent' ? 'var(--error)' : undefined },
            { label: 'Timeline', value: output.timeline || 'N/A' },
          ]}
          description={output.rationale}
        />
      );
    },
  },

  trackInterventionProgress: {
    loadingText: 'Tracking intervention progress...',
    render: (output) => {
      if (!output.success) return null;
      return (
        <InterventionHistoryCard
          interventions={output.interventions?.map((i: ToolOutput) => ({
            type: i.intervention_type,
            date: i.initiated_at,
            status: i.status,
            outcome: i.outcome,
          })) || []}
        />
      );
    },
  },

  // ============================================================================
  // Scribe Agent Tools
  // ============================================================================

  extractActionItems: {
    loadingText: 'Extracting action items...',
    render: (output) => {
      if (!output.success || !output.action_items) return null;
      const items = output.action_items || [];

      // Transform row data to column-oriented format for TableGridCard
      const tableData = [
        { columnKey: 'action', data: items.map((i: ToolOutput) => i.item || i.action || '') },
        { columnKey: 'assignee', data: items.map((i: ToolOutput) => i.assignee || 'Unassigned') },
        { columnKey: 'priority', data: items.map((i: ToolOutput) => i.priority || 'Normal') },
        { columnKey: 'due_date', data: items.map((i: ToolOutput) => i.due_date || 'N/A') },
      ];

      return (
        <TableGridCard
          studentName="Action Items"
          columns={[
            { columnKey: 'action', columnLabel: 'Action' },
            { columnKey: 'assignee', columnLabel: 'Assigned To' },
            { columnKey: 'priority', columnLabel: 'Priority' },
            { columnKey: 'due_date', columnLabel: 'Due Date' },
          ]}
          data={tableData}
        />
      );
    },
  },

  generateMeetingSummary: {
    loadingText: 'Generating meeting summary...',
    render: (output) => {
      if (!output.success || !output.summary) return null;
      return (
        <SummaryCard
          title="Meeting Summary"
          metrics={[
            { label: 'Topics', value: output.summary.topics?.length || 0 },
            { label: 'Action Items', value: output.summary.action_items?.length || 0 },
            { label: 'Follow-up', value: output.summary.follow_up_date || 'None' },
          ]}
          description={output.summary.summary}
        />
      );
    },
  },

  // ============================================================================
  // Agent 11: AdvancementAgent Tools (19 tools)
  // ============================================================================

  queryDonorDatabase: {
    loadingText: 'Querying donor database...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      return (
        <DataInsightCard
          title={data.searchType || 'Donor Query Results'}
          subtitle={`${data.totalCount} donors found`}
          totalCount={data.totalCount}
          totalValue={data.totalValue}
          avgValue={data.avgValue}
          breakdownByRegion={data.breakdownByRegion}
          breakdownByConstituency={data.breakdownByConstituency}
          results={data.donors}
          reasoning={data.insights}
        />
      );
    },
  },

  analyzeGivingTransactions: {
    loadingText: 'Analyzing giving transactions...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      // Map transactions to match DataInsightCard's expected format (donorName -> name)
      const mappedResults = (output.data.transactions || []).slice(0, 10).map((t: ToolOutput) => ({
        name: t.donorName || t.name || 'Unknown',
        email: t.email,
        lifetimeGiving: t.amount || 0,
        lastGiftDate: t.giftDate,
        lastGiftAmount: t.amount || 0,
        constituency: t.constituency || '',
        location: '',
        givingLevel: t.type,
      }));
      return (
        <DataInsightCard
          title="Giving Transaction Analysis"
          subtitle={output.data.reasoning}
          totalCount={output.data.totalCount || output.data.transactions?.length || 0}
          totalValue={output.data.totalValue || 0}
          avgValue={output.data.avgValue || 0}
          results={mappedResults}
        />
      );
    },
  },

  getDonorGivingHistory: {
    loadingText: 'Loading donor giving history...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      return (
        <DonorGivingHistoryCard
          donorName={data.donorName}
          email={data.email}
          constituency={data.constituency}
          stats={data.stats}
          transactions={data.transactions}
          reasoning={data.reasoning}
        />
      );
    },
  },

  summarizeDataset: {
    loadingText: 'Summarizing dataset...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      return (
        <SummaryCard
          title="Dataset Summary"
          metrics={[
            { label: 'Total Records', value: output.data.recordCount || 0 },
            { label: 'Data Source', value: output.data.source || 'N/A' },
          ]}
          description={output.data.summary}
        />
      );
    },
  },

  getDonorPortfolioOverview: {
    loadingText: 'Loading portfolio overview...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      return (
        <PortfolioOverviewCard
          totalDonors={data.totalDonors}
          totalCapacity={data.totalCapacity}
          totalLifetimeGiving={data.totalLifetimeGiving}
          totalCFYGiving={data.totalCFYGiving}
          avgGiftSize={data.avgGiftSize}
          majorDonorCount={data.majorDonorCount}
          lybuntCount={data.lybuntCount}
          needsAttentionCount={data.needsAttentionCount}
          constituencyBreakdown={data.constituencyBreakdown || []}
          donorsNeedingAttention={data.donorsNeedingAttention || []}
          topDonors={data.topDonors || []}
        />
      );
    },
  },

  findUnacknowledgedGifts: {
    loadingText: 'Finding unacknowledged gifts...',
    render: (output) => {
      // Handle new format (from lib/advancement module) - gifts at root with DataTableCard
      if (output.gifts && !output.success) {
        const tableData = [
          { columnKey: 'donor', data: output.gifts.map((g: ToolOutput) => g.donor?.name || 'Unknown') },
          { columnKey: 'amount', data: output.gifts.map((g: ToolOutput) => g.gift?.amountFormatted || '$0') },
          { columnKey: 'designation', data: output.gifts.map((g: ToolOutput) => g.gift?.designation || 'General') },
          { columnKey: 'daysAgo', data: output.gifts.map((g: ToolOutput) => `${g.gift?.daysAgo || 0} days`) },
          { columnKey: 'urgency', data: output.gifts.map((g: ToolOutput) => g.urgency?.toUpperCase() || 'LOW') },
        ];
        return (
          <DataTableCard
            title={output.title}
            subtitle={output.subtitle}
            columns={[
              { key: 'donor', label: 'Donor' },
              { key: 'amount', label: 'Amount' },
              { key: 'designation', label: 'Designation' },
              { key: 'daysAgo', label: 'Days Ago' },
              { key: 'urgency', label: 'Urgency' },
            ]}
            data={tableData}
          />
        );
      }

      // Handle old format (with success/data wrapper)
      if (!output.success || !output.data) return null;
      const data = output.data;
      const gifts = data.gifts || [];

      // Transform gifts to donor-like format for DataInsightCard
      const results = gifts.map((g: ToolOutput) => ({
        name: g.donorName || 'Unknown',
        email: g.donorEmail || '',
        lifetimeGiving: g.lifetimeGiving || 0,
        lastGiftDate: g.giftDate,
        lastGiftAmount: g.amount || 0,
        constituency: g.constituency || 'unknown',
        location: g.designation || '',
        givingLevel: `${g.daysSinceGift || 0} days ago`,
      }));

      return (
        <DataInsightCard
          title="🎁 Unacknowledged Gifts"
          subtitle={`${data.summary?.totalCount || 0} gifts totaling $${((data.summary?.totalAmount || 0) / 1000).toFixed(0)}K need acknowledgment`}
          totalCount={data.summary?.totalCount || 0}
          totalValue={data.summary?.totalAmount || 0}
          avgValue={data.summary?.avgAmount}
          results={results}
          reasoning={data.summary?.oldestUnacknowledged ? `Oldest unacknowledged gift: ${data.summary.oldestUnacknowledged} days. Prioritize major gifts and long-time donors.` : ''}
        />
      );
    },
  },

  findLapsedDonors: {
    loadingText: 'Finding lapsed donors...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      const donorCount = data.summary?.totalCount || data.donors?.length || 0;
      return (
        <DataInsightCard
          title="Lapsed Donors"
          subtitle={`${donorCount} donors identified - Total lifetime value: $${((data.summary?.totalLostRevenue || 0) / 1000).toFixed(0)}K`}
          totalCount={donorCount}
          totalValue={data.summary?.totalLostRevenue || 0}
          avgValue={data.summary?.avgLifetimeGiving}
          results={data.donors || []}
          reasoning={data.reasoning || ''}
        />
      );
    },
  },

  searchDonorsByLocation: {
    loadingText: 'Searching donors by location...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      return (
        <DataInsightCard
          title={`Donors in ${output.data.location}`}
          subtitle={`${output.data.count} donors found`}
          totalCount={output.data.count}
          totalValue={output.data.totalValue}
          results={output.data.donors}
        />
      );
    },
  },

  getDonorsByConstituency: {
    loadingText: 'Loading donors by constituency...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      return (
        <DataInsightCard
          title={`${output.data.constituency} Constituency`}
          subtitle={`${output.data.count} donors`}
          totalCount={output.data.count}
          totalValue={output.data.totalValue}
          avgValue={output.data.avgGift}
          results={output.data.donors}
        />
      );
    },
  },

  analyzeWealthCapacity: {
    loadingText: 'Analyzing wealth capacity...',
    render: (output) => {
      if (!output.success || !output.data) return null;

      // Single donor mode - show ProspectResearchCard
      if (output.mode === 'single') {
        return (
          <ProspectResearchCard
            prospectName={output.data.donorName}
            companyName={output.data.companyName}
            location={output.data.location}
            capacityScore={output.data.capacityScore}
            suggestedAskRange={output.data.suggestedAskRange}
            wealthIndicators={output.data.indicators}
            searchResults={[]}
            researchDate={output.data.researchDate}
            nextSteps={output.data.nextSteps || []}
          />
        );
      }

      // Portfolio mode - show DataInsightCard with donor list
      if (output.mode === 'portfolio') {
        const { donors, summary, breakdowns } = output.data;
        return (
          <DataInsightCard
            title="Wealth Capacity Analysis"
            subtitle={`${summary.topProspectCount} top prospects identified | Avg RFM: ${summary.avgRfmScore.toFixed(0)}`}
            totalCount={summary.totalCount}
            totalValue={summary.totalCapacity}
            avgValue={summary.avgCapacity}
            breakdownByConstituency={breakdowns.byGivingLevel.map((item: ToolOutput) => ({
              type: item.level,
              count: item.count,
              totalValue: item.totalValue,
              percentage: item.percentage,
            }))}
            results={donors.map((d: ToolOutput) => ({
              name: d.name,
              email: d.email,
              lifetimeGiving: d.lifetimeGiving,
              lastGiftDate: d.lastGiftDate,
              lastGiftAmount: d.lastGiftAmount,
              constituency: d.constituency,
              location: d.location,
              givingLevel: d.givingLevel,
            }))}
          />
        );
      }

      return null;
    },
  },

  compareDonors: {
    loadingText: 'Comparing donors...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;

      // Create options array from donor1 and donor2
      const options = [data.donor1, data.donor2].filter(Boolean).map((donor: ToolOutput) => ({
        title: donor.name || 'Unknown',
        metrics: [
          { label: 'Lifetime Giving', value: `$${(donor.lifetimeGiving || 0).toLocaleString()}` },
          { label: 'CFY Giving', value: `$${(donor.cfyGiving || 0).toLocaleString()}` },
          { label: 'RFM Score', value: String(donor.rfmScore || 0) },
          { label: 'Total Gifts', value: String(donor.totalGifts || 0) },
          { label: 'Avg Gift', value: `$${(donor.avgGift || 0).toLocaleString()}` },
          { label: 'Last Gift', value: donor.lastGiftDate || 'N/A' },
        ],
      }));

      return (
        <ComparisonCard
          title="Donor Comparison"
          options={options}
        />
      );
    },
  },

  draftThankYouEmail: {
    loadingText: 'Drafting thank you email...',
    render: (output) => {
      // Handle ErrorCard from new format
      if (output.component === 'ErrorCard') {
        return <ErrorCard message={output.message} suggestion={output.suggestion} />;
      }
      // Handle new format (from lib/advancement module) - email is nested
      if (output.email) {
        const email = output.email;
        const toAddress = Array.isArray(email.to) ? email.to[0] : email.to;
        return (
          <EmailPreviewCard
            to={toAddress || ''}
            from={email.from || ''}
            subject={email.subject || ''}
            body={email.body || ''}
            donorId={email.donorId || 'unknown'}
            donorName={email.donorName || output.donor?.name || toAddress || 'Donor'}
          />
        );
      }
      // Handle old format (with success/data wrapper)
      if (!output.success || !output.data) return null;
      const data = output.data;
      const toAddress = Array.isArray(data.to) ? data.to[0] : data.to;
      return (
        <EmailPreviewCard
          to={toAddress || ''}
          from={data.from || ''}
          subject={data.subject || ''}
          body={data.body || ''}
          donorId={data.donorId || 'unknown'}
          donorName={data.donorName || toAddress || 'Donor'}
        />
      );
    },
  },

  draftSolicitationEmail: {
    loadingText: 'Drafting solicitation email...',
    render: (output) => {
      // Handle ErrorCard from new format
      if (output.component === 'ErrorCard') {
        return <ErrorCard message={output.message} suggestion={output.suggestion} />;
      }
      // Handle new format (from lib/advancement module) - email is nested
      if (output.email) {
        const email = output.email;
        const toAddress = Array.isArray(email.to) ? email.to[0] : email.to;
        return (
          <EmailPreviewCard
            to={toAddress || ''}
            from={email.from || ''}
            subject={email.subject || ''}
            body={email.body || ''}
            donorId={email.donorId || 'unknown'}
            donorName={email.donorName || output.donor?.name || toAddress || 'Donor'}
          />
        );
      }
      // Handle old format (with success/data wrapper)
      if (!output.success || !output.data) return null;
      const data = output.data;
      const toAddress = Array.isArray(data.to) ? data.to[0] : data.to;
      return (
        <EmailPreviewCard
          to={toAddress || ''}
          from={data.from || ''}
          subject={data.subject || ''}
          body={data.body || ''}
          donorId={data.donorId || 'unknown'}
          donorName={data.donorName || toAddress || 'Donor'}
        />
      );
    },
  },

  draftLapsedDonorEmail: {
    loadingText: 'Drafting lapsed donor email...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      const toAddress = Array.isArray(data.to) ? data.to[0] : data.to;
      return (
        <EmailPreviewCard
          to={toAddress || ''}
          from={data.from || ''}
          subject={data.subject || ''}
          body={data.body || ''}
          donorId={data.donorId || 'unknown'}
          donorName={data.donorName || toAddress || 'Donor'}
        />
      );
    },
  },

  draftEventInviteEmail: {
    loadingText: 'Drafting event invite email...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      const toAddress = Array.isArray(data.to) ? data.to[0] : data.to;
      return (
        <EmailPreviewCard
          to={toAddress || ''}
          from={data.from || ''}
          subject={data.subject || ''}
          body={data.body || ''}
          donorId={data.donorId || 'unknown'}
          donorName={data.donorName || toAddress || 'Donor'}
        />
      );
    },
  },

  findOverduePledges: {
    loadingText: 'Finding overdue pledges...',
    render: (output) => {
      // Handle new format (from lib/advancement module) - pledges at root level
      if (output.pledges && !output.success) {
        return (
          <OverduePledgesCard
            pledges={output.pledges}
            totalOverdueAmount={output.summary?.totalOverdue || 0}
            count={output.summary?.totalPledges || 0}
            reasoning={output.reasoning || ''}
            suggestedNextStep="Follow up with high-priority pledges first"
          />
        );
      }

      // Handle old format (with success/data wrapper)
      if (!output.success || !output.data) return null;
      const data = output.data;

      // Transform pledges to match card interface
      const transformedPledges = (data.pledges || []).map((p: ToolOutput) => {
        // Split donorName into firstName and lastName
        const nameParts = (p.donorName || '').split(' ');
        const firstName = nameParts.slice(0, -1).join(' ') || nameParts[0] || '';
        const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';

        return {
          pledge: {
            id: p.pledgeId || '',
            balance: p.balance || 0,
            designation: p.designation || '',
            daysOverdue: p.daysOverdue || 0,
            notes: `Original: $${(p.originalAmount || 0).toLocaleString()}, Paid: $${(p.amountPaid || 0).toLocaleString()}`,
          },
          donor: {
            id: p.donorId || '',
            firstName,
            lastName,
            email: p.donorEmail || '',
            tier: p.donorTier || 'Annual',
          },
          lastContact: p.lastContactDate ? {
            activityType: 'Contact',
            activityDate: new Date(p.lastContactDate),
          } : undefined,
        };
      });

      return (
        <OverduePledgesCard
          pledges={transformedPledges}
          totalOverdueAmount={data.totalOverdueAmount || 0}
          count={data.count || 0}
          reasoning={data.reasoning || ''}
          suggestedNextStep={data.suggestedNextStep || 'Follow up with high-priority pledges'}
        />
      );
    },
  },

  detectPatternDeviations: {
    loadingText: 'Detecting pattern deviations...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;

      // Transform deviations to match card interface
      const transformedDeviations = (data.deviations || []).map((d: ToolOutput) => {
        // Split donorName into firstName and lastName
        const nameParts = (d.donorName || '').split(' ');
        const firstName = nameParts.slice(0, -1).join(' ') || nameParts[0] || '';
        const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';

        return {
          donor: {
            id: d.donorId || '',
            firstName,
            lastName,
            email: d.donorEmail || '',
            typicalGiftAmount: d.lastGiftAmount || 0,
            consecutiveYearsGiving: d.yearsOfGiving || 0,
            tier: d.tier || 'Annual',
          },
          expectedMonth: 12, // Default to December for annual giving
          monthsPastExpected: d.monthsSinceLastGift || 0,
          riskScore: d.riskScore || 0,
        };
      });

      return (
        <PatternDeviationCard
          deviations={transformedDeviations}
          count={data.count || 0}
          totalAtRisk={data.totalAtRisk || 0}
          reasoning={data.reasoning || ''}
        />
      );
    },
  },

  draftFollowUpEmail: {
    loadingText: 'Drafting follow-up email...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      const toAddress = Array.isArray(data.to) ? data.to[0] : data.to;
      return (
        <EmailPreviewCard
          to={toAddress || ''}
          from={data.from || ''}
          subject={data.subject || ''}
          body={data.body || ''}
          donorId={data.donorId || 'unknown'}
          donorName={data.donorName || toAddress || 'Donor'}
        />
      );
    },
  },

  analyzeMajorGiftPipeline: {
    loadingText: 'Analyzing major gift pipeline...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;

      // Transform prospects to match card interface
      const transformedProspects = (data.prospects || []).map((p: ToolOutput) => {
        // Split donorName into firstName and lastName
        const nameParts = (p.donorName || '').split(' ');
        const firstName = nameParts.slice(0, -1).join(' ') || nameParts[0] || '';
        const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';

        return {
          prospect: {
            id: p.prospectId || '',
            stage: p.stage || 'IDENTIFICATION',
            askAmount: p.askAmount || 0,
            probability: 50, // Default probability since tool doesn't provide it
            designation: p.interests?.[0] || 'General Fund',
            expectedCloseDate: p.nextActionDate ? new Date(p.nextActionDate) : undefined,
            nextStepDescription: p.nextAction || '',
            priority: p.priority || 'MEDIUM',
          },
          donor: {
            id: p.donorId || '',
            firstName,
            lastName,
            email: p.donorEmail || '',
            tier: p.capacity >= 1000000 ? 'Major' : 'Standard',
            lifetimeGiving: p.capacity || 0, // Use capacity as proxy for lifetime giving
          },
        };
      });

      // Calculate weighted stage breakdown (multiply ask amount by probability)
      const stageBreakdown = {
        IDENTIFICATION: 0,
        CULTIVATION: 0,
        SOLICITATION: 0,
        STEWARDSHIP: 0,
      };

      (data.prospects || []).forEach((p: ToolOutput) => {
        const stage = p.stage || 'IDENTIFICATION';
        const weightedValue = (p.askAmount || 0) * 0.5; // Apply 50% probability weight
        stageBreakdown[stage as keyof typeof stageBreakdown] += weightedValue;
      });

      return (
        <MajorGiftPipelineCard
          prospects={transformedProspects}
          pipelineValue={data.pipelineValue || 0}
          stageBreakdown={stageBreakdown}
          highPriorityCount={data.highPriorityCount || 0}
          reasoning={data.reasoning || ''}
          count={data.prospects?.length || 0}
        />
      );
    },
  },

  analyzeCampaignPerformance: {
    loadingText: 'Analyzing campaign performance...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;

      // Transform campaigns to match card interface
      const transformedCampaigns = (data.campaigns || []).map((c: ToolOutput) => {
        const progress = c.progressPercentage || 0;
        const remaining = (c.goal || 0) - (c.raised || 0);
        const remainingPercent = 100 - progress;

        // Determine if on track based on pacing
        const isOnTrack = c.pacing === 'ahead' || c.pacing === 'on_track';

        return {
          campaign: {
            id: c.campaignId || '',
            name: c.campaignName || '',
            description: c.priorities?.[0] || c.status || '',
            goal: c.goal || 0,
            raised: c.raised || 0,
            status: c.status || 'ACTIVE',
            participationCount: c.donorCount || 0,
            averageGift: c.averageGift || 0,
            startDate: c.startDate ? new Date(c.startDate) : new Date(),
            endDate: c.endDate ? new Date(c.endDate) : undefined,
          },
          progress,
          remaining,
          remainingPercent,
          isOnTrack,
        };
      });

      return (
        <CampaignPerformanceCard
          campaigns={transformedCampaigns}
          totalRaised={data.totalRaised || 0}
          totalGoal={data.totalGoal || 0}
          overallProgress={data.overallProgress || 0}
          reasoning={data.reasoning || ''}
          count={data.campaigns?.length || 0}
        />
      );
    },
  },

  researchProspect: {
    loadingText: 'Researching prospect...',
    render: (output) => {
      if (!output.success || !output.data) return null;
      const data = output.data;
      return (
        <ProspectResearchCard
          prospectName={data.prospectName}
          companyName={data.companyName}
          location={data.location}
          searchResults={data.searchResults}
          wealthIndicators={data.wealthIndicators}
          capacityScore={data.capacityScore}
          suggestedAskRange={data.suggestedAskRange}
          researchDate={data.researchDate}
          nextSteps={data.nextSteps}
        />
      );
    },
  },

  // ============================================================================
  // NEW Advancement Tools (from lib/advancement module)
  // These tools return data directly with `component` field, not wrapped in success/data
  // ============================================================================

  // Prospect Discovery Tools (6)
  searchDonors: {
    loadingText: 'Searching donors...',
    render: (output) => {
      if (output.component === 'ErrorCard') {
        return <ErrorCard message={output.message} suggestion={output.suggestion} />;
      }
      if (!output.donors) return null;
      return (
        <DonorGridCard
          title={output.title}
          subtitle={output.subtitle}
          donors={output.donors}
        />
      );
    },
  },

  getDonorProfile: {
    loadingText: 'Loading donor profile...',
    render: (output) => {
      if (output.component === 'ErrorCard') {
        return <ErrorCard message={output.message} suggestion={output.suggestion} />;
      }
      if (!output.donor) return null;
      // Render as comprehensive profile using ProspectResearchCard
      return (
        <ProspectResearchCard
          prospectName={output.donor.name}
          companyName={output.donor.organizationName}
          location={`${output.donor.city || ''}, ${output.donor.state || ''}`}
          capacityScore={output.engagement?.rfmScore || 0}
          suggestedAskRange={`${output.giving?.avgGiftSizeFormatted || '$0'} - ${output.giving?.largestGiftAmountFormatted || '$0'}`}
          wealthIndicators={[
            { indicator: 'Lifetime Giving', value: output.giving?.lifetimeGivingFormatted || '$0', strength: 'high' as const },
            { indicator: 'Gift Count', value: String(output.giving?.totalGiftCount || 0), strength: 'medium' as const },
            { indicator: 'Avg Gift', value: output.giving?.avgGiftSizeFormatted || '$0', strength: 'medium' as const },
            { indicator: 'Pattern', value: output.giving?.givingPattern || 'Unknown', strength: output.giving?.givingPattern === 'crescendo' ? 'high' as const : 'medium' as const },
          ]}
          searchResults={[]}
          researchDate={new Date().toISOString().split('T')[0]}
          nextSteps={output.flags?.isLYBUNT ? ['Reach out for renewal'] : output.flags?.isMajorDonor ? ['Schedule stewardship meeting'] : []}
        />
      );
    },
  },

  findLYBUNTDonors: {
    loadingText: 'Finding LYBUNT donors...',
    render: (output) => {
      if (!output.donors) return null;
      return (
        <DonorGridCard
          title={output.title}
          subtitle={output.subtitle}
          donors={output.donors}
        />
      );
    },
  },

  findUnassignedDonors: {
    loadingText: 'Finding unassigned donors...',
    render: (output) => {
      if (!output.donors) return null;
      return (
        <DonorGridCard
          title={output.title}
          subtitle={output.subtitle}
          donors={output.donors}
        />
      );
    },
  },

  detectGivingCrescendo: {
    loadingText: 'Detecting giving crescendos...',
    render: (output) => {
      if (!output.donors) return null;
      return (
        <DonorGridCard
          title={output.title}
          subtitle={output.subtitle}
          donors={output.donors}
        />
      );
    },
  },

  queryByLocation: {
    loadingText: 'Searching donors by location...',
    render: (output) => {
      if (!output.donors) return null;
      return (
        <DonorGridCard
          title={output.title}
          subtitle={output.subtitle}
          donors={output.donors}
        />
      );
    },
  },

  // Revenue Assurance Tools (3)
  // findOverduePledges is already defined above with both format support

  getDailyPriorities: {
    loadingText: 'Loading daily priorities...',
    render: (output) => {
      if (!output.priorities) return null;
      // Use DataTableCard to display priorities as a table
      const tableData = [
        { columnKey: 'priority', data: output.priorities.map((p: ToolOutput) => p.priority.toUpperCase()) },
        { columnKey: 'donor', data: output.priorities.map((p: ToolOutput) => p.donorName) },
        { columnKey: 'reason', data: output.priorities.map((p: ToolOutput) => p.reason) },
        { columnKey: 'amount', data: output.priorities.map((p: ToolOutput) => p.amount ? `$${p.amount.toLocaleString()}` : '-') },
      ];
      return (
        <DataTableCard
          title={output.title}
          subtitle={output.subtitle}
          columns={[
            { key: 'priority', label: 'Priority' },
            { key: 'donor', label: 'Donor' },
            { key: 'reason', label: 'Action Needed' },
            { key: 'amount', label: 'Amount' },
          ]}
          data={tableData}
        />
      );
    },
  },

  // findUnacknowledgedGifts is already defined above with both format support

  // Outreach Tools (2) - draftThankYouEmail and draftSolicitationEmail
  // are already defined above with support for both old and new formats

  // ============================================================================
  // Visual Artifact Tools (9 tools) - output handled by VisualArtifactCard
  // These stream data via dataStream.write() and render in VisualArtifactPanel
  // ============================================================================

  showConstituencyDashboard: {
    loadingText: 'Creating constituency dashboard...',
    render: () => null, // Handled by VisualArtifactCard/Panel
  },

  showUnacknowledgedGifts: {
    loadingText: 'Finding unacknowledged gifts...',
    render: () => null, // Handled by VisualArtifactCard/Panel
  },

  showExecutiveDashboard: {
    loadingText: 'Creating executive dashboard...',
    render: () => null, // Handled by VisualArtifactCard/Panel
  },

  showPortfolioHealth: {
    loadingText: 'Analyzing portfolio health...',
    render: () => null, // Handled by VisualArtifactCard/Panel
  },

  showRetentionDashboard: {
    loadingText: 'Analyzing retention metrics...',
    render: () => null, // Handled by VisualArtifactCard/Panel
  },

  showGeographicDashboard: {
    loadingText: 'Creating geographic breakdown...',
    render: () => null, // Handled by VisualArtifactCard/Panel
  },

  showMajorGiftPipeline: {
    loadingText: 'Loading major gift pipeline...',
    render: () => null, // Handled by VisualArtifactCard/Panel
  },

  showCampaignPerformance: {
    loadingText: 'Analyzing campaign performance...',
    render: () => null, // Handled by VisualArtifactCard/Panel
  },

  showStewardshipCompliance: {
    loadingText: 'Checking stewardship compliance...',
    render: () => null, // Handled by VisualArtifactCard/Panel
  },

  // ============================================================================
  // Prospect Research (OpenAI o3) - output handled by DocumentCard
  // ============================================================================

  deepProspectResearch: {
    loadingText: 'Conducting deep prospect research with AI...',
    render: () => null, // Handled by DocumentCard in chat-panel
  },
};

/**
 * Get all registered tool names for type checking
 */
export const registeredToolNames = Object.keys(toolCardMapping);

/**
 * Check if a tool has a card mapping
 */
export function hasCardMapping(toolName: string): boolean {
  return toolName in toolCardMapping;
}

/**
 * Get the loading text for a tool
 */
export function getToolLoadingText(toolName: string): string {
  return toolCardMapping[toolName]?.loadingText || 'Loading...';
}

/**
 * Render a tool's output as a card
 */
export function renderToolCard(toolName: string, output: ToolOutput): React.ReactNode {
  const config = toolCardMapping[toolName];
  if (!config) {
    // Fallback: render as JSON for unmapped tools
    return (
      <div className="bg-gray-100 rounded-lg p-3 text-sm font-mono overflow-auto max-h-64">
        <pre>{JSON.stringify(output, null, 2)}</pre>
      </div>
    );
  }
  return config.render(output);
}
