/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  MapPin,
  TrendingUp,
  Users,
  DollarSign,
  ChevronDown,
  ChevronRight,
  Map,
} from 'lucide-react';

interface StateData {
  state: string;
  donorCount: number;
  totalGiving: number;
  avgGift: number;
}

interface TopDonor {
  id: string;
  name: string;
  state: string;
  city: string;
  lifetimeGiving: number;
  constituency: string;
}

interface GeographicIntelligenceDashboardProps {
  title: string;
  lastUpdated: string;
  summary: {
    totalDonors: number;
    totalStates: number;
    donorsWithAddress: number;
    topState: string;
    topStateGiving: number;
  };
  stateBreakdown: StateData[];
  topDonorsByState: TopDonor[];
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
  color: 'blue' | 'green' | 'purple' | 'indigo';
}) {
  const colorClasses = {
    blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
    green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
    purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
    indigo: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400',
  };

  const TrendIcon = trend === 'up' ? TrendingUp : null;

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
          {TrendIcon && <TrendIcon className="w-3 h-3 text-green-600 dark:text-green-400" />}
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

// State Row Component
function StateRow({ state }: { state: StateData }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-0">
      <div className="flex-1">
        <div className="font-medium text-slate-900 dark:text-white">{state.state}</div>
        <div className="text-sm text-slate-500 dark:text-slate-400">
          {state.donorCount} donors • {formatCurrency(state.avgGift, true)} avg gift
        </div>
      </div>
      <div className="text-right ml-4">
        <div className="text-lg font-bold text-slate-900 dark:text-white">
          {formatCurrency(state.totalGiving, true)}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          total giving
        </div>
      </div>
    </div>
  );
}

// Top Donor Row Component
function TopDonorRow({ donor, index }: { donor: TopDonor; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-0"
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-semibold text-sm">
          {index + 1}
        </div>
        <div className="min-w-0">
          <div className="font-medium text-slate-900 dark:text-white truncate">{donor.name}</div>
          <div className="text-sm text-slate-500 dark:text-slate-400 truncate">
            {donor.city}, {donor.state} • {donor.constituency}
          </div>
        </div>
      </div>
      <div className="text-right ml-4 flex-shrink-0">
        <div className="font-semibold text-slate-900 dark:text-white">
          {formatCurrency(donor.lifetimeGiving)}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          lifetime
        </div>
      </div>
    </motion.div>
  );
}

export function GeographicIntelligenceDashboardArtifact({
  title,
  lastUpdated,
  summary,
  stateBreakdown,
  topDonorsByState,
  metadata,
}: GeographicIntelligenceDashboardProps) {
  const [showCount, setShowCount] = useState(20);
  const [selectedState, setSelectedState] = useState<string>('all');

  // Filter donors by selected state
  const filteredDonors = useMemo(() => {
    if (selectedState === 'all') return topDonorsByState;
    return topDonorsByState.filter(d => d.state === selectedState);
  }, [topDonorsByState, selectedState]);

  const displayedDonors = filteredDonors.slice(0, showCount);

  // Get unique states for filter
  const states = useMemo(() => {
    const uniqueStates = [...new Set(topDonorsByState.map(d => d.state))].sort();
    return ['all', ...uniqueStates];
  }, [topDonorsByState]);

  return (
    <div className="h-full overflow-auto bg-slate-50 dark:bg-slate-900">
      <div className="p-6 space-y-6">
        {/* Top Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Total Donors"
            value={summary.totalDonors.toLocaleString()}
            subValue={`${summary.donorsWithAddress} with address`}
            icon={Users}
            color="blue"
          />
          <MetricCard
            label="States"
            value={summary.totalStates}
            subValue="geographic reach"
            icon={Map}
            color="purple"
          />
          <MetricCard
            label="Top State"
            value={summary.topState}
            subValue={formatCurrency(summary.topStateGiving, true)}
            icon={MapPin}
            color="green"
          />
          <MetricCard
            label="Total Giving"
            value={formatCurrency(stateBreakdown.reduce((sum, s) => sum + s.totalGiving, 0), true)}
            subValue="across all states"
            icon={DollarSign}
            color="indigo"
          />
        </div>

        {/* State Breakdown */}
        <CollapsibleSection
          title="State Breakdown"
          icon={Map}
          iconColor="text-blue-500"
          defaultOpen={true}
          badge={
            <span className="ml-2 text-sm text-slate-500 dark:text-slate-400">
              {stateBreakdown.length} states
            </span>
          }
        >
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {stateBreakdown.map((state) => (
              <StateRow key={state.state} state={state} />
            ))}
          </div>
        </CollapsibleSection>

        {/* Top Donors by State */}
        <CollapsibleSection
          title="Top Donors by State"
          icon={MapPin}
          iconColor="text-indigo-500"
          defaultOpen={true}
          badge={
            <span className="ml-2 px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-sm font-semibold rounded">
              {filteredDonors.length} donors
            </span>
          }
        >
          {/* State Filter Buttons */}
          <div className="flex flex-wrap gap-2 mb-4">
            {states.slice(0, 10).map((state) => (
              <button
                key={state}
                type="button"
                onClick={() => setSelectedState(state)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  selectedState === state
                    ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600'
                )}
              >
                {state === 'all' ? 'All States' : state}
              </button>
            ))}
          </div>

          {/* Donor List */}
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {displayedDonors.map((donor, index) => (
              <TopDonorRow key={donor.id} donor={donor} index={index} />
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

export default GeographicIntelligenceDashboardArtifact;
