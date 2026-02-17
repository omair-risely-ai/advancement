/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Sources, SourcesTrigger, SourcesContent, Source } from '@/components/ai-elements/sources';

interface MajorGiftPipelineCardProps {
  prospects: Array<{
    prospect: {
      id: string;
      stage: string;
      askAmount: number;
      probability: number;
      designation: string;
      expectedCloseDate?: Date;
      nextStepDescription: string;
      priority: 'HIGH' | 'MEDIUM' | 'LOW';
    };
    donor?: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
      tier: string;
      lifetimeGiving: number;
    };
  }>;
  pipelineValue: number;
  stageBreakdown: {
    IDENTIFICATION: number;
    CULTIVATION: number;
    SOLICITATION: number;
    STEWARDSHIP: number;
  };
  highPriorityCount: number;
  reasoning: string;
  count: number;
}

export function MajorGiftPipelineCard({
  prospects,
  pipelineValue,
  stageBreakdown,
  highPriorityCount,
  reasoning,
  count
}: MajorGiftPipelineCardProps) {
  const getPriorityColor = (priority: string) => {
    if (priority === 'HIGH') return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    if (priority === 'MEDIUM') return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
  };

  const getStageColor = (stage: string) => {
    if (stage === 'SOLICITATION') return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
    if (stage === 'CULTIVATION') return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
    if (stage === 'STEWARDSHIP') return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">🎯 Major Gift Pipeline Analysis</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {count} prospect{count !== 1 ? 's' : ''} with ${Math.round(pipelineValue).toLocaleString()} weighted value
            </p>
          </div>
        </div>
      </div>

      {/* Stage Breakdown */}
      <div className="p-4 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Pipeline by Stage (Weighted)</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-600 dark:text-gray-400 uppercase mb-1">Solicitation</div>
            <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
              ${Math.round(stageBreakdown.SOLICITATION).toLocaleString()}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-600 dark:text-gray-400 uppercase mb-1">Cultivation</div>
            <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
              ${Math.round(stageBreakdown.CULTIVATION).toLocaleString()}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-600 dark:text-gray-400 uppercase mb-1">Identification</div>
            <div className="text-lg font-bold text-gray-600 dark:text-gray-400">
              ${Math.round(stageBreakdown.IDENTIFICATION).toLocaleString()}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-600 dark:text-gray-400 uppercase mb-1">Stewardship</div>
            <div className="text-lg font-bold text-green-600 dark:text-green-400">
              ${Math.round(stageBreakdown.STEWARDSHIP).toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Donor</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Ask Amount</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Stage</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Probability</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Priority</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Next Step</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {prospects.map((item, idx) => {
              const { prospect, donor } = item;
              return (
                <tr key={prospect.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900 dark:text-gray-100 break-words max-w-[250px]">
                      {donor?.firstName} {donor?.lastName}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      ${donor?.lifetimeGiving.toLocaleString()} lifetime
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-indigo-600 dark:text-indigo-400">
                      ${prospect.askAmount.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 break-words max-w-[250px]">
                      {prospect.designation.replace(/^\*+/, '').trim()}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStageColor(prospect.stage)}`}>
                      {prospect.stage}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{prospect.probability}%</div>
                      <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-indigo-600 dark:bg-indigo-500 h-2 rounded-full"
                          style={{ width: `${prospect.probability}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      ${Math.round((prospect.askAmount * prospect.probability) / 100).toLocaleString()} weighted
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(prospect.priority)}`}>
                      {prospect.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    <div className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2">
                      {prospect.nextStepDescription}
                    </div>
                    {prospect.expectedCloseDate && (
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Target: {new Date(prospect.expectedCloseDate).toLocaleDateString()}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer Summary */}
      <div className="bg-gray-50 dark:bg-gray-900/50 px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between text-sm">
          <div className="text-gray-600 dark:text-gray-400">
            <span className="font-semibold">{highPriorityCount}</span> high-priority prospects need immediate attention
          </div>
          <div className="text-indigo-600 dark:text-indigo-400 font-medium">
            Total Weighted Value: ${Math.round(pipelineValue).toLocaleString()}
          </div>
        </div>
      </div>

      {/* Sources */}
      <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <Sources>
          <SourcesTrigger count={3} />
          <SourcesContent>
            <Source href="#" title="Salesforce - Major Gift Pipeline" />
            <Source href="#" title="Salesforce - Prospect Qualification Data" />
            <Source href="#" title="Salesforce - Cultivation Tracking" />
          </SourcesContent>
        </Sources>
      </div>
    </div>
  );
}
