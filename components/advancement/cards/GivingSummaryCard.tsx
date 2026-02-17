/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React, { useState } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Calendar, BarChart3, Star, Gift, Target } from 'lucide-react';

interface OpportunityItem {
  id?: string;
  name?: string;
  amount?: number | null;
  stage?: string;
  type?: string;
  closeDate?: string;
  fiscalYear?: number;
  proposalCategory?: string;
  isClosed?: boolean;
  isWon?: boolean;
}

interface GivingSummaryCardProps {
  donor: {
    id: string;
    name: string;
  };
  summary: {
    lifetimeGiving: number;
    lifetimeGivingFormatted: string;
    totalGiftCount: number;
    avgGiftSize: number;
    avgGiftSizeFormatted: string;
    largestGift: number;
    largestGiftFormatted: string;
    lastGift: number;
    lastGiftFormatted: string;
    lastGiftDate?: string;
    yearsOfGiving: number;
    sumLast5Years: number;
    sumLast5YearsFormatted: string;
  };
  pattern: {
    type: string;
    description: string;
    growthRate: number;
    trajectory: { year: string; amount: number }[];
    retentionPattern?: string;
  };
  scores: {
    rfmScore?: number | null;
    velocityScore?: number | null;
    consistencyScore?: number | null;
  };
  opportunities?: OpportunityItem[];
}

const ITEMS_PER_PAGE = 10;

export function GivingSummaryCard({
  donor,
  summary,
  pattern,
  scores,
  opportunities = [],
}: GivingSummaryCardProps) {
  const [opportunitiesShown, setOpportunitiesShown] = useState(ITEMS_PER_PAGE);

  const formatCurrency = (amount: number | null | undefined) => {
    if (amount === null || amount === undefined) return '$0';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
  };

  const getPatternColor = (type: string) => {
    switch (type) {
      case 'crescendo': return 'from-green-500 to-emerald-600';
      case 'consistent': return 'from-blue-500 to-indigo-600';
      case 'lybunt': return 'from-amber-500 to-orange-600';
      case 'sybunt': return 'from-orange-500 to-red-600';
      case 'reactivated': return 'from-purple-500 to-pink-600';
      case 'lapsed': return 'from-red-500 to-rose-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getPatternIcon = (type: string) => {
    switch (type) {
      case 'crescendo': return <TrendingUp className="w-6 h-6" />;
      case 'lapsed':
      case 'sybunt': return <TrendingDown className="w-6 h-6" />;
      case 'consistent': return <Star className="w-6 h-6" />;
      default: return <BarChart3 className="w-6 h-6" />;
    }
  };

  const getStageColor = (stage?: string, isClosed?: boolean, isWon?: boolean) => {
    if (isClosed && isWon) return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400';
    if (isClosed && !isWon) return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400';
    if (stage?.toLowerCase().includes('commit')) return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400';
    if (stage?.toLowerCase().includes('solicit')) return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400';
    return 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300';
  };

  const maxTrajectory = Math.max(...pattern.trajectory.map(t => t.amount), 1);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className={`bg-gradient-to-r ${getPatternColor(pattern.type)} p-6`}>
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-bold text-white">Giving Summary</h3>
            <p className="text-white/80 mt-1 truncate">{donor.name}</p>
          </div>
          <div className="flex items-center gap-3 p-3 bg-white/20 rounded-lg">
            {getPatternIcon(pattern.type)}
            <div className="text-left">
              <div className="font-bold text-white capitalize">{pattern.type}</div>
              <div className="text-xs text-white/70">{pattern.description}</div>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="text-center p-3 bg-white/10 rounded-lg">
            <div className="text-2xl font-bold text-white">{summary.lifetimeGivingFormatted}</div>
            <div className="text-xs text-white/70">Lifetime Total</div>
          </div>
          <div className="text-center p-3 bg-white/10 rounded-lg">
            <div className="text-2xl font-bold text-white">{summary.totalGiftCount}</div>
            <div className="text-xs text-white/70">Total Gifts</div>
          </div>
          <div className="text-center p-3 bg-white/10 rounded-lg">
            <div className="text-2xl font-bold text-white">{summary.avgGiftSizeFormatted}</div>
            <div className="text-xs text-white/70">Avg Gift</div>
          </div>
          <div className="text-center p-3 bg-white/10 rounded-lg">
            <div className={`text-2xl font-bold text-white flex items-center justify-center gap-1`}>
              {pattern.growthRate >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
              {pattern.growthRate >= 0 ? '+' : ''}{pattern.growthRate}%
            </div>
            <div className="text-xs text-white/70">Growth Rate</div>
          </div>
        </div>
      </div>

      {/* Trajectory Chart */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Giving Trajectory (5 Years)</h4>
        <div className="flex items-end gap-4 h-32">
          {pattern.trajectory.map((point, idx) => {
            const height = maxTrajectory > 0 ? (point.amount / maxTrajectory) * 100 : 0;
            const isGrowth = idx > 0 && point.amount > pattern.trajectory[idx - 1].amount;
            const isDecline = idx > 0 && point.amount < pattern.trajectory[idx - 1].amount;

            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full relative" style={{ height: '100px' }}>
                  <div
                    className={`absolute bottom-0 w-full rounded-t transition-all ${
                      point.amount > 0
                        ? isGrowth ? 'bg-green-500' : isDecline ? 'bg-red-400' : 'bg-indigo-500'
                        : 'bg-gray-200 dark:bg-gray-700'
                    }`}
                    style={{ height: `${Math.max(height, 4)}%` }}
                  />
                </div>
                <div className="text-xs font-medium text-gray-500">{point.year}</div>
                <div className="text-xs font-bold text-gray-900 dark:text-gray-100">{formatCurrency(point.amount)}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Stats */}
      <div className="p-6 grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="p-4 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
          <div className="flex items-center gap-2 text-gray-500 mb-1">
            <Gift className="w-4 h-4" />
            <span className="text-xs">Largest Gift</span>
          </div>
          <div className="text-xl font-bold text-gray-900 dark:text-gray-100">{summary.largestGiftFormatted}</div>
        </div>
        <div className="p-4 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
          <div className="flex items-center gap-2 text-gray-500 mb-1">
            <Calendar className="w-4 h-4" />
            <span className="text-xs">Last Gift</span>
          </div>
          <div className="text-xl font-bold text-gray-900 dark:text-gray-100">{summary.lastGiftFormatted}</div>
          {summary.lastGiftDate && <div className="text-xs text-gray-500">{summary.lastGiftDate}</div>}
        </div>
        <div className="p-4 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
          <div className="flex items-center gap-2 text-gray-500 mb-1">
            <BarChart3 className="w-4 h-4" />
            <span className="text-xs">Years of Giving</span>
          </div>
          <div className="text-xl font-bold text-gray-900 dark:text-gray-100">{summary.yearsOfGiving}</div>
        </div>
        <div className="p-4 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
          <div className="flex items-center gap-2 text-gray-500 mb-1">
            <DollarSign className="w-4 h-4" />
            <span className="text-xs">Last 5 Years</span>
          </div>
          <div className="text-xl font-bold text-gray-900 dark:text-gray-100">{summary.sumLast5YearsFormatted}</div>
        </div>

        {/* Scores */}
        {scores.rfmScore !== null && scores.rfmScore !== undefined && (
          <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
            <div className="text-xs text-indigo-600 dark:text-indigo-400 mb-1">RFM Score</div>
            <div className={`text-2xl font-bold ${scores.rfmScore > 70 ? 'text-green-600' : scores.rfmScore > 40 ? 'text-amber-600' : 'text-gray-600'}`}>
              {scores.rfmScore}
            </div>
          </div>
        )}
        {scores.velocityScore !== null && scores.velocityScore !== undefined && (
          <div className="p-4 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
            <div className="text-xs text-gray-500 mb-1">Velocity Score</div>
            <div className={`text-2xl font-bold flex items-center gap-1 ${scores.velocityScore > 0 ? 'text-green-600' : scores.velocityScore < 0 ? 'text-red-600' : 'text-gray-600'}`}>
              {scores.velocityScore > 0 && <TrendingUp className="w-5 h-5" />}
              {scores.velocityScore < 0 && <TrendingDown className="w-5 h-5" />}
              {scores.velocityScore > 0 ? '+' : ''}{scores.velocityScore}
            </div>
          </div>
        )}
      </div>

      {/* Retention Pattern */}
      {pattern.retentionPattern && (
        <div className="px-6 pb-6">
          <div className="p-4 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
            <div className="text-xs font-medium text-gray-500 mb-3">Retention Pattern (5 Years)</div>
            <div className="flex gap-4">
              {(() => {
                // Retention pattern from SF is CFY|LFY|2FY|3FY|4FY, reverse to match trajectory order (4FY→CFY)
                const values = pattern.retentionPattern.split('|').map(v => v.trim()).reverse();
                const labels = pattern.trajectory.map(t => t.year);
                return values.map((val, idx) => (
                  <div key={idx} className="flex-1 text-center">
                    <div className={`text-lg font-bold ${Number(val) > 0 ? 'text-green-600 dark:text-green-400' : 'text-gray-400'}`}>
                      {val.startsWith('$') ? val : `$${val}`}
                    </div>
                    <div className="text-xs text-gray-500">{labels[idx] || `Year ${idx + 1}`}</div>
                  </div>
                ));
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Opportunities Section */}
      {opportunities.length > 0 && (
        <div className="px-6 pb-6 border-t border-gray-200 dark:border-gray-700 pt-6">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <h4 className="font-semibold text-gray-900 dark:text-gray-100">
              Opportunities ({opportunities.length})
            </h4>
          </div>
          <div className="space-y-3">
            {opportunities.slice(0, opportunitiesShown).map((opp, idx) => (
              <div key={opp.id || idx} className="p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="font-medium text-gray-900 dark:text-gray-100 flex-1 min-w-0">
                    {opp.name || 'Unnamed Opportunity'}
                  </div>
                  {opp.stage && (
                    <span className={`px-2 py-1 text-xs rounded flex-shrink-0 ${getStageColor(opp.stage, opp.isClosed, opp.isWon)}`}>
                      {opp.stage}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {opp.amount && (
                    <div>
                      <div className="text-xs text-gray-500">Amount</div>
                      <div className="font-medium text-purple-600 dark:text-purple-400">{formatCurrency(opp.amount)}</div>
                    </div>
                  )}
                  {opp.type && (
                    <div>
                      <div className="text-xs text-gray-500">Type</div>
                      <div className="font-medium text-gray-700 dark:text-gray-300">{opp.type}</div>
                    </div>
                  )}
                  {opp.closeDate && (
                    <div>
                      <div className="text-xs text-gray-500">Close Date</div>
                      <div className="font-medium text-gray-700 dark:text-gray-300">{opp.closeDate}</div>
                    </div>
                  )}
                  {opp.fiscalYear && (
                    <div>
                      <div className="text-xs text-gray-500">Fiscal Year</div>
                      <div className="font-medium text-gray-700 dark:text-gray-300">FY{opp.fiscalYear}</div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          {opportunities.length > opportunitiesShown && (
            <button
              onClick={() => setOpportunitiesShown(prev => prev + ITEMS_PER_PAGE)}
              className="w-full mt-4 py-2 text-sm font-medium text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg"
            >
              Show {Math.min(ITEMS_PER_PAGE, opportunities.length - opportunitiesShown)} more ({opportunities.length - opportunitiesShown} remaining)
            </button>
          )}
        </div>
      )}
    </div>
  );
}
