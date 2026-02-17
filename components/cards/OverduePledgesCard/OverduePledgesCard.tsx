'use client';

import React from 'react';

interface Pledge {
  id: string;
  balance: number;
  designation: string;
  daysOverdue?: number;
  notes?: string;
}

interface Donor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  tier: string;
}

interface LastContact {
  activityType: string;
  activityDate: Date;
}

export interface OverduePledgesCardProps {
  pledges: Array<{
    pledge: Pledge;
    donor?: Donor;
    lastContact?: LastContact;
  }>;
  totalOverdueAmount: number;
  count: number;
  reasoning: string;
  suggestedNextStep: string;
}

const OverduePledgesCard: React.FC<OverduePledgesCardProps> = ({
  pledges,
  totalOverdueAmount,
  count,
  reasoning,
  suggestedNextStep
}) => {
  const getRiskColor = (daysOverdue: number = 0) => {
    if (daysOverdue >= 60) return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    if (daysOverdue >= 30) return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
    return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4">
      <div className="border-b border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">⚠️ Overdue Pledges</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {count || 0} pledge{count !== 1 ? 's' : ''} • ${(totalOverdueAmount || 0).toLocaleString()} total
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Donor</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Amount</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Days Overdue</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Last Contact</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pledges?.map(({ pledge, donor, lastContact }, idx) => {
              if (!pledge) return null;
              return (
              <tr key={pledge.id || idx} className={"border-b border-gray-100 dark:border-gray-700 hover:bg-indigo-50 dark:hover:bg-gray-700/50 transition-colors " + (idx % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-900/50')}>
                <td className="px-4 py-3">
                  <div className="font-semibold text-gray-900 dark:text-gray-100">
                    {donor?.firstName || 'N/A'} {donor?.lastName || ''}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{donor?.email || ''}</div>
                  <div className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-1">
                    {pledge.designation || 'N/A'}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-bold text-gray-900 dark:text-gray-100">${(pledge.balance || 0).toLocaleString()}</div>
                  {pledge.notes && (
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-xs">
                      Note: {pledge.notes.substring(0, 50)}{pledge.notes.length > 50 ? '...' : ''}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={"px-2 py-1 rounded-full text-xs font-semibold " + getRiskColor(pledge.daysOverdue)}>
                    {pledge.daysOverdue || 0} days
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                  {lastContact ? (
                    <>
                      <div className="font-medium">{lastContact.activityType}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(lastContact.activityDate).toLocaleDateString()}
                      </div>
                    </>
                  ) : (
                    <span className="text-red-600 dark:text-red-400 text-xs">No recent contact</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <button className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 text-sm font-medium hover:underline">
                    Draft Follow-up
                  </button>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="bg-gray-50 dark:bg-gray-900/50 px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <p className="text-xs text-gray-600 dark:text-gray-400">
          <strong className="text-gray-900 dark:text-gray-100 font-medium">Suggested Next Step:</strong>{' '}
          <span>{suggestedNextStep || 'Follow up with donors'}</span>
        </p>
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

export default OverduePledgesCard;
