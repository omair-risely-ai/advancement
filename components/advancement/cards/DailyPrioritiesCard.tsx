/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React, { useState } from 'react';
import { Sources, SourcesTrigger, SourcesContent, Source } from '@/components/ai-elements/sources';
import {
  Clock,
  DollarSign,
  ListTodo,
  ChevronDown,
  ChevronUp,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface TaskItem {
  id: string;
  priority: 'high' | 'medium' | 'low';
  donorId: string;
  donorName: string;
  reason: string;
  amount?: number;
  daysOverdue?: number;
  lastGiftDate?: string;
  // Contact info for expandable detail
  email?: string;
  phone?: string;
  address?: string;
}

interface DailyPrioritiesCardProps {
  date: string;
  summary: {
    totalTasks: number;
    highPriority: number;
    totalRevenue: number;
  };
  tasks: TaskItem[];
  metadata?: {
    source: string;
    toolName: string;
    generatedAt: string;
  };
}

export function DailyPrioritiesCard({
  date,
  summary,
  tasks,
  metadata,
}: DailyPrioritiesCardProps) {
  const [expandedTask, setExpandedTask] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(10);

  const toggleTask = (taskId: string) => {
    setExpandedTask(prev => prev === taskId ? null : taskId);
  };

  const showMore = () => {
    setVisibleCount(prev => Math.min(prev + 10, 100));
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'border-l-red-500';
      case 'medium':
        return 'border-l-amber-500';
      default:
        return 'border-l-blue-500';
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300';
      case 'medium':
        return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300';
      default:
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <ListTodo className="w-5 h-5" />
              Today&apos;s Priorities
            </h3>
            <p className="text-sm text-indigo-100 mt-1">{date}</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-white">{summary.totalTasks}</div>
            <div className="text-xs text-indigo-100">donors to follow up</div>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4 p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="text-center p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">{summary.highPriority}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">High Priority</div>
        </div>
        <div className="text-center p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
            {formatCurrency(summary.totalRevenue)}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">At Risk</div>
        </div>
      </div>

      {/* Task List */}
      <div className="divide-y divide-gray-100 dark:divide-gray-700">
        {tasks.slice(0, visibleCount).map((task) => {
          const isExpanded = expandedTask === task.id;

          return (
            <div key={task.id} className="bg-white dark:bg-gray-800">
              {/* Task Row - Clickable */}
              <button
                onClick={() => toggleTask(task.id)}
                className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors text-left border-l-4 ${getPriorityColor(task.priority)}`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      {task.donorName}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getPriorityBadge(task.priority)}`}>
                      {task.priority}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5 truncate">
                    {task.reason}
                  </p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {task.amount && (
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-3 h-3" />
                        {formatCurrency(task.amount)}
                      </span>
                    )}
                    {task.daysOverdue && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {task.daysOverdue}d overdue
                      </span>
                    )}
                  </div>
                </div>
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                )}
              </button>

              {/* Expanded Contact Info */}
              {isExpanded && (
                <div className="px-4 pb-3 pt-1 bg-gray-50 dark:bg-gray-900/30 border-l-4 border-l-transparent">
                  <div className="ml-0 space-y-2 text-sm">
                    {task.email && (
                      <a
                        href={`mailto:${task.email}`}
                        className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        <Mail className="w-4 h-4" />
                        {task.email}
                      </a>
                    )}
                    {task.phone && (
                      <a
                        href={`tel:${task.phone}`}
                        className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        <Phone className="w-4 h-4" />
                        {task.phone}
                      </a>
                    )}
                    {task.address && (
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <MapPin className="w-4 h-4" />
                        {task.address}
                      </div>
                    )}
                    {!task.email && !task.phone && !task.address && (
                      <div className="text-gray-500 dark:text-gray-400 italic">
                        No contact information available
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {tasks.length > visibleCount && visibleCount < 100 && (
          <button
            onClick={showMore}
            className="w-full py-3 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
          >
            Show {Math.min(10, tasks.length - visibleCount)} more ({visibleCount} of {Math.min(tasks.length, 100)})
          </button>
        )}
        {tasks.length === 0 && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            No action items for today
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-6 py-3 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Generated: {metadata?.generatedAt ? new Date(metadata.generatedAt).toLocaleString() : 'Now'}
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            High
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            Medium
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            Low
          </span>
        </div>
      </div>

      {/* Sources */}
      <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <Sources>
          <SourcesTrigger count={2} />
          <SourcesContent>
            <Source href="#" title="Salesforce - Pledges & Commitments" />
            <Source href="#" title="Salesforce - Donor Records" />
          </SourcesContent>
        </Sources>
      </div>
    </div>
  );
}
