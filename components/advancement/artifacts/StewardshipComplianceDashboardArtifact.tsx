/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  CheckCircle,
  Clock,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Calendar,
  DollarSign,
  User,
  Mail,
} from 'lucide-react';

interface GiftAcknowledgment {
  id: string;
  donorName: string;
  donorEmail?: string;
  amount: number;
  giftDate: string;
  designation?: string;
  acknowledged: boolean;
  daysSinceGift: number;
  urgency: 'urgent' | 'high' | 'medium' | 'low';
  officer?: string;
  constituency?: string;
}

interface ComplianceByOfficer {
  officer: string;
  totalGifts: number;
  acknowledged: number;
  pending: number;
  avgDaysToAcknowledge: number;
  acknowledgedRate: number;
}

interface StewardshipComplianceDashboardProps {
  title: string;
  dateRange: {
    start: string;
    end: string;
  };
  summary: {
    totalGifts: number;
    acknowledgedCount: number;
    pendingCount: number;
    acknowledgmentRate: number;
    avgDaysToAcknowledge: number;
    overdueCount: number;
  };
  giftsByStatus: {
    acknowledged: number;
    pending: number;
  };
  overdueGifts: GiftAcknowledgment[];
  complianceByOfficer: ComplianceByOfficer[];
  complianceByConstituency: Array<{
    constituency: string;
    totalGifts: number;
    acknowledged: number;
    acknowledgmentRate: number;
  }>;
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
        <div className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400 mt-1">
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

// Gift Row Component
function GiftRow({ gift, index }: { gift: GiftAcknowledgment; index: number }) {
  const urgencyColors = {
    urgent: 'bg-red-500 text-white',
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
        <span className={cn('px-2 py-0.5 rounded text-xs font-semibold', urgencyColors[gift.urgency])}>
          {gift.urgency.charAt(0).toUpperCase() + gift.urgency.slice(1)}
        </span>
        <div className="min-w-0">
          <div className="font-medium text-slate-900 dark:text-white truncate">{gift.donorName}</div>
          <div className="text-sm text-slate-500 dark:text-slate-400 truncate">
            {gift.constituency || 'Unknown'} • {gift.daysSinceGift} days • {gift.designation || 'No designation'}
          </div>
        </div>
      </div>
      <div className="text-right ml-4 flex-shrink-0">
        <div className="font-semibold text-slate-900 dark:text-white">
          {formatCurrency(gift.amount)}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {gift.giftDate}
        </div>
      </div>
    </motion.div>
  );
}

// Officer Row Component
function OfficerRow({ officer }: { officer: ComplianceByOfficer }) {
  const rateColor =
    officer.acknowledgedRate >= 80 ? 'text-green-600 dark:text-green-400' :
    officer.acknowledgedRate >= 60 ? 'text-amber-600 dark:text-amber-400' :
    'text-red-600 dark:text-red-400';

  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-0">
      <div className="flex-1">
        <div className="font-medium text-slate-900 dark:text-white">{officer.officer}</div>
        <div className="text-sm text-slate-500 dark:text-slate-400">
          {officer.acknowledged} acknowledged • {officer.pending} pending • {officer.avgDaysToAcknowledge.toFixed(1)} avg days
        </div>
      </div>
      <div className="text-right ml-4">
        <div className={cn('text-2xl font-bold', rateColor)}>
          {officer.acknowledgedRate.toFixed(1)}%
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {officer.totalGifts} total
        </div>
      </div>
    </div>
  );
}

// Status Bar Chart
function StatusBarChart({ acknowledged, pending }: { acknowledged: number; pending: number }) {
  const total = acknowledged + pending;
  const acknowledgedPct = total > 0 ? (acknowledged / total) * 100 : 0;
  const pendingPct = total > 0 ? (pending / total) * 100 : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-600 dark:text-slate-400">Acknowledged</span>
        <span className="text-lg font-bold text-green-600 dark:text-green-400">
          {acknowledged} ({acknowledgedPct.toFixed(1)}%)
        </span>
      </div>
      <div className="h-3 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${acknowledgedPct}%` }}
          transition={{ duration: 0.5 }}
          className="h-full bg-green-500"
        />
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-600 dark:text-slate-400">Pending</span>
        <span className="text-lg font-bold text-amber-600 dark:text-amber-400">
          {pending} ({pendingPct.toFixed(1)}%)
        </span>
      </div>
      <div className="h-3 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pendingPct}%` }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="h-full bg-amber-500"
        />
      </div>
    </div>
  );
}

export function StewardshipComplianceDashboardArtifact({
  title,
  dateRange,
  summary,
  giftsByStatus,
  overdueGifts,
  complianceByOfficer,
  complianceByConstituency,
  metadata,
}: StewardshipComplianceDashboardProps) {
  const [showCount, setShowCount] = useState(20);
  const [urgencyFilter, setUrgencyFilter] = useState<'all' | 'urgent' | 'high' | 'medium' | 'low'>('all');

  const filteredGifts = useMemo(() => {
    if (urgencyFilter === 'all') return overdueGifts;
    return overdueGifts.filter(g => g.urgency === urgencyFilter);
  }, [overdueGifts, urgencyFilter]);

  const displayedGifts = filteredGifts.slice(0, showCount);

  return (
    <div className="h-full overflow-auto bg-slate-50 dark:bg-slate-900">
      <div className="p-6 space-y-6">
        {/* Top Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Acknowledgment Rate"
            value={`${summary.acknowledgmentRate.toFixed(1)}%`}
            subValue={`${summary.acknowledgedCount}/${summary.totalGifts} gifts`}
            icon={CheckCircle}
            color={summary.acknowledgmentRate >= 80 ? 'green' : summary.acknowledgmentRate >= 60 ? 'amber' : 'red'}
          />
          <MetricCard
            label="Avg Days to Acknowledge"
            value={summary.avgDaysToAcknowledge.toFixed(1)}
            subValue="Average timeline"
            icon={Clock}
            color="indigo"
          />
          <MetricCard
            label="Pending Acknowledgments"
            value={summary.pendingCount}
            subValue={`${((summary.pendingCount / summary.totalGifts) * 100).toFixed(1)}% of total`}
            icon={Mail}
            color="amber"
          />
          <MetricCard
            label="Overdue (7+ days)"
            value={summary.overdueCount}
            subValue={`Needs attention`}
            icon={AlertTriangle}
            color="red"
          />
        </div>

        {/* Status Distribution */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
          <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
            Acknowledgment Status Distribution
          </h3>
          <StatusBarChart acknowledged={giftsByStatus.acknowledged} pending={giftsByStatus.pending} />
        </div>

        {/* Overdue Gifts */}
        <CollapsibleSection
          title="Gifts Needing Acknowledgment"
          icon={AlertTriangle}
          iconColor="text-amber-500"
          defaultOpen={true}
          badge={
            <span className="ml-2 px-2 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 text-sm font-semibold rounded">
              {filteredGifts.length} gifts
            </span>
          }
        >
          {/* Filter Buttons */}
          <div className="flex gap-2 mb-4">
            {(['all', 'urgent', 'high', 'medium', 'low'] as const).map((filter) => (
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
                {filter === 'all' ? 'All' : filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
            ))}
          </div>

          {/* Gift List */}
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {displayedGifts.map((gift, index) => (
              <GiftRow key={gift.id} gift={gift} index={index} />
            ))}
          </div>

          {/* Show More Button */}
          {filteredGifts.length > showCount && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => setShowCount(prev => Math.min(prev + 20, 100))}
                className="px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
              >
                Show more ({filteredGifts.length - showCount} remaining, max 100)
              </button>
            </div>
          )}
        </CollapsibleSection>

        {/* Compliance by Officer */}
        {complianceByOfficer.length > 0 && (
          <CollapsibleSection
            title="Compliance by Gift Officer"
            icon={User}
            iconColor="text-indigo-500"
            defaultOpen={true}
            badge={
              <span className="ml-2 text-sm text-slate-500 dark:text-slate-400">
                {complianceByOfficer.length} officers
              </span>
            }
          >
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {complianceByOfficer.map((officer) => (
                <OfficerRow key={officer.officer} officer={officer} />
              ))}
            </div>
          </CollapsibleSection>
        )}

        {/* Compliance by Constituency */}
        {complianceByConstituency.length > 0 && (
          <CollapsibleSection
            title="Compliance by Constituency"
            icon={User}
            iconColor="text-purple-500"
            defaultOpen={false}
            badge={
              <span className="ml-2 text-sm text-slate-500 dark:text-slate-400">
                {complianceByConstituency.length} constituencies
              </span>
            }
          >
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {complianceByConstituency.map((constituency) => {
                const rateColor =
                  constituency.acknowledgmentRate >= 80 ? 'text-green-600 dark:text-green-400' :
                  constituency.acknowledgmentRate >= 60 ? 'text-amber-600 dark:text-amber-400' :
                  'text-red-600 dark:text-red-400';

                return (
                  <div key={constituency.constituency} className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-0">
                    <div className="flex-1">
                      <div className="font-medium text-slate-900 dark:text-white">{constituency.constituency}</div>
                      <div className="text-sm text-slate-500 dark:text-slate-400">
                        {constituency.acknowledged}/{constituency.totalGifts} gifts acknowledged
                      </div>
                    </div>
                    <div className={cn('text-2xl font-bold', rateColor)}>
                      {constituency.acknowledgmentRate.toFixed(1)}%
                    </div>
                  </div>
                );
              })}
            </div>
          </CollapsibleSection>
        )}

      </div>
    </div>
  );
}

export default StewardshipComplianceDashboardArtifact;
