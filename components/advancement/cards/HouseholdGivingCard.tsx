/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React, { useState } from 'react';
import { Users, DollarSign, Calendar, Gift, ChevronDown, ChevronUp, AlertTriangle, Home } from 'lucide-react';

interface Member {
  id: string;
  sfId?: string;
  name: string;
  role?: string;
  individualLifetime?: number;
  individualLifetimeFormatted?: string;
  lifetimeGiving?: number;
  lifetimeGivingFormatted?: string;
}

interface FiscalYearData {
  fiscalYear: string;
  count: number;
  total: number;
  totalFormatted: string;
}

interface DesignationData {
  designation: string;
  count: number;
  total: number;
  totalFormatted: string;
}

interface RecentGift {
  date?: string;
  amount: number;
  amountFormatted: string;
  designation: string;
  donor: string;
  fiscalYear?: string;
}

interface HouseholdGivingCardProps {
  householdType: 'household' | 'individual';
  accountName?: string | null;
  accountSfId?: string;
  message?: string;
  members: Member[];
  householdGiving: {
    totalHardCredits: number;
    totalHardCreditsFormatted: string;
    giftCount: number;
    fiscalYearsWithGiving?: number;
  };
  byFiscalYear?: FiscalYearData[];
  topDesignations?: DesignationData[];
  recentGifts: RecentGift[];
  note?: string;
}

export function HouseholdGivingCard({
  householdType,
  accountName,
  message,
  members,
  householdGiving,
  byFiscalYear = [],
  topDesignations = [],
  recentGifts,
  note,
}: HouseholdGivingCardProps) {
  const [showAllGifts, setShowAllGifts] = useState(false);
  const [activeTab, setActiveTab] = useState<'gifts' | 'years' | 'designations'>('gifts');

  const isIndividual = householdType === 'individual';
  const displayedGifts = showAllGifts ? recentGifts : recentGifts.slice(0, 5);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className={`p-6 ${isIndividual
        ? 'bg-gradient-to-r from-slate-600 to-slate-700'
        : 'bg-gradient-to-r from-teal-600 to-emerald-600'}`}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              isIndividual ? 'bg-slate-500' : 'bg-white/20'
            }`}>
              {isIndividual ? (
                <Users className="w-6 h-6 text-white" />
              ) : (
                <Home className="w-6 h-6 text-white" />
              )}
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">
                {isIndividual ? 'Individual Giving' : 'Household Giving'}
              </h3>
              <p className="text-white/80 mt-0.5">
                {accountName || members[0]?.name || 'Unknown'}
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-white">
              {householdGiving.totalHardCreditsFormatted}
            </div>
            <div className="text-xs text-white/70">
              {isIndividual ? 'Lifetime Total' : 'Household Total (Hard Credits)'}
            </div>
          </div>
        </div>

        {/* Warning for individual */}
        {isIndividual && message && (
          <div className="mt-4 flex items-start gap-2 p-3 bg-amber-500/20 rounded-lg border border-amber-400/30">
            <AlertTriangle className="w-5 h-5 text-amber-300 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-100">{message}</p>
          </div>
        )}

        {/* Household Members */}
        {!isIndividual && members.length > 1 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {members.map((member, idx) => (
              <div
                key={member.id || idx}
                className="flex items-center gap-2 px-3 py-1.5 bg-white/15 rounded-full"
              >
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                  <Users className="w-3 h-3 text-white" />
                </div>
                <span className="text-sm text-white font-medium">{member.name}</span>
                <span className="text-xs text-white/70">
                  {member.individualLifetimeFormatted || member.lifetimeGivingFormatted}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="text-center p-3 bg-white/10 rounded-lg">
            <div className="text-2xl font-bold text-white">{householdGiving.giftCount}</div>
            <div className="text-xs text-white/70">Total Gifts</div>
          </div>
          <div className="text-center p-3 bg-white/10 rounded-lg">
            <div className="text-2xl font-bold text-white">{members.length}</div>
            <div className="text-xs text-white/70">{members.length === 1 ? 'Member' : 'Members'}</div>
          </div>
          <div className="text-center p-3 bg-white/10 rounded-lg">
            <div className="text-2xl font-bold text-white">{householdGiving.fiscalYearsWithGiving || byFiscalYear.length}</div>
            <div className="text-xs text-white/70">Years Giving</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <div className="flex">
          <button
            onClick={() => setActiveTab('gifts')}
            className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
              activeTab === 'gifts'
                ? 'text-teal-600 dark:text-teal-400 border-b-2 border-teal-600 dark:border-teal-400'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <Gift className="w-4 h-4 inline-block mr-1" />
            Recent Gifts
          </button>
          <button
            onClick={() => setActiveTab('years')}
            className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
              activeTab === 'years'
                ? 'text-teal-600 dark:text-teal-400 border-b-2 border-teal-600 dark:border-teal-400'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <Calendar className="w-4 h-4 inline-block mr-1" />
            By Year
          </button>
          <button
            onClick={() => setActiveTab('designations')}
            className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
              activeTab === 'designations'
                ? 'text-teal-600 dark:text-teal-400 border-b-2 border-teal-600 dark:border-teal-400'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <DollarSign className="w-4 h-4 inline-block mr-1" />
            Top Funds
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-4">
        {/* Recent Gifts */}
        {activeTab === 'gifts' && (
          <div className="space-y-2">
            {displayedGifts.map((gift, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-teal-100 dark:bg-teal-900/50 flex items-center justify-center">
                    <Gift className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-gray-900 dark:text-gray-100 text-sm break-words max-w-[250px]">
                      {gift.designation.replace(/^\*+/, '').trim()}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {gift.donor} • {gift.date || 'No date'}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {gift.amountFormatted}
                  </div>
                  {gift.fiscalYear && (
                    <div className="text-xs text-gray-500 dark:text-gray-400">{gift.fiscalYear}</div>
                  )}
                </div>
              </div>
            ))}

            {recentGifts.length > 5 && (
              <button
                onClick={() => setShowAllGifts(!showAllGifts)}
                className="w-full py-2 flex items-center justify-center gap-1 text-sm text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
              >
                {showAllGifts ? (
                  <>
                    <ChevronUp className="w-4 h-4" />
                    Show less
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4" />
                    Show {recentGifts.length - 5} more
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {/* By Year */}
        {activeTab === 'years' && (
          <div className="space-y-2">
            {byFiscalYear.length === 0 ? (
              <p className="text-center text-gray-500 dark:text-gray-400 py-4">No fiscal year data available</p>
            ) : (
              byFiscalYear.map((fy, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-gray-100">{fy.fiscalYear}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{fy.count} gift{fy.count !== 1 ? 's' : ''}</div>
                    </div>
                  </div>
                  <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {fy.totalFormatted}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Top Designations */}
        {activeTab === 'designations' && (
          <div className="space-y-2">
            {topDesignations.length === 0 ? (
              <p className="text-center text-gray-500 dark:text-gray-400 py-4">No designation data available</p>
            ) : (
              topDesignations.map((d, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center">
                      <DollarSign className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium text-gray-900 dark:text-gray-100 text-sm break-words max-w-[250px]">
                        {d.designation.replace(/^\*+/, '').trim()}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{d.count} gift{d.count !== 1 ? 's' : ''}</div>
                    </div>
                  </div>
                  <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {d.totalFormatted}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Note */}
      {note && (
        <div className="px-4 pb-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 italic">{note}</p>
        </div>
      )}
    </div>
  );
}
