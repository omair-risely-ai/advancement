/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React from 'react';
import { DollarSign, TrendingUp, TrendingDown, Percent, Calendar } from 'lucide-react';

interface HistoryItem {
  fiscalYear: string | null;
  beginningBalance: number;
  giftsReceived: number;
  investmentReturns: number;
  spending: number;
  endingBalance: number;
  spendingRate: number;
}

interface FinancialSummaryCardProps {
  scholarshipName: string | null;
  endowed: boolean;
  currentMarketValue: number;
  spendingBalance: number;
  history: HistoryItem[];
  summary: {
    totalGiftsReceived: number;
    totalSpending: number;
    avgSpendingRate: number;
  };
  metadata?: {
    source: string;
    toolName: string;
    recordCount: number;
  };
}

export function FinancialSummaryCard({
  scholarshipName,
  endowed,
  currentMarketValue,
  spendingBalance,
  history,
  summary,
  metadata,
}: FinancialSummaryCardProps) {
  // Calculate trend
  const latestBalance = history[0]?.endingBalance || 0;
  const previousBalance = history[1]?.endingBalance || latestBalance;
  const balanceChange = latestBalance - previousBalance;
  const balanceChangePercent = previousBalance > 0 ? (balanceChange / previousBalance) * 100 : 0;
  const isPositiveTrend = balanceChange >= 0;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-emerald-100 text-sm mb-1">
              <DollarSign className="w-4 h-4" />
              <span>Financial Summary</span>
            </div>
            <h3 className="text-lg font-semibold text-white">{scholarshipName}</h3>
            {endowed && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-400/30 text-amber-100 mt-2">
                Endowed Fund
              </span>
            )}
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-white">
              ${currentMarketValue.toLocaleString()}
            </div>
            <div className="text-xs text-emerald-100">Current Market Value</div>
            {balanceChange !== 0 && (
              <div className={`flex items-center justify-end gap-1 text-xs mt-1 ${
                isPositiveTrend ? 'text-emerald-200' : 'text-red-200'
              }`}>
                {isPositiveTrend ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {isPositiveTrend ? '+' : ''}{balanceChangePercent.toFixed(1)}% vs last year
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Current Stats */}
      <div className="grid grid-cols-3 gap-4 p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
        <div className="text-center">
          <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
            ${spendingBalance.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Spending Balance</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
            ${summary.totalGiftsReceived.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Total Gifts ({history.length}yr)</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold text-purple-600 dark:text-purple-400">
            {summary.avgSpendingRate.toFixed(1)}%
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Avg Spending Rate</div>
        </div>
      </div>

      {/* Historical Table */}
      {history.length > 0 && (
        <div className="p-4">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
            <Calendar className="w-4 h-4" /> Historical Performance
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-2 px-2 text-xs font-semibold text-gray-600 dark:text-gray-400">FY</th>
                  <th className="text-right py-2 px-2 text-xs font-semibold text-gray-600 dark:text-gray-400">Beginning</th>
                  <th className="text-right py-2 px-2 text-xs font-semibold text-gray-600 dark:text-gray-400">Gifts</th>
                  <th className="text-right py-2 px-2 text-xs font-semibold text-gray-600 dark:text-gray-400">Returns</th>
                  <th className="text-right py-2 px-2 text-xs font-semibold text-gray-600 dark:text-gray-400">Spending</th>
                  <th className="text-right py-2 px-2 text-xs font-semibold text-gray-600 dark:text-gray-400">Ending</th>
                  <th className="text-right py-2 px-2 text-xs font-semibold text-gray-600 dark:text-gray-400">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {history.map((row, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="py-2 px-2 font-medium text-gray-900 dark:text-gray-100">
                      {row.fiscalYear || 'N/A'}
                    </td>
                    <td className="py-2 px-2 text-right text-gray-700 dark:text-gray-300">
                      ${row.beginningBalance.toLocaleString()}
                    </td>
                    <td className="py-2 px-2 text-right text-emerald-600 dark:text-emerald-400">
                      +${row.giftsReceived.toLocaleString()}
                    </td>
                    <td className="py-2 px-2 text-right text-blue-600 dark:text-blue-400">
                      {row.investmentReturns >= 0 ? '+' : ''}{row.investmentReturns.toLocaleString()}
                    </td>
                    <td className="py-2 px-2 text-right text-red-600 dark:text-red-400">
                      -${row.spending.toLocaleString()}
                    </td>
                    <td className="py-2 px-2 text-right font-semibold text-gray-900 dark:text-gray-100">
                      ${row.endingBalance.toLocaleString()}
                    </td>
                    <td className="py-2 px-2 text-right">
                      <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs ${
                        row.spendingRate <= 5
                          ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                          : row.spendingRate <= 7
                          ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'
                          : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                      }`}>
                        {row.spendingRate.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Trend Chart (Simple Bar Visualization) */}
      {history.length > 1 && (
        <div className="px-4 pb-4">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">Balance Trend</h4>
          <div className="flex items-end gap-2 h-24">
            {history.slice().reverse().map((year, idx) => {
              const maxBalance = Math.max(...history.map((y) => y.endingBalance));
              const height = maxBalance > 0 ? (year.endingBalance / maxBalance) * 100 : 0;
              return (
                <div key={idx} className="flex-1 flex flex-col items-center">
                  <div className="w-full flex flex-col items-center">
                    <span className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      ${(year.endingBalance / 1000).toFixed(0)}K
                    </span>
                    <div
                      className="w-full bg-gradient-to-t from-emerald-500 to-teal-400 rounded-t transition-all"
                      style={{ height: `${Math.max(height, 5)}%`, minHeight: '8px' }}
                    />
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {year.fiscalYear || 'N/A'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="px-6 py-3 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Source: {metadata?.source || 'stewardship_historical_values'}
        </div>
        <button className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline">
          Export to Excel
        </button>
      </div>
    </div>
  );
}
