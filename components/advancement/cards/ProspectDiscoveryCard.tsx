/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React, { useState } from 'react';
import {
  Search,
  MapPin,
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  Calendar,
  User,
  Mail,
  Phone,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Star,
  Building2
} from 'lucide-react';

interface Prospect {
  id: string;
  sfId?: string;
  name: string;
  firstName?: string;
  lastName?: string;
  constituency?: string;
  lifetimeGiving: number;
  lifetimeGivingFormatted: string;
  cfyGiving?: number;
  lfyGiving?: number;
  lastGiftDate?: string;
  lastGiftAmount?: number;
  rfmScore?: number | null;
  velocityScore?: number | null;
  givingPattern?: string;
  assignedOfficer?: string | null;
  location?: string | null;
  city?: string;
  state?: string;
  email?: string | null;
  phone?: string | null;
  capacityScore?: number;
  growthRate?: number;
  trajectory?: { year: string; amount: number }[];
  reasonToInvestigate?: string;
  daysSinceLastGift?: number | null;
}

interface Insights {
  avgCapacityScore?: number;
  avgGrowthRate?: number;
  avgLifetime?: string;
  totalLifetimeValue?: string;
  crescendoCount?: number;
  unassignedCount?: number;
  assignedCount?: number;
  avgRFMScore?: number;
  atRiskValue?: string;
  avgLFYGiving?: string;
  urgentCount?: number;
}

interface ProspectDiscoveryCardProps {
  title: string;
  subtitle?: string;
  totalFound: number;
  query?: string;
  filters?: string[];
  prospects: Prospect[];
  searchType: 'name_search' | 'criteria_query' | 'middle_tier' | 'crescendo' | 'unassigned' | 'lybunt' | 'location';
  insights?: Insights;
  location?: { city?: string; state?: string; region?: string };
}

export function ProspectDiscoveryCard({
  title,
  subtitle,
  totalFound,
  query,
  filters = [],
  prospects,
  searchType,
  insights,
  location,
}: ProspectDiscoveryCardProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [sortField, setSortField] = useState<'lifetimeGiving' | 'rfmScore' | 'lastGiftDate'>('lifetimeGiving');
  const [sortDirection, setSortDirection] = useState<'desc' | 'asc'>('desc');

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'desc' ? 'asc' : 'desc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const sortedProspects = [...prospects].sort((a, b) => {
    let aVal: any, bVal: any;
    if (sortField === 'lifetimeGiving') {
      aVal = a.lifetimeGiving;
      bVal = b.lifetimeGiving;
    } else if (sortField === 'rfmScore') {
      aVal = a.rfmScore ?? 0;
      bVal = b.rfmScore ?? 0;
    } else if (sortField === 'lastGiftDate') {
      aVal = a.lastGiftDate ?? '';
      bVal = b.lastGiftDate ?? '';
    }
    if (sortDirection === 'desc') {
      return bVal > aVal ? 1 : -1;
    }
    return aVal > bVal ? 1 : -1;
  });

  const getPatternBadge = (pattern?: string) => {
    const badges: Record<string, { color: string; icon: React.ReactNode; label: string }> = {
      crescendo: { color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400', icon: <TrendingUp className="w-3 h-3" />, label: 'Crescendo' },
      consistent: { color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400', icon: <Star className="w-3 h-3" />, label: 'Consistent' },
      lybunt: { color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400', icon: <AlertTriangle className="w-3 h-3" />, label: 'LYBUNT' },
      sybunt: { color: 'bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-400', icon: <AlertTriangle className="w-3 h-3" />, label: 'SYBUNT' },
      reactivated: { color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400', icon: <TrendingUp className="w-3 h-3" />, label: 'Reactivated' },
      lapsed: { color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400', icon: <TrendingDown className="w-3 h-3" />, label: 'Lapsed' },
      sporadic: { color: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400', icon: null, label: 'Sporadic' },
    };
    const badge = badges[pattern || 'sporadic'] || badges.sporadic;
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${badge.color}`}>
        {badge.icon}
        {badge.label}
      </span>
    );
  };

  const getSearchTypeIcon = () => {
    switch (searchType) {
      case 'name_search': return <Search className="w-5 h-5" />;
      case 'location': return <MapPin className="w-5 h-5" />;
      case 'crescendo': return <TrendingUp className="w-5 h-5" />;
      case 'middle_tier': return <Star className="w-5 h-5" />;
      case 'lybunt': return <AlertTriangle className="w-5 h-5" />;
      case 'unassigned': return <Users className="w-5 h-5" />;
      default: return <Search className="w-5 h-5" />;
    }
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg text-white">
              {getSearchTypeIcon()}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">{title}</h3>
              {subtitle && <p className="text-sm text-white/80 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-white">{totalFound}</div>
            <div className="text-xs text-white/70">prospects found</div>
          </div>
        </div>

        {/* Filters */}
        {filters.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {filters.map((filter, idx) => (
              <span key={idx} className="px-2 py-1 bg-white/20 rounded text-xs text-white">
                {filter}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Insights Bar */}
      {insights && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-900/30 border-b border-gray-200 dark:border-gray-700">
          {insights.totalLifetimeValue && (
            <div className="text-center">
              <div className="text-lg font-bold text-gray-900 dark:text-gray-100">{insights.totalLifetimeValue}</div>
              <div className="text-xs text-gray-500">Total Lifetime Value</div>
            </div>
          )}
          {insights.avgLifetime && (
            <div className="text-center">
              <div className="text-lg font-bold text-gray-900 dark:text-gray-100">{insights.avgLifetime}</div>
              <div className="text-xs text-gray-500">Avg Lifetime</div>
            </div>
          )}
          {insights.avgGrowthRate !== undefined && (
            <div className="text-center">
              <div className={`text-lg font-bold ${insights.avgGrowthRate >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {insights.avgGrowthRate >= 0 ? '+' : ''}{insights.avgGrowthRate}%
              </div>
              <div className="text-xs text-gray-500">Avg Growth Rate</div>
            </div>
          )}
          {insights.crescendoCount !== undefined && (
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">{insights.crescendoCount}</div>
              <div className="text-xs text-gray-500">Crescendo Donors</div>
            </div>
          )}
          {insights.atRiskValue && (
            <div className="text-center">
              <div className="text-lg font-bold text-red-600">{insights.atRiskValue}</div>
              <div className="text-xs text-gray-500">At-Risk Value</div>
            </div>
          )}
          {insights.avgRFMScore !== undefined && (
            <div className="text-center">
              <div className="text-lg font-bold text-indigo-600">{insights.avgRFMScore}</div>
              <div className="text-xs text-gray-500">Avg RFM Score</div>
            </div>
          )}
        </div>
      )}

      {/* Sort Controls */}
      <div className="flex items-center gap-4 px-4 py-2 border-b border-gray-200 dark:border-gray-700 text-sm">
        <span className="text-gray-500 dark:text-gray-400">Sort by:</span>
        <button
          onClick={() => handleSort('lifetimeGiving')}
          className={`flex items-center gap-1 px-2 py-1 rounded ${sortField === 'lifetimeGiving' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
        >
          <DollarSign className="w-3 h-3" />
          Lifetime
          {sortField === 'lifetimeGiving' && (sortDirection === 'desc' ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />)}
        </button>
        <button
          onClick={() => handleSort('rfmScore')}
          className={`flex items-center gap-1 px-2 py-1 rounded ${sortField === 'rfmScore' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
        >
          <Star className="w-3 h-3" />
          RFM
          {sortField === 'rfmScore' && (sortDirection === 'desc' ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />)}
        </button>
        <button
          onClick={() => handleSort('lastGiftDate')}
          className={`flex items-center gap-1 px-2 py-1 rounded ${sortField === 'lastGiftDate' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
        >
          <Calendar className="w-3 h-3" />
          Last Gift
          {sortField === 'lastGiftDate' && (sortDirection === 'desc' ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />)}
        </button>
      </div>

      {/* Prospects List */}
      <div className="divide-y divide-gray-200 dark:divide-gray-700 max-h-[600px] overflow-y-auto">
        {sortedProspects.map((prospect) => (
          <div key={prospect.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
            {/* Main Row */}
            <div
              className="p-4 cursor-pointer"
              onClick={() => toggleExpand(prospect.id)}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                      {prospect.name}
                    </h4>
                    {getPatternBadge(prospect.givingPattern)}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                    {prospect.constituency && (
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {prospect.constituency}
                      </span>
                    )}
                    {prospect.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {prospect.location}
                      </span>
                    )}
                    {prospect.lastGiftDate && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Last gift: {prospect.lastGiftDate}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    {prospect.lifetimeGivingFormatted}
                  </div>
                  <div className="text-xs text-gray-500">lifetime</div>
                  {prospect.rfmScore !== null && prospect.rfmScore !== undefined && (
                    <div className="mt-1 text-xs">
                      <span className="text-indigo-600 dark:text-indigo-400 font-medium">RFM: {prospect.rfmScore}</span>
                    </div>
                  )}
                </div>
                <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${expandedId === prospect.id ? 'rotate-180' : ''}`} />
              </div>

              {/* Reason to Investigate */}
              {prospect.reasonToInvestigate && (
                <div className="mt-2 p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg text-sm text-indigo-700 dark:text-indigo-300 border-l-3 border-indigo-500">
                  <span className="font-medium">Why investigate: </span>
                  {prospect.reasonToInvestigate}
                </div>
              )}
            </div>

            {/* Expanded Details */}
            {expandedId === prospect.id && (
              <div className="px-4 pb-4 pt-0">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
                  {prospect.cfyGiving !== undefined && (
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">CFY Giving</div>
                      <div className="font-semibold text-gray-900 dark:text-gray-100">{formatCurrency(prospect.cfyGiving)}</div>
                    </div>
                  )}
                  {prospect.lfyGiving !== undefined && (
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">LFY Giving</div>
                      <div className="font-semibold text-gray-900 dark:text-gray-100">{formatCurrency(prospect.lfyGiving)}</div>
                    </div>
                  )}
                  {prospect.lastGiftAmount && (
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Last Gift</div>
                      <div className="font-semibold text-gray-900 dark:text-gray-100">{formatCurrency(prospect.lastGiftAmount)}</div>
                    </div>
                  )}
                  {prospect.velocityScore !== undefined && prospect.velocityScore !== null && (
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Velocity Score</div>
                      <div className={`font-semibold ${prospect.velocityScore > 0 ? 'text-green-600' : prospect.velocityScore < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                        {prospect.velocityScore > 0 ? '+' : ''}{prospect.velocityScore}
                      </div>
                    </div>
                  )}
                  {prospect.capacityScore !== undefined && (
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Capacity Score</div>
                      <div className="font-semibold text-indigo-600">{prospect.capacityScore}</div>
                    </div>
                  )}
                  {prospect.growthRate !== undefined && (
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Growth Rate</div>
                      <div className={`font-semibold ${prospect.growthRate >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {prospect.growthRate >= 0 ? '+' : ''}{prospect.growthRate}%
                      </div>
                    </div>
                  )}
                  {prospect.assignedOfficer && (
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Assigned Officer</div>
                      <div className="font-semibold text-gray-900 dark:text-gray-100">{prospect.assignedOfficer}</div>
                    </div>
                  )}
                </div>

                {/* Trajectory Chart (if available) */}
                {prospect.trajectory && prospect.trajectory.length > 0 && (
                  <div className="mt-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Giving Trajectory</div>
                    <div className="flex items-end gap-2 h-16">
                      {prospect.trajectory.map((point, idx) => {
                        const maxAmount = Math.max(...prospect.trajectory!.map(p => p.amount));
                        const height = maxAmount > 0 ? (point.amount / maxAmount) * 100 : 0;
                        return (
                          <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                            <div
                              className={`w-full rounded-t ${point.amount > 0 ? 'bg-indigo-500' : 'bg-gray-200 dark:bg-gray-700'}`}
                              style={{ height: `${Math.max(height, 4)}%` }}
                            />
                            <span className="text-[10px] text-gray-500">{point.year}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Contact Info */}
                <div className="mt-3 flex items-center gap-4 text-sm">
                  {prospect.email && (
                    <a href={`mailto:${prospect.email}`} className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline">
                      <Mail className="w-4 h-4" />
                      {prospect.email}
                    </a>
                  )}
                  {prospect.phone && (
                    <a href={`tel:${prospect.phone}`} className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline">
                      <Phone className="w-4 h-4" />
                      {prospect.phone}
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-3 bg-gray-50 dark:bg-gray-900/30 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400">
        {/* <div className="flex items-center justify-between">
          <span>Source: Local Database (donors table)</span>
          <span>Generated: {new Date().toLocaleString()}</span>
        </div> */}
      </div>
    </div>
  );
}
