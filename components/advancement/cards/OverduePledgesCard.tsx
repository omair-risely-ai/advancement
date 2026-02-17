/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React, { useState } from 'react';
import { Sources, SourcesTrigger, SourcesContent, Source } from '@/components/ai-elements/sources';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { useCardTracking } from '@/lib/analytics/useCardTracking';

interface OverduePledgesCardProps {
  pledges: Array<{
    pledge: {
      id: string;
      balance: number;
      designation: string;
      daysOverdue?: number;
      neverPaid?: boolean;
      notes?: string;
    };
    donor?: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
      tier: string;
    };
    lastContact?: {
      activityType: string;
      activityDate: Date;
    };
  }>;
  totalOverdueAmount: number;
  count: number;
  reasoning: string;
  suggestedNextStep: string;
}

export function OverduePledgesCard({
  pledges,
  totalOverdueAmount,
  count,
  reasoning,
  suggestedNextStep
}: OverduePledgesCardProps) {
  const [showAll, setShowAll] = useState(false);
  const { trackExpand, trackRowClick } = useCardTracking('OverduePledgesCard');

  // Split pledges into first 10 and rest (max 40 more in dropdown)
  const visiblePledges = pledges.slice(0, 10);
  const hiddenPledges = pledges.slice(10, 50); // Max 40 additional
  const hasMorePledges = hiddenPledges.length > 0;

  const handleShowMoreToggle = () => {
    const newShowAll = !showAll;
    setShowAll(newShowAll);
    trackExpand('hidden_pledges', newShowAll);
  };

  const getRiskColor = (daysOverdue: number = 0) => {
    if (daysOverdue >= 60) return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    if (daysOverdue >= 30) return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
    return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
  };

  const renderPledgeRow = (pledge: typeof pledges[0]['pledge'], donor: typeof pledges[0]['donor'], lastContact: typeof pledges[0]['lastContact'], idx: number) => (
    <tr key={pledge.id} className={`border-b border-gray-100 dark:border-gray-700 hover:bg-indigo-50 dark:hover:bg-gray-700/50 transition-colors ${idx % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-900/50'}`}>
      <td className="px-4 py-3">
        <div className="font-semibold text-gray-900 dark:text-gray-100 break-words max-w-[250px]">
          {donor?.firstName} {donor?.lastName}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[250px]">{donor?.email}</div>
        <div className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-1 break-words max-w-[250px]">
          {pledge.designation.replace(/^\*+/, '').trim()}
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="font-bold text-gray-900 dark:text-gray-100">{formatCurrency(pledge.balance)}</div>
        {pledge.notes && (
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-xs">
            Note: {pledge.notes.substring(0, 50)}{pledge.notes.length > 50 ? '...' : ''}
          </div>
        )}
      </td>
      <td className="px-4 py-3">
        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getRiskColor(pledge.daysOverdue)}`}>
          {pledge.daysOverdue || 0} days
          {pledge.neverPaid && <span className="ml-1 text-red-600 dark:text-red-400">(never paid)</span>}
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
      </tr>
  );

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">⚠️ Overdue Pledges</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {count} pledge{count !== 1 ? 's' : ''} • ${totalOverdueAmount.toLocaleString()} total
            </p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Donor</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Amount</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Days Overdue</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Last Contact</th>
            </tr>
          </thead>
          <tbody>
            {/* First 10 pledges always visible */}
            {visiblePledges.map(({ pledge, donor, lastContact }, idx) =>
              renderPledgeRow(pledge, donor, lastContact, idx)
            )}

            {/* Collapsible section for remaining pledges */}
            {hasMorePledges && showAll && hiddenPledges.map(({ pledge, donor, lastContact }, idx) =>
              renderPledgeRow(pledge, donor, lastContact, idx + 10)
            )}
          </tbody>
        </table>

        {/* Show more/less toggle */}
        {hasMorePledges && (
          <button
            onClick={handleShowMoreToggle}
            className="w-full py-3 px-4 flex items-center justify-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-gray-700/50 transition-colors border-t border-gray-200 dark:border-gray-700"
          >
            {showAll ? (
              <>
                <ChevronUp className="w-4 h-4" />
                Show less
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                Show {hiddenPledges.length} more pledge{hiddenPledges.length !== 1 ? 's' : ''}
              </>
            )}
          </button>
        )}
      </div>

      {/* Footer */}
      <div className="bg-gray-50 dark:bg-gray-900/50 px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <p className="text-xs text-gray-600 dark:text-gray-400">
          <strong className="text-gray-900 dark:text-gray-100 font-medium">Suggested Next Step:</strong>{' '}
          <span>{suggestedNextStep}</span>
        </p>
      </div>

      {/* Sources */}
      <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <Sources>
          <SourcesTrigger count={3} />
          <SourcesContent>
            <Source href="#" title="Salesforce - Pledges & Commitments" />
            <Source href="#" title="Salesforce - Donor Contact History" />
            <Source href="#" title="Salesforce - Payment Schedule Tracking" />
          </SourcesContent>
        </Sources>
      </div>
    </div>
  );
}
