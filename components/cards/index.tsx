import React from 'react';
import AlertCard from './AlertCard/AlertCard';
import StudentProfileCard from './StudentProfileCard/StudentProfileCard';
import KeyInsightsCard from './KeyInsightsCard/KeyInsightsCard';
import ResourceCard from './ResourceCard/ResourceCard';
import EmailPreviewCard from './EmailPreviewCard/EmailPreviewCard';
import StudentAlertsCard from './StudentAlertsCard/StudentAlertsCard';
import DeadlineCard from './DeadlineCard/DeadlineCard';
import NotesAccordianCard from './NotesAccordianCard/NotesAccordianCard';
import TableGridCard from './TableGridCard/TableGridCard';
import StudentCriticalAlertCard from './StudentCriticalAlertCard/StudentCriticalAlertCard';
import GoogleCalendarCard from './GoogleCalendarCard/GoogleCalendarCard';
import MeetingCard from './MeetingCard/MeetingCard';
import NoteCard from './NoteCard/NoteCard';
import StudentAlertsRundownCard from './StudentAlertsRundownCard/StudentAlertsRundownCard';
import StudentAlertCard from './StudentAlertCard/StudentAlertCard';
import InterventionHistoryCard from './InterventionHistoryCard/InterventionHistoryCard';
import AppointmentSchedulerCard from './AppointmentSchedulerCard/AppointmentSchedulerCard';
import ReferralCard from './ReferralCard/ReferralCard';
import CaseloadSummaryCard from './CaseloadSummaryCard/CaseloadSummaryCard';
import CohortsAnalyticsCard from './CohortsAnalyticsCard/CohortsAnalyticsCard';
import MarkedDownText from './MarkedDownText/MarkedDownText';
import MetricSummaryCard from './MetricSummaryCard/MetricSummaryCard';
import TaskCard from './TaskCard/TaskCard';
import ScribeCanvasCard from './ScribeCanvasCard/ScribeCanvasCard';
import ProgressCard from './ProgressCard/ProgressCard';
import SummaryCard from './SummaryCard/SummaryCard';
import TimelineCard from './TimelineCard/TimelineCard';
import ImpactCard from './ImpactCard/ImpactCard';
import TranslationCard from './TranslationCard/TranslationCard';
import ReasoningCard from './ReasoningCard/ReasoningCard';
import ComparisonCard from './ComparisonCard/ComparisonCard';
import PlanCard from './PlanCard/PlanCard';

// Advancement Cards (14)
import AdvancementRundownCard from './AdvancementRundownCard/AdvancementRundownCard';
import CampaignPerformanceCard from './CampaignPerformanceCard/CampaignPerformanceCard';
import DataInsightCard from './DataInsightCard/DataInsightCard';
import DataTableCard from './DataTableCard/DataTableCard';
import DonorGivingHistoryCard from './DonorGivingHistoryCard/DonorGivingHistoryCard';
import DonorGridCard from './DonorGridCard/DonorGridCard';
import ErrorCard from './ErrorCard/ErrorCard';
import InsightReportCard from './InsightReportCard/InsightReportCard';
import MajorGiftPipelineCard from './MajorGiftPipelineCard/MajorGiftPipelineCard';
import OverduePledgesCard from './OverduePledgesCard/OverduePledgesCard';
import PatternDeviationCard from './PatternDeviationCard/PatternDeviationCard';
import ProspectResearchCard from './ProspectResearchCard/ProspectResearchCard';
import TrendAnalysisCard from './TrendAnalysisCard/TrendAnalysisCard';

export type ComponentPropsMap = {
  AlertCard: React.ComponentProps<typeof AlertCard>;
  StudentProfileCard: React.ComponentProps<typeof StudentProfileCard>;
  KeyInsightsCard: React.ComponentProps<typeof KeyInsightsCard>;
  ResourceCard: React.ComponentProps<typeof ResourceCard>;
  EmailPreviewCard: React.ComponentProps<typeof EmailPreviewCard>;
  StudentAlertsCard: React.ComponentProps<typeof StudentAlertsCard>;
  DeadlineCard: React.ComponentProps<typeof DeadlineCard>;
  NotesAccordianCard: React.ComponentProps<typeof NotesAccordianCard>;
  TableGridCard: React.ComponentProps<typeof TableGridCard>;
  BriefingAgentGridCard: React.ComponentProps<typeof TableGridCard>;
  StudentCriticalAlertCard: React.ComponentProps<typeof StudentCriticalAlertCard>;
  GoogleCalendarCard: React.ComponentProps<typeof GoogleCalendarCard>;
  MeetingCard: React.ComponentProps<typeof MeetingCard>;
  NoteCard: React.ComponentProps<typeof NoteCard>;
  StudentAlertsRundownCard: React.ComponentProps<typeof StudentAlertsRundownCard>;
  StudentAlertCard: React.ComponentProps<typeof StudentAlertCard>;
  InterventionHistoryCard: React.ComponentProps<typeof InterventionHistoryCard>;
  AppointmentSchedulerCard: React.ComponentProps<typeof AppointmentSchedulerCard>;
  ReferralCard: React.ComponentProps<typeof ReferralCard>;
  CaseloadSummaryCard: React.ComponentProps<typeof CaseloadSummaryCard>;
  CohortsAnalyticsCard: React.ComponentProps<typeof CohortsAnalyticsCard>;
  MarkedDownText: React.ComponentProps<typeof MarkedDownText>;
  MetricSummaryCard: React.ComponentProps<typeof MetricSummaryCard>;
  TaskCard: React.ComponentProps<typeof TaskCard>;
  ScribeCanvasCard: React.ComponentProps<typeof ScribeCanvasCard>;
  ProgressCard: React.ComponentProps<typeof ProgressCard>;
  SummaryCard: React.ComponentProps<typeof SummaryCard>;
  TimelineCard: React.ComponentProps<typeof TimelineCard>;
  ImpactCard: React.ComponentProps<typeof ImpactCard>;
  TranslationCard: React.ComponentProps<typeof TranslationCard>;
  ReasoningCard: React.ComponentProps<typeof ReasoningCard>;
  ComparisonCard: React.ComponentProps<typeof ComparisonCard>;
  PlanCard: React.ComponentProps<typeof PlanCard>;

  // Advancement Cards
  AdvancementRundownCard: React.ComponentProps<typeof AdvancementRundownCard>;
  CampaignPerformanceCard: React.ComponentProps<typeof CampaignPerformanceCard>;
  DataInsightCard: React.ComponentProps<typeof DataInsightCard>;
  DataTableCard: React.ComponentProps<typeof DataTableCard>;
  DonorGivingHistoryCard: React.ComponentProps<typeof DonorGivingHistoryCard>;
  DonorGridCard: React.ComponentProps<typeof DonorGridCard>;
  ErrorCard: React.ComponentProps<typeof ErrorCard>;
  InsightReportCard: React.ComponentProps<typeof InsightReportCard>;
  MajorGiftPipelineCard: React.ComponentProps<typeof MajorGiftPipelineCard>;
  OverduePledgesCard: React.ComponentProps<typeof OverduePledgesCard>;
  PatternDeviationCard: React.ComponentProps<typeof PatternDeviationCard>;
  ProspectResearchCard: React.ComponentProps<typeof ProspectResearchCard>;
  TrendAnalysisCard: React.ComponentProps<typeof TrendAnalysisCard>;
};

export type ComponentName = keyof ComponentPropsMap;

export type ComponentConfig = {
  [K in ComponentName]: {
    component: K;
    props: ComponentPropsMap[K];
  };
}[ComponentName];

export const componentRegistry: { [K in ComponentName]: React.FC<ComponentPropsMap[K]> } = {
  AlertCard,
  StudentProfileCard,
  KeyInsightsCard,
  ResourceCard,
  StudentAlertsRundownCard,
  StudentAlertsCard,
  EmailPreviewCard,
  DeadlineCard,
  NotesAccordianCard,
  TableGridCard,
  StudentCriticalAlertCard,
  BriefingAgentGridCard: TableGridCard,
  GoogleCalendarCard,
  MeetingCard,
  NoteCard,
  StudentAlertCard,
  InterventionHistoryCard,
  AppointmentSchedulerCard,
  ReferralCard,
  CaseloadSummaryCard,
  CohortsAnalyticsCard,
  MarkedDownText,
  MetricSummaryCard,
  TaskCard,
  ScribeCanvasCard,
  ProgressCard,
  SummaryCard,
  TimelineCard,
  ImpactCard,
  TranslationCard,
  ReasoningCard,
  ComparisonCard,
  PlanCard,

  // Advancement Cards
  AdvancementRundownCard,
  CampaignPerformanceCard,
  DataInsightCard,
  DataTableCard,
  DonorGivingHistoryCard,
  DonorGridCard,
  ErrorCard,
  InsightReportCard,
  MajorGiftPipelineCard,
  OverduePledgesCard,
  PatternDeviationCard,
  ProspectResearchCard,
  TrendAnalysisCard,
};
