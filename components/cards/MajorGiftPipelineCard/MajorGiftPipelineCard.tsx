import React from 'react';

interface Prospect {
  id: string;
  stage: string;
  askAmount: number;
  probability: number;
  designation: string;
  expectedCloseDate?: Date;
  nextStepDescription: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

interface Donor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  tier: string;
  lifetimeGiving: number;
}

export interface MajorGiftPipelineCardProps {
  prospects: Array<{
    prospect: Prospect;
    donor?: Donor;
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

const MajorGiftPipelineCard: React.FC<MajorGiftPipelineCardProps> = ({
  prospects,
  pipelineValue,
  stageBreakdown,
  highPriorityCount,
  reasoning,
  count
}) => {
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
      <div className="border-b border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">🎯 Major Gift Pipeline Analysis</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {count || 0} prospect{count !== 1 ? 's' : ''} with ${Math.round(pipelineValue || 0).toLocaleString()} weighted value
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Pipeline by Stage (Weighted)</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-600 dark:text-gray-400 uppercase mb-1">Solicitation</div>
            <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
              ${Math.round(stageBreakdown?.SOLICITATION || 0).toLocaleString()}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-600 dark:text-gray-400 uppercase mb-1">Cultivation</div>
            <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
              ${Math.round(stageBreakdown?.CULTIVATION || 0).toLocaleString()}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-600 dark:text-gray-400 uppercase mb-1">Identification</div>
            <div className="text-lg font-bold text-gray-600 dark:text-gray-400">
              ${Math.round(stageBreakdown?.IDENTIFICATION || 0).toLocaleString()}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-600 dark:text-gray-400 uppercase mb-1">Stewardship</div>
            <div className="text-lg font-bold text-green-600 dark:text-green-400">
              ${Math.round(stageBreakdown?.STEWARDSHIP || 0).toLocaleString()}
            </div>
          </div>
        </div>
      </div>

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
            {prospects?.map((item, idx) => {
              const { prospect, donor } = item || {};
              if (!prospect) return null;
              return (
                <tr key={prospect.id || idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900 dark:text-gray-100">
                      {donor?.firstName || 'N/A'} {donor?.lastName || ''}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      ${(donor?.lifetimeGiving || 0).toLocaleString()} lifetime
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-indigo-600 dark:text-indigo-400">
                      ${(prospect.askAmount || 0).toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {prospect.designation || 'N/A'}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={"px-2 py-1 text-xs font-medium rounded-full " + getStageColor(prospect.stage)}>
                      {prospect.stage}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{prospect.probability || 0}%</div>
                      <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-indigo-600 dark:bg-indigo-500 h-2 rounded-full"
                          style={{ width: (prospect.probability || 0) + '%' }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={"px-2 py-1 text-xs font-medium rounded-full " + getPriorityColor(prospect.priority)}>
                      {prospect.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    <div className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2">
                      {prospect.nextStepDescription || 'N/A'}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-3 px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
          <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">👍</span>
        </button>
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
          <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">👎</span>
        </button>
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
          <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">📋</span>
        </button>
      </div>
    </div>
  );
};

export default MajorGiftPipelineCard;
