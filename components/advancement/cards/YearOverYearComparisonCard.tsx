/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React from 'react';
import { TrendingUp, TrendingDown, Users, DollarSign, Gift, ArrowRight } from 'lucide-react';

interface YearOverYearComparisonCardProps {
  currentFY: string;
  lastFY: string;
  comparison: {
    giving: {
      current: number;
      last: number;
      change: number;
    };
    donors: {
      current: number;
      last: number;
      change: number;
    };
    giftCount: {
      current: number;
      last: number;
      change: number;
    };
  };
  byGiftType: {
    cfy: Record<string, number>;
    lfy: Record<string, number>;
  };
  reasoning: string;
  metadata?: {
    source: string;
    currentFY: string;
    lastFY: string;
    toolName: string;
  };
}

export function YearOverYearComparisonCard({
  currentFY,
  lastFY,
  comparison,
  byGiftType,
  reasoning,
}: YearOverYearComparisonCardProps) {
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);

  const getChangeColor = (change: number) => {
    if (change > 0) return 'text-emerald-600 dark:text-emerald-400';
    if (change < 0) return 'text-red-600 dark:text-red-400';
    return 'text-gray-600 dark:text-gray-400';
  };

  const getChangeBg = (change: number) => {
    if (change > 0) return 'bg-emerald-100 dark:bg-emerald-900/30';
    if (change < 0) return 'bg-red-100 dark:bg-red-900/30';
    return 'bg-gray-100 dark:bg-gray-700';
  };

  const metrics = [
    {
      label: 'Total Giving',
      icon: DollarSign,
      current: formatCurrency(comparison.giving.current),
      last: formatCurrency(comparison.giving.last),
      change: comparison.giving.change,
    },
    {
      label: 'Donor Count',
      icon: Users,
      current: comparison.donors.current.toLocaleString(),
      last: comparison.donors.last.toLocaleString(),
      change: comparison.donors.change,
    },
    {
      label: 'Gift Count',
      icon: Gift,
      current: comparison.giftCount.current.toLocaleString(),
      last: comparison.giftCount.last.toLocaleString(),
      change: comparison.giftCount.change,
    },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-white">Year-Over-Year Comparison</h3>
            <p className="text-indigo-100 mt-1">
              {currentFY} vs {lastFY}
            </p>
          </div>
          <div className="flex items-center gap-2 text-white/80">
            <span className="text-sm">{lastFY}</span>
            <ArrowRight className="w-4 h-4" />
            <span className="text-sm font-bold text-white">{currentFY}</span>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border-b border-gray-200 dark:border-gray-700">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          const isPositive = metric.change > 0;
          const TrendIcon = isPositive ? TrendingUp : TrendingDown;

          return (
            <div key={metric.label} className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                  <Icon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                </div>
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">{metric.label}</span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500 dark:text-gray-400">{currentFY}</span>
                  <span className="text-lg font-bold text-gray-900 dark:text-gray-100">{metric.current}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500 dark:text-gray-400">{lastFY}</span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">{metric.last}</span>
                </div>
                <div className={`flex items-center justify-center gap-1 py-1.5 rounded ${getChangeBg(metric.change)}`}>
                  <TrendIcon className={`w-4 h-4 ${getChangeColor(metric.change)}`} />
                  <span className={`text-sm font-medium ${getChangeColor(metric.change)}`}>
                    {metric.change >= 0 ? '+' : ''}{metric.change.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* By Gift Type */}
      <div className="p-4">
        <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">By Gift Type</h4>
        <div className="space-y-3">
          {Object.entries(byGiftType.cfy).map(([type, cfyAmount]) => {
            const lfyAmount = byGiftType.lfy[type] || 0;
            const change = lfyAmount > 0 ? ((cfyAmount - lfyAmount) / lfyAmount) * 100 : 0;

            return (
              <div key={type} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{type}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {formatCurrency(cfyAmount)}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      vs {formatCurrency(lfyAmount)}
                    </div>
                  </div>
                  {lfyAmount > 0 && (
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getChangeBg(change)} ${getChangeColor(change)}`}>
                      {change >= 0 ? '+' : ''}{change.toFixed(1)}%
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
