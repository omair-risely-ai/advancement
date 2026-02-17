/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React from 'react';
import { CheckCircle, Clock, User, MapPin, DollarSign, BookOpen } from 'lucide-react';

interface Awardee {
  id: string;
  name: string;
  classYear: string;
  hometown: string;
  amountAwarded: number;
  thankYouStatus: 'completed' | 'pending' | 'not_required';
  hasStory: boolean;
}

interface ScholarshipAwardeesCardProps {
  scholarshipName: string;
  scholarshipType: string | null;
  endowed: boolean;
  aboveAward: boolean;
  currentMarketValue: number;
  lastReportDate: string | null;
  awardCriteria: string | null;
  awardees: Awardee[];
  summary: {
    total: number;
    withThankYou: number;
    pendingThankYou: number;
    totalAwarded: number;
  };
  metadata?: {
    source: string;
    toolName: string;
    recordCount: number;
  };
}

export function ScholarshipAwardeesCard({
  scholarshipName,
  scholarshipType,
  endowed,
  aboveAward,
  currentMarketValue,
  lastReportDate,
  awardCriteria,
  awardees,
  summary,
  metadata,
}: ScholarshipAwardeesCardProps) {
  const thankYouRate = summary.total > 0 ? (summary.withThankYou / summary.total) * 100 : 0;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">{scholarshipName}</h3>
            <div className="flex items-center gap-3 mt-2">
              {scholarshipType && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-white/20 text-white">
                  {scholarshipType}
                </span>
              )}
              {endowed && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-400/30 text-amber-100">
                  Endowed
                </span>
              )}
              {aboveAward && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-400/30 text-purple-100">
                  Above Award
                </span>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-white">{summary.total}</div>
            <div className="text-xs text-emerald-100">Current Awardees</div>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
        <div className="text-center">
          <div className="text-xl font-bold text-gray-900 dark:text-gray-100">
            ${summary.totalAwarded.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Total Awarded</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
            {summary.withThankYou}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Thank-Yous</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold text-amber-600 dark:text-amber-400">
            {summary.pendingThankYou}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Pending</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold text-gray-900 dark:text-gray-100">
            {thankYouRate.toFixed(0)}%
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Completion</div>
        </div>
      </div>

      {/* Fund Details */}
      {(currentMarketValue > 0 || lastReportDate) && (
        <div className="px-6 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center gap-6 text-sm">
          {currentMarketValue > 0 && (
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600 dark:text-gray-400">Market Value:</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">
                ${currentMarketValue.toLocaleString()}
              </span>
            </div>
          )}
          {lastReportDate && (
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600 dark:text-gray-400">Last Report:</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">{lastReportDate}</span>
            </div>
          )}
        </div>
      )}

      {/* Award Criteria */}
      {awardCriteria && (
        <div className="px-6 py-3 border-b border-gray-200 dark:border-gray-700 bg-blue-50 dark:bg-blue-900/20">
          <div className="text-xs font-medium text-blue-800 dark:text-blue-300 mb-1">Award Criteria</div>
          <p className="text-sm text-blue-700 dark:text-blue-200 line-clamp-2">{awardCriteria}</p>
        </div>
      )}

      {/* Awardees List - sorted by class year (most recent first) */}
      <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-96 overflow-y-auto">
        {[...awardees].sort((a, b) => {
          // Extract year numbers for proper sorting (e.g., "'25" -> 25, "2025" -> 2025)
          const yearA = parseInt(a.classYear?.replace(/\D/g, '') || '0');
          const yearB = parseInt(b.classYear?.replace(/\D/g, '') || '0');
          return yearB - yearA; // Descending (most recent first)
        }).map((awardee) => (
          <div
            key={awardee.id}
            className="px-6 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      {awardee.name || 'Anonymous'}
                    </span>
                    {awardee.hasStory && (
                      <span className="text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-1.5 py-0.5 rounded">
                        Has Story
                      </span>
                    )}
                  </div>
                  {awardee.hometown && (
                    <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                      <MapPin className="w-3 h-3" />
                      {awardee.hometown}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="font-semibold text-gray-900 dark:text-gray-100">
                    {awardee.classYear || '—'}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Class Year</div>
                </div>
                <div className="flex items-center">
                  {awardee.thankYouStatus === 'completed' ? (
                    <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                      <CheckCircle className="w-5 h-5" />
                    </span>
                  ) : awardee.thankYouStatus === 'pending' ? (
                    <span className="flex items-center gap-1 text-amber-500 dark:text-amber-400">
                      <Clock className="w-5 h-5" />
                    </span>
                  ) : (
                    <span className="w-5 h-5" />
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
