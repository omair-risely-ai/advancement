import React from 'react';

interface Campaign {
  id: string;
  name: string;
  description: string;
  goal: number;
  raised: number;
  status: string;
  participationCount: number;
  averageGift: number;
  startDate: Date;
  endDate?: Date;
}

interface CampaignData {
  campaign: Campaign;
  progress: number;
  remaining: number;
  remainingPercent: number;
  isOnTrack: boolean;
}

export interface CampaignPerformanceCardProps {
  campaigns: CampaignData[];
  totalRaised: number;
  totalGoal: number;
  overallProgress: number;
  reasoning: string;
  count: number;
}

const CampaignPerformanceCard: React.FC<CampaignPerformanceCardProps> = ({
  campaigns,
  totalRaised,
  totalGoal,
  overallProgress,
  reasoning,
  count
}) => {
  const getStatusColor = (isOnTrack: boolean) => {
    return isOnTrack ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">📊 Campaign Performance Dashboard</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {count || 0} campaign{count !== 1 ? 's' : ''} | ${(totalRaised || 0).toLocaleString()} raised of ${(totalGoal || 0).toLocaleString()} goal
            </p>
          </div>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="p-4 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Overall Progress</h4>
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
              <div
                className="bg-gradient-to-r from-indigo-600 to-blue-600 h-4 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, overallProgress || 0)}%` }}
              />
            </div>
          </div>
          <div className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
            {(overallProgress || 0).toFixed(1)}%
          </div>
        </div>
        <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
          ${((totalGoal || 0) - (totalRaised || 0)).toLocaleString()} remaining across all campaigns
        </div>
      </div>

      {/* Campaign List */}
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        {campaigns?.map((item) => {
          const { campaign, progress, remaining, isOnTrack } = item || {};
          if (!campaign) return null;
          return (
            <div key={campaign.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                      {campaign.name || 'Unnamed Campaign'}
                    </h4>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(isOnTrack || false)}`}>
                      {isOnTrack ? '✓ On Track' : '⚠ Behind'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {campaign.description || ''}
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    ${(campaign.raised || 0).toLocaleString()} raised
                  </span>
                  <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                    {(progress || 0).toFixed(1)}% of ${(campaign.goal || 0).toLocaleString()}
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all duration-300 ${
                      isOnTrack
                        ? 'bg-gradient-to-r from-green-500 to-green-600'
                        : 'bg-gradient-to-r from-orange-500 to-orange-600'
                    }`}
                    style={{ width: `${Math.min(100, progress || 0)}%` }}
                  />
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-3 gap-3 mt-3">
                <div className="bg-gray-50 dark:bg-gray-900/50 p-2 rounded">
                  <div className="text-xs text-gray-600 dark:text-gray-400">Remaining</div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    ${(remaining || 0).toLocaleString()}
                  </div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-900/50 p-2 rounded">
                  <div className="text-xs text-gray-600 dark:text-gray-400">Donors</div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {(campaign.participationCount || 0).toLocaleString()}
                  </div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-900/50 p-2 rounded">
                  <div className="text-xs text-gray-600 dark:text-gray-400">Avg Gift</div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    ${Math.round(campaign.averageGift || 0).toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Timeline */}
              {campaign.endDate && (
                <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                  <span className="font-medium">Timeline:</span>{' '}
                  {new Date(campaign.startDate).toLocaleDateString()} -{' '}
                  {new Date(campaign.endDate).toLocaleDateString()}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Summary */}
      <div className="bg-gray-50 dark:bg-gray-900/50 px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between text-sm">
          <div className="text-gray-600 dark:text-gray-400">
            Combined Goal: <span className="font-semibold">${(totalGoal || 0).toLocaleString()}</span>
          </div>
          <div className="text-indigo-600 dark:text-indigo-400 font-medium">
            Total Raised: ${(totalRaised || 0).toLocaleString()} ({(overallProgress || 0).toFixed(1)}%)
          </div>
        </div>
      </div>

      {/* Card Actions */}
      <div className="flex items-center gap-3 px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors" title="Like">
          <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">👍</span>
        </button>
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors" title="Dislike">
          <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">👎</span>
        </button>
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors" title="Copy">
          <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">📋</span>
        </button>
      </div>
    </div>
  );
};

export default CampaignPerformanceCard;
