'use client';

import React from 'react';

interface Donor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  typicalGiftAmount?: number;
  consecutiveYearsGiving: number;
  tier: string;
}

export interface PatternDeviationCardProps {
  deviations: Array<{
    donor: Donor;
    expectedMonth?: number;
    monthsPastExpected: number;
    riskScore: number;
  }>;
  count: number;
  reasoning: string;
  totalAtRisk: number;
}

const PatternDeviationCard: React.FC<PatternDeviationCardProps> = ({
  deviations,
  count,
  reasoning,
  totalAtRisk
}) => {
  const getMonthName = (month: number) => {
    const months = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[month] || '';
  };

  const getRiskColor = (score: number) => {
    if (score >= 80) return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    if (score >= 60) return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
    return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4">
      <div className="border-b border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">📊 Giving Pattern Deviations</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {count || 0} donor{count !== 1 ? 's' : ''} • ${(totalAtRisk || 0).toLocaleString()} at risk
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {deviations?.slice(0, 10).map((deviation) => {
          if (!deviation?.donor) return null;
          return (
          <div
            key={deviation.donor.id}
            className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-purple-300 dark:hover:border-purple-600 hover:shadow-sm transition-all bg-white dark:bg-gray-800"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h4 className="font-bold text-gray-900 dark:text-gray-100">
                    {deviation.donor.firstName || 'N/A'} {deviation.donor.lastName || ''}
                  </h4>
                  <span className={"px-2 py-0.5 rounded-full text-xs font-semibold " + getRiskColor(deviation.riskScore || 0)}>
                    Risk: {deviation.riskScore || 0}
                  </span>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {deviation.donor.email || 'N/A'} • {deviation.donor.tier || 'N/A'} Tier
                </div>

                <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Expected Gift:</span>
                    <div className="font-semibold text-gray-900 dark:text-gray-100">
                      {getMonthName(deviation.expectedMonth || 0)} • $
                      {deviation.donor.typicalGiftAmount?.toLocaleString() || '—'}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Giving History:</span>
                    <div className="font-semibold text-gray-900 dark:text-gray-100">
                      {deviation.donor.consecutiveYearsGiving || 0} consecutive years
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Status:</span>
                    <div className="font-semibold text-orange-600 dark:text-orange-400">
                      {deviation.monthsPastExpected || 0} months overdue
                    </div>
                  </div>
                </div>
              </div>

              <button className="ml-4 px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded hover:bg-purple-700 transition-colors whitespace-nowrap">
                Draft Email
              </button>
            </div>
          </div>
          );
        })}

        {(deviations?.length || 0) > 10 && (
          <div className="text-center py-2 text-sm text-gray-500 dark:text-gray-400">
            Showing top 10 of {deviations.length} total deviations
          </div>
        )}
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

export default PatternDeviationCard;
