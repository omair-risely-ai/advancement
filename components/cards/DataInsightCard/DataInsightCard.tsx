'use client';

import React, { useState } from 'react';

interface RegionalBreakdown {
  region: string;
  count: number;
  totalValue: number;
  percentage: number;
}

interface ConstituencyBreakdown {
  type: string;
  count: number;
  totalValue: number;
  percentage: number;
}

interface DonorResult {
  name: string;
  email?: string | null;
  lifetimeGiving: number;
  lastGiftDate?: string | null;
  lastGiftAmount: number;
  constituency: string;
  location: string;
  givingLevel?: string;
}

export interface DataInsightCardProps {
  title: string;
  subtitle?: string;
  totalCount: number;
  totalValue: number;
  avgValue?: number;
  breakdownByRegion?: RegionalBreakdown[];
  breakdownByConstituency?: ConstituencyBreakdown[];
  results: DonorResult[];
  reasoning?: string;
  metadata?: {
    source: string;
    fields: string[];
    recordCount: number;
    lastSynced?: string;
    toolName?: string;
    sfRecordUrl?: string;
  };
}

const DataInsightCard: React.FC<DataInsightCardProps> = ({
  title,
  subtitle,
  totalCount,
  totalValue,
  avgValue,
  breakdownByRegion = [],
  breakdownByConstituency = [],
  results,
  reasoning,
  metadata
}) => {
  const [sortField, setSortField] = useState<keyof DonorResult>('lifetimeGiving');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const handleSort = (field: keyof DonorResult) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const sortedResults = [...results].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];

    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
    }

    const aStr = String(aVal || '');
    const bStr = String(bVal || '');
    return sortDirection === 'asc'
      ? aStr.localeCompare(bStr)
      : bStr.localeCompare(aStr);
  });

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

      {/* Summary Stats */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Total Donors</div>
            <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">{(totalCount ?? 0).toLocaleString()}</div>
          </div>
          <div>
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Total Value</div>
            <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">${((totalValue ?? 0) / 1000).toFixed(0)}K</div>
          </div>
          {avgValue != null && avgValue > 0 && (
            <div>
              <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Avg Lifetime Gift</div>
              <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">${avgValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
            </div>
          )}
        </div>
      </div>

      {/* Regional Breakdown */}
      {breakdownByRegion && breakdownByRegion.length > 0 && (
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">Breakdown by Region</h4>
          <div className="space-y-3">
            {breakdownByRegion.slice(0, 5).map((region, idx) => {
              const maxValue = breakdownByRegion[0].count;
              const widthPercent = (region.count / maxValue) * 100;

              return (
                <div key={idx}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-gray-700 dark:text-gray-300">{region.region}</span>
                    <span className="text-gray-600 dark:text-gray-400">
                      {region.count} (${(region.totalValue / 1000).toFixed(0)}K) - {region.percentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Constituency Breakdown */}
      {breakdownByConstituency && breakdownByConstituency.length > 1 && (
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">Breakdown by Constituency</h4>
          <div className="grid grid-cols-2 gap-3">
            {breakdownByConstituency.map((constituency, idx) => (
              <div key={idx} className="bg-gray-50 dark:bg-gray-900/50 rounded p-3">
                <div className="text-xs font-medium text-gray-600 dark:text-gray-400">{constituency.type}</div>
                <div className="text-lg font-bold text-gray-900 dark:text-gray-100">{constituency.count}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">{constituency.percentage.toFixed(1)}%</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Data Table */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">Top Donors</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th
                  className="text-left py-2 px-2 font-semibold text-gray-700 dark:text-gray-300 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  onClick={() => handleSort('name')}
                >
                  Name {sortField === 'name' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th
                  className="text-left py-2 px-2 font-semibold text-gray-700 dark:text-gray-300 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  onClick={() => handleSort('constituency')}
                >
                  Type {sortField === 'constituency' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th
                  className="text-right py-2 px-2 font-semibold text-gray-700 dark:text-gray-300 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  onClick={() => handleSort('lifetimeGiving')}
                >
                  Lifetime {sortField === 'lifetimeGiving' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th
                  className="text-right py-2 px-2 font-semibold text-gray-700 dark:text-gray-300 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  onClick={() => handleSort('lastGiftAmount')}
                >
                  Last Gift {sortField === 'lastGiftAmount' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th
                  className="text-left py-2 px-2 font-semibold text-gray-700 dark:text-gray-300 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  onClick={() => handleSort('lastGiftDate')}
                >
                  Date {sortField === 'lastGiftDate' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th className="text-left py-2 px-2 font-semibold text-gray-700 dark:text-gray-300">Location</th>
              </tr>
            </thead>
            <tbody>
              {sortedResults.map((donor, idx) => (
                <tr key={idx} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="py-2 px-2">
                    <div className="font-medium text-gray-900 dark:text-gray-100">{donor.name || 'Unknown'}</div>
                    {donor.email && <div className="text-gray-500 dark:text-gray-400 text-xs">{donor.email}</div>}
                  </td>
                  <td className="py-2 px-2 text-gray-700 dark:text-gray-300">{donor.constituency}</td>
                  <td className="py-2 px-2 text-right font-semibold text-gray-900 dark:text-gray-100">
                    ${(donor.lifetimeGiving || 0).toLocaleString()}
                  </td>
                  <td className="py-2 px-2 text-right text-gray-700 dark:text-gray-300">
                    ${(donor.lastGiftAmount || 0).toLocaleString()}
                  </td>
                  <td className="py-2 px-2 text-gray-700 dark:text-gray-300">{donor.lastGiftDate || 'N/A'}</td>
                  <td className="py-2 px-2 text-gray-600 dark:text-gray-400 text-xs truncate max-w-[150px]">
                    {donor.location}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Insights */}
      {reasoning && (
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">Analysis</h4>
          <div className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
            {reasoning}
          </div>
        </div>
      )}

      {/* Card Actions */}
      <div className="flex items-center gap-3 px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors" title="Like">
          <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">👍</span>
        </button>
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors" title="Dislike">
          <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">👎</span>
        </button>
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors" title="Copy">
          <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">📋</span>
        </button>
      </div>
    </div>
  );
};

export default DataInsightCard;
