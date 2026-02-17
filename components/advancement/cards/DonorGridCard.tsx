/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import { Users, DollarSign, Calendar, Mail, ArrowUpDown, ChevronDown, ChevronUp, MapPin } from 'lucide-react';

// Legacy interface for backward compatibility
interface DonorCardData {
  id: string;
  name: string;
  tier: string;
  lifetimeGiving: number;
  lastGift?: {
    amount: number;
    date: Date;
  };
  status?: 'active' | 'lapsed' | 'at-risk';
  priority?: 'high' | 'medium' | 'low';
}

// New interface for scholarship donors
interface ScholarshipDonor {
  name: string;
  email: string | null;
  totalGiven: number;
  giftCount: number;
  lastGiftDate: string | null;
  lastGiftAmount: number;
}

// Interface for LYBUNT donors with risk scoring
interface LYBUNTDonor {
  id: string;
  name: string;
  email?: string | null;
  lifetimeGiving: number;
  lastGiftDate: string | null;
  lastGiftAmount: number;
  yearsOfGiving: number;
  riskScore: number;
  urgency: 'critical' | 'high' | 'medium' | 'low';
  givingPattern: 'lybunt';
}

// Interface for location-based donor search results
interface LocationDonor {
  id: string;
  sfId?: string;
  name: string;
  constituency?: string;
  lifetimeGiving: number;
  lifetimeGivingFormatted?: string;
  lastGiftAmount?: number | null;
  lastGiftDate?: string | null;
  rfmScore?: number | null;
  givingPattern?: string;
  assignedOfficer?: string | null;
  fullAddress?: string;
  city?: string | null;
  state?: string | null;
  email?: string | null;
  phone?: string | null;
  reasonToInvestigate?: string;
  deviationType?: string; // For pattern deviation detection
  monthsSinceLastGift?: number;
  yearsOfGiving?: number;
}

interface DonorGridCardProps {
  title: string;
  subtitle?: string;
  // Support old, new, LYBUNT, and location donor formats
  donors?: DonorCardData[] | ScholarshipDonor[] | LYBUNTDonor[] | LocationDonor[];
  onDonorClick?: (donorId: string) => void;
  // Search type hint from tool
  searchType?: 'location' | 'scholarship' | 'lybunt' | 'general' | 'criteria_query' | 'crescendo' | 'middle_tier' | 'unassigned' | 'fund';
  // New summary prop for scholarship donors
  summary?: {
    totalDonors: number;
    totalGiven: number;
    totalGifts: number;
    avgGift: number;
  };
  metadata?: {
    source: string;
    toolName: string;
    recordCount: number;
  };
}

export function DonorGridCard({ title, subtitle, donors = [], onDonorClick, summary, metadata, searchType }: DonorGridCardProps) {
  const [sortField, setSortField] = useState<string>('lifetimeGiving');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [showAll, setShowAll] = useState(false);

  // Check if this is the new format (ScholarshipDonor) or legacy format (DonorCardData)
  const isNewFormat = donors.length > 0 && 'totalGiven' in donors[0];
  // Check if this is LYBUNT format (has givingPattern === 'lybunt')
  const isLYBUNTFormat = donors.length > 0 && 'givingPattern' in donors[0] && (donors[0] as LYBUNTDonor).givingPattern === 'lybunt';
  // Check if this is crescendo format (searchType is 'crescendo')
  const isCrescendoFormat = searchType === 'crescendo';
  // Check if this is fund format (searchType is 'fund')
  const isFundFormat = searchType === 'fund';
  // Check if this is location format (has city/state fields or searchType is 'location')
  const isLocationFormat = searchType === 'location' || (donors.length > 0 && 'city' in donors[0] && 'lifetimeGiving' in donors[0] && !isLYBUNTFormat && !isNewFormat && !isCrescendoFormat);
  // Check if this is criteria query format (general queries with searchType)
  const isCriteriaFormat = searchType === 'criteria_query' || (donors.length > 0 && 'lifetimeGiving' in donors[0] && 'givingPattern' in donors[0] && !isLYBUNTFormat && !isNewFormat && !isLocationFormat && !isCrescendoFormat);

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case 'critical':
        return 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300 border border-red-200 dark:border-red-700';
      case 'high':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 border border-blue-200 dark:border-blue-700';
      case 'medium':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-200 dark:border-amber-700';
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300 border border-green-200 dark:border-green-700';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'lapsed':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
      case 'at-risk':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getPriorityBadge = (priority?: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'medium':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'low':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  // Crescendo format: Render table with growth metrics and green gradient header
  if (isCrescendoFormat) {
    const crescendoDonors = donors as any[];
    const sortedDonors = [...crescendoDonors].sort((a, b) => {
      if (sortField === 'growthRate') {
        return sortDir === 'asc' ? (a.growthRate || 0) - (b.growthRate || 0) : (b.growthRate || 0) - (a.growthRate || 0);
      }
      const aVal = (a as any)[sortField] ?? 0;
      const bVal = (b as any)[sortField] ?? 0;
      return sortDir === 'asc' ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
    });

    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
        {/* Header - Green gradient for growth/crescendo */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">{title}</h3>
              <p className="text-sm text-green-100">{subtitle}</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-white">{sortedDonors.length}</div>
              <div className="text-xs text-green-100">Analyzed {sortedDonors.length} donors, displaying {Math.min(showAll ? 50 : 10, sortedDonors.length)}</div>
            </div>
          </div>
        </div>

        {/* Crescendo Donor Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-gray-50 dark:bg-gray-900/80">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Donor</th>
                <th
                  className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300 cursor-pointer hover:text-green-600"
                  onClick={() => { setSortField('growthRate'); setSortDir(sortDir === 'asc' ? 'desc' : 'asc'); }}
                >
                  <span className="inline-flex items-center gap-1">
                    Growth % <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">CFY</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">LFY</th>
                <th
                  className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300 cursor-pointer hover:text-green-600"
                  onClick={() => { setSortField('lifetimeGiving'); setSortDir(sortDir === 'asc' ? 'desc' : 'asc'); }}
                >
                  <span className="inline-flex items-center gap-1">
                    Lifetime <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {sortedDonors.slice(0, showAll ? 50 : 10).map((donor, idx) => (
                <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center">
                        <Users className="w-4 h-4 text-white" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-gray-900 dark:text-gray-100 break-words max-w-[250px]">{donor.name}</div>
                        {donor.email && <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[250px]">{donor.email}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className={`font-bold ${
                      donor.growthRate >= 50 ? 'text-green-600 dark:text-green-400' :
                      donor.growthRate >= 20 ? 'text-emerald-600 dark:text-emerald-400' :
                      'text-gray-700 dark:text-gray-300'
                    }`}>
                      {donor.growthRate > 0 ? '+' : ''}{donor.growthRate}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900 dark:text-gray-100">
                    {donor.cfyGivingFormatted || `$${(donor.cfyGiving || 0).toLocaleString()}`}
                  </td>
                  <td className="py-3 px-4 text-right text-gray-700 dark:text-gray-300">
                    {donor.lfyGiving ? `$${donor.lfyGiving.toLocaleString()}` : '—'}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                    {donor.lifetimeGivingFormatted || `$${donor.lifetimeGiving.toLocaleString()}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Show more/less toggle */}
          {sortedDonors.length > 10 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="w-full py-3 px-4 flex items-center justify-center gap-2 text-sm font-medium text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-gray-700/50 transition-colors border-t border-gray-200 dark:border-gray-700"
            >
              {showAll ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  Show less
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  Show {Math.min(sortedDonors.length - 10, 40)} more donor{sortedDonors.length - 10 !== 1 ? 's' : ''}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Fund format: Render table with fund giving, constituency, and lifetime columns
  if (isFundFormat) {
    const fundDonors = donors as any[];
    const sortedDonors = [...fundDonors].sort((a, b) => {
      if (sortField === 'fundGiving') {
        return sortDir === 'asc'
          ? (a.fundGiving?.total || 0) - (b.fundGiving?.total || 0)
          : (b.fundGiving?.total || 0) - (a.fundGiving?.total || 0);
      }
      const aVal = (a as any)[sortField] ?? 0;
      const bVal = (b as any)[sortField] ?? 0;
      return sortDir === 'asc' ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
    });

    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
        {/* Header - Deep blue gradient for fund/designation */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">{title}</h3>
              <p className="text-sm text-blue-100">{subtitle}</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-white">{sortedDonors.length}</div>
              <div className="text-xs text-blue-100">Analyzed {sortedDonors.length} donors, displaying {Math.min(showAll ? 50 : 10, sortedDonors.length)}</div>
            </div>
          </div>
        </div>

        {/* Fund Donor Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-gray-50 dark:bg-gray-900/80">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Donor</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Constituency</th>
                <th
                  className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300 cursor-pointer hover:text-blue-600"
                  onClick={() => { setSortField('fundGiving'); setSortDir(sortDir === 'asc' ? 'desc' : 'asc'); }}
                >
                  <span className="inline-flex items-center gap-1">
                    Fund Giving <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th
                  className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300 cursor-pointer hover:text-blue-600"
                  onClick={() => { setSortField('lifetimeGiving'); setSortDir(sortDir === 'asc' ? 'desc' : 'asc'); }}
                >
                  <span className="inline-flex items-center gap-1">
                    Lifetime <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Last Gift</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {sortedDonors.slice(0, showAll ? 50 : 10).map((donor, idx) => (
                <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                        <Users className="w-4 h-4 text-white" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-gray-900 dark:text-gray-100 break-words max-w-[250px]">{donor.name}</div>
                        {donor.email && <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[250px]">{donor.email}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {donor.constituency ? (
                      <div className="flex flex-wrap gap-1">
                        {donor.constituency.split(/[,;]+/).map((c: string, idx: number) => (
                          <span key={idx} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded capitalize">
                            {c.trim()}
                          </span>
                        ))}
                      </div>
                    ) : '—'}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-blue-600 dark:text-blue-400">
                    {donor.fundGiving?.totalFormatted || `$${(donor.fundGiving?.total || 0).toLocaleString()}`}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                    {donor.lifetimeGivingFormatted || `$${(donor.lifetimeGiving || 0).toLocaleString()}`}
                  </td>
                  <td className="py-3 px-4 text-right text-gray-700 dark:text-gray-300">
                    {donor.lastGiftDate || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Show more/less toggle */}
          {sortedDonors.length > 10 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="w-full py-3 px-4 flex items-center justify-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-gray-700/50 transition-colors border-t border-gray-200 dark:border-gray-700"
            >
              {showAll ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  Show less
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  Show {Math.min(sortedDonors.length - 10, 40)} more donor{sortedDonors.length - 10 !== 1 ? 's' : ''}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Location format: Render table with location, giving, and pattern columns
  if (isLocationFormat) {
    const locationDonors = donors as LocationDonor[];
    const sortedDonors = [...locationDonors].sort((a, b) => {
      const aVal = (a as any)[sortField] ?? 0;
      const bVal = (b as any)[sortField] ?? 0;
      return sortDir === 'asc' ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
    });

    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
        {/* Header - Blue/Teal gradient for location search */}
        <div className="bg-gradient-to-r from-blue-500 to-teal-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">{title}</h3>
              <p className="text-sm text-blue-100">{subtitle}</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-white">{sortedDonors.length}</div>
              <div className="text-xs text-blue-100">Analyzed {sortedDonors.length} donors, displaying {Math.min(showAll ? 50 : 10, sortedDonors.length)}</div>
            </div>
          </div>
        </div>

        {/* Location Donor Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-gray-50 dark:bg-gray-900/80">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Donor</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Location</th>
                <th
                  className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300 cursor-pointer hover:text-blue-600"
                  onClick={() => { setSortField('lifetimeGiving'); setSortDir(sortDir === 'asc' ? 'desc' : 'asc'); }}
                >
                  <span className="inline-flex items-center gap-1">
                    Lifetime <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Last Gift</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Pattern</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {sortedDonors.slice(0, showAll ? 50 : 10).map((donor, idx) => (
                <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-teal-500 flex items-center justify-center">
                        <Users className="w-4 h-4 text-white" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-gray-900 dark:text-gray-100 break-words max-w-[250px]">{donor.name}</div>
                        {donor.email && <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[250px]">{donor.email}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-gray-900 dark:text-gray-100">
                      {[donor.city, donor.state].filter(Boolean).join(', ') || '—'}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                    {donor.lifetimeGivingFormatted || `$${donor.lifetimeGiving.toLocaleString()}`}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="text-gray-900 dark:text-gray-100">
                      {donor.lastGiftAmount ? `$${donor.lastGiftAmount.toLocaleString()}` : '—'}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{donor.lastGiftDate || ''}</div>
                  </td>
                  <td className="py-3 px-4 text-center">
                    {donor.givingPattern ? (
                      <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                        donor.givingPattern === 'crescendo' ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300' :
                        donor.givingPattern === 'consistent' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300' :
                        donor.givingPattern === 'lybunt' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' :
                        donor.givingPattern === 'sybunt' ? 'bg-slate-100 text-slate-800 dark:bg-slate-900/40 dark:text-slate-300' :
                        donor.givingPattern === 'lapsed' ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300' :
                        'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                      }`}>
                        {donor.givingPattern}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Show more/less toggle */}
          {sortedDonors.length > 10 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="w-full py-3 px-4 flex items-center justify-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-gray-700/50 transition-colors border-t border-gray-200 dark:border-gray-700"
            >
              {showAll ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  Show less
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  Show {Math.min(sortedDonors.length - 10, 40)} more donor{sortedDonors.length - 10 !== 1 ? 's' : ''}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Criteria format: General query results table
  if (isCriteriaFormat) {
    const criteriaDonors = donors as LocationDonor[];
    const sortedDonors = [...criteriaDonors].sort((a, b) => {
      const aVal = (a as any)[sortField] ?? 0;
      const bVal = (b as any)[sortField] ?? 0;
      return sortDir === 'asc' ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
    });

    // Check if all donors have same pattern (hide Pattern column if redundant)
    const allSamePattern = criteriaDonors.length > 0 &&
      criteriaDonors.every(d => d.givingPattern === criteriaDonors[0].givingPattern);

    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
        {/* Header - Purple gradient for general queries */}
        <div className="bg-gradient-to-r from-purple-500 to-indigo-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">{title}</h3>
              <p className="text-sm text-purple-100">{subtitle}</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-white">{sortedDonors.length}</div>
              <div className="text-xs text-purple-100">Analyzed {sortedDonors.length} donors, displaying {Math.min(showAll ? 50 : 10, sortedDonors.length)}</div>
            </div>
          </div>
        </div>

        {/* Criteria Donor Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-gray-50 dark:bg-gray-900/80">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Donor</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Constituency</th>
                <th
                  className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300 cursor-pointer hover:text-purple-600"
                  onClick={() => { setSortField('lifetimeGiving'); setSortDir(sortDir === 'asc' ? 'desc' : 'asc'); }}
                >
                  <span className="inline-flex items-center gap-1">
                    Lifetime <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Last Gift</th>
                {!allSamePattern && (
                  <th className="text-center py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Pattern</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {sortedDonors.slice(0, showAll ? 50 : 10).map((donor, idx) => {
                // Check if last gift was within 1 year (recent gift indicator)
                const isRecentGift = donor.lastGiftDate && (() => {
                  const lastGift = new Date(donor.lastGiftDate);
                  const oneYearAgo = new Date();
                  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
                  return lastGift >= oneYearAgo;
                })();

                return (
                <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center">
                        <Users className="w-4 h-4 text-white" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-gray-900 dark:text-gray-100 break-words max-w-[250px]">{donor.name}</div>
                        {donor.email && <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[250px]">{donor.email}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {donor.constituency ? (
                      <div className="flex flex-wrap gap-1">
                        {donor.constituency.split(/[,;]+/).map((c: string, cidx: number) => (
                          <span key={cidx} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded capitalize">
                            {c.trim()}
                          </span>
                        ))}
                      </div>
                    ) : '—'}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                    {donor.lifetimeGivingFormatted || `$${donor.lifetimeGiving.toLocaleString()}`}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className={isRecentGift ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-gray-900 dark:text-gray-100'}>
                      {donor.lastGiftAmount ? `$${donor.lastGiftAmount.toLocaleString()}` : '—'}
                    </div>
                    <div className={`text-xs ${isRecentGift ? 'text-emerald-500 dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400'}`}>
                      {donor.lastGiftDate || ''}
                    </div>
                  </td>
                  {!allSamePattern && (
                  <td className="py-3 px-4 text-center">
                    {donor.givingPattern ? (
                      <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                        donor.givingPattern === 'crescendo' ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300' :
                        donor.givingPattern === 'consistent' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300' :
                        donor.givingPattern === 'lybunt' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' :
                        donor.givingPattern === 'sybunt' ? 'bg-slate-100 text-slate-800 dark:bg-slate-900/40 dark:text-slate-300' :
                        donor.givingPattern === 'lapsed' ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300' :
                        'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                      }`}>
                        {donor.givingPattern}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                  )}
                </tr>
                );
              })}
            </tbody>
          </table>

          {/* Show more/less toggle */}
          {sortedDonors.length > 10 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="w-full py-3 px-4 flex items-center justify-center gap-2 text-sm font-medium text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-gray-700/50 transition-colors border-t border-gray-200 dark:border-gray-700"
            >
              {showAll ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  Show less
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  Show {Math.min(sortedDonors.length - 10, 40)} more donor{sortedDonors.length - 10 !== 1 ? 's' : ''}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  }

  // LYBUNT format: Render risk-scored table with urgency badges or deviation types
  if (isLYBUNTFormat) {
    const lybuntDonors = donors as (LYBUNTDonor | LocationDonor)[];
    // Check if we have the new format with deviationType
    const hasDeviationType = lybuntDonors.length > 0 && 'deviationType' in lybuntDonors[0];

    // Sort by appropriate field
    const sortedDonors = hasDeviationType
      ? [...lybuntDonors].sort((a, b) => {
          const aAmount = (a as LocationDonor).lastGiftAmount || 0;
          const bAmount = (b as LocationDonor).lastGiftAmount || 0;
          return bAmount - aAmount;
        })
      : [...lybuntDonors].sort((a, b) => (b as LYBUNTDonor).riskScore - (a as LYBUNTDonor).riskScore);

    const criticalCount = hasDeviationType
      ? sortedDonors.filter(d => (d as LocationDonor).deviationType === 'Major donor stopped').length
      : sortedDonors.filter(d => (d as LYBUNTDonor).urgency === 'critical').length;
    const highCount = hasDeviationType
      ? sortedDonors.filter(d => (d as LocationDonor).deviationType === 'Long gap (18+ months)').length
      : sortedDonors.filter(d => (d as LYBUNTDonor).urgency === 'high').length;

    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
        {/* Header - Slate gradient for LYBUNT */}
        <div className="bg-gradient-to-r from-slate-600 to-slate-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">{title}</h3>
            </div>
            <div className="flex items-center gap-4">
              {criticalCount > 0 && (
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">{criticalCount}</div>
                  <div className="text-xs text-slate-300">{hasDeviationType ? 'Major Donors' : 'Critical'}</div>
                </div>
              )}
              {highCount > 0 && (
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">{highCount}</div>
                  <div className="text-xs text-slate-300">{hasDeviationType ? 'Long Gap' : 'High Risk'}</div>
                </div>
              )}
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{sortedDonors.length}</div>
                <div className="text-xs text-slate-300">Total</div>
              </div>
            </div>
          </div>
        </div>

        {/* LYBUNT Donor Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-gray-50 dark:bg-gray-900/80">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Donor</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">{hasDeviationType ? 'Deviation Type' : 'Urgency'}</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Years</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Lifetime</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Last Gift</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {sortedDonors.slice(0, showAll ? 50 : 10).map((donor, idx) => {
                const deviationType = hasDeviationType ? (donor as LocationDonor).deviationType : null;
                const urgency = !hasDeviationType ? (donor as LYBUNTDonor).urgency : null;
                const yearsOfGiving = (donor as any).yearsOfGiving || 0;
                const lastGiftAmount = (donor as any).lastGiftAmount || 0;

                return (
                  <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          deviationType === 'Major donor stopped' || urgency === 'critical' ? 'bg-gradient-to-br from-blue-500 to-indigo-600' :
                          deviationType === 'Long gap (18+ months)' || urgency === 'high' ? 'bg-gradient-to-br from-blue-400 to-cyan-500' :
                          deviationType === 'Loyal donor lapsed' || urgency === 'medium' ? 'bg-gradient-to-br from-slate-400 to-blue-500' :
                          'bg-gradient-to-br from-slate-400 to-slate-500'
                        }`}>
                          <Users className="w-4 h-4 text-white" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-gray-900 dark:text-gray-100 break-words max-w-[250px]">{donor.name}</div>
                          {donor.email && <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[250px]">{donor.email}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {hasDeviationType ? (
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          deviationType === 'Major donor stopped' ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300 border border-red-200 dark:border-red-700' :
                          deviationType === 'Long gap (18+ months)' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 border border-blue-200 dark:border-blue-700' :
                          deviationType === 'Loyal donor lapsed' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-200 dark:border-amber-700' :
                          deviationType === 'Significant decrease' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-700' :
                          'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                        }`}>
                          {deviationType}
                        </span>
                      ) : (
                        <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${getUrgencyBadge(urgency || 'low')}`}>
                          {urgency}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right text-gray-700 dark:text-gray-300">
                      {yearsOfGiving} yrs
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                      ${donor.lifetimeGiving.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="text-gray-900 dark:text-gray-100">${lastGiftAmount.toLocaleString()}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{donor.lastGiftDate || 'N/A'}</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Show more/less toggle */}
          {sortedDonors.length > 10 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="w-full py-3 px-4 flex items-center justify-center gap-2 text-sm font-medium text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-gray-700/50 transition-colors border-t border-gray-200 dark:border-gray-700"
            >
              {showAll ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  Show less
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  Show {Math.min(sortedDonors.length - 10, 40)} more donor{sortedDonors.length - 10 !== 1 ? 's' : ''}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  }

  // New format: Render table view with summary
  if (isNewFormat && summary) {
    const scholarshipDonors = donors as ScholarshipDonor[];
    const sortedDonors = [...scholarshipDonors].sort((a, b) => {
      let aVal: any = (a as any)[sortField];
      let bVal: any = (b as any)[sortField];
      if (sortField === 'lastGiftDate') {
        aVal = aVal ? new Date(aVal).getTime() : 0;
        bVal = bVal ? new Date(bVal).getTime() : 0;
      }
      return sortDir === 'asc' ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
    });

    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">{title}</h3>
              <p className="text-sm text-blue-100">{subtitle}</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-white">{summary.totalDonors}</div>
              <div className="text-xs text-blue-100">Analyzed {summary.totalDonors} donors, displaying {Math.min(showAll ? 50 : 10, summary.totalDonors)}</div>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-4 gap-4 p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <div className="text-center">
            <div className="text-xl font-bold text-gray-900 dark:text-gray-100">{summary.totalDonors}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Total Donors</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">${summary.totalGiven.toLocaleString()}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Total Given</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold text-blue-600 dark:text-blue-400">{summary.totalGifts}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Total Gifts</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold text-purple-600 dark:text-purple-400">${summary.avgGift.toLocaleString()}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Avg Gift</div>
          </div>
        </div>

        {/* Donor Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-gray-50 dark:bg-gray-900/80">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Donor</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300 cursor-pointer" onClick={() => { setSortField('totalGiven'); setSortDir(sortDir === 'asc' ? 'desc' : 'asc'); }}>
                  <span className="inline-flex items-center gap-1">Total Given <ArrowUpDown className="w-3 h-3" /></span>
                </th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Gifts</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Last Gift</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {/* Show first 10 donors */}
              {sortedDonors.slice(0, 10).map((donor, idx) => (
                <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center">
                        <Users className="w-4 h-4 text-white" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-gray-900 dark:text-gray-100 break-words max-w-[250px]">{donor.name}</div>
                        {donor.email && <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[250px]">{donor.email}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-emerald-600 dark:text-emerald-400">${donor.totalGiven.toLocaleString()}</td>
                  <td className="py-3 px-4 text-right text-gray-700 dark:text-gray-300">{donor.giftCount}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="text-gray-900 dark:text-gray-100">${donor.lastGiftAmount.toLocaleString()}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{donor.lastGiftDate || 'N/A'}</div>
                  </td>
                </tr>
              ))}
              {/* Show remaining donors when expanded */}
              {showAll && sortedDonors.slice(10, 50).map((donor, idx) => (
                <tr key={idx + 10} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center">
                        <Users className="w-4 h-4 text-white" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-gray-900 dark:text-gray-100 break-words max-w-[250px]">{donor.name}</div>
                        {donor.email && <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[250px]">{donor.email}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-emerald-600 dark:text-emerald-400">${donor.totalGiven.toLocaleString()}</td>
                  <td className="py-3 px-4 text-right text-gray-700 dark:text-gray-300">{donor.giftCount}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="text-gray-900 dark:text-gray-100">${donor.lastGiftAmount.toLocaleString()}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{donor.lastGiftDate || 'N/A'}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Show more/less toggle */}
          {sortedDonors.length > 10 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="w-full py-3 px-4 flex items-center justify-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-gray-700/50 transition-colors border-t border-gray-200 dark:border-gray-700"
            >
              {showAll ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  Show less
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  Show {Math.min(sortedDonors.length - 10, 40)} more donor{sortedDonors.length - 10 !== 1 ? 's' : ''}
                </>
              )}
            </button>
          )}
        </div>

      </div>
    );
  }

  // Legacy format: Grid view
  const legacyDonors = donors as DonorCardData[];
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
            {subtitle && <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{subtitle}</p>}
          </div>
        </div>
      </div>

      {/* Donor Grid */}
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {/* Show first 10 donors */}
        {legacyDonors.slice(0, 10).map((donor) => (
          <button
            key={donor.id}
            onClick={() => onDonorClick?.(donor.id)}
            className="text-left p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-purple-300 dark:hover:border-purple-600 hover:shadow-sm transition-all group bg-white dark:bg-gray-800"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="font-semibold text-gray-900 dark:text-gray-100 text-sm group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors truncate">
                {donor.name}
              </div>
              {donor.priority && (
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getPriorityBadge(donor.priority)}`}>
                  {donor.priority}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500 dark:text-gray-400">Tier</span>
                <span className="font-medium text-gray-700 dark:text-gray-300">{donor.tier}</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500 dark:text-gray-400">Lifetime</span>
                <span className="font-medium text-gray-900 dark:text-gray-100">${donor.lifetimeGiving.toLocaleString()}</span>
              </div>

              {donor.lastGift && (
                <div className="flex items-center justify-between text-xs pt-1 border-t border-gray-100 dark:border-gray-700">
                  <span className="text-gray-500 dark:text-gray-400">Last Gift</span>
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    ${donor.lastGift.amount.toLocaleString()}
                  </span>
                </div>
              )}

              {donor.status && (
                <div className="pt-1">
                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(donor.status)}`}>
                    {donor.status}
                  </span>
                </div>
              )}
            </div>
          </button>
        ))}
        {/* Show remaining donors when expanded */}
        {showAll && legacyDonors.slice(10, 50).map((donor) => (
          <button
            key={donor.id}
            onClick={() => onDonorClick?.(donor.id)}
            className="text-left p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-purple-300 dark:hover:border-purple-600 hover:shadow-sm transition-all group bg-white dark:bg-gray-800"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="font-semibold text-gray-900 dark:text-gray-100 text-sm group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors truncate">
                {donor.name}
              </div>
              {donor.priority && (
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getPriorityBadge(donor.priority)}`}>
                  {donor.priority}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500 dark:text-gray-400">Tier</span>
                <span className="font-medium text-gray-700 dark:text-gray-300">{donor.tier}</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500 dark:text-gray-400">Lifetime</span>
                <span className="font-medium text-gray-900 dark:text-gray-100">${donor.lifetimeGiving.toLocaleString()}</span>
              </div>

              {donor.lastGift && (
                <div className="flex items-center justify-between text-xs pt-1 border-t border-gray-100 dark:border-gray-700">
                  <span className="text-gray-500 dark:text-gray-400">Last Gift</span>
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    ${donor.lastGift.amount.toLocaleString()}
                  </span>
                </div>
              )}

              {donor.status && (
                <div className="pt-1">
                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(donor.status)}`}>
                    {donor.status}
                  </span>
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Show more/less toggle */}
      {legacyDonors.length > 10 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="w-full py-3 px-4 flex items-center justify-center gap-2 text-sm font-medium text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-gray-700/50 transition-colors border-t border-gray-200 dark:border-gray-700"
        >
          {showAll ? (
            <>
              <ChevronUp className="w-4 h-4" />
              Show less
            </>
          ) : (
            <>
              <ChevronDown className="w-4 h-4" />
              Show {Math.min(legacyDonors.length - 10, 40)} more donor{legacyDonors.length - 10 !== 1 ? 's' : ''}
            </>
          )}
        </button>
      )}
    </div>
  );
}
