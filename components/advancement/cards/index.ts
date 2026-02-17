/**
 * Advancement Cards Index
 *
 * Central export for all advancement-related card components.
 * These are self-contained cards for the advancement module.
 */

// Donor Analysis Cards
export { AdvancementRundownCard } from './AdvancementRundownCard';
export { AlumniAnalysisCard } from './AlumniAnalysisCard';
export { ConstituencyBreakdownCard } from './ConstituencyBreakdownCard';
export { DonorFundHistoryCard } from './DonorFundHistoryCard';
export { DonorGivingHistoryCard } from './DonorGivingHistoryCard';
export { DonorGridCard } from './DonorGridCard';
export { DonorProfileCard } from './DonorProfileCard';
export { GivingHistoryCard } from './GivingHistoryCard';
export { GivingSummaryCard } from './GivingSummaryCard';
export { HouseholdGivingCard } from './HouseholdGivingCard';

// Prospect Research Cards
export { ProspectDiscoveryCard } from './ProspectDiscoveryCard';
export { ProspectResearchCard } from './ProspectResearchCard';
export { TripPlannerCard } from './TripPlannerCard';

// Stewardship Cards
export { CompletedThankYousCard } from './CompletedThankYousCard';
export { MissingThankYousCard } from './MissingThankYousCard';
export { ScholarshipAwardeesCard } from './ScholarshipAwardeesCard';
export { ScholarshipDetailsCard } from './ScholarshipDetailsCard';
export { StewardshipDashboardCard } from './StewardshipDashboardCard';
export { StudentScholarshipsCard } from './StudentScholarshipsCard';

// Pipeline & Revenue Cards
export { CampaignPerformanceCard } from './CampaignPerformanceCard';
export { DailyPrioritiesCard } from './DailyPrioritiesCard';
export { MajorGiftPipelineCard } from './MajorGiftPipelineCard';
export { OverduePledgesCard } from './OverduePledgesCard';
export { YearOverYearComparisonCard } from './YearOverYearComparisonCard';

// Compliance & Reporting Cards
export { ComplianceDashboardCard } from './ComplianceDashboardCard';
export { FinancialSummaryCard } from './FinancialSummaryCard';
export { OverdueReportsCard } from './OverdueReportsCard';

// Activity & Contact Cards
export { ContactReportsCard } from './ContactReportsCard';
export { MGOActivitySummaryCard } from './MGOActivitySummaryCard';

/**
 * Map of component names to components for dynamic rendering
 */
import { AdvancementRundownCard } from './AdvancementRundownCard';
import { AlumniAnalysisCard } from './AlumniAnalysisCard';
import { CampaignPerformanceCard } from './CampaignPerformanceCard';
import { CompletedThankYousCard } from './CompletedThankYousCard';
import { ComplianceDashboardCard } from './ComplianceDashboardCard';
import { ConstituencyBreakdownCard } from './ConstituencyBreakdownCard';
import { ContactReportsCard } from './ContactReportsCard';
import { DailyPrioritiesCard } from './DailyPrioritiesCard';
import { DonorFundHistoryCard } from './DonorFundHistoryCard';
import { DonorGivingHistoryCard } from './DonorGivingHistoryCard';
import { DonorGridCard } from './DonorGridCard';
import { DonorProfileCard } from './DonorProfileCard';
import { FinancialSummaryCard } from './FinancialSummaryCard';
import { GivingHistoryCard } from './GivingHistoryCard';
import { GivingSummaryCard } from './GivingSummaryCard';
import { HouseholdGivingCard } from './HouseholdGivingCard';
import { MGOActivitySummaryCard } from './MGOActivitySummaryCard';
import { MajorGiftPipelineCard } from './MajorGiftPipelineCard';
import { MissingThankYousCard } from './MissingThankYousCard';
import { OverduePledgesCard } from './OverduePledgesCard';
import { OverdueReportsCard } from './OverdueReportsCard';
import { ProspectDiscoveryCard } from './ProspectDiscoveryCard';
import { ProspectResearchCard } from './ProspectResearchCard';
import { ScholarshipAwardeesCard } from './ScholarshipAwardeesCard';
import { ScholarshipDetailsCard } from './ScholarshipDetailsCard';
import { StewardshipDashboardCard } from './StewardshipDashboardCard';
import { StudentScholarshipsCard } from './StudentScholarshipsCard';
import { TripPlannerCard } from './TripPlannerCard';
import { YearOverYearComparisonCard } from './YearOverYearComparisonCard';

export const advancementCardRegistry = {
  AdvancementRundownCard,
  AlumniAnalysisCard,
  CampaignPerformanceCard,
  CompletedThankYousCard,
  ComplianceDashboardCard,
  ConstituencyBreakdownCard,
  ContactReportsCard,
  DailyPrioritiesCard,
  DonorFundHistoryCard,
  DonorGivingHistoryCard,
  DonorGridCard,
  DonorProfileCard,
  FinancialSummaryCard,
  GivingHistoryCard,
  GivingSummaryCard,
  HouseholdGivingCard,
  MGOActivitySummaryCard,
  MajorGiftPipelineCard,
  MissingThankYousCard,
  OverduePledgesCard,
  OverdueReportsCard,
  ProspectDiscoveryCard,
  ProspectResearchCard,
  ScholarshipAwardeesCard,
  ScholarshipDetailsCard,
  StewardshipDashboardCard,
  StudentScholarshipsCard,
  TripPlannerCard,
  YearOverYearComparisonCard,
};

export type AdvancementCardName = keyof typeof advancementCardRegistry;
