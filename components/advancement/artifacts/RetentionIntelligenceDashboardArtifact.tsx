/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  TrendingDown,
  TrendingUp,
  Users,
  UserX,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Calendar,
  DollarSign,
  RefreshCw,
  Activity,
} from 'lucide-react';

interface RetentionSegment {
  segment: string;
  fyRetentionRate: number;
  cfyDonors: number;
  lfyDonors: number;
  retained: number;
  lost: number;
  lostValue: number;
}

interface LapsedDonor {
  id: string;
  name: string;
  constituency: string;
  lifetimeGiving: number;
  lfyGiving: number;
  yearsGiving: number;
  lastGiftDate: string;
  daysSinceLastGift: number;
  type: 'LYBUNT' | 'SYBUNT' | 'Lapsed';
  urgency: 'critical' | 'high' | 'medium' | 'low';
}

interface RetentionIntelligenceDashboardProps {
  title: string;
  fiscalYear: string;
  lastUpdated: string;
  summary: {
    overallRetentionRate: number;
    previousRetentionRate: number;
    totalDonorsLost: number;
    revenueAtRisk: number;
    lybuntCount: number;
    lybuntValue: number;
    sybuntCount: number;
    sybuntValue: number;
  };
  retentionBySegment: RetentionSegment[];
  lapsedDonors: LapsedDonor[];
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
  color: 'red' | 'green' | 'amber' | 'indigo';
}) {
  const colorClasses = {
    red: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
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

// Retention Segment Row
function RetentionSegmentRow({ segment }: { segment: RetentionSegment }) {
  const retentionColor =
    segment.fyRetentionRate >= 60 ? 'text-green-600 dark:text-green-400' :
    segment.fyRetentionRate >= 40 ? 'text-amber-600 dark:text-amber-400' :
    'text-red-600 dark:text-red-400';

  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-0">
      <div className="flex-1">
        <div className="font-medium text-slate-900 dark:text-white">{segment.segment}</div>
        <div className="text-sm text-slate-500 dark:text-slate-400">
          {segment.cfyDonors} current • {segment.retained} retained • {segment.lost} lost
        </div>
      </div>
      <div className="text-right ml-4">
        <div className={cn('text-2xl font-bold', retentionColor)}>
          {segment.fyRetentionRate.toFixed(1)}%
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {formatCurrency(segment.lostValue, true)} at risk
        </div>
      </div>
    </div>
  );
}

// Lapsed Donor Row
function LapsedDonorRow({ donor, index }: { donor: LapsedDonor; index: number }) {
  const typeBadgeColors = {
    LYBUNT: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    SYBUNT: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    Lapsed: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
  };

  const urgencyColors = {
    critical: 'bg-red-500 text-white',
    high: 'bg-orange-500 text-white',
    medium: 'bg-yellow-500 text-white',
    low: 'bg-slate-400 text-white',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-0"
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="flex flex-col gap-1">
          <span className={cn('px-2 py-0.5 rounded text-xs font-semibold', urgencyColors[donor.urgency])}>
            {donor.urgency.charAt(0).toUpperCase() + donor.urgency.slice(1)}
          </span>
          <span className={cn('px-2 py-0.5 rounded text-xs font-medium', typeBadgeColors[donor.type])}>
            {donor.type}
          </span>
        </div>
        <div className="min-w-0">
          <div className="font-medium text-slate-900 dark:text-white truncate">{donor.name}</div>
          <div className="text-sm text-slate-500 dark:text-slate-400 truncate">
            {donor.constituency} • {donor.yearsGiving} years • {formatCurrency(donor.lifetimeGiving, true)} lifetime
          </div>
        </div>
      </div>
      <div className="text-right ml-4 flex-shrink-0">
        <div className="font-semibold text-slate-900 dark:text-white">
          {formatCurrency(donor.lfyGiving)}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {donor.daysSinceLastGift} days ago
        </div>
      </div>
    </motion.div>
  );
}

// Retention Trend Chart (simplified bar representation)
function RetentionTrendBar({ current, previous }: { current: number; previous: number }) {
  const change = current - previous;
  const isPositive = change >= 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-600 dark:text-slate-400">Current FY</span>
        <span className={cn('text-lg font-bold', isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400')}>
          {current.toFixed(1)}%
        </span>
      </div>
      <div className="h-3 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${current}%` }}
          transition={{ duration: 0.5 }}
          className={cn('h-full', isPositive ? 'bg-green-500' : 'bg-amber-500')}
        />
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-600 dark:text-slate-400">Previous FY</span>
        <span className="text-lg font-bold text-slate-500">
          {previous.toFixed(1)}%
        </span>
      </div>
      <div className="h-3 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${previous}%` }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="h-full bg-slate-400"
        />
      </div>

      <div className="flex items-center gap-2 text-sm pt-2">
        {isPositive ? <TrendingUp className="w-4 h-4 text-green-600" /> : <TrendingDown className="w-4 h-4 text-red-600" />}
        <span className={cn('font-medium', isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400')}>
          {isPositive ? '+' : ''}{change.toFixed(1)}% YoY
        </span>
      </div>
    </div>
  );
}

export function RetentionIntelligenceDashboardArtifact({
  title,
  fiscalYear,
  lastUpdated,
  summary,
  retentionBySegment,
  lapsedDonors,
  metadata,
}: RetentionIntelligenceDashboardProps) {
  const [showCount, setShowCount] = useState(20);
  const [typeFilter, setTypeFilter] = useState<'all' | 'LYBUNT' | 'SYBUNT' | 'Lapsed'>('all');

  const filteredDonors = useMemo(() => {
    if (typeFilter === 'all') return lapsedDonors;
    return lapsedDonors.filter(d => d.type === typeFilter);
  }, [lapsedDonors, typeFilter]);

  const displayedDonors = filteredDonors.slice(0, showCount);

  return (
    <div className="h-full overflow-auto bg-slate-50 dark:bg-slate-900">
      <div className="p-6 space-y-6">
        {/* Top Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Retention Rate"
            value={`${summary.overallRetentionRate.toFixed(1)}%`}
            subValue={`${summary.overallRetentionRate >= summary.previousRetentionRate ? '+' : ''}${(summary.overallRetentionRate - summary.previousRetentionRate).toFixed(1)}% YoY`}
            trend={summary.overallRetentionRate >= summary.previousRetentionRate ? 'up' : 'down'}
            icon={RefreshCw}
            color={summary.overallRetentionRate >= 50 ? 'green' : 'amber'}
          />
          <MetricCard
            label="Donors Lost"
            value={summary.totalDonorsLost.toLocaleString()}
            subValue={formatCurrency(summary.revenueAtRisk, true) + ' at risk'}
            icon={UserX}
            color="red"
          />
          <MetricCard
            label="LYBUNT"
            value={summary.lybuntCount}
            subValue={formatCurrency(summary.lybuntValue, true)}
            icon={Calendar}
            color="amber"
          />
          <MetricCard
            label="SYBUNT"
            value={summary.sybuntCount}
            subValue={formatCurrency(summary.sybuntValue, true)}
            icon={Activity}
            color="indigo"
          />
        </div>

        {/* Retention Trend */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
          <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
            Retention Rate Trend
          </h3>
          <RetentionTrendBar current={summary.overallRetentionRate} previous={summary.previousRetentionRate} />
        </div>

        {/* Retention by Segment */}
        <CollapsibleSection
          title="Retention by Segment"
          icon={Users}
          iconColor="text-indigo-500"
          defaultOpen={true}
          badge={
            <span className="ml-2 text-sm text-slate-500 dark:text-slate-400">
              {retentionBySegment.length} segments
            </span>
          }
        >
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {retentionBySegment.map((segment) => (
              <RetentionSegmentRow key={segment.segment} segment={segment} />
            ))}
          </div>
        </CollapsibleSection>

        {/* Lapsed Donors */}
        <CollapsibleSection
          title="Donors at Risk"
          icon={AlertCircle}
          iconColor="text-red-500"
          defaultOpen={true}
          badge={
            <span className="ml-2 px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm font-semibold rounded">
              {filteredDonors.length} donors
            </span>
          }
        >
          {/* Filter Buttons */}
          <div className="flex gap-2 mb-4">
            {(['all', 'LYBUNT', 'SYBUNT', 'Lapsed'] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setTypeFilter(filter)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  typeFilter === filter
                    ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600'
                )}
              >
                {filter === 'all' ? 'All' : filter}
              </button>
            ))}
          </div>

          {/* Donor List */}
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {displayedDonors.map((donor, index) => (
              <LapsedDonorRow key={donor.id} donor={donor} index={index} />
            ))}
          </div>

          {/* Show More Button */}
          {filteredDonors.length > showCount && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => setShowCount(prev => Math.min(prev + 20, 100))}
                className="px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
              >
                Show more ({filteredDonors.length - showCount} remaining, max 100)
              </button>
            </div>
          )}
        </CollapsibleSection>

      </div>
    </div>
  );
}

export default RetentionIntelligenceDashboardArtifact;
