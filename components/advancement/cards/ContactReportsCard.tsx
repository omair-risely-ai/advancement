/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
import React, { useState } from 'react';
import { Sources, SourcesTrigger, SourcesContent, Source } from '@/components/ai-elements/sources';
import { ChevronDown, ChevronUp, Building2, Calendar, User, FileText, Link2, Star } from 'lucide-react';

interface ContactReport {
  id: string;
  date: string;
  type: string;
  purpose: string;
  summary: string;
  details: string | null;
  assignedTo: string;
  contact: string | null;
  significant: boolean;
}

interface SoftCreditRelationship {
  donorName: string;
  donorId: string;
  relatedAccountName: string | null;
  relatedAccountId: string | null;
  totalSoftCredits: number;
  relationship: string;
}

interface ContactReportsCardProps {
  account?: {
    id: string;
    name: string | null;
    sfId: string | null;
  };
  foundVia?: string;
  searchQuery: string;
  totalReports: number;
  contactReports: ContactReport[];
  softCreditRelationships: SoftCreditRelationship[];
  summary?: {
    totalReports: number;
    significantReports: number;
    mostRecentContact: string | null;
    relatedAccounts: number;
  };
  error?: boolean;
  message?: string;
}

export function ContactReportsCard({
  account,
  foundVia,
  searchQuery,
  totalReports,
  contactReports,
  softCreditRelationships,
  summary,
  error,
  message,
}: ContactReportsCardProps) {
  const [expandedReport, setExpandedReport] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(10);
  const [showRelationships, setShowRelationships] = useState(false);

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 my-4">
        <p className="text-sm text-red-700 dark:text-red-300">{message}</p>
      </div>
    );
  }

  const displayedReports = contactReports.slice(0, visibleCount);
  const hasMore = visibleCount < contactReports.length;
  const remainingCount = contactReports.length - visibleCount;

  const getTypeColor = (type: string) => {
    const typeLC = type.toLowerCase();
    if (typeLC.includes('person') || typeLC.includes('visit')) return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
    if (typeLC.includes('phone') || typeLC.includes('call')) return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
    if (typeLC.includes('email')) return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300';
    return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
  };

  const getPurposeColor = (purpose: string) => {
    const purposeLC = purpose.toLowerCase();
    if (purposeLC.includes('solicitation')) return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300';
    if (purposeLC.includes('stewardship')) return 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300';
    if (purposeLC.includes('cultivation')) return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300';
    if (purposeLC.includes('discovery')) return 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300';
    return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-gray-400" />
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                Contact Reports: {account?.name || searchQuery}
              </h3>
            </div>
            {foundVia && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 ml-7">
                Found via {foundVia}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30 px-2 py-1 rounded-full">
              {totalReports} reports
            </span>
            {summary?.significantReports && summary.significantReports > 0 && (
              <span className="flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30 px-2 py-1 rounded-full">
                <Star className="w-3 h-3" />
                {summary.significantReports} significant
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      {summary && (
        <div className="p-4 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 uppercase mb-1">
                <FileText className="w-3 h-3" />
                Total Reports
              </div>
              <div className="text-lg font-bold text-gray-900 dark:text-gray-100">
                {summary.totalReports}
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 uppercase mb-1">
                <Star className="w-3 h-3" />
                Significant
              </div>
              <div className="text-lg font-bold text-amber-600 dark:text-amber-400">
                {summary.significantReports}
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 uppercase mb-1">
                <Calendar className="w-3 h-3" />
                Most Recent
              </div>
              <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                {summary.mostRecentContact || 'N/A'}
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 uppercase mb-1">
                <Link2 className="w-3 h-3" />
                Related Accounts
              </div>
              <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
                {summary.relatedAccounts}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Soft Credit Relationships */}
      {softCreditRelationships.length > 0 && (
        <div className="border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setShowRelationships(!showRelationships)}
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50"
          >
            <div className="flex items-center gap-2">
              <Link2 className="w-4 h-4 text-purple-500" />
              <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                Related Accounts via Soft Credits ({softCreditRelationships.length})
              </span>
            </div>
            {showRelationships ? (
              <ChevronUp className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            )}
          </button>
          {showRelationships && (
            <div className="px-4 pb-4">
              <div className="space-y-2">
                {softCreditRelationships.map((rel, idx) => (
                  <div key={idx} className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3 text-sm">
                    <div className="font-medium text-purple-700 dark:text-purple-300">
                      {rel.relatedAccountName}
                    </div>
                    <div className="text-purple-600 dark:text-purple-400 text-xs mt-1">
                      {rel.relationship}
                    </div>
                    <div className="text-purple-500 dark:text-purple-500 text-xs mt-1">
                      Total soft credit: {formatCurrency(rel.totalSoftCredits)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Contact Reports Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                Date
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                Type
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                Purpose
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                Summary
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                Assigned To
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {displayedReports.map((report) => (
              <React.Fragment key={report.id}>
                <tr
                  className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer ${report.significant ? 'bg-amber-50/50 dark:bg-amber-900/10' : ''}`}
                  onClick={() => setExpandedReport(expandedReport === report.id ? null : report.id)}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {report.details ? (
                        expandedReport === report.id ? (
                          <ChevronUp className="w-4 h-4 text-gray-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-400" />
                        )
                      ) : (
                        <div className="w-4" />
                      )}
                      <span className="text-sm text-gray-900 dark:text-gray-100 whitespace-nowrap">
                        {report.date}
                      </span>
                      {report.significant && (
                        <Star className="w-3 h-3 text-amber-500" />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${getTypeColor(report.type)}`}>
                      {report.type}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${getPurposeColor(report.purpose)}`}>
                      {report.purpose}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2">
                      {report.summary}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                      <User className="w-3 h-3" />
                      {report.assignedTo}
                    </div>
                  </td>
                </tr>
                {/* Expanded Details */}
                {expandedReport === report.id && report.details && (
                  <tr className="bg-gray-50 dark:bg-gray-900/30">
                    <td colSpan={5} className="px-4 py-3">
                      <div className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                        {report.details}
                      </div>
                      {report.contact && (
                        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                          Contact: {report.contact}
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
            onClick={() => setVisibleCount(prev => Math.min(prev + 10, contactReports.length))}
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            Show more ({Math.min(10, remainingCount)} of {remainingCount} remaining)
          </button>
        </div>
      )}

      {/* Sources */}
      <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <Sources>
          <SourcesTrigger count={1} />
          <SourcesContent>
            <Source href="#" title="Salesforce - Contact Reports" />
          </SourcesContent>
        </Sources>
      </div>
    </div>
  );
}
