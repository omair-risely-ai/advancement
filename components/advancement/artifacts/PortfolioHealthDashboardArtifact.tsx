/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  AlertTriangle,
  Users,
  TrendingDown,
  Clock,
  ChevronDown,
  ChevronRight,
  UserCheck,
  UserMinus,
  Calendar,
  DollarSign,
} from 'lucide-react';

interface DonorRisk {
  id: string;
  name: string;
  constituency: string;
  lifetimeGiving: number;
  lastGiftDate: string;
  lastGiftAmount: number;
  riskType: 'lybunt' | 'pattern_break' | 'overdue_pledge' | 'lapsed';
  riskScore: number;
  urgency: 'critical' | 'high' | 'medium' | 'low';
  reason: string;
  daysSinceLastGift: number;
  yearsOfGiving?: number;
}

interface PortfolioSegment {
  name: string;
  count: number;
  value: number;
  percentage: number;
  color: string;
}

interface PortfolioHealthDashboardProps {
  title: string;
  lastUpdated: string;
  summary: {
    totalDonors: number;
    atRiskCount: number;
    atRiskValue: number;
    healthyCount: number;
    healthyValue: number;
    retentionRate: number;
  };
  riskBreakdown: {
    lybunt: { count: number; value: number };
    patternBreaks: { count: number; value: number };
    overduePledges: { count: number; value: number };
    lapsed: { count: number; value: number };
  };
  donorsAtRisk: DonorRisk[];
  portfolioSegments: PortfolioSegment[];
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

// Summary Stat Card
function SummaryCard({
  label,
  value,
  subValue,
  icon: Icon,
  color,
}: {
  label: string;
  value: string | number;
  subValue?: string;
  icon: React.ElementType;
  color: 'red' | 'green' | 'amber' | 'indigo';
}) {
  const colorClasses = {
    red: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
    green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
    amber: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',
    indigo: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400',
  };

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
        <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">{subValue}</div>
      )}
    </div>
  );
}

// Risk Type Badge
function RiskBadge({ type }: { type: DonorRisk['riskType'] }) {
  const config = {
    lybunt: { label: 'LYBUNT', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
    pattern_break: { label: 'Pattern', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
    overdue_pledge: { label: 'Overdue', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
    lapsed: { label: 'Lapsed', color: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300' },
  };

  const { label, color } = config[type];
  return (
    <span className={cn('px-2 py-0.5 rounded text-xs font-medium', color)}>
      {label}
    </span>
  );
}

// Urgency Badge
function UrgencyBadge({ urgency }: { urgency: DonorRisk['urgency'] }) {
  const config = {
    critical: { label: 'Critical', color: 'bg-red-500 text-white' },
    high: { label: 'High', color: 'bg-orange-500 text-white' },
    medium: { label: 'Medium', color: 'bg-yellow-500 text-white' },
    low: { label: 'Low', color: 'bg-slate-400 text-white' },
  };

  const { label, color } = config[urgency];
  return (
    <span className={cn('px-2 py-0.5 rounded text-xs font-semibold', color)}>
      {label}
    </span>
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

// Donor Risk Row
function DonorRiskRow({ donor, index }: { donor: DonorRisk; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-0"
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="flex flex-col gap-1">
          <UrgencyBadge urgency={donor.urgency} />
          <RiskBadge type={donor.riskType} />
        </div>
        <div className="min-w-0">
          <div className="font-medium text-slate-900 dark:text-white truncate">{donor.name}</div>
          <div className="text-sm text-slate-500 dark:text-slate-400 truncate">
            {donor.constituency} • {donor.reason}
          </div>
        </div>
      </div>
      <div className="text-right ml-4 flex-shrink-0">
        <div className="font-semibold text-slate-900 dark:text-white">
          {formatCurrency(donor.lastGiftAmount)}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {donor.daysSinceLastGift} days ago
        </div>
      </div>
    </motion.div>
  );
}

// Risk Breakdown Cards
function RiskBreakdownCard({
  label,
  count,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  count: number;
  value: number;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="text-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
      <div className="flex items-center justify-center gap-2 mb-1">
        <Icon className={cn('w-4 h-4', color)} />
        <span className={cn('text-lg font-bold', color)}>{count}</span>
      </div>
      <div className="text-xs text-slate-600 dark:text-slate-400">{label}</div>
      <div className="text-xs text-slate-500 dark:text-slate-500">
        {formatCurrency(value, true)}
      </div>
    </div>
  );
}

// Portfolio Health Bar
function HealthBar({ healthy, atRisk }: { healthy: number; atRisk: number }) {
  const total = healthy + atRisk;
  const healthyPercent = total > 0 ? (healthy / total) * 100 : 100;
  const atRiskPercent = total > 0 ? (atRisk / total) * 100 : 0;

  return (
    <div className="space-y-2">
      <div className="h-6 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-700">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${healthyPercent}%` }}
          transition={{ duration: 0.5 }}
          className="bg-green-500 flex items-center justify-center"
        >
          {healthyPercent >= 20 && (
            <span className="text-white text-xs font-semibold">
              {healthyPercent.toFixed(0)}% Healthy
            </span>
          )}
        </motion.div>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${atRiskPercent}%` }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-red-500 flex items-center justify-center"
        >
          {atRiskPercent >= 15 && (
            <span className="text-white text-xs font-semibold">
              {atRiskPercent.toFixed(0)}% At Risk
            </span>
          )}
        </motion.div>
      </div>
      <div className="flex justify-between text-sm">
        <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
          <UserCheck className="w-4 h-4" />
          <span>{healthy.toLocaleString()} healthy donors</span>
        </div>
        <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
          <UserMinus className="w-4 h-4" />
          <span>{atRisk.toLocaleString()} at risk</span>
        </div>
      </div>
    </div>
  );
}

export function PortfolioHealthDashboardArtifact({
  title,
  lastUpdated,
  summary,
  riskBreakdown,
  donorsAtRisk,
  portfolioSegments,
  metadata,
}: PortfolioHealthDashboardProps) {
  const [urgencyFilter, setUrgencyFilter] = useState<'all' | 'critical' | 'high'>('all');
  const [visibleDonorCount, setVisibleDonorCount] = useState(15);

  const showMoreDonors = () => {
    setVisibleDonorCount(prev => Math.min(prev + 10, 100));
  };

  const filteredDonors = useMemo(() => {
    if (urgencyFilter === 'all') return donorsAtRisk;
    if (urgencyFilter === 'critical') return donorsAtRisk.filter(d => d.urgency === 'critical');
    return donorsAtRisk.filter(d => d.urgency === 'critical' || d.urgency === 'high');
  }, [donorsAtRisk, urgencyFilter]);

  return (
    <div className="h-full overflow-auto bg-slate-50 dark:bg-slate-900">
      <div className="p-6 space-y-6">

        {/* Summary Cards */}
        <div className="grid grid-cols-2 2xl:grid-cols-4 gap-4">
          <SummaryCard
            label="At Risk"
            value={summary.atRiskCount}
            subValue={formatCurrency(summary.atRiskValue, true) + ' at risk'}
            icon={AlertTriangle}
            color="red"
          />
          <SummaryCard
            label="Healthy"
            value={summary.healthyCount}
            subValue={formatCurrency(summary.healthyValue, true) + ' secured'}
            icon={UserCheck}
            color="green"
          />
          <SummaryCard
            label="Retention"
            value={`${summary.retentionRate.toFixed(1)}%`}
            subValue="Year-over-year"
            icon={TrendingDown}
            color={summary.retentionRate >= 50 ? 'green' : 'amber'}
          />
          <SummaryCard
            label="Total Portfolio"
            value={summary.totalDonors.toLocaleString()}
            subValue="Donors tracked"
            icon={Users}
            color="indigo"
          />
        </div>

        {/* Health Bar */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
          <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
            Portfolio Health Overview
          </h3>
          <HealthBar healthy={summary.healthyCount} atRisk={summary.atRiskCount} />
        </div>

        {/* Risk Breakdown */}
        <CollapsibleSection
          title="Risk Breakdown"
          icon={AlertTriangle}
          iconColor="text-red-500"
          defaultOpen={true}
          badge={
            <span className="ml-2 px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm font-semibold rounded">
              {formatCurrency(summary.atRiskValue, true)} at risk
            </span>
          }
        >
          <div className="grid grid-cols-2 2xl:grid-cols-4 gap-3">
            <RiskBreakdownCard
              label="LYBUNT"
              count={riskBreakdown.lybunt.count}
              value={riskBreakdown.lybunt.value}
              icon={Calendar}
              color="text-orange-500"
            />
            <RiskBreakdownCard
              label="Pattern Breaks"
              count={riskBreakdown.patternBreaks.count}
              value={riskBreakdown.patternBreaks.value}
              icon={TrendingDown}
              color="text-purple-500"
            />
            <RiskBreakdownCard
              label="Overdue Pledges"
              count={riskBreakdown.overduePledges.count}
              value={riskBreakdown.overduePledges.value}
              icon={Clock}
              color="text-red-500"
            />
            <RiskBreakdownCard
              label="Lapsed"
              count={riskBreakdown.lapsed.count}
              value={riskBreakdown.lapsed.value}
              icon={UserMinus}
              color="text-slate-500"
            />
          </div>
        </CollapsibleSection>

        {/* Donors at Risk */}
        <CollapsibleSection
          title="Donors Needing Attention"
          icon={Users}
          iconColor="text-amber-500"
          defaultOpen={true}
          badge={
            <span className="ml-2 text-sm text-slate-500 dark:text-slate-400">
              {filteredDonors.length} donors
            </span>
          }
        >
          {/* Filter Buttons */}
          <div className="flex gap-2 mb-4">
            {(['all', 'high', 'critical'] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setUrgencyFilter(filter)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  urgencyFilter === filter
                    ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600'
                )}
              >
                {filter === 'all' ? 'All' : filter === 'high' ? 'High+' : 'Critical'}
              </button>
            ))}
          </div>

          {/* Donor List */}
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {filteredDonors.slice(0, visibleDonorCount).map((donor, index) => (
              <DonorRiskRow key={donor.id} donor={donor} index={index} />
            ))}
          </div>
          {filteredDonors.length > visibleDonorCount && visibleDonorCount < 100 && (
            <button
              onClick={showMoreDonors}
              className="mt-4 w-full text-center text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium py-2 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
            >
              + {Math.min(filteredDonors.length - visibleDonorCount, 10)} more donors ({visibleDonorCount} of {Math.min(filteredDonors.length, 100)})
            </button>
          )}
        </CollapsibleSection>

      </div>
    </div>
  );
}

export default PortfolioHealthDashboardArtifact;
