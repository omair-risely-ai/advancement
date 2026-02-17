/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Calendar, DollarSign, Gift, Heart } from 'lucide-react';

interface GivingTransaction {
  amount: number;
  giftDate: string;
  fiscalYear: string;
  department: string;
  type: string;
}

interface DonorStats {
  totalGifts: number;
  lifetimeGiving: number;
  avgGiftSize: number;
  firstGiftDate: string;
  lastGiftDate: string;
  givingFrequency: string;
  cfyGiftCount: number;
  lfyGiftCount: number;
  largestGift: number;
}

interface DonorGivingHistoryCardProps {
  donorName: string;
  email?: string;
  constituency?: string;
  stats: DonorStats;
  transactions: GivingTransaction[];
  reasoning?: string;
}

export function DonorGivingHistoryCard({
  donorName,
  email,
  constituency,
  stats,
  transactions,
  reasoning,
}: DonorGivingHistoryCardProps) {
  return (
    <Card className="w-full dark:bg-gray-800 dark:border-gray-700">
      <CardHeader className="border-b dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl font-bold text-gray-900 dark:text-gray-100">
              {donorName}
            </CardTitle>
            {email && <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{email}</p>}
            {constituency && (
              <span className="inline-block mt-2 px-2 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                {constituency}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <Heart className="w-5 h-5" />
            <span className="text-sm font-medium">{stats.givingFrequency}</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-6">
        {/* Key Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400 mb-1">
              <DollarSign className="w-4 h-4" />
              <span className="text-xs font-medium">Lifetime Giving</span>
            </div>
            <p className="text-2xl font-bold text-green-900 dark:text-green-300">
              ${stats.lifetimeGiving.toLocaleString()}
            </p>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
            <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 mb-1">
              <Gift className="w-4 h-4" />
              <span className="text-xs font-medium">Total Gifts</span>
            </div>
            <p className="text-2xl font-bold text-blue-900 dark:text-blue-300">
              {stats.totalGifts}
            </p>
          </div>

          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
            <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 mb-1">
              <TrendingUp className="w-4 h-4" />
              <span className="text-xs font-medium">Average Gift</span>
            </div>
            <p className="text-2xl font-bold text-purple-900 dark:text-purple-300">
              ${stats.avgGiftSize.toLocaleString()}
            </p>
          </div>

          <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4">
            <div className="flex items-center gap-2 text-orange-700 dark:text-orange-400 mb-1">
              <Calendar className="w-4 h-4" />
              <span className="text-xs font-medium">FY25 Gifts</span>
            </div>
            <p className="text-2xl font-bold text-orange-900 dark:text-orange-300">
              {stats.cfyGiftCount}
            </p>
            {stats.lfyGiftCount > 0 && (
              <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                {stats.cfyGiftCount > stats.lfyGiftCount ? (
                  <span className="flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    Up from {stats.lfyGiftCount} in FY24
                  </span>
                ) : stats.cfyGiftCount < stats.lfyGiftCount ? (
                  <span className="flex items-center gap-1">
                    <TrendingDown className="w-3 h-3" />
                    Down from {stats.lfyGiftCount} in FY24
                  </span>
                ) : (
                  `Same as FY24 (${stats.lfyGiftCount})`
                )}
              </p>
            )}
          </div>
        </div>

        {/* Timeline */}
        <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Giving Timeline</h3>
          <div className="flex items-center justify-between text-sm">
            <div>
              <p className="text-gray-600 dark:text-gray-400">First Gift</p>
              <p className="font-semibold text-gray-900 dark:text-gray-100">{stats.firstGiftDate}</p>
            </div>
            <div className="flex-1 mx-4">
              <div className="h-1 bg-gradient-to-r from-blue-200 to-blue-500 dark:from-blue-700 dark:to-blue-500 rounded"></div>
            </div>
            <div>
              <p className="text-gray-600 dark:text-gray-400">Last Gift</p>
              <p className="font-semibold text-gray-900 dark:text-gray-100">{stats.lastGiftDate}</p>
            </div>
          </div>
        </div>

        {/* Transaction History */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Recent Gifts ({transactions.length} shown)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                  <th className="text-left py-2 px-3 font-semibold text-gray-700 dark:text-gray-300">Date</th>
                  <th className="text-left py-2 px-3 font-semibold text-gray-700 dark:text-gray-300">FY</th>
                  <th className="text-right py-2 px-3 font-semibold text-gray-700 dark:text-gray-300">Amount</th>
                  <th className="text-left py-2 px-3 font-semibold text-gray-700 dark:text-gray-300">Fund</th>
                  <th className="text-left py-2 px-3 font-semibold text-gray-700 dark:text-gray-300">Type</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((txn, idx) => (
                  <tr
                    key={idx}
                    className={`border-b border-gray-100 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 ${
                      txn.amount === stats.largestGift ? 'bg-yellow-50 dark:bg-yellow-900/20' : ''
                    }`}
                  >
                    <td className="py-2 px-3 text-gray-700 dark:text-gray-300">{txn.giftDate}</td>
                    <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{txn.fiscalYear}</td>
                    <td className="py-2 px-3 text-right font-semibold text-gray-900 dark:text-gray-100">
                      ${txn.amount.toLocaleString()}
                      {txn.amount === stats.largestGift && (
                        <span className="ml-2 text-xs text-yellow-700 dark:text-yellow-400">🏆 Largest</span>
                      )}
                    </td>
                    <td className="py-2 px-3 text-gray-700 dark:text-gray-300 text-xs">{txn.department}</td>
                    <td className="py-2 px-3 text-gray-600 dark:text-gray-400 text-xs">{txn.type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Reasoning */}
        {reasoning && (
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
            <div className="prose prose-sm max-w-none text-gray-700 dark:text-gray-300">
              {reasoning.split('\n').map((line, idx) => (
                <p key={idx} className="mb-2 last:mb-0">
                  {line}
                </p>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
