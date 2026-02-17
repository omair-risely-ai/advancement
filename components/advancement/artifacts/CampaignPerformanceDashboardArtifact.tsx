/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  TrendingDown,
  TrendingUp,
  Target,
  ChevronDown,
  ChevronRight,
  DollarSign,
  Users,
  BarChart3,
} from 'lucide-react';

interface DesignationMetric {
  designation: string;
  cfyAmount: number;
  lfyAmount: number;
  change: number;
  changePercent: number;
  donorCount: number;
  donors: Array<{
    id: string;
    name: string;
    amount: number;
    constituency: string;
  }>;
}

interface CampaignPerformanceDashboardProps {
  title: string;
  fiscalYear: string;
  lastUpdated: string;
  summary: {
    totalRaisedCFY: number;
    totalRaisedLFY: number;
    designationCount: number;
    topDesignation: string;
    topDesignationAmount: number;
    overallChange: number;
    overallChangePercent: number;
  };
  designations: DesignationMetric[];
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
  color: 'red' | 'green' | 'amber' | 'indigo' | 'purple';
}) {
  const colorClasses = {
    red: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
    green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
    amber: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',
    indigo: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400',
    purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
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

// Designation Row with Bar Chart
function DesignationRow({ designation, index }: { designation: DesignationMetric; index: number }) {
  const [showDonors, setShowDonors] = useState(false);
  const [donorShowCount, setDonorShowCount] = useState(20);

  const isPositive = designation.change >= 0;
  const maxAmount = Math.max(designation.cfyAmount, designation.lfyAmount);

  // Calculate bar widths as percentages
  const cfyWidth = maxAmount > 0 ? (designation.cfyAmount / maxAmount) * 100 : 0;
  const lfyWidth = maxAmount > 0 ? (designation.lfyAmount / maxAmount) * 100 : 0;

  const displayedDonors = designation.donors.slice(0, donorShowCount);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="border-b border-slate-100 dark:border-slate-700 last:border-0"
    >
      <button
        type="button"
        onClick={() => setShowDonors(!showDonors)}
        className="w-full py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
      >
        <div className="flex items-center justify-between">
          <div className="flex-1 text-left">
            <div className="flex items-center gap-2">
              {showDonors ? (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400" />
              )}
              <span className="font-medium text-slate-900 dark:text-white">{designation.designation}</span>
            </div>
            <div className="text-sm text-slate-500 dark:text-slate-400 ml-6">
              {designation.donorCount} donors • CFY: {formatCurrency(designation.cfyAmount, true)} • LFY: {formatCurrency(designation.lfyAmount, true)}
            </div>
          </div>
          <div className="text-right ml-4 flex-shrink-0">
            <div className={cn('text-xl font-bold', isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400')}>
              {isPositive ? '+' : ''}{designation.changePercent.toFixed(1)}%
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {formatCurrency(Math.abs(designation.change), true)} YoY
            </div>
          </div>
        </div>

        {/* Bar Chart */}
        <div className="mt-3 space-y-2 ml-6">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-600 dark:text-slate-400 w-8">CFY</span>
            <div className="flex-1 h-2 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${cfyWidth}%` }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className={cn('h-full', isPositive ? 'bg-green-500' : 'bg-amber-500')}
              />
            </div>
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300 w-16 text-right">
              {formatCurrency(designation.cfyAmount, true)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-600 dark:text-slate-400 w-8">LFY</span>
            <div className="flex-1 h-2 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${lfyWidth}%` }}
                transition={{ duration: 0.5, delay: index * 0.05 + 0.1 }}
                className="h-full bg-slate-400"
              />
            </div>
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300 w-16 text-right">
              {formatCurrency(designation.lfyAmount, true)}
            </span>
          </div>
        </div>
      </button>

      {/* Donor List */}
      {showDonors && (
        <div className="px-4 pb-3 ml-6 space-y-2">
          <div className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Top Donors ({designation.donors.length} total)
          </div>
          {displayedDonors.map((donor, i) => (
            <div
              key={donor.id}
              className="flex items-center justify-between py-2 px-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg"
            >
              <div className="min-w-0 flex-1">
                <div className="font-medium text-slate-900 dark:text-white truncate">{donor.name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{donor.constituency}</div>
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white ml-4">
                {formatCurrency(donor.amount, true)}
              </div>
            </div>
          ))}
          {designation.donors.length > donorShowCount && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setDonorShowCount((prev) => Math.min(prev + 20, 100));
              }}
              className="w-full py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
            >
              Show more ({designation.donors.length - donorShowCount} remaining, max 100)
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}

export function CampaignPerformanceDashboardArtifact({
  title,
  fiscalYear,
  lastUpdated,
  summary,
  designations,
  metadata,
}: CampaignPerformanceDashboardProps) {
  const overallTrend = summary.overallChange >= 0 ? 'up' : 'down';

  return (
    <div className="h-full overflow-auto bg-slate-50 dark:bg-slate-900">
      <div className="p-6 space-y-6">
        {/* Top Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Total Raised CFY"
            value={formatCurrency(summary.totalRaisedCFY, true)}
            subValue={`${summary.overallChange >= 0 ? '+' : ''}${summary.overallChangePercent.toFixed(1)}% YoY`}
            trend={overallTrend}
            icon={DollarSign}
            color={summary.overallChange >= 0 ? 'green' : 'amber'}
          />
          <MetricCard
            label="Designations"
            value={summary.designationCount}
            subValue={`${designations.length} with activity`}
            icon={Target}
            color="indigo"
          />
          <MetricCard
            label="Top Fund"
            value={formatCurrency(summary.topDesignationAmount, true)}
            subValue={summary.topDesignation}
            icon={BarChart3}
            color="purple"
          />
          <MetricCard
            label="YoY Growth"
            value={formatCurrency(Math.abs(summary.overallChange), true)}
            subValue={summary.overallChange >= 0 ? 'Increase' : 'Decrease'}
            trend={overallTrend}
            icon={TrendingUp}
            color={summary.overallChange >= 0 ? 'green' : 'red'}
          />
        </div>

        {/* Giving by Designation */}
        <CollapsibleSection
          title="Giving by Designation"
          icon={Target}
          iconColor="text-purple-500"
          defaultOpen={true}
          badge={
            <span className="ml-2 text-sm text-slate-500 dark:text-slate-400">
              {designations.length} designations
            </span>
          }
        >
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {designations.map((designation, index) => (
              <DesignationRow key={designation.designation} designation={designation} index={index} />
            ))}
          </div>
        </CollapsibleSection>

      </div>
    </div>
  );
}

export default CampaignPerformanceDashboardArtifact;
