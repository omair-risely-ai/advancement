'use client';

import React from 'react';

interface MetricCardData {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  priority?: 'high' | 'medium' | 'low';
  icon?: string;
}

export interface AdvancementRundownCardProps {
  metrics: MetricCardData[];
  title?: string;
  subtitle?: string;
}

const AdvancementRundownCard: React.FC<AdvancementRundownCardProps> = ({
  metrics,
  title = "Advancement Rundown",
  subtitle = "Your daily briefing for revenue assurance and donor engagement"
}) => {
  const getPriorityColor = (priority?: 'high' | 'medium' | 'low') => {
    switch (priority) {
      case 'high':
        return 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20';
      case 'medium':
        return 'border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/20';
      case 'low':
        return 'border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20';
      default:
        return 'border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-900/20';
    }
  };

  const getTrendIcon = (trend?: 'up' | 'down' | 'neutral') => {
    switch (trend) {
      case 'up':
        return '📈';
      case 'down':
        return '📉';
      case 'neutral':
        return '➡️';
      default:
        return '';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">📊 {title}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{subtitle}</p>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {metrics.map((metric, idx) => (
            <div
              key={idx}
              className={`rounded-lg border-2 p-4 transition-all hover:shadow-lg hover:scale-105 ${getPriorityColor(metric.priority)}`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="text-2xl">{metric.icon || '📌'}</div>
                {metric.trend && (
                  <span className="text-sm">{getTrendIcon(metric.trend)}</span>
                )}
              </div>

              <div className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                {metric.value}
              </div>

              <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                {metric.title}
              </div>

              {metric.subtitle && (
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  {metric.subtitle}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Footer - Quick Actions */}
      <div className="bg-gray-50 dark:bg-gray-900/50 px-6 py-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700 dark:text-gray-300">
            <strong className="text-gray-900 dark:text-gray-100">Quick Actions:</strong>
          </div>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-xs font-medium rounded hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
              View All Pledges
            </button>
            <button className="px-3 py-1.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-xs font-medium rounded hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
              Pipeline Analysis
            </button>
            <button className="px-3 py-1.5 bg-purple-600 text-white text-xs font-bold rounded hover:bg-purple-700 transition-all">
              Generate Report
            </button>
          </div>
        </div>
      </div>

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

export default AdvancementRundownCard;
