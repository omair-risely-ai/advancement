/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React from 'react';
import { GraduationCap, Award, DollarSign, CheckCircle, Clock, MapPin } from 'lucide-react';

interface Scholarship {
  scholarshipName: string | null;
  scholarshipType: string | null;
  endowed: boolean;
  classYear: string | null;
  hometown: string | null;
  amountAwarded: number;
  thankYouStatus: 'completed' | 'pending';
  currentAward: boolean;
}

interface StudentScholarshipsCardProps {
  studentName: string;
  scholarships: Scholarship[];
  totalAwarded: number;
  metadata?: {
    source: string;
    toolName: string;
    recordCount: number;
  };
}

export function StudentScholarshipsCard({
  studentName,
  scholarships,
  totalAwarded,
  metadata,
}: StudentScholarshipsCardProps) {
  const currentScholarships = scholarships.filter(s => s.currentAward);
  const pastScholarships = scholarships.filter(s => !s.currentAward);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-cyan-600 to-blue-600 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">{studentName}</h3>
              <p className="text-sm text-cyan-100">Scholarship Awards</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-white">${totalAwarded.toLocaleString()}</div>
            <div className="text-xs text-cyan-100">Total Awarded</div>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
        <div className="text-center">
          <div className="text-xl font-bold text-gray-900 dark:text-gray-100">{scholarships.length}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Total Awards</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{currentScholarships.length}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Current</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold text-gray-600 dark:text-gray-400">{pastScholarships.length}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Past</div>
        </div>
      </div>

      {/* Current Scholarships */}
      {currentScholarships.length > 0 && (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h4 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mb-3 flex items-center gap-2">
            <Award className="w-4 h-4" /> Current Awards
          </h4>
          <div className="space-y-3">
            {currentScholarships.map((scholarship, idx) => (
              <div
                key={idx}
                className="p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-medium text-gray-900 dark:text-gray-100">
                      {scholarship.scholarshipName || 'Unknown Scholarship'}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {scholarship.scholarshipType && (
                        <span>{scholarship.scholarshipType}</span>
                      )}
                      {scholarship.endowed && (
                        <span className="px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded">
                          Endowed
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <DollarSign className="w-4 h-4" />
                      {scholarship.amountAwarded.toLocaleString()}
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      {scholarship.thankYouStatus === 'completed' ? (
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Thank-You Sent
                        </span>
                      ) : (
                        <span className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> TY Pending
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {(scholarship.classYear || scholarship.hometown) && (
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-600 dark:text-gray-400">
                    {scholarship.classYear && <span>{scholarship.classYear}</span>}
                    {scholarship.hometown && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {scholarship.hometown}
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Past Scholarships */}
      {pastScholarships.length > 0 && (
        <div className="p-4">
          <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3 flex items-center gap-2">
            <Award className="w-4 h-4" /> Past Awards
          </h4>
          <div className="space-y-2">
            {pastScholarships.map((scholarship, idx) => (
              <div
                key={idx}
                className="p-2 bg-gray-50 dark:bg-gray-900/50 rounded flex items-center justify-between"
              >
                <div>
                  <div className="text-sm text-gray-700 dark:text-gray-300">
                    {scholarship.scholarshipName || 'Unknown Scholarship'}
                  </div>
                  {scholarship.classYear && (
                    <div className="text-xs text-gray-500 dark:text-gray-400">{scholarship.classYear}</div>
                  )}
                </div>
                <div className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  ${scholarship.amountAwarded.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {scholarships.length === 0 && (
        <div className="p-8 text-center">
          <GraduationCap className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
          <p className="text-gray-500 dark:text-gray-400">No scholarship records found</p>
        </div>
      )}

      {/* Footer */}
      <div className="px-6 py-3 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Source: {metadata?.source || 'stewardship_awardees'}
        </div>
        <button className="text-xs text-cyan-600 dark:text-cyan-400 hover:underline">
          View All Details
        </button>
      </div>
    </div>
  );
}
