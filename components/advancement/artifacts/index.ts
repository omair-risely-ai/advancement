/**
 * Advancement Visual Artifacts Index
 *
 * Central export for all advancement visual artifact components.
 */

// Dashboard Artifacts
export { ConstituencyDashboardArtifact } from './ConstituencyDashboardArtifact';
export { UnacknowledgedGiftsArtifact } from './UnacknowledgedGiftsArtifact';
export { ExecutiveCommandCenterArtifact } from './ExecutiveCommandCenterArtifact';
export { PortfolioHealthDashboardArtifact } from './PortfolioHealthDashboardArtifact';
export { RetentionIntelligenceDashboardArtifact } from './RetentionIntelligenceDashboardArtifact';
export { GeographicIntelligenceDashboardArtifact } from './GeographicIntelligenceDashboardArtifact';
export { MajorGiftPipelineDashboardArtifact } from './MajorGiftPipelineDashboardArtifact';
export { StewardshipComplianceDashboardArtifact } from './StewardshipComplianceDashboardArtifact';
export { CampaignPerformanceDashboardArtifact } from './CampaignPerformanceDashboardArtifact';

// Shared Components
export { default as DashboardCard } from './DashboardCard';
export { default as VisualArtifactCard } from './VisualArtifactCard';
export { VisualArtifactPanel, default as VisualArtifactPanelDefault } from './VisualArtifactPanel';

// Artifact Registry for dynamic rendering
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const artifactRegistry: Record<string, React.ComponentType<any>> = {
  constituency_dashboard: ConstituencyDashboardArtifact,
  unacknowledged_gifts: UnacknowledgedGiftsArtifact,
  executive_command_center: ExecutiveCommandCenterArtifact,
  portfolio_health: PortfolioHealthDashboardArtifact,
  retention_intelligence: RetentionIntelligenceDashboardArtifact,
  geographic_intelligence: GeographicIntelligenceDashboardArtifact,
  major_gift_pipeline: MajorGiftPipelineDashboardArtifact,
  campaign_performance: CampaignPerformanceDashboardArtifact,
  stewardship_compliance: StewardshipComplianceDashboardArtifact,
};

import { ConstituencyDashboardArtifact } from './ConstituencyDashboardArtifact';
import { UnacknowledgedGiftsArtifact } from './UnacknowledgedGiftsArtifact';
import { ExecutiveCommandCenterArtifact } from './ExecutiveCommandCenterArtifact';
import { PortfolioHealthDashboardArtifact } from './PortfolioHealthDashboardArtifact';
import { RetentionIntelligenceDashboardArtifact } from './RetentionIntelligenceDashboardArtifact';
import { GeographicIntelligenceDashboardArtifact } from './GeographicIntelligenceDashboardArtifact';
import { MajorGiftPipelineDashboardArtifact } from './MajorGiftPipelineDashboardArtifact';
import { StewardshipComplianceDashboardArtifact } from './StewardshipComplianceDashboardArtifact';
import { CampaignPerformanceDashboardArtifact } from './CampaignPerformanceDashboardArtifact';
import type React from 'react';

export type ArtifactType = keyof typeof artifactRegistry;
