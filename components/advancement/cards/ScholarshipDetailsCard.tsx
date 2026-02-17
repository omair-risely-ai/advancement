/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React from 'react';
import { Award, DollarSign, Users, Calendar, FileText, Info, ExternalLink } from 'lucide-react';

interface Designation {
  id: string;
  name: string | null;
  description: string | null;
  givingArea: string | null;
}

interface HistoricalValue {
  fiscalYear: string | null;
  currentMarketValue: number;
  spendingBalance: number;
}

interface ScholarshipDetailsCardProps {
  name: string | null;
  scholarshipType: string | null;
  fundCode: string | null;
  status: string | null;
  endowed: boolean;
  aboveAward: boolean;
  awardCriteria: string | null;
  donorIntentForAward: string | null;
  primaryAwardCriteria: string | null;
  secondaryAwardCriteria: string | null;
  firstAwardYear: string | null;
  financials: {
    currentMarketValue: number;
    spendingBalance: number;
  };
  reporting: {
    lastReportDate: string | null;
    guidelines: string | null;
  };
  awardeeCount: number;
  designations: Designation[];
  historicalValues: HistoricalValue[];
  metadata?: {
    source: string;
    toolName: string;
    sfId: string | null;
  };
}

export function ScholarshipDetailsCard({
  name,
  scholarshipType,
  fundCode,
  status,
  endowed,
  aboveAward,
  awardCriteria,
  donorIntentForAward,
  primaryAwardCriteria,
  secondaryAwardCriteria,
  firstAwardYear,
  financials,
  reporting,
  awardeeCount,
  designations,
  historicalValues,
  metadata,
}: ScholarshipDetailsCardProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-violet-600 to-purple-600 px-6 py-5">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 text-violet-100 text-sm mb-1">
              <Award className="w-4 h-4" />
              <span>{scholarshipType || 'Scholarship'}</span>
            </div>
            <h3 className="text-xl font-bold text-white">{name}</h3>
            <div className="flex items-center gap-3 mt-2">
              {fundCode && (
                <span className="text-sm text-violet-100">Code: {fundCode}</span>
              )}
              {endowed && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-400/30 text-amber-100">
                  Endowed
                </span>
              )}
              {aboveAward && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-pink-400/30 text-pink-100">
                  Above Award
                </span>
              )}
              {status && (
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                  status.toLowerCase() === 'active'
                    ? 'bg-emerald-400/30 text-emerald-100'
                    : 'bg-gray-400/30 text-gray-100'
                }`}>
                  {status}
                </span>
              )}
            </div>
          </div>
          {metadata?.sfId && (
            <a
              href={`https://westmont-college.my.salesforce.com/${metadata.sfId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
              title="View in Salesforce"
            >
              <ExternalLink className="w-5 h-5 text-white" />
            </a>
          )}
        </div>
      </div>

      {/* Key Stats */}
      <div className="grid grid-cols-4 gap-4 p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
        <div className="text-center">
          <DollarSign className="w-5 h-5 mx-auto text-emerald-500 mb-1" />
          <div className="text-xl font-bold text-gray-900 dark:text-gray-100">
            ${financials.currentMarketValue.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Market Value</div>
        </div>
        <div className="text-center">
          <DollarSign className="w-5 h-5 mx-auto text-blue-500 mb-1" />
          <div className="text-xl font-bold text-gray-900 dark:text-gray-100">
            ${financials.spendingBalance.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Spending Balance</div>
        </div>
        <div className="text-center">
          <Users className="w-5 h-5 mx-auto text-purple-500 mb-1" />
          <div className="text-xl font-bold text-gray-900 dark:text-gray-100">
            {awardeeCount}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Awardees</div>
        </div>
        <div className="text-center">
          <Calendar className="w-5 h-5 mx-auto text-orange-500 mb-1" />
          <div className="text-xl font-bold text-gray-900 dark:text-gray-100">
            {firstAwardYear || 'N/A'}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">First Award</div>
        </div>
      </div>

      {/* Award Criteria */}
      {(awardCriteria || primaryAwardCriteria || donorIntentForAward) && (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2 flex items-center gap-2">
            <Info className="w-4 h-4" /> Award Criteria
          </h4>
          {awardCriteria && (
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">{awardCriteria}</p>
          )}
          {primaryAwardCriteria && (
            <div className="text-sm mb-1">
              <span className="font-medium text-gray-900 dark:text-gray-100">Primary: </span>
              <span className="text-gray-700 dark:text-gray-300">{primaryAwardCriteria}</span>
            </div>
          )}
          {secondaryAwardCriteria && (
            <div className="text-sm mb-1">
              <span className="font-medium text-gray-900 dark:text-gray-100">Secondary: </span>
              <span className="text-gray-700 dark:text-gray-300">{secondaryAwardCriteria}</span>
            </div>
          )}
          {donorIntentForAward && (
            <div className="mt-2 p-2 bg-amber-50 dark:bg-amber-900/20 rounded text-sm">
              <span className="font-medium text-amber-800 dark:text-amber-300">Donor Intent: </span>
              <span className="text-amber-700 dark:text-amber-200">{donorIntentForAward}</span>
            </div>
          )}
        </div>
      )}

      {/* Reporting Info */}
      {(reporting.lastReportDate || reporting.guidelines) && (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2 flex items-center gap-2">
            <FileText className="w-4 h-4" /> Reporting
          </h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            {reporting.lastReportDate && (
              <div>
                <span className="text-gray-500 dark:text-gray-400">Last Report:</span>
                <span className="ml-2 font-medium text-gray-900 dark:text-gray-100">{reporting.lastReportDate}</span>
              </div>
            )}
            {reporting.guidelines && (
              <div className="col-span-2">
                <span className="text-gray-500 dark:text-gray-400">Guidelines:</span>
                <p className="text-gray-700 dark:text-gray-300 mt-1">{reporting.guidelines}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Designations */}
      {designations.length > 0 && (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">Linked Designations</h4>
          <div className="space-y-2">
            {designations.map((d) => (
              <div key={d.id} className="p-2 bg-gray-50 dark:bg-gray-900/50 rounded text-sm">
                <div className="font-medium text-gray-900 dark:text-gray-100">{d.name}</div>
                {d.description && <div className="text-gray-600 dark:text-gray-400">{d.description}</div>}
                {d.givingArea && <div className="text-xs text-purple-600 dark:text-purple-400">{d.givingArea}</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Historical Values */}
      {historicalValues.length > 0 && (
        <div className="p-4">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">Historical Values</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-2 px-2 text-xs text-gray-600 dark:text-gray-400">FY</th>
                  <th className="text-right py-2 px-2 text-xs text-gray-600 dark:text-gray-400">Market Value</th>
                  <th className="text-right py-2 px-2 text-xs text-gray-600 dark:text-gray-400">Spending Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {historicalValues.map((h, idx) => (
                  <tr key={idx}>
                    <td className="py-2 px-2 text-gray-900 dark:text-gray-100">{h.fiscalYear || 'N/A'}</td>
                    <td className="py-2 px-2 text-right text-gray-700 dark:text-gray-300">${h.currentMarketValue.toLocaleString()}</td>
                    <td className="py-2 px-2 text-right text-gray-700 dark:text-gray-300">${h.spendingBalance.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="px-6 py-3 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Source: {metadata?.source || 'stewardship'}
        </div>
        <div className="flex items-center gap-2">
          <button className="text-xs text-violet-600 dark:text-violet-400 hover:underline">View Awardees</button>
          <span className="text-gray-300 dark:text-gray-600">|</span>
          <button className="text-xs text-violet-600 dark:text-violet-400 hover:underline">Generate Report</button>
        </div>
      </div>
    </div>
  );
}
