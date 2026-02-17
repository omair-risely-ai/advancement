/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
'use client';

import { useState, useMemo } from 'react';
import {
  Users,
  DollarSign,
  TrendingUp,
  Award,
  ChevronRight,
  ChevronDown,
  MapPin,
  BarChart3,
  PieChart
} from 'lucide-react';

interface ConstituencyData {
  type: string;
  count: number;
  totalValue: number;
  percentage: number;
  avgGiving: number;
  color: string;
}

interface RegionData {
  region: string;
  count: number;
  totalValue: number;
  percentage: number;
}

interface ConstituencyDashboardArtifactProps {
  title: string;
  summary: {
    totalDonors: number;
    totalGiving: number;
    avgGiving: number;
    majorDonorCount?: number;
  };
  constituencies: ConstituencyData[];
  regions?: RegionData[];
  metadata?: {
    source: string;
    lastSynced?: string;
    analysisDate: string;
  };
}

// Color palette for constituencies
const COLORS = [
  '#6366f1', // indigo
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#f43f5e', // rose
  '#f97316', // orange
  '#eab308', // yellow
  '#22c55e', // green
  '#14b8a6', // teal
  '#06b6d4', // cyan
  '#3b82f6', // blue
];

export function ConstituencyDashboardArtifact({
  title,
  summary,
  constituencies,
  regions = [],
  metadata,
}: ConstituencyDashboardArtifactProps) {
  const [selectedConstituency, setSelectedConstituency] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const [showRegions, setShowRegions] = useState(false);

  // Add colors to constituencies
  const coloredConstituencies = useMemo(() =>
    constituencies.map((c, i) => ({
      ...c,
      color: COLORS[i % COLORS.length]
    })),
    [constituencies]
  );

  // Calculate donut chart segments
  const donutSegments = useMemo(() => {
    let currentAngle = 0;
    return coloredConstituencies.map(c => {
      const angle = (c.percentage / 100) * 360;
      const segment = {
        ...c,
        startAngle: currentAngle,
        endAngle: currentAngle + angle,
      };
      currentAngle += angle;
      return segment;
    });
  }, [coloredConstituencies]);

  // Generate conic gradient for donut chart
  const conicGradient = useMemo(() => {
    const stops = donutSegments.map(s =>
      `${s.color} ${s.startAngle}deg ${s.endAngle}deg`
    ).join(', ');
    return `conic-gradient(${stops})`;
  }, [donutSegments]);

  // Max value for bar chart scaling
  const maxValue = Math.max(...constituencies.map(c => c.totalValue));

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(0)}K`;
    return `$${amount.toLocaleString()}`;
  };

  const formatNumber = (num: number) => num.toLocaleString();

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* View Toggle */}
      <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
        <div className="flex items-center justify-end">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-700 rounded-lg">
            <button
              onClick={() => setViewMode('chart')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
                viewMode === 'chart'
                  ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Table
            </button>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 p-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-indigo-500" />
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Total Donors</span>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {formatNumber(summary.totalDonors)}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-emerald-500" />
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Total Giving</span>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(summary.totalGiving)}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-blue-500" />
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Avg Gift</span>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(summary.avgGiving)}
          </div>
        </div>

        {summary.majorDonorCount !== undefined && (
          <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-4 h-4 text-amber-500" />
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Major Donors</span>
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">
              {formatNumber(summary.majorDonorCount)}
            </div>
            <div className="text-xs text-slate-500">$10K+ lifetime</div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-4 pt-0">
        {viewMode === 'chart' ? (
          <div className="grid lg:grid-cols-2 gap-4">
            {/* Donut Chart */}
            <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-200 dark:border-slate-700">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
                Distribution by Constituency
              </h3>

              <div className="flex items-center justify-center">
                <div className="relative">
                  {/* Donut Chart */}
                  <div
                    className="w-48 h-48 rounded-full relative"
                    style={{ background: conicGradient }}
                  >
                    {/* Inner circle (donut hole) */}
                    <div className="absolute inset-8 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-slate-900 dark:text-white">
                          {constituencies.length}
                        </div>
                        <div className="text-xs text-slate-500">Groups</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Legend */}
              <div className="mt-4 grid grid-cols-2 gap-2">
                {coloredConstituencies.slice(0, 8).map((c, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedConstituency(selectedConstituency === c.type ? null : c.type)}
                    className={`flex items-center gap-2 p-2 rounded-lg text-left transition-all hover:bg-slate-50 dark:hover:bg-slate-700 ${
                      selectedConstituency === c.type ? 'bg-slate-100 dark:bg-slate-700 ring-2 ring-indigo-500' : ''
                    }`}
                  >
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: c.color }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                        {c.type}
                      </div>
                      <div className="text-xs text-slate-500">
                        {c.percentage.toFixed(1)}%
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Bar Chart */}
            <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-200 dark:border-slate-700">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
                Total Giving by Group
              </h3>

              <div className="space-y-3">
                {coloredConstituencies.slice(0, 8).map((c, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedConstituency(selectedConstituency === c.type ? null : c.type)}
                    className={`w-full text-left transition-all ${
                      selectedConstituency === c.type ? 'scale-[1.02]' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate flex-1">
                        {c.type}
                      </span>
                      <span className="text-sm font-semibold text-slate-900 dark:text-white ml-2">
                        {formatCurrency(c.totalValue)}
                      </span>
                    </div>
                    <div className="h-6 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                        style={{
                          width: `${Math.max((c.totalValue / maxValue) * 100, 5)}%`,
                          backgroundColor: c.color
                        }}
                      >
                        <span className="text-xs font-medium text-white drop-shadow">
                          {c.count}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Table View */
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-900/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase">
                    Constituency
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase">
                    Donors
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase">
                    Total Giving
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase">
                    Avg Gift
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase">
                    % of Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {coloredConstituencies.map((c, i) => (
                  <tr
                    key={i}
                    onClick={() => setSelectedConstituency(selectedConstituency === c.type ? null : c.type)}
                    className={`cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50 ${
                      selectedConstituency === c.type ? 'bg-indigo-50 dark:bg-indigo-900/20' : ''
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: c.color }}
                        />
                        <span className="font-medium text-slate-900 dark:text-white">
                          {c.type}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-400">
                      {formatNumber(c.count)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900 dark:text-white">
                      {formatCurrency(c.totalValue)}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-400">
                      {formatCurrency(c.avgGiving)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                        {c.percentage.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Selected Constituency Detail */}
        {selectedConstituency && (
          <div className="mt-4 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-5 text-white shadow-lg">
            <h3 className="font-semibold mb-3">
              {selectedConstituency} Details
            </h3>
            {(() => {
              const c = coloredConstituencies.find(x => x.type === selectedConstituency);
              if (!c) return null;
              return (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <div className="text-indigo-200 text-xs uppercase">Donors</div>
                    <div className="text-xl font-bold">{formatNumber(c.count)}</div>
                  </div>
                  <div>
                    <div className="text-indigo-200 text-xs uppercase">Total Giving</div>
                    <div className="text-xl font-bold">{formatCurrency(c.totalValue)}</div>
                  </div>
                  <div>
                    <div className="text-indigo-200 text-xs uppercase">Average Gift</div>
                    <div className="text-xl font-bold">{formatCurrency(c.avgGiving)}</div>
                  </div>
                  <div>
                    <div className="text-indigo-200 text-xs uppercase">% of Total</div>
                    <div className="text-xl font-bold">{c.percentage.toFixed(1)}%</div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* Regional Breakdown */}
        {regions.length > 0 && (
          <div className="mt-4">
            <button
              onClick={() => setShowRegions(!showRegions)}
              className="w-full flex items-center justify-between p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
              aria-expanded={showRegions}
              aria-label={`${showRegions ? 'Collapse' : 'Expand'} top regions section`}
            >
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-500" />
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Top Regions ({regions.length})
                </span>
              </div>
              {showRegions ? (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {showRegions && (
              <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2">
                {regions.slice(0, 9).map((r, i) => (
                  <div
                    key={i}
                    className="bg-white dark:bg-slate-800 rounded-lg p-3 border border-slate-200 dark:border-slate-700"
                  >
                    <div className="font-medium text-slate-900 dark:text-white">{r.region}</div>
                    <div className="text-sm text-slate-500">{formatNumber(r.count)} donors</div>
                    <div className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(r.totalValue)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      {metadata && (
        <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Source: {metadata.source}</span>
            <span>Analyzed: {metadata.analysisDate}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default ConstituencyDashboardArtifact;
