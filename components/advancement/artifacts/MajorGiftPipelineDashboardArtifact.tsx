/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  TrendingUp,
  DollarSign,
  Users,
  Target,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Star,
  TrendingDown,
} from 'lucide-react';

interface PipelineStage {
  stage: string;
  count: number;
  totalCapacity: number;
  avgCapacity: number;
  percentage: number;
}

interface MajorGiftProspect {
  id: string;
  name: string;
  constituency: string;
  lifetimeGiving: number;
  rfmScore: number;
  velocityScore: number;
  consistencyScore: number;
  cfyGiving: number;
  lfyGiving: number;
  stage: 'Discovery' | 'Cultivation' | 'Solicitation' | 'Closed' | 'Stewardship';
  askReady: boolean;
  capacityIndicator: 'High' | 'Medium' | 'Low';
  assignedOfficer: string;
}

interface MajorGiftPipelineDashboardProps {
  title: string;
  lastUpdated: string;
  summary: {
    totalPipelineValue: number;
    prospectCount: number;
    avgCapacity: number;
    askReadyCount: number;
  };
  pipelineByStage: PipelineStage[];
  askReadyProspects: MajorGiftProspect[];
  allProspects: MajorGiftProspect[];
  metadata: {
    source: string;
    generatedAt: string;
  };
}

// Format currency helper
function formatCurrency(amount: number, compact = false): string {
  if (compact) {
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(0)}K`;
    return `$${amount.toFixed(0)}`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Metric Card Component
function MetricCard({
  label,
  value,
  subValue,
  trend,
  icon: Icon,
  color,
}: {
  label: string;
  value: string | number;
  subValue?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon: React.ElementType;
  color: 'blue' | 'green' | 'amber' | 'indigo';
}) {
  const colorClasses = {
    blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
    green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
    amber: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',
    indigo: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400',
  };

  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : null;
  const trendColor = trend === 'up' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-2">
        <div className={cn('p-1.5 rounded-lg', colorClasses[color])}>
          <Icon className="w-4 h-4" />
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
          {label}
        </span>
      </div>
      <div className="text-2xl font-bold text-slate-900 dark:text-white">{value}</div>
      {subValue && (
        <div className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400 mt-1">
          {TrendIcon && <TrendIcon className={cn('w-3 h-3', trendColor)} />}
          <span>{subValue}</span>
        </div>
      )}
    </div>
  );
}

// Collapsible Section Component
function CollapsibleSection({
  title,
  icon: Icon,
  iconColor,
  defaultOpen = true,
  children,
  badge,
}: {
  title: string;
  icon: React.ElementType;
  iconColor: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  badge?: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Icon className={cn('w-5 h-5', iconColor)} />
          <span className="font-semibold text-slate-900 dark:text-white">{title}</span>
          {badge}
        </div>
        {isOpen ? (
          <ChevronDown className="w-5 h-5 text-slate-400" />
        ) : (
          <ChevronRight className="w-5 h-5 text-slate-400" />
        )}
      </button>
      {isOpen && <div className="p-4 bg-white dark:bg-slate-800">{children}</div>}
    </div>
  );
}

// Pipeline Stage Row
function PipelineStageRow({ stage }: { stage: PipelineStage }) {
  const stageColors = {
    Discovery: 'text-blue-600 dark:text-blue-400',
    Cultivation: 'text-amber-600 dark:text-amber-400',
    Solicitation: 'text-purple-600 dark:text-purple-400',
    Closed: 'text-emerald-600 dark:text-emerald-400',
    Stewardship: 'text-green-600 dark:text-green-400',
  };

  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-0">
      <div className="flex-1">
        <div className={cn('font-medium', stageColors[stage.stage as keyof typeof stageColors] || 'text-slate-900 dark:text-white')}>
          {stage.stage}
        </div>
        <div className="text-sm text-slate-500 dark:text-slate-400">
          {stage.count} prospects • {formatCurrency(stage.avgCapacity, true)} avg capacity
        </div>
      </div>
      <div className="text-right ml-4">
        <div className="text-2xl font-bold text-slate-900 dark:text-white">
          {formatCurrency(stage.totalCapacity, true)}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {stage.percentage.toFixed(1)}% of pipeline
        </div>
      </div>
    </div>
  );
}

// Major Gift Prospect Row
function ProspectRow({ prospect, index }: { prospect: MajorGiftProspect; index: number }) {
  const capacityColors = {
    High: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    Medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    Low: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
  };

  const stageColors = {
    Discovery: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    Cultivation: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    Solicitation: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    Closed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    Stewardship: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-0"
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {prospect.askReady && (
          <div className="flex-shrink-0">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
          </div>
        )}
        <div className="flex flex-col gap-1">
          <span className={cn('px-2 py-0.5 rounded text-xs font-medium', capacityColors[prospect.capacityIndicator])}>
            {prospect.capacityIndicator} Capacity
          </span>
          <span className={cn('px-2 py-0.5 rounded text-xs font-medium', stageColors[prospect.stage])}>
            {prospect.stage}
          </span>
        </div>
        <div className="min-w-0">
          <div className="font-medium text-slate-900 dark:text-white truncate">{prospect.name}</div>
          <div className="text-sm text-slate-500 dark:text-slate-400 truncate">
            {prospect.constituency} • RFM: {prospect.rfmScore} • Velocity: {prospect.velocityScore > 0 ? '+' : ''}{prospect.velocityScore}
          </div>
        </div>
      </div>
      <div className="text-right ml-4 flex-shrink-0">
        <div className="font-semibold text-slate-900 dark:text-white">
          {formatCurrency(prospect.lifetimeGiving)}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {prospect.assignedOfficer || 'Unassigned'}
        </div>
      </div>
    </motion.div>
  );
}

// Pipeline Visualization (simplified bar chart)
function PipelineVisualization({ stages }: { stages: PipelineStage[] }) {
  const maxValue = Math.max(...stages.map(s => s.totalCapacity));

  return (
    <div className="space-y-3">
      {stages.map((stage) => (
        <div key={stage.stage} className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600 dark:text-slate-400">{stage.stage}</span>
            <span className="font-bold text-slate-900 dark:text-white">
              {formatCurrency(stage.totalCapacity, true)}
            </span>
          </div>
          <div className="h-3 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(stage.totalCapacity / maxValue) * 100}%` }}
              transition={{ duration: 0.5, delay: stages.indexOf(stage) * 0.1 }}
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-600"
            />
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {stage.count} prospects • {stage.percentage.toFixed(1)}% of pipeline
          </div>
        </div>
      ))}
    </div>
  );
}

export function MajorGiftPipelineDashboardArtifact({
  title,
  lastUpdated,
  summary,
  pipelineByStage,
  askReadyProspects,
  allProspects,
  metadata,
}: MajorGiftPipelineDashboardProps) {
  const [showCount, setShowCount] = useState(20);
  const [stageFilter, setStageFilter] = useState<'all' | 'Discovery' | 'Cultivation' | 'Solicitation' | 'Closed' | 'Stewardship'>('all');

  const filteredProspects = useMemo(() => {
    if (stageFilter === 'all') return allProspects;
    return allProspects.filter(p => p.stage === stageFilter);
  }, [allProspects, stageFilter]);

  const displayedProspects = filteredProspects.slice(0, showCount);

  return (
    <div className="h-full overflow-auto bg-slate-50 dark:bg-slate-900">
      <div className="p-6 space-y-6">
        {/* Top Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Pipeline Value"
            value={formatCurrency(summary.totalPipelineValue, true)}
            subValue={`${summary.prospectCount} prospects`}
            icon={DollarSign}
            color="blue"
          />
          <MetricCard
            label="Avg Capacity"
            value={formatCurrency(summary.avgCapacity, true)}
            icon={Target}
            color="green"
          />
          <MetricCard
            label="Ask Ready"
            value={summary.askReadyCount}
            subValue="High RFM + velocity"
            icon={Star}
            color="amber"
          />
          <MetricCard
            label="Total Prospects"
            value={summary.prospectCount}
            icon={Users}
            color="indigo"
          />
        </div>

        {/* Pipeline Visualization */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
          <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
            Pipeline by Stage
          </h3>
          <PipelineVisualization stages={pipelineByStage} />
        </div>

        {/* Ask Ready Prospects */}
        {askReadyProspects.length > 0 && (
          <CollapsibleSection
            title="Prospects Ready to Ask"
            icon={AlertCircle}
            iconColor="text-amber-500"
            defaultOpen={true}
            badge={
              <span className="ml-2 px-2 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 text-sm font-semibold rounded">
                {askReadyProspects.length} prospects
              </span>
            }
          >
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {askReadyProspects.map((prospect, index) => (
                <ProspectRow key={prospect.id} prospect={prospect} index={index} />
              ))}
            </div>
          </CollapsibleSection>
        )}

        {/* Pipeline by Stage Breakdown */}
        <CollapsibleSection
          title="Pipeline Breakdown"
          icon={TrendingUp}
          iconColor="text-indigo-500"
          defaultOpen={true}
          badge={
            <span className="ml-2 text-sm text-slate-500 dark:text-slate-400">
              {pipelineByStage.length} stages
            </span>
          }
        >
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {pipelineByStage.map((stage) => (
              <PipelineStageRow key={stage.stage} stage={stage} />
            ))}
          </div>
        </CollapsibleSection>

        {/* All Prospects */}
        <CollapsibleSection
          title="All Major Gift Prospects"
          icon={Users}
          iconColor="text-blue-500"
          defaultOpen={true}
          badge={
            <span className="ml-2 px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-sm font-semibold rounded">
              {filteredProspects.length} prospects
            </span>
          }
        >
          {/* Filter Buttons */}
          <div className="flex flex-wrap gap-2 mb-4">
            {(['all', 'Discovery', 'Cultivation', 'Solicitation', 'Closed', 'Stewardship'] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setStageFilter(filter)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  stageFilter === filter
                    ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600'
                )}
              >
                {filter === 'all' ? 'All' : filter}
              </button>
            ))}
          </div>

          {/* Prospect List */}
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {displayedProspects.map((prospect, index) => (
              <ProspectRow key={prospect.id} prospect={prospect} index={index} />
            ))}
          </div>

          {/* Show More Button */}
          {filteredProspects.length > showCount && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => setShowCount(prev => Math.min(prev + 20, 100))}
                className="px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
              >
                Show more ({filteredProspects.length - showCount} remaining, max 100)
              </button>
            </div>
          )}
        </CollapsibleSection>

      </div>
    </div>
  );
}

export default MajorGiftPipelineDashboardArtifact;
