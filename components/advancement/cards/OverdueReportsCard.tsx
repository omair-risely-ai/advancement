/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React from 'react';
import { AlertTriangle, Clock, Users, FileText, Calendar, ArrowRight } from 'lucide-react';

interface OverdueItem {
  scholarshipId: string;
  scholarshipName: string | null;
  scholarshipType: string | null;
  status: 'overdue' | 'first_report';
  lastReportDate: string;
  daysSinceReport: number | null;
  awardeeCount: number;
  missingThankYouCount: number;
}

interface OverdueReportsCardProps {
  title: string;
  subtitle: string;
  items: OverdueItem[];
  summary: {
    totalOverdue: number;
    neverReported: number;
    totalAwardeesAffected: number;
  };
  metadata?: {
    source: string;
    toolName: string;
    recordCount: number;
  };
}

export function OverdueReportsCard({
  title,
  subtitle,
  items,
  summary,
  metadata,
}: OverdueReportsCardProps) {
  const getSeverity = (daysSince: number | null) => {
    if (daysSince === null) return 'high';
    if (daysSince > 500) return 'high';
    if (daysSince > 400) return 'medium';
    return 'low';
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-100 dark:bg-red-900/30 border-red-200 dark:border-red-800';
      case 'medium':
        return 'bg-amber-100 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800';
      default:
        return 'bg-yellow-100 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-rose-600 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-white" />
            <div>
              <h3 className="text-lg font-semibold text-white">{title}</h3>
              <p className="text-sm text-red-100">{subtitle}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-white">{summary.totalOverdue}</div>
            <div className="text-xs text-red-100">Overdue Reports</div>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4 p-4 bg-red-50 dark:bg-red-900/20 border-b border-gray-200 dark:border-gray-700">
        <div className="text-center">
          <div className="text-xl font-bold text-red-700 dark:text-red-400">{summary.totalOverdue}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Need Reports</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold text-orange-700 dark:text-orange-400">{summary.neverReported}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Never Reported</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold text-purple-700 dark:text-purple-400">{summary.totalAwardeesAffected}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Students Affected</div>
        </div>
      </div>

      {/* Items List */}
      <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-96 overflow-y-auto">
        {items.map((item) => {
          const severity = getSeverity(item.daysSinceReport);
          return (
            <div
              key={item.scholarshipId}
              className={`p-4 border-l-4 ${getSeverityColor(severity)} hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium text-gray-900 dark:text-gray-100 truncate">
                      {item.scholarshipName || 'Unknown Scholarship'}
                    </h4>
                    {item.status === 'first_report' && (
                      <span className="px-1.5 py-0.5 text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded">
                        First Report
                      </span>
                    )}
                  </div>
                  {item.scholarshipType && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.scholarshipType}</p>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-xs">
                    <span className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                      <Calendar className="w-3 h-3" />
                      {item.lastReportDate}
                    </span>
                    {item.daysSinceReport && (
                      <span className="flex items-center gap-1 text-red-600 dark:text-red-400 font-medium">
                        <Clock className="w-3 h-3" />
                        {item.daysSinceReport} days overdue
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4 ml-4">
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-gray-900 dark:text-gray-100">
                      <Users className="w-4 h-4 text-gray-400" />
                      <span className="font-medium">{item.awardeeCount}</span>
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Awardees</div>
                  </div>
                  {item.missingThankYouCount > 0 && (
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                        <FileText className="w-4 h-4" />
                        <span className="font-medium">{item.missingThankYouCount}</span>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Missing TY</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-6 py-3 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div className="text-xs text-gray-500 dark:text-gray-400">
          {metadata?.recordCount || items.length} scholarships need attention
        </div>
        <button className="inline-flex items-center gap-1 text-xs text-red-600 dark:text-red-400 hover:underline">
          Create Report Schedule <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
