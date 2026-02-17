/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import { useState } from 'react';
import { Users, TrendingUp, ChevronDown, ChevronUp, MapPin } from 'lucide-react';

interface ConstituencyItem {
  type: string;
  count: number;
  totalValue: number;
  percentage: number;
  avgGiving: number;
}

interface RegionItem {
  region: string;
  count: number;
  totalValue: number;
  percentage: number;
}

interface ConstituencyBreakdownCardProps {
  title: string;
  subtitle?: string;
  breakdownByConstituency: ConstituencyItem[];
  breakdownByRegion?: RegionItem[];
  summary: {
    totalDonors: number;
    totalGiving: number;
    avgGiving: number;
    majorDonorCount?: number;
    retentionRate?: number;
  };
  metadata?: {
    source: string;
    toolName: string;
    recordCount: number;
  };
}

export function ConstituencyBreakdownCard({
  title,
  subtitle,
  breakdownByConstituency,
  breakdownByRegion,
  summary,
  metadata,
}: ConstituencyBreakdownCardProps) {
  const [showAllConstituencies, setShowAllConstituencies] = useState(false);
  const [showRegions, setShowRegions] = useState(false);

  const INITIAL_DISPLAY = 10;
  const MAX_DISPLAY = 50;

  // Limit to max 50 rows total
  const limitedConstituencies = breakdownByConstituency.slice(0, MAX_DISPLAY);

  const displayedConstituencies = showAllConstituencies
    ? limitedConstituencies
    : limitedConstituencies.slice(0, INITIAL_DISPLAY);
  const hasMoreConstituencies = limitedConstituencies.length > INITIAL_DISPLAY;

  // Calculate max value for bar widths
  const maxValue = Math.max(...breakdownByConstituency.map(c => c.totalValue));

  // Color palette for constituency types
  const getConstituencyColor = (type: string): string => {
    const typeLC = type.toLowerCase();
    if (typeLC.includes('alumni')) return 'bg-blue-500 dark:bg-blue-600';
    if (typeLC.includes('parent')) return 'bg-purple-500 dark:bg-purple-600';
    if (typeLC.includes('friend')) return 'bg-emerald-500 dark:bg-emerald-600';
    if (typeLC.includes('board')) return 'bg-indigo-500 dark:bg-indigo-600';
    if (typeLC.includes('staff') || typeLC.includes('faculty')) return 'bg-teal-500 dark:bg-teal-600';
    if (typeLC.includes('student')) return 'bg-cyan-500 dark:bg-cyan-600';
    if (typeLC.includes('foundation') || typeLC.includes('corporation')) return 'bg-rose-500 dark:bg-rose-600';
    return 'bg-slate-500 dark:bg-slate-600';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-600 to-slate-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-white" />
            <div>
              <h3 className="text-lg font-semibold text-white">{title}</h3>
              {subtitle && <p className="text-sm text-slate-300">{subtitle}</p>}
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-white">{summary.totalDonors.toLocaleString()}</div>
            <div className="text-xs text-slate-300">Total Donors</div>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-50 dark:bg-slate-900/30 border-b border-gray-200 dark:border-gray-700">
        <div className="text-center">
          <div className="text-lg font-bold text-slate-700 dark:text-slate-300">
            ${summary.totalGiving.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Total Giving</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-slate-700 dark:text-slate-300">
            ${summary.avgGiving.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Average Gift</div>
        </div>
        {summary.majorDonorCount !== undefined && (
          <div className="text-center">
            <div className="text-lg font-bold text-slate-700 dark:text-slate-300">
              {summary.majorDonorCount.toLocaleString()}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Major Donors ($10k+)</div>
          </div>
        )}
        {summary.retentionRate !== undefined && (
          <div className="text-center">
            <div className="text-lg font-bold text-slate-700 dark:text-slate-300">
              {summary.retentionRate.toFixed(1)}%
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Retention Rate</div>
          </div>
        )}
      </div>

      {/* Constituency Breakdown Table */}
      <div className="p-4">
        <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
          <TrendingUp className="w-4 h-4" />
          Giving by Constituency
        </h4>

        <div className="space-y-2">
          {displayedConstituencies.map((item, idx) => {
            const barWidth = (item.totalValue / maxValue) * 100;
            return (
              <div
                key={idx}
                className="relative bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3 overflow-hidden"
              >
                {/* Background bar */}
                <div
                  className={`absolute inset-0 ${getConstituencyColor(item.type)} opacity-10`}
                  style={{ width: `${barWidth}%` }}
                />

                <div className="relative flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${getConstituencyColor(item.type)}`} />
                    <div>
                      <div className="font-medium text-gray-900 dark:text-gray-100">
                        {item.type}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {item.count.toLocaleString()} donors ({item.percentage.toFixed(1)}%)
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-gray-900 dark:text-gray-100">
                      ${item.totalValue.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      avg ${item.avgGiving.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Show More/Less for Constituencies */}
        {hasMoreConstituencies && (
          <button
            onClick={() => setShowAllConstituencies(!showAllConstituencies)}
            className="w-full mt-3 py-2 px-4 flex items-center justify-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            {showAllConstituencies ? (
              <>
                <ChevronUp className="w-4 h-4" />
                Show Less
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                Show {limitedConstituencies.length - INITIAL_DISPLAY} More Constituencies
              </>
            )}
          </button>
        )}
      </div>

      {/* Regional Breakdown (Collapsible) */}
      {breakdownByRegion && breakdownByRegion.length > 0 && (
        <div className="border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setShowRegions(!showRegions)}
            className="w-full px-4 py-3 flex items-center justify-between text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Top Regions ({breakdownByRegion.length})
            </div>
            {showRegions ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          {showRegions && (
            <div className="px-4 pb-4 grid grid-cols-2 md:grid-cols-3 gap-2">
              {breakdownByRegion.slice(0, 9).map((region, idx) => (
                <div
                  key={idx}
                  className="p-2 bg-gray-50 dark:bg-gray-900/50 rounded text-center"
                >
                  <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {region.region}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {region.count.toLocaleString()} donors
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="px-6 py-3 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700">
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Source: {metadata?.source || 'Salesforce'} • {metadata?.recordCount || summary.totalDonors} donors analyzed
        </div>
      </div>
    </div>
  );
}

export default ConstituencyBreakdownCard;
