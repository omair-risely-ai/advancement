'use client';

import React from 'react';

interface TrendDataPoint {
  label: string;
  value: number;
  change?: number;
  changePercent?: number;
}

export interface TrendAnalysisCardProps {
  title: string;
  subtitle?: string;
  data: TrendDataPoint[];
  primaryMetric?: {
    label: string;
    value: string | number;
    trend: 'up' | 'down' | 'neutral';
    trendValue?: string;
  };
  reasoning?: string;
  metadata?: {
    source: string;
    fields: string[];
    recordCount: number;
    lastSynced?: string;
    toolName?: string;
  };
}

const TrendAnalysisCard: React.FC<TrendAnalysisCardProps> = ({
  title,
  subtitle,
  data,
  primaryMetric,
  reasoning,
  metadata
}) => {
  const getChangeColor = (change?: number) => {
    if (!change) return 'text-gray-600 dark:text-gray-400';
    return change >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
  };

  const getChangeIcon = (change?: number) => {
    if (!change) return '→';
    return change >= 0 ? '↑' : '↓';
  };

  const getTrendIcon = (trend: 'up' | 'down' | 'neutral') => {
    switch (trend) {
      case 'up':
        return '↑';
      case 'down':
        return '↓';
      case 'neutral':
        return '→';
    }
  };

  const getTrendColor = (trend: 'up' | 'down' | 'neutral') => {
    switch (trend) {
      case 'up':
        return 'text-green-600 dark:text-green-400';
      case 'down':
        return 'text-red-600 dark:text-red-400';
      case 'neutral':
        return 'text-gray-600 dark:text-gray-400';
    }
  };

  const maxValue = Math.max(...data.map(d => d.value));

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4">
      <div className="border-b border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
            {subtitle && <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{subtitle}</p>}
          </div>
        </div>
      </div>

      {primaryMetric && (
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                {primaryMetric.label}
              </div>
              <div className="text-4xl font-bold text-gray-900 dark:text-gray-100">
                {primaryMetric.value}
              </div>
              {primaryMetric.trendValue && (
                <div className={"text-sm font-medium mt-1 " + getTrendColor(primaryMetric.trend)}>
                  {primaryMetric.trendValue}
                </div>
              )}
            </div>
            <div className={"text-6xl font-bold " + getTrendColor(primaryMetric.trend)}>
              {getTrendIcon(primaryMetric.trend)}
            </div>
          </div>
        </div>
      )}

      <div className="p-6 space-y-4 border-b border-gray-200 dark:border-gray-700">
        {data.map((item, idx) => (
          <div key={idx} className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-gray-700 dark:text-gray-300">{item.label}</span>
              <div className="flex items-center gap-3">
                <span className="font-bold text-gray-900 dark:text-gray-100">
                  {typeof item.value === 'number'
                    ? item.value.toLocaleString()
                    : item.value}
                </span>
                {item.changePercent !== undefined && (
                  <span className={"text-xs font-semibold flex items-center gap-1 " + getChangeColor(item.change)}>
                    <span>{getChangeIcon(item.change)}</span>
                    <span>{Math.abs(item.changePercent)}%</span>
                  </span>
                )}
              </div>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-indigo-600 to-purple-600 h-2 rounded-full transition-all duration-300"
                style={{ width: ((item.value / maxValue) * 100) + '%' }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
          <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">👍</span>
        </button>
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
          <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">👎</span>
        </button>
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
          <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">📋</span>
        </button>
      </div>
    </div>
  );
};

export default TrendAnalysisCard;
