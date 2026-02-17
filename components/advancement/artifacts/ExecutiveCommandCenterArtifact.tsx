/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  AlertTriangle,
  Target,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  UserX,
} from 'lucide-react';

interface MetricData {
  value: number;
  previousValue?: number;
  changePercent?: number;
  trend?: 'up' | 'down' | 'neutral';
}

interface RiskItem {
  id: string;
  type: 'lybunt' | 'overdue_pledge' | 'pattern_break';
  donorName: string;
  amount: number;
  details: string;
  urgency: 'critical' | 'high' | 'medium';
}

interface OpportunityItem {
  id: string;
  type: 'unassigned' | 'pattern_positive';
  donorName: string;
  lifetimeValue: number;
  details: string;
}

interface ConstituencyData {
  type: string;
  totalValue: number;
  percentage: number;
  donorCount: number;
}

interface ExecutiveCommandCenterProps {
  title: string;
  fiscalYear: string;
  lastUpdated: string;
  metrics: {
    totalRaised: MetricData;
    donorCount: MetricData;
    retentionRate: MetricData;
    avgGift: MetricData;
  };
  revenueAtRisk: {
    lybunt: { count: number; amount: number };
    overduePledges: { count: number; amount: number };
    patternBreaks: { count: number; amount: number };
    totalAtRisk: number;
    items: RiskItem[];
  };
  opportunities: {
    unassignedMajorDonors: { count: number; lifetimeValue: number };
    patternDeviationsPositive: { count: number };
    items: OpportunityItem[];
  };
  constituencies: ConstituencyData[];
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
  previousValue,
  changePercent,
  trend,
  icon: Icon,
  format = 'number',
}: {
  label: string;
  value: number;
  previousValue?: number;
  changePercent?: number;
  trend?: 'up' | 'down' | 'neutral';
  icon: React.ElementType;
  format?: 'currency' | 'percentage' | 'number';
}) {
  const formattedValue = useMemo(() => {
    if (format === 'currency') return formatCurrency(value, true);
    if (format === 'percentage') return `${value.toFixed(1)}%`;
    return value.toLocaleString();
  }, [value, format]);

  const trendColor =
    trend === 'up'
      ? 'text-green-600 dark:text-green-400'
      : trend === 'down'
        ? 'text-red-600 dark:text-red-400'
        : 'text-slate-500';

  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : null;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-2">
        <div className="p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
          <Icon className="w-4 h-4" />
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
          {label}
        </span>
      </div>
      <div className="text-2xl font-bold text-slate-900 dark:text-white">{formattedValue}</div>
      {changePercent !== undefined && (
        <div className={cn('flex items-center gap-1 mt-1 text-sm', trendColor)}>
          {TrendIcon && <TrendIcon className="w-3 h-3" />}
          <span>{changePercent > 0 ? '+' : ''}{changePercent.toFixed(1)}% YoY</span>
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
        aria-expanded={isOpen}
        aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${title} section`}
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

// Risk Item Row
function RiskItemRow({ item }: { item: RiskItem }) {
  const typeLabels = {
    lybunt: 'LYBUNT',
    overdue_pledge: 'Overdue Pledge',
    pattern_break: 'Pattern Break',
  };

  const urgencyColors = {
    critical: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  };

  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-0">
      <div className="flex items-center gap-3">
        <span className={cn('px-2 py-0.5 rounded text-xs font-medium', urgencyColors[item.urgency])}>
          {item.urgency.charAt(0).toUpperCase() + item.urgency.slice(1)}
        </span>
        <div>
          <div className="font-medium text-slate-900 dark:text-white">{item.donorName}</div>
          <div className="text-sm text-slate-500 dark:text-slate-400">
            {typeLabels[item.type]} • {item.details}
          </div>
        </div>
      </div>
      <div className="text-right">
        <div className="font-semibold text-slate-900 dark:text-white">
          {formatCurrency(item.amount)}
        </div>
      </div>
    </div>
  );
}

// Opportunity Item Row
function OpportunityItemRow({ item }: { item: OpportunityItem }) {
  const typeLabels = {
    unassigned: 'Unassigned',
    pattern_positive: 'Pattern Change',
  };

  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-0">
      <div className="flex items-center gap-3">
        <span className="px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
          {typeLabels[item.type]}
        </span>
        <div>
          <div className="font-medium text-slate-900 dark:text-white">{item.donorName}</div>
          <div className="text-sm text-slate-500 dark:text-slate-400">{item.details}</div>
        </div>
      </div>
      <div className="text-right">
        <div className="font-semibold text-slate-900 dark:text-white">
          {formatCurrency(item.lifetimeValue)}
        </div>
        <div className="text-xs text-slate-500">lifetime</div>
      </div>
    </div>
  );
}

// Constituency Bar
function ConstituencyBar({ data }: { data: ConstituencyData[] }) {
  const total = data.reduce((sum, d) => sum + d.totalValue, 0);
  const colors = [
    'bg-indigo-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-rose-500',
    'bg-orange-500',
    'bg-amber-500',
    'bg-emerald-500',
    'bg-teal-500',
  ];

  return (
    <div className="space-y-4">
      {/* Stacked bar */}
      <div className="h-8 rounded-lg overflow-hidden flex">
        {data.map((constituency, index) => (
          <motion.div
            key={constituency.type}
            initial={{ width: 0 }}
            animate={{ width: `${constituency.percentage}%` }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className={cn(colors[index % colors.length], 'relative group')}
            title={`${constituency.type}: ${formatCurrency(constituency.totalValue)} (${constituency.percentage.toFixed(1)}%)`}
          >
            {constituency.percentage >= 10 && (
              <span className="absolute inset-0 flex items-center justify-center text-white text-xs font-medium">
                {constituency.percentage.toFixed(0)}%
              </span>
            )}
          </motion.div>
        ))}
      </div>

      {/* Legend grid */}
      <div className="grid grid-cols-2 gap-2">
        {data.map((constituency, index) => (
          <div key={constituency.type} className="flex items-center gap-2 text-sm">
            <div className={cn('w-3 h-3 rounded', colors[index % colors.length])} />
            <span className="text-slate-600 dark:text-slate-400 truncate">{constituency.type}</span>
            <span className="ml-auto font-medium text-slate-900 dark:text-white">
              {formatCurrency(constituency.totalValue, true)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ExecutiveCommandCenterArtifact({
  title,
  fiscalYear,
  lastUpdated,
  metrics,
  revenueAtRisk,
  opportunities,
  constituencies,
  metadata,
}: ExecutiveCommandCenterProps) {
  return (
    <div className="h-full overflow-auto bg-slate-50 dark:bg-slate-900">
      <div className="p-6 space-y-6">
        {/* Top Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Total Raised"
            value={metrics.totalRaised.value}
            changePercent={metrics.totalRaised.changePercent}
            trend={metrics.totalRaised.trend}
            icon={DollarSign}
            format="currency"
          />
          <MetricCard
            label="Donor Count"
            value={metrics.donorCount.value}
            changePercent={metrics.donorCount.changePercent}
            trend={metrics.donorCount.trend}
            icon={Users}
            format="number"
          />
          <MetricCard
            label="Retention Rate"
            value={metrics.retentionRate.value}
            changePercent={metrics.retentionRate.changePercent}
            trend={metrics.retentionRate.trend}
            icon={RefreshCw}
            format="percentage"
          />
          <MetricCard
            label="Avg Gift"
            value={metrics.avgGift.value}
            changePercent={metrics.avgGift.changePercent}
            trend={metrics.avgGift.trend}
            icon={Target}
            format="currency"
          />
        </div>

        {/* Two Column Layout: Revenue at Risk & Opportunities */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Revenue at Risk */}
          <CollapsibleSection
            title="Revenue at Risk"
            icon={AlertTriangle}
            iconColor="text-red-500"
            badge={
              <span className="ml-2 px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm font-semibold rounded">
                {formatCurrency(revenueAtRisk.totalAtRisk, true)}
              </span>
            }
          >
            <div className="space-y-4">
              {/* Summary Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <div className="text-lg font-bold text-red-600 dark:text-red-400">
                    {revenueAtRisk.lybunt.count}
                  </div>
                  <div className="text-xs text-red-600 dark:text-red-400">LYBUNT</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {formatCurrency(revenueAtRisk.lybunt.amount, true)}
                  </div>
                </div>
                <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                  <div className="text-lg font-bold text-orange-600 dark:text-orange-400">
                    {revenueAtRisk.overduePledges.count}
                  </div>
                  <div className="text-xs text-orange-600 dark:text-orange-400">Overdue Pledges</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {formatCurrency(revenueAtRisk.overduePledges.amount, true)}
                  </div>
                </div>
              </div>

              {/* Risk Items List */}
              {revenueAtRisk.items.length > 0 && (
                <div className="mt-4">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">
                    Top Items Needing Attention
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-700">
                    {revenueAtRisk.items.slice(0, 5).map((item) => (
                      <RiskItemRow key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CollapsibleSection>

          {/* Top Opportunities */}
          <CollapsibleSection
            title="Top Opportunities"
            icon={Target}
            iconColor="text-green-500"
            badge={
              <span className="ml-2 px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-sm font-semibold rounded">
                {opportunities.unassignedMajorDonors.count} donors
              </span>
            }
          >
            <div className="space-y-4">
              {/* Summary Stats */}
              <div className="flex justify-center">
                <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg w-full max-w-xs">
                  <div className="flex items-center justify-center gap-2">
                    <UserX className="w-4 h-4 text-green-600 dark:text-green-400" />
                    <span className="text-lg font-bold text-green-600 dark:text-green-400">
                      {opportunities.unassignedMajorDonors.count}
                    </span>
                  </div>
                  <div className="text-xs text-green-600 dark:text-green-400">Unassigned Major Donors</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {formatCurrency(opportunities.unassignedMajorDonors.lifetimeValue, true)} lifetime value
                  </div>
                </div>
              </div>

              {/* Opportunity Items List */}
              {opportunities.items.length > 0 && (
                <div className="mt-4">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">
                    Top Opportunities to Action
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-700">
                    {opportunities.items.slice(0, 5).map((item) => (
                      <OpportunityItemRow key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CollapsibleSection>
        </div>

        {/* Constituency Breakdown */}
        <CollapsibleSection
          title="Giving by Constituency"
          icon={Users}
          iconColor="text-indigo-500"
        >
          <ConstituencyBar data={constituencies} />
        </CollapsibleSection>

      </div>
    </div>
  );
}

export default ExecutiveCommandCenterArtifact;
