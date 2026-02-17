/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React, { useState } from 'react';
import { DollarSign, Calendar, Gift, TrendingUp, ChevronDown, ChevronUp, User } from 'lucide-react';

interface DonorInfo {
  id: string;
  sfId?: string;
  name: string;
  lifetimeGiving: number;
  lifetimeGivingFormatted: string;
}

interface GiftRecord {
  date?: string;
  amount: number;
  amountFormatted: string;
  designation: string;
  fiscalYear?: string;
}

interface FiscalYearSummary {
  count: number;
  total: number;
}

interface DonorFundHistoryCardProps {
  donor: DonorInfo;
  fund: string;
  hasGivenToFund: boolean;
  summary: {
    totalGifts: number;
    totalAmount: number;
    totalAmountFormatted: string;
    firstGiftDate: string | null;
    lastGiftDate: string | null;
    fiscalYearsWithGiving: number;
  };
  byFiscalYear: Record<string, FiscalYearSummary>;
  recentGifts: GiftRecord[];
  message: string;
}

export function DonorFundHistoryCard({
  donor,
  fund,
  hasGivenToFund,
  summary,
  byFiscalYear,
  recentGifts,
  message,
}: DonorFundHistoryCardProps) {
  const [showAllGifts, setShowAllGifts] = useState(false);
  const [activeTab, setActiveTab] = useState<'gifts' | 'years'>('gifts');

  const displayedGifts = showAllGifts ? recentGifts : recentGifts.slice(0, 8);

  // Clean up fund name - remove special characters like *
  const cleanFundName = fund.replace(/^\*+/, '').trim();

  // Sort fiscal years descending
  const fiscalYears = Object.entries(byFiscalYear)
    .map(([fy, data]) => ({
      fiscalYear: fy,
      count: data.count,
      total: data.total,
      totalFormatted: `$${data.total.toLocaleString()}`,
    }))
    .sort((a, b) => {
      // Extract year numbers for proper sorting (e.g., "FY25" -> 25)
      const yearA = parseInt(a.fiscalYear.replace(/\D/g, '')) || 0;
      const yearB = parseInt(b.fiscalYear.replace(/\D/g, '')) || 0;
      return yearB - yearA;
    });

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className={`p-6 ${
        hasGivenToFund
          ? 'bg-gradient-to-r from-blue-600 to-indigo-600'
          : 'bg-gradient-to-r from-gray-600 to-slate-600'
      }`}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">
                {donor.name}
              </h3>
              <p className="text-white/80 mt-0.5 text-sm">
                Fund History: {cleanFundName}
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-white">
              {donor.lifetimeGivingFormatted}
            </div>
            <div className="text-xs text-white/70">
              Lifetime Total (All Funds)
            </div>
          </div>
        </div>

        {/* Message */}
        {message && (
          <div className="mt-4 p-3 bg-white/10 rounded-lg border border-white/20">
            <p className="text-sm text-white">{message}</p>
          </div>
        )}

        {/* Summary Stats */}
        {hasGivenToFund && (
          <div className="grid grid-cols-4 gap-3 mt-6">
            <div className="text-center p-3 bg-white/10 rounded-lg">
              <div className="text-2xl font-bold text-white">
                {summary.totalAmountFormatted}
              </div>
              <div className="text-xs text-white/70">Total to Fund</div>
            </div>
            <div className="text-center p-3 bg-white/10 rounded-lg">
              <div className="text-2xl font-bold text-white">{summary.totalGifts}</div>
              <div className="text-xs text-white/70">Gifts</div>
            </div>
            <div className="text-center p-3 bg-white/10 rounded-lg">
              <div className="text-2xl font-bold text-white">{summary.fiscalYearsWithGiving}</div>
              <div className="text-xs text-white/70">Years Giving</div>
            </div>
            <div className="text-center p-3 bg-white/10 rounded-lg">
              <div className="text-sm font-bold text-white">
                {summary.firstGiftDate || 'N/A'}
              </div>
              <div className="text-xs text-white/70">First Gift</div>
            </div>
          </div>
        )}
      </div>

      {/* Only show tabs if there are gifts */}
      {hasGivenToFund && recentGifts.length > 0 && (
        <>
          {/* Tabs */}
          <div className="border-b border-gray-200 dark:border-gray-700">
            <div className="flex">
              <button
                onClick={() => setActiveTab('gifts')}
                className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                  activeTab === 'gifts'
                    ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                <Gift className="w-4 h-4 inline-block mr-1" />
                Gift History
              </button>
              <button
                onClick={() => setActiveTab('years')}
                className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                  activeTab === 'years'
                    ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                <Calendar className="w-4 h-4 inline-block mr-1" />
                By Fiscal Year
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-4">
            {/* Gift History Tab */}
            {activeTab === 'gifts' && (
              <div className="space-y-2">
                {displayedGifts.map((gift, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center">
                        <Gift className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900 dark:text-gray-100 text-sm">
                          {gift.designation.replace(/^\*+/, '').trim()}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {gift.date || 'No date'} {gift.fiscalYear && `• ${gift.fiscalYear}`}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {gift.amountFormatted}
                      </div>
                    </div>
                  </div>
                ))}

                {recentGifts.length > 8 && (
                  <button
                    onClick={() => setShowAllGifts(!showAllGifts)}
                    className="w-full py-2 flex items-center justify-center gap-1 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
                  >
                    {showAllGifts ? (
                      <>
                        <ChevronUp className="w-4 h-4" />
                        Show less
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" />
                        Show {recentGifts.length - 8} more
                      </>
                    )}
                  </button>
                )}
              </div>
            )}

            {/* By Fiscal Year Tab */}
            {activeTab === 'years' && (
              <div className="space-y-2">
                {fiscalYears.length === 0 ? (
                  <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                    No fiscal year data available
                  </p>
                ) : (
                  fiscalYears.map((fy, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center">
                          <Calendar className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-gray-100">
                            {fy.fiscalYear}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {fy.count} gift{fy.count !== 1 ? 's' : ''}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                          {fy.totalFormatted}
                        </div>
                        {idx > 0 && fiscalYears[idx - 1] && (
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {fy.total > fiscalYears[idx - 1].total ? (
                              <span className="flex items-center gap-1 justify-end text-green-600 dark:text-green-400">
                                <TrendingUp className="w-3 h-3" />
                                Up
                              </span>
                            ) : fy.total < fiscalYears[idx - 1].total ? (
                              <span className="flex items-center gap-1 justify-end text-red-600 dark:text-red-400">
                                <TrendingUp className="w-3 h-3 rotate-180" />
                                Down
                              </span>
                            ) : (
                              <span className="text-gray-400">Same</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
