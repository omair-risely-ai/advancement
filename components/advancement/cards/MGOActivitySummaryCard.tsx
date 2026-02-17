/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
import React, { useState } from 'react';
import { Sources, SourcesTrigger, SourcesContent, Source } from '@/components/ai-elements/sources';
import { ChevronDown, ChevronUp, CheckCircle, AlertCircle, Phone, Mail, Users, Target } from 'lucide-react';

interface MGOSummary {
  name: string;
  totalReports: number;
  targetProgress: number;
  meetsTarget: boolean;
  inPersonVisits: number;
  phoneCalls: number;
  emails: number;
  solicitations: number;
  stewardship: number;
  cultivation: number;
  discovery: number;
  recentReports: Array<{
    name: string;
    date: string;
    type: string;
    purpose: string;
    summary: string;
  }>;
}

interface MGOActivitySummaryCardProps {
  period: string;
  teamSummary: {
    totalReports: number;
    totalVisits: number;
    totalSolicitations: number;
    mgoCount: number;
    mgosMeetingTarget: number;
    targetPerMGO: number;
  };
  mgoSummaries: MGOSummary[];
  reasoning?: string;
}

export function MGOActivitySummaryCard({
  period,
  teamSummary,
  mgoSummaries,
}: MGOActivitySummaryCardProps) {
  const [expandedMGO, setExpandedMGO] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(10);

  const displayedMGOs = mgoSummaries.slice(0, visibleCount);
  const hasMore = visibleCount < mgoSummaries.length;
  const remainingCount = mgoSummaries.length - visibleCount;
  const targetPercentage = teamSummary.mgoCount > 0
    ? Math.round((teamSummary.mgosMeetingTarget / teamSummary.mgoCount) * 100)
    : 0;

  const getProgressColor = (progress: number) => {
    if (progress >= 100) return 'bg-green-500';
    if (progress >= 75) return 'bg-blue-500';
    if (progress >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              MGO Activity Summary
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {period} - {teamSummary.mgoCount} gift officers tracked
            </p>
          </div>
          <div className="flex items-center gap-2">
            {teamSummary.mgosMeetingTarget === teamSummary.mgoCount ? (
              <span className="flex items-center gap-1 text-xs font-medium text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded-full">
                <CheckCircle className="w-3 h-3" />
                All on target
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30 px-2 py-1 rounded-full">
                <AlertCircle className="w-3 h-3" />
                {teamSummary.mgoCount - teamSummary.mgosMeetingTarget} below target
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Team Summary Stats */}
      <div className="p-4 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 uppercase mb-1">
              <Target className="w-3 h-3" />
              Total Reports
            </div>
            <div className="text-lg font-bold text-gray-900 dark:text-gray-100">
              {teamSummary.totalReports.toLocaleString()}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 uppercase mb-1">
              <Users className="w-3 h-3" />
              In-Person Visits
            </div>
            <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
              {teamSummary.totalVisits.toLocaleString()}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-600 dark:text-gray-400 uppercase mb-1">
              Solicitations
            </div>
            <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
              {teamSummary.totalSolicitations.toLocaleString()}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-600 dark:text-gray-400 uppercase mb-1">
              Meeting Target
            </div>
            <div className="text-lg font-bold text-green-600 dark:text-green-400">
              {teamSummary.mgosMeetingTarget}/{teamSummary.mgoCount}
              <span className="text-sm font-normal text-gray-500 ml-1">({targetPercentage}%)</span>
            </div>
          </div>
        </div>
      </div>

      {/* MGO Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                Gift Officer
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                Reports
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                Progress
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                <span className="flex items-center gap-1"><Users className="w-3 h-3" /> Visits</span>
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> Calls</span>
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> Emails</span>
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {displayedMGOs.map((mgo) => (
              <React.Fragment key={mgo.name}>
                <tr
                  className="hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer"
                  onClick={() => setExpandedMGO(expandedMGO === mgo.name ? null : mgo.name)}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {expandedMGO === mgo.name ? (
                        <ChevronUp className="w-4 h-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      )}
                      <span className="font-medium text-gray-900 dark:text-gray-100">
                        {mgo.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {mgo.totalReports}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400">
                      /{teamSummary.targetPerMGO}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${getProgressColor(mgo.targetProgress)}`}
                          style={{ width: `${Math.min(mgo.targetProgress, 100)}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400">
                        {Math.round(mgo.targetProgress)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                    {mgo.inPersonVisits}
                  </td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                    {mgo.phoneCalls}
                  </td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                    {mgo.emails}
                  </td>
                  <td className="px-4 py-3">
                    {mgo.meetsTarget ? (
                      <span className="flex items-center gap-1 text-xs font-medium text-green-600 dark:text-green-400">
                        <CheckCircle className="w-3 h-3" />
                        On Target
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                        <AlertCircle className="w-3 h-3" />
                        Below
                      </span>
                    )}
                  </td>
                </tr>
                {/* Expanded Details */}
                {expandedMGO === mgo.name && (
                  <tr className="bg-gray-50 dark:bg-gray-900/30">
                    <td colSpan={7} className="px-4 py-3">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                        <div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 uppercase">Discovery</div>
                          <div className="font-medium text-gray-900 dark:text-gray-100">{mgo.discovery}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 uppercase">Cultivation</div>
                          <div className="font-medium text-gray-900 dark:text-gray-100">{mgo.cultivation}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 uppercase">Solicitations</div>
                          <div className="font-medium text-gray-900 dark:text-gray-100">{mgo.solicitations}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 uppercase">Stewardship</div>
                          <div className="font-medium text-gray-900 dark:text-gray-100">{mgo.stewardship}</div>
                        </div>
                      </div>
                      {mgo.recentReports.length > 0 && (
                        <div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 uppercase mb-2">Recent Reports</div>
                          <div className="space-y-1">
                            {mgo.recentReports.slice(0, 3).map((report, idx) => (
                              <div key={idx} className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                <span className="text-gray-400 dark:text-gray-500 whitespace-nowrap">{report.date}</span>
                                <span className="text-xs px-1.5 py-0.5 rounded bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
                                  {report.type}
                                </span>
                                <span className="truncate">{report.summary}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Show More */}
      {hasMore && (
        <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setVisibleCount(prev => Math.min(prev + 10, mgoSummaries.length))}
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            Show more ({Math.min(10, remainingCount)} of {remainingCount} remaining)
          </button>
        </div>
      )}

      {/* Footer */}
      <div className="bg-gray-50 dark:bg-gray-900/50 px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Target: {teamSummary.targetPerMGO} contact reports per MGO per month
        </div>
      </div>

      {/* Sources */}
      <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <Sources>
          <SourcesTrigger count={2} />
          <SourcesContent>
            <Source href="#" title="Salesforce - Contact Reports" />
            <Source href="#" title="Salesforce - Staff Activity Data" />
          </SourcesContent>
        </Sources>
      </div>
    </div>
  );
}
