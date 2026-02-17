'use client';

import React from 'react';

interface DonorCardData {
  id: string;
  name: string;
  tier: string;
  lifetimeGiving: number;
  lastGift?: {
    amount: number;
    date: Date;
  };
  status?: 'active' | 'lapsed' | 'at-risk';
  priority?: 'high' | 'medium' | 'low';
}

export interface DonorGridCardProps {
  title: string;
  subtitle?: string;
  donors: DonorCardData[];
  onDonorClick?: (donorId: string) => void;
}

const DonorGridCard: React.FC<DonorGridCardProps> = ({
  title,
  subtitle,
  donors,
  onDonorClick
}) => {
  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'lapsed':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
      case 'at-risk':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getPriorityBadge = (priority?: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'medium':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
      case 'low':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
            {subtitle && <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{subtitle}</p>}
          </div>
          <div className="flex gap-2">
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
      </div>

      {/* Donor Grid */}
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {donors.map((donor) => (
          <button
            key={donor.id}
            onClick={() => onDonorClick?.(donor.id)}
            className="text-left p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-purple-300 dark:hover:border-purple-600 hover:shadow-sm transition-all group bg-white dark:bg-gray-800"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="font-semibold text-gray-900 dark:text-gray-100 text-sm group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                {donor.name}
              </div>
              {donor.priority && (
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getPriorityBadge(donor.priority)}`}>
                  {donor.priority}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500 dark:text-gray-400">Tier</span>
                <span className="font-medium text-gray-700 dark:text-gray-300">{donor.tier}</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500 dark:text-gray-400">Lifetime</span>
                <span className="font-medium text-gray-900 dark:text-gray-100">${donor.lifetimeGiving.toLocaleString()}</span>
              </div>

              {donor.lastGift && (
                <div className="flex items-center justify-between text-xs pt-1 border-t border-gray-100 dark:border-gray-700">
                  <span className="text-gray-500 dark:text-gray-400">Last Gift</span>
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    ${donor.lastGift.amount.toLocaleString()}
                  </span>
                </div>
              )}

              {donor.status && (
                <div className="pt-1">
                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(donor.status)}`}>
                    {donor.status}
                  </span>
                </div>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default DonorGridCard;
