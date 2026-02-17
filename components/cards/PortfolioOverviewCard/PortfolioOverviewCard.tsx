import React from 'react';

interface ConstituencyBreakdown {
  constituency: string;
  count: number;
  totalGiving: number;
}

interface DonorNeedingAttention {
  donorId: string;
  name: string;
  email: string;
  reason: string;
  lifetimeGiving: number;
  lastGiftDate: string;
  capacity: number;
}

interface TopDonor {
  donorId: string;
  name: string;
  lifetimeGiving: number;
  cfyGiving: number;
  constituency: string;
}

export interface PortfolioOverviewCardProps {
  totalDonors: number;
  totalCapacity: number;
  totalLifetimeGiving: number;
  totalCFYGiving: number;
  avgGiftSize: number;
  majorDonorCount: number;
  lybuntCount: number;
  needsAttentionCount: number;
  constituencyBreakdown: ConstituencyBreakdown[];
  donorsNeedingAttention: DonorNeedingAttention[];
  topDonors: TopDonor[];
}

const PortfolioOverviewCard: React.FC<PortfolioOverviewCardProps> = ({
  totalDonors,
  totalCapacity,
  totalLifetimeGiving,
  totalCFYGiving,
  avgGiftSize,
  majorDonorCount,
  lybuntCount,
  needsAttentionCount,
  constituencyBreakdown,
  donorsNeedingAttention,
  topDonors,
}) => {
  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(1)}M`;
    } else if (amount >= 1000) {
      return `$${(amount / 1000).toFixed(0)}K`;
    }
    return `$${amount.toLocaleString()}`;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              📊 Donor Portfolio Overview
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {totalDonors} total donors | {formatCurrency(totalCapacity)} total capacity
            </p>
          </div>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="p-4 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Key Metrics</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Donors</div>
            <div className="text-xl font-bold text-gray-900 dark:text-gray-100">{totalDonors}</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Capacity</div>
            <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400">{formatCurrency(totalCapacity)}</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Lifetime Giving</div>
            <div className="text-xl font-bold text-green-600 dark:text-green-400">{formatCurrency(totalLifetimeGiving)}</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">CFY Giving</div>
            <div className="text-xl font-bold text-blue-600 dark:text-blue-400">{formatCurrency(totalCFYGiving)}</div>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Avg Gift Size</div>
            <div className="text-xl font-bold text-gray-900 dark:text-gray-100">{formatCurrency(avgGiftSize)}</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Major Donors</div>
            <div className="text-xl font-bold text-purple-600 dark:text-purple-400">{majorDonorCount}</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">LYBUNT</div>
            <div className="text-xl font-bold text-orange-600 dark:text-orange-400">{lybuntCount}</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Needs Attention</div>
            <div className="text-xl font-bold text-red-600 dark:text-red-400">{needsAttentionCount}</div>
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-200 dark:divide-gray-700">
        {/* Constituency Breakdown */}
        <div className="p-4">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">By Constituency</h4>
          <div className="space-y-2">
            {constituencyBreakdown.slice(0, 5).map((item) => (
              <div key={item.constituency} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-700 dark:text-gray-300">{item.constituency}</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">({item.count})</span>
                </div>
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {formatCurrency(item.totalGiving)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Donors */}
        <div className="p-4">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Top Donors</h4>
          <div className="space-y-2">
            {topDonors.slice(0, 5).map((donor, index) => (
              <div key={donor.donorId} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-gray-400 dark:text-gray-500 w-4">#{index + 1}</span>
                  <span className="text-sm text-gray-700 dark:text-gray-300 truncate max-w-[140px]">{donor.name}</span>
                </div>
                <span className="text-sm font-medium text-green-600 dark:text-green-400">
                  {formatCurrency(donor.lifetimeGiving)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Donors Needing Attention */}
      {donorsNeedingAttention.length > 0 && (
        <div className="border-t border-gray-200 dark:border-gray-700">
          <div className="p-4">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
              <span className="text-orange-500">⚠</span> Donors Needing Attention
            </h4>
            <div className="space-y-2">
              {donorsNeedingAttention.slice(0, 5).map((donor) => (
                <div
                  key={donor.donorId}
                  className="flex items-center justify-between p-2 rounded-lg bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800/50"
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                      {donor.name}
                    </div>
                    <div className="text-xs text-orange-600 dark:text-orange-400">
                      {donor.reason}
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {formatCurrency(donor.lifetimeGiving)}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Cap: {formatCurrency(donor.capacity)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PortfolioOverviewCard;
