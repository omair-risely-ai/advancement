/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
'use client';

import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, PieChart, Gift, BarChart3, LayoutDashboard, HeartPulse, RefreshCw, MapPin, TrendingUp, Target, CheckCircle, Maximize2, Minimize2, PanelLeftClose, PanelLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ConstituencyDashboardArtifact } from './ConstituencyDashboardArtifact';
import { UnacknowledgedGiftsArtifact } from './UnacknowledgedGiftsArtifact';
import { ExecutiveCommandCenterArtifact } from './ExecutiveCommandCenterArtifact';
import { PortfolioHealthDashboardArtifact } from './PortfolioHealthDashboardArtifact';
import { RetentionIntelligenceDashboardArtifact } from './RetentionIntelligenceDashboardArtifact';
import { GeographicIntelligenceDashboardArtifact } from './GeographicIntelligenceDashboardArtifact';
import { MajorGiftPipelineDashboardArtifact } from './MajorGiftPipelineDashboardArtifact';
import { CampaignPerformanceDashboardArtifact } from './CampaignPerformanceDashboardArtifact';
import { StewardshipComplianceDashboardArtifact } from './StewardshipComplianceDashboardArtifact';

interface VisualArtifactPanelProps {
  openedArtifactId: string | null;
  setOpenedArtifactId: (id: string | null) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  messages: any[];
  onSendMessage?: (message: { text: string }) => Promise<void>;
  // Panel resize controls
  isPanelCollapsed?: boolean;
  isPanelFullscreen?: boolean;
  onToggleCollapse?: () => void;
  onToggleFullscreen?: () => void;
}

// Registry of visual artifact components
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const artifactRegistry: Record<string, React.ComponentType<any>> = {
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

// Get artifact icon
function getArtifactIcon(type: string) {
  switch (type) {
    case 'constituency_dashboard':
      return <PieChart className="w-4 h-4" />;
    case 'unacknowledged_gifts':
      return <Gift className="w-4 h-4" />;
    case 'executive_command_center':
      return <LayoutDashboard className="w-4 h-4" />;
    case 'portfolio_health':
      return <HeartPulse className="w-4 h-4" />;
    case 'retention_intelligence':
      return <RefreshCw className="w-4 h-4" />;
    case 'geographic_intelligence':
      return <MapPin className="w-4 h-4" />;
    case 'major_gift_pipeline':
      return <TrendingUp className="w-4 h-4" />;
    case 'stewardship_compliance':
      return <CheckCircle className="w-4 h-4" />;
    case 'campaign_performance':
      return <Target className="w-4 h-4" />;
    default:
      return <BarChart3 className="w-4 h-4" />;
  }
}

// Loading skeleton
function ArtifactSkeleton() {
  return (
    <div className="h-full flex flex-col p-6 animate-pulse">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded-xl" />
        <div className="space-y-2 flex-1">
          <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-48" />
          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-32" />
        </div>
      </div>
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 bg-slate-200 dark:bg-slate-700 rounded-xl" />
        ))}
      </div>
      <div className="flex-1 grid grid-cols-2 gap-4">
        <div className="bg-slate-200 dark:bg-slate-700 rounded-xl" />
        <div className="bg-slate-200 dark:bg-slate-700 rounded-xl" />
      </div>
    </div>
  );
}

export function VisualArtifactPanel({
  openedArtifactId,
  setOpenedArtifactId,
  messages,
  onSendMessage,
  isPanelCollapsed = false,
  isPanelFullscreen = false,
  onToggleCollapse,
  onToggleFullscreen,
}: VisualArtifactPanelProps) {
  // Find the opened artifact in messages
  const openedArtifact = useMemo(() => {
    if (!openedArtifactId) return null;

    const parts = messages
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .flatMap((m: any) => m.parts ?? [])
      .filter(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (p: any) =>
          p && p.type === 'data-createVisualArtifact' && p.id === openedArtifactId
      );

    const part = parts[parts.length - 1];
    if (!part) return null;

    return part as {
      type: 'data-createVisualArtifact';
      id: string;
      data: {
        status: 'processing' | 'streaming' | 'success' | 'error';
        artifactType: string;
        title: string;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        props: any;
        error?: string;
      };
    };
  }, [messages, openedArtifactId]);

  if (!openedArtifact) return null;

  const { data } = openedArtifact;
  const isProcessing = data.status === 'processing' || data.status === 'streaming';
  const Component = artifactRegistry[data.artifactType];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className={cn(
          'h-full flex flex-col overflow-hidden',
          'bg-card border-l border-border',
          // Mobile: fixed full-screen overlay
          'max-md:fixed max-md:inset-0 max-md:z-40 max-md:border-l-0'
        )}
      >
        {/* Header */}
        <div className="border-b border-border px-4 py-3 flex items-center justify-between bg-white dark:bg-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
              {getArtifactIcon(data.artifactType)}
            </div>
            <div>
              <h2 className="font-semibold text-foreground">{data.title}</h2>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px]',
                    'bg-muted text-muted-foreground'
                  )}
                >
                  {isProcessing ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="w-3 h-3 text-green-500"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                  {data.status.charAt(0).toUpperCase() + data.status.slice(1)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {/* Collapse/Expand chat panel button */}
            {onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="inline-flex items-center justify-center rounded-md border border-border text-muted-foreground hover:text-foreground hover:bg-accent hover:border-border/80 transition-colors h-8 w-8"
                aria-label={isPanelCollapsed ? 'Expand chat panel' : 'Collapse chat panel'}
                title={isPanelCollapsed ? 'Expand chat panel' : 'Collapse chat panel'}
              >
                {isPanelCollapsed ? (
                  <PanelLeft className="w-4 h-4" />
                ) : (
                  <PanelLeftClose className="w-4 h-4" />
                )}
              </button>
            )}

            {/* Fullscreen toggle button */}
            {onToggleFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                className="inline-flex items-center justify-center rounded-md border border-border text-muted-foreground hover:text-foreground hover:bg-accent hover:border-border/80 transition-colors h-8 w-8"
                aria-label={isPanelFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                title={isPanelFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              >
                {isPanelFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            )}

            {/* Close button */}
            <button
              type="button"
              onClick={() => setOpenedArtifactId(null)}
              className="inline-flex items-center justify-center rounded-md border border-border text-muted-foreground hover:text-foreground hover:bg-accent hover:border-border/80 transition-colors h-8 w-8"
              aria-label="Close artifact panel"
              title="Close panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {isProcessing && !data.props ? (
            <ArtifactSkeleton />
          ) : data.status === 'error' ? (
            <div className="flex items-center justify-center h-full p-6">
              <div className="text-center">
                <div className="text-red-500 mb-2">Error loading artifact</div>
                <div className="text-sm text-muted-foreground">{data.error}</div>
              </div>
            </div>
          ) : Component ? (
            <Component {...data.props} onSendMessage={onSendMessage} />
          ) : (
            <div className="flex items-center justify-center h-full p-6">
              <div className="text-center text-muted-foreground">
                Unknown artifact type: {data.artifactType}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export default VisualArtifactPanel;
