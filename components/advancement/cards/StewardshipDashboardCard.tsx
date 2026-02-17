/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React from 'react';
import { CheckCircle, AlertTriangle, Clock, Users, BookOpen, TrendingUp, FileText } from 'lucide-react';

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

interface Task {
  id: string;
  type: 'report' | 'thank_you' | 'compliance';
  priority: 'high' | 'medium' | 'low';
  scholarshipName: string | null;
  description: string;
  daysOverdue?: number;
  affectedCount?: number;
}

interface StewardshipDashboardCardProps {
  summary: {
    totalScholarships: number;
    totalAwardees: number;
    currentAwardees: number;
    complianceRate: number;
  };
  statusBreakdown: {
    healthy: number;
    dueSoon: number;
    overdue: number;
  };
  thankYouStatus: {
    completed: number;
    pending: number;
    completionRate: number;
  };
  tasks: Task[];
  byType: Array<{ type: string; count: number }>;
  recentActivity: Array<{
    type: string;
    scholarshipName: string | null;
    date: string;
    description: string;
  }>;
  byClassYear: Array<{ classYear: string; count: number }>;
  metadata?: {
    source: string;
    toolName: string;
    generatedAt: string;
  };
}

export function StewardshipDashboardCard({
  summary,
  statusBreakdown,
  thankYouStatus,
  tasks,
  byType,
  recentActivity,
  byClassYear,
  metadata,
}: StewardshipDashboardCardProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800';
      case 'medium':
        return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      default:
        return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700';
    }
  };

  const getTaskIcon = (type: string) => {
    switch (type) {
      case 'report':
        return <FileText className="w-4 h-4" />;
      case 'thank_you':
        return <BookOpen className="w-4 h-4" />;
      default:
        return <AlertTriangle className="w-4 h-4" />;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">Stewardship Dashboard</h3>
            <p className="text-sm text-indigo-100 mt-1">Overview of scholarship stewardship status</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-white">{summary.complianceRate.toFixed(0)}%</div>
            <div className="text-xs text-indigo-100">Compliance Rate</div>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-4 gap-4 p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="text-center p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
          <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{summary.totalScholarships}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Total Scholarships</div>
        </div>
        <div className="text-center p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{statusBreakdown.healthy}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Healthy</div>
        </div>
        <div className="text-center p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{statusBreakdown.dueSoon}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Due Soon</div>
        </div>
        <div className="text-center p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">{statusBreakdown.overdue}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Overdue</div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-2 divide-x divide-gray-200 dark:divide-gray-700">
        {/* Left Column - Thank You Status & Tasks */}
        <div>
          {/* Thank You Progress */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> Thank-You Letters
            </h4>
            <div className="flex items-center gap-4 mb-2">
              <div className="flex-1">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600 dark:text-gray-400">Completion Rate</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {thankYouStatus.completionRate.toFixed(0)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-teal-500 h-2 rounded-full transition-all"
                    style={{ width: `${Math.min(thankYouStatus.completionRate, 100)}%` }}
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                <span className="text-gray-600 dark:text-gray-400">Completed:</span>
                <span className="font-medium text-gray-900 dark:text-gray-100">{thankYouStatus.completed}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                <span className="text-gray-600 dark:text-gray-400">Pending:</span>
                <span className="font-medium text-gray-900 dark:text-gray-100">{thankYouStatus.pending}</span>
              </div>
            </div>
          </div>

          {/* Priority Tasks */}
          <div className="p-4">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Priority Tasks
            </h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {tasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className={`p-2 rounded border ${getPriorityColor(task.priority)}`}
                >
                  <div className="flex items-start gap-2">
                    {getTaskIcon(task.type)}
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium truncate" title={task.scholarshipName || ''}>{task.scholarshipName}</div>
                      <div className="text-xs opacity-80">{task.description}</div>
                    </div>
                    {task.affectedCount && (
                      <span className="text-xs font-medium bg-white/50 dark:bg-black/20 px-1.5 py-0.5 rounded">
                        {task.affectedCount}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {tasks.length === 0 && (
                <div className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                  No priority tasks
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - By Type & Recent Activity */}
        <div>
          {/* By Scholarship Type */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> By Type
            </h4>
            <div className="space-y-2">
              {byType.slice(0, 5).map((item, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <span className="text-xs text-gray-600 dark:text-gray-400 truncate flex-1">
                    {item.type}
                  </span>
                  <span className="text-xs font-medium text-gray-900 dark:text-gray-100 ml-2">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* By Class Year */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
              <Users className="w-4 h-4" /> Awardees by Class Year
            </h4>
            <div className="flex flex-wrap gap-2">
              {byClassYear.slice(0, 5).map((item, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center px-2 py-1 rounded bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs"
                >
                  {item.classYear}: {item.count}
                </span>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="p-4">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">Recent Activity</h4>
            <div className="space-y-2">
              {recentActivity.slice(0, 3).map((activity, idx) => (
                <div key={idx} className="text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-gray-900 dark:text-gray-100 truncate min-w-0 flex-1" title={activity.scholarshipName || ''}>
                      {activity.scholarshipName}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400 shrink-0 text-right">{formatDate(activity.date)}</span>
                  </div>
                  <div className="text-gray-500 dark:text-gray-400">{activity.description}</div>
                </div>
              ))}
              {recentActivity.length === 0 && (
                <div className="text-sm text-gray-500 dark:text-gray-400 text-center py-2">
                  No recent activity
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-3 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Generated: {metadata?.generatedAt ? new Date(metadata.generatedAt).toLocaleString() : 'Now'}
        </div>
        <div className="flex items-center gap-2">
          <button className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline">
            View All Tasks
          </button>
          <span className="text-gray-300 dark:text-gray-600">|</span>
          <button className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline">
            Export Report
          </button>
        </div>
      </div>
    </div>
  );
}
