/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React from 'react';
import { Heart, User, CheckCircle, MessageSquare, Award } from 'lucide-react';

interface CompletedAwardee {
  id: string;
  name: string | null;
  scholarshipName: string | null;
  classYear: string | null;
  hometown: string | null;
  hasImpactStory: boolean;
  hasWhyWestmont: boolean;
  hasCareerAspirations: boolean;
  permissionToShare: boolean;
  impactPreview: string | null;
}

interface CompletedThankYousCardProps {
  title: string;
  subtitle: string;
  awardees: CompletedAwardee[];
  summary: {
    totalCompleted: number;
    withImpactStory: number;
    withPermissionToShare: number;
  };
  metadata?: {
    source: string;
    toolName: string;
    recordCount: number;
  };
}

export function CompletedThankYousCard({
  title,
  subtitle,
  awardees,
  summary,
  metadata,
}: CompletedThankYousCardProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-green-600 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Heart className="w-6 h-6 text-white" />
            <div>
              <h3 className="text-lg font-semibold text-white">{title}</h3>
              <p className="text-sm text-emerald-100">{subtitle}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-white">{summary.totalCompleted}</div>
            <div className="text-xs text-emerald-100">Completed</div>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4 p-4 bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-gray-700">
        <div className="text-center">
          <div className="text-xl font-bold text-emerald-700 dark:text-emerald-400">{summary.totalCompleted}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Total Letters</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold text-blue-700 dark:text-blue-400">{summary.withImpactStory}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">With Stories</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold text-purple-700 dark:text-purple-400">{summary.withPermissionToShare}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Shareable</div>
        </div>
      </div>

      {/* Awardees List */}
      <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-96 overflow-y-auto">
        {awardees.map((awardee) => (
          <div
            key={awardee.id}
            className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900 dark:text-gray-100">
                      {awardee.name || 'Anonymous'}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2">
                      {awardee.classYear && <span>{awardee.classYear}</span>}
                      {awardee.hometown && <span>| {awardee.hometown}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {awardee.permissionToShare && (
                      <span className="text-emerald-500" title="Permission to share">

                      </span>
                    )}
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                  </div>
                </div>

                {/* Scholarship */}
                <div className="flex items-center gap-1 mt-1 text-xs text-gray-600 dark:text-gray-400">
                  <Award className="w-3 h-3" />
                  {awardee.scholarshipName || 'Unknown Scholarship'}
                </div>

                {/* Content badges */}
                <div className="flex items-center gap-2 mt-2">
                  {awardee.hasImpactStory && (
                    <span className="px-2 py-0.5 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded">
                      Impact Story
                    </span>
                  )}
                  {awardee.hasWhyWestmont && (
                    <span className="px-2 py-0.5 text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded">
                      Why Westmont
                    </span>
                  )}
                  {awardee.hasCareerAspirations && (
                    <span className="px-2 py-0.5 text-xs bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded">
                      Career Goals
                    </span>
                  )}
                </div>

                {/* Impact Preview */}
                {awardee.impactPreview && (
                  <div className="mt-2 p-2 bg-gray-50 dark:bg-gray-900/50 rounded text-xs text-gray-600 dark:text-gray-400 italic">
                    <MessageSquare className="w-3 h-3 inline mr-1" />
                    &ldquo;{awardee.impactPreview}&rdquo;
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        {awardees.length === 0 && (
          <div className="p-8 text-center">
            <Heart className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
            <p className="text-gray-500 dark:text-gray-400">No completed thank-you letters</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-6 py-3 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
        
        <div className="flex items-center gap-2">

          
        </div>
      </div>
    </div>
  );
}
