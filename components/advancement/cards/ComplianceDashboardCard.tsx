/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React from 'react';
import { AlertTriangle, CheckCircle, Clock, FileText, Users, Percent, ArrowRight } from 'lucide-react';

interface Task {
  id: string;
  type: 'report' | 'thank_you' | 'compliance';
  priority: 'high' | 'medium' | 'low';
  scholarshipName: string | null;
  description: string;
  daysOverdue?: number;
  affectedCount?: number;
}

interface TypeBreakdown {
  type: string;
  total: number;
  healthy: number;
  atRisk: number;
}

interface RecentActivity {
  type: string;
  scholarshipName: string | null;
  date: string;
  description: string;
}

interface ComplianceDashboardCardProps {
  summary: {
    totalScholarships: number;
    complianceRate: number;
    overdueReports: number;
    dueSoon: number;
    missingThankYous: number;
    healthyScholarships: number;
  };
  tasks: Task[];
  byType: TypeBreakdown[];
  recentActivity: RecentActivity[];
  metadata?: {
    source: string;
    toolName: string;
  };
}

export function ComplianceDashboardCard({
  summary,
  tasks,
  byType,
  recentActivity,
  metadata,
}: ComplianceDashboardCardProps) {
  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return <span className="px-1.5 py-0.5 text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded">High</span>;
      case 'medium':
        return <span className="px-1.5 py-0.5 text-xs font-medium bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded">Medium</span>;
      default:
        return <span className="px-1.5 py-0.5 text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded">Low</span>;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-rose-600 to-orange-600 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" /> Compliance Dashboard
            </h3>
            <p className="text-sm text-rose-100 mt-1">Stewardship reporting status overview</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-white">{summary.complianceRate.toFixed(0)}%</div>
            <div className="text-xs text-rose-100">Compliance Rate</div>
          </div>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-4 gap-4 p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-3 text-center">
          <CheckCircle className="w-6 h-6 mx-auto text-emerald-500 mb-1" />
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{summary.healthyScholarships}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Healthy</div>
        </div>
        <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3 text-center">
          <Clock className="w-6 h-6 mx-auto text-amber-500 mb-1" />
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{summary.dueSoon}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Due Soon</div>
        </div>
        <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3 text-center">
          <AlertTriangle className="w-6 h-6 mx-auto text-red-500 mb-1" />
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">{summary.overdueReports}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Overdue</div>
        </div>
        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3 text-center">
          <FileText className="w-6 h-6 mx-auto text-purple-500 mb-1" />
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{summary.missingThankYous}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Missing TY</div>
        </div>
      </div>

      <div className="grid grid-cols-2 divide-x divide-gray-200 dark:divide-gray-700">
        {/* Priority Actions */}
        <div className="p-4">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500" /> Priority Actions
          </h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {tasks.slice(0, 8).map((task) => (
              <div
                key={task.id}
                className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                      {task.scholarshipName || 'Unknown'}
                    </span>
                    {getPriorityBadge(task.priority)}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{task.description}</p>
                </div>
                {task.affectedCount && (
                  <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                    <Users className="w-3 h-3" />
                    {task.affectedCount}
                  </div>
                )}
              </div>
            ))}
            {tasks.length === 0 && (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <CheckCircle className="w-8 h-8 mx-auto mb-2 text-emerald-500" />
                <p className="text-sm">All caught up!</p>
              </div>
            )}
          </div>
        </div>

        {/* By Type Breakdown */}
        <div className="p-4">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
            <Percent className="w-4 h-4" /> Compliance by Type
          </h4>
          <div className="space-y-3">
            {byType.slice(0, 6).map((item, idx) => {
              const complianceRate = item.total > 0 ? (item.healthy / item.total) * 100 : 100;
              return (
                <div key={idx}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-gray-700 dark:text-gray-300 truncate flex-1">{item.type}</span>
                    <span className="text-gray-500 dark:text-gray-400 ml-2">
                      {item.healthy}/{item.total} ({complianceRate.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        complianceRate >= 80
                          ? 'bg-emerald-500'
                          : complianceRate >= 60
                          ? 'bg-amber-500'
                          : 'bg-red-500'
                      }`}
                      style={{ width: `${complianceRate}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recent Activity */}
          <div className="mt-6">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">Recent Activity</h4>
            <div className="space-y-2">
              {recentActivity.slice(0, 3).map((activity, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-gray-700 dark:text-gray-300 truncate flex-1">
                    {activity.scholarshipName}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400">{activity.date}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-3 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div className="text-xs text-gray-500 dark:text-gray-400">
          {summary.totalScholarships} scholarships tracked
        </div>
        <button className="inline-flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400 hover:underline">
          View All Issues <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
