/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';
import { AlertCircle, User, MapPin, DollarSign, GraduationCap } from 'lucide-react';

interface Awardee {
  id: string;
  name: string | null;
  scholarshipName: string | null;
  classYear: string | null;
  hometown: string | null;
  amountAwarded: number;
  currentAward: boolean;
}

interface ScholarshipGroup {
  scholarshipName: string;
  count: number;
  awardees: Array<{ name: string | null; classYear: string | null }>;
}

interface MissingThankYousCardProps {
  title: string;
  subtitle: string;
  awardees: Awardee[];
  byScholarship: ScholarshipGroup[];
  summary: {
    totalMissing: number;
    scholarshipsAffected: number;
  };
  metadata?: {
    source: string;
    toolName: string;
    recordCount: number;
  };
}

export function MissingThankYousCard({
  title,
  subtitle,
  awardees,
  byScholarship,
  summary,
  metadata,
}: MissingThankYousCardProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-600 to-slate-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-white" />
            <div>
              <h3 className="text-lg font-semibold text-white">{title}</h3>
              <p className="text-sm text-slate-300">{subtitle}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-white">{summary.totalMissing}</div>
            <div className="text-xs text-slate-300">Pending Letters</div>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-900/20 border-b border-gray-200 dark:border-gray-700">
        <div className="text-center">
          <div className="text-2xl font-bold text-slate-700 dark:text-slate-300">{summary.totalMissing}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Students Without Letters</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-slate-700 dark:text-slate-300">{summary.scholarshipsAffected}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Scholarships Affected</div>
        </div>
      </div>

      {/* By Scholarship */}
      {byScholarship.length > 0 && (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">By Scholarship</h4>
          <div className="space-y-2">
            {byScholarship.slice(0, 5).map((group, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-900/50 rounded">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                    {group.scholarshipName}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {group.awardees.slice(0, 3).map((a) => a.name || 'Anonymous').join(', ')}
                    {group.awardees.length > 3 && ` +${group.awardees.length - 3} more`}
                  </div>
                </div>
                <div className="ml-3">
                  <span className="inline-flex items-center px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium">
                    {group.count} pending
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Awardees List */}
      <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-80 overflow-y-auto">
        {awardees.slice(0, 15).map((awardee) => (
          <div
            key={awardee.id}
            className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-500 to-slate-600 flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {awardee.name || 'Anonymous'}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                    {awardee.classYear && (
                      <span className="flex items-center gap-1">
                        <GraduationCap className="w-3 h-3" />
                        {awardee.classYear}
                      </span>
                    )}
                    {awardee.hometown && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {awardee.hometown}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-32">
                    {awardee.scholarshipName}
                  </div>
                  <div className="flex items-center gap-1 text-sm font-medium text-gray-900 dark:text-gray-100">
                    <DollarSign className="w-3 h-3" />
                    {awardee.amountAwarded.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
        {awardees.length > 15 && (
          <div className="px-4 py-3 text-center text-sm text-gray-500 dark:text-gray-400">
            + {awardees.length - 15} more students
          </div>
        )}
      </div>
    </div>
  );
}
