/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React, { useState } from 'react';
import { Calendar, DollarSign, Gift, CreditCard, ChevronDown, ChevronUp, FileText } from 'lucide-react';

interface Transaction {
  type: 'hard_credit' | 'soft_credit';
  date?: string;
  amount: number;
  amountFormatted: string;
  designation: string;
  fiscalYear?: string;
  stage?: string;
  paymentMethod?: string;
}

interface FiscalYearData {
  total: number;
  count: number;
}

interface GivingHistoryCardProps {
  donor: {
    id: string;
    name: string;
    lifetimeGiving: number;
    lifetimeGivingFormatted: string;
  };
  transactions: Transaction[];
  byFiscalYear: Record<string, FiscalYearData>;
  summary: {
    totalTransactions: number;
    hardCredits: number;
    softCredits: number;
    totalAmount: number;
  };
}

export function GivingHistoryCard({
  donor,
  transactions,
  byFiscalYear,
  summary,
}: GivingHistoryCardProps) {
  const [expandedYear, setExpandedYear] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'timeline' | 'by_year'>('timeline');

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);

  const sortedYears = Object.entries(byFiscalYear)
    .sort(([a], [b]) => b.localeCompare(a));

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-bold text-white">Giving History</h3>
            <p className="text-white/80 mt-1 truncate">{donor.name}</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-white">{donor.lifetimeGivingFormatted}</div>
            <div className="text-xs text-white/70">Lifetime Total</div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="text-center p-3 bg-white/10 rounded-lg">
            <div className="text-2xl font-bold text-white">{summary.totalTransactions}</div>
            <div className="text-xs text-white/70">Total Transactions</div>
          </div>
          <div className="text-center p-3 bg-white/10 rounded-lg">
            <div className="text-2xl font-bold text-white">{summary.hardCredits}</div>
            <div className="text-xs text-white/70">Hard Credits</div>
          </div>
          <div className="text-center p-3 bg-white/10 rounded-lg">
            <div className="text-2xl font-bold text-white">{summary.softCredits}</div>
            <div className="text-xs text-white/70">Soft Credits</div>
          </div>
        </div>
      </div>

      {/* View Toggle */}
      <div className="flex items-center gap-2 p-4 border-b border-gray-200 dark:border-gray-700">
        <span className="text-sm text-gray-500 dark:text-gray-400">View:</span>
        <button
          onClick={() => setViewMode('timeline')}
          className={`px-3 py-1 rounded text-sm ${viewMode === 'timeline' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
        >
          Timeline
        </button>
        <button
          onClick={() => setViewMode('by_year')}
          className={`px-3 py-1 rounded text-sm ${viewMode === 'by_year' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
        >
          By Fiscal Year
        </button>
      </div>

      {/* Timeline View */}
      {viewMode === 'timeline' && (
        <div className="divide-y divide-gray-200 dark:divide-gray-700 max-h-[500px] overflow-y-auto">
          {transactions.map((tx, idx) => (
            <div key={idx} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${tx.type === 'hard_credit' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-blue-100 dark:bg-blue-900/30'}`}>
                    {tx.type === 'hard_credit' ? (
                      <Gift className="w-4 h-4 text-green-600 dark:text-green-400" />
                    ) : (
                      <CreditCard className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-gray-900 dark:text-gray-100 break-words max-w-[250px]">{tx.designation.replace(/^\*+/, '').trim()}</div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      {tx.date && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {tx.date}
                        </span>
                      )}
                      {tx.fiscalYear && (
                        <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">
                          {tx.fiscalYear}
                        </span>
                      )}
                      <span className={`px-2 py-0.5 rounded text-xs ${tx.type === 'hard_credit' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                        {tx.type === 'hard_credit' ? 'Hard Credit' : 'Soft Credit'}
                      </span>
                    </div>
                    {tx.paymentMethod && (
                      <div className="text-xs text-gray-400 mt-1">{tx.paymentMethod}</div>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900 dark:text-gray-100">{tx.amountFormatted}</div>
                  {tx.stage && (
                    <div className="text-xs text-gray-500">{tx.stage}</div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* By Fiscal Year View */}
      {viewMode === 'by_year' && (
        <div className="divide-y divide-gray-200 dark:divide-gray-700 max-h-[500px] overflow-y-auto">
          {sortedYears.map(([year, data]) => (
            <div key={year}>
              <button
                onClick={() => setExpandedYear(expandedYear === year ? null : year)}
                className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                    <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-gray-900 dark:text-gray-100">{year}</div>
                    <div className="text-sm text-gray-500">{data.count} transaction{data.count !== 1 ? 's' : ''}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{formatCurrency(data.total)}</div>
                  </div>
                  {expandedYear === year ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                </div>
              </button>

              {expandedYear === year && (
                <div className="bg-gray-50 dark:bg-gray-900/30 divide-y divide-gray-200 dark:divide-gray-700">
                  {transactions.filter(tx => (tx.fiscalYear || 'Unknown') === year).map((tx, idx) => (
                    <div key={idx} className="p-3 pl-14">
                      <div className="flex items-center justify-between">
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-gray-900 dark:text-gray-100 break-words max-w-[250px]">{tx.designation.replace(/^\*+/, '').trim()}</div>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            {tx.date && <span>{tx.date}</span>}
                            <span className={`px-1.5 py-0.5 rounded ${tx.type === 'hard_credit' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                              {tx.type === 'hard_credit' ? 'Hard' : 'Soft'}
                            </span>
                          </div>
                        </div>
                        <div className="font-bold text-gray-900 dark:text-gray-100">{tx.amountFormatted}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
