/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Star,
  Gift,
  ChevronDown,
  ChevronRight,
  FileCheck,
  Landmark,
  Target,
  DollarSign,
} from 'lucide-react';

interface GiftItem {
  id?: string;
  date?: string;
  amount: number;
  designation: string;
  fiscalYear?: string;
  type?: string;
  stage?: string;
}

interface PledgeItem {
  id: string;
  date?: string;
  originalAmount: number;
  balance: number;
  amountPaid: number;
  designation: string;
  stage?: string;
}

interface OpportunityItem {
  id: string;
  name?: string;
  amount?: number | null;
  stage?: string;
  type?: string;
  closeDate?: string;
  fiscalYear?: number;
  proposalCategory?: string;
  isClosed?: boolean;
  isWon?: boolean;
}

interface DonorProfileCardProps {
  donor: {
    id: string;
    sfId?: string;
    name: string;
    firstName?: string;
    lastName?: string;
    organizationName?: string;
    constituencies?: string[];
    givingLevel?: string;
    status?: string;
    assignedOfficer?: string | null;
  };
  contact: {
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    city?: string;
    state?: string;
    mailingStreet?: string;
    mailingCity?: string;
    mailingState?: string;
    mailingPostalCode?: string;
  };
  giving: {
    lifetimeTotal: number;
    lifetimeTotalFormatted: string;
    totalGiftCount?: number | null;
    avgGiftSize?: number | null;
    lastGiftAmount?: number | null;
    lastGiftDate?: string;
    lastGiftDesignation?: string;
    largestGiftAmount?: number | null;
    largestGiftDate?: string;
    largestGiftDesignation?: string;
    firstGiftDate?: string;
    firstGiftAmount?: number | null;
    sumLast5Years?: number | null;
    numberOfFYsGave?: number | null;
    givingFrequency?: string;
    fiscalYearBreakdown: Record<string, { label: string; amount: number }>;
    gifts?: GiftItem[];
    recentGifts?: GiftItem[]; // Legacy support
  };
  scores: {
    rfmScore?: number | null;
    velocityScore?: number | null;
    consistencyScore?: number | null;
    recency?: number | null;
    frequency?: number | null;
    monetaryValue?: number | null;
  };
  retention: {
    pattern?: string;
    wfPattern?: string;
    generalText?: string;
    wfText?: string;
  };
  analysis: {
    givingPattern?: string;
    reasonToInvestigate?: string;
    averageWfTier?: string;
  };
  pledges?: PledgeItem[];
  plannedGiving?: {
    id: string;
    name?: string;
    type?: string;
    stage?: string;
    amount?: number | null;
    estimatedAmount?: number | null;
    date?: string;
    expectedMaturityYear?: string;
  }[];
  opportunities?: OpportunityItem[];
  softCreditsCount?: number;
}

const ITEMS_PER_PAGE = 10;

export function DonorProfileCard({
  donor,
  contact,
  giving,
  scores,
  retention,
  analysis,
  pledges = [],
  plannedGiving = [],
  opportunities = [],
  softCreditsCount = 0,
}: DonorProfileCardProps) {
  const [expandedSection, setExpandedSection] = useState<string | null>('giving');
  const [activeTab, setActiveTab] = useState<'gifts' | 'pledges' | 'opportunities'>('gifts');
  const [giftsShown, setGiftsShown] = useState(ITEMS_PER_PAGE);
  const [pledgesShown, setPledgesShown] = useState(ITEMS_PER_PAGE);
  const [opportunitiesShown, setOpportunitiesShown] = useState(ITEMS_PER_PAGE);

  // Use gifts or fall back to recentGifts for legacy support
  const allGifts = giving.gifts || giving.recentGifts || [];

  const formatCurrency = (amount: number | null | undefined) => {
    if (amount === null || amount === undefined) return '$0';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
  };

  const Section = ({ id, title, icon, children }: { id: string; title: string; icon: React.ReactNode; children: React.ReactNode }) => {
    const isExpanded = expandedSection === id;
    return (
      <div className="border-b border-gray-200 dark:border-gray-700 last:border-b-0">
        <button
          onClick={() => setExpandedSection(isExpanded ? null : id)}
          className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg text-indigo-600 dark:text-indigo-400">
              {icon}
            </div>
            <span className="font-semibold text-gray-900 dark:text-gray-100">{title}</span>
          </div>
          {isExpanded ? <ChevronDown className="w-5 h-5 text-gray-400" /> : <ChevronRight className="w-5 h-5 text-gray-400" />}
        </button>
        {isExpanded && <div className="px-4 pb-4">{children}</div>}
      </div>
    );
  };

  // Tab component
  const Tab = ({ id, label, count, icon }: { id: 'gifts' | 'pledges' | 'opportunities'; label: string; count: number; icon: React.ReactNode }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${
        activeTab === id
          ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20'
          : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
      }`}
    >
      {icon}
      <span>{label}</span>
      <span className={`px-2 py-0.5 text-xs rounded-full ${
        activeTab === id ? 'bg-indigo-100 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-300' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
      }`}>
        {count}
      </span>
    </button>
  );

  // Calculate fiscal year chart data
  const fyData = Object.entries(giving.fiscalYearBreakdown || {}).map(([key, value]) => ({
    year: value.label,
    amount: value.amount,
  }));
  const maxFYAmount = Math.max(...fyData.map(d => d.amount), 1);

  // Get stage color for opportunities
  const getStageColor = (stage?: string, isClosed?: boolean, isWon?: boolean) => {
    if (isClosed && isWon) return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400';
    if (isClosed && !isWon) return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400';
    if (stage?.toLowerCase().includes('commit')) return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400';
    if (stage?.toLowerCase().includes('solicit')) return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400';
    return 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300';
  };

  return (
    <div className="bg-card dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-6">
        <div className="flex items-start gap-4">
          <div className="p-4 bg-white/20 rounded-xl">
            <User className="w-10 h-10 text-white" />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-white truncate">{donor.name}</h2>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              {donor.constituencies?.map((c, idx) => (
                <span key={idx} className="px-2 py-1 bg-white/20 rounded text-sm text-white capitalize">
                  {c}
                </span>
              ))}
              {donor.givingLevel && (
                <span className="px-2 py-1 bg-white/20 rounded text-sm text-white">
                  {donor.givingLevel}
                </span>
              )}
              {donor.status && (
                <span className={`px-2 py-1 rounded text-sm ${donor.status === 'active' ? 'bg-green-500/30 text-green-100' : 'bg-red-500/30 text-red-100'}`}>
                  {donor.status}
                </span>
              )}
            </div>
            {donor.assignedOfficer && (
              <p className="text-sm text-white/80 mt-2">Assigned to: {donor.assignedOfficer}</p>
            )}
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="text-center p-3 bg-white/10 rounded-lg">
            <div className="text-2xl font-bold text-white">{giving.lifetimeTotalFormatted}</div>
            <div className="text-xs text-white/70">Lifetime Giving</div>
          </div>
          <div className="text-center p-3 bg-white/10 rounded-lg">
            <div className="text-2xl font-bold text-white">{giving.totalGiftCount || 0}</div>
            <div className="text-xs text-white/70">Total Gifts</div>
          </div>
        </div>
      </div>

      {/* Reason to Investigate */}
      {analysis.reasonToInvestigate && (
        <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 border-b border-indigo-100 dark:border-indigo-800">
          <div className="flex items-start gap-2">
            <Star className="w-5 h-5 text-indigo-600 dark:text-indigo-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-indigo-700 dark:text-indigo-400">Why Investigate: </span>
              <span className="text-indigo-600 dark:text-indigo-300">{analysis.reasonToInvestigate}</span>
            </div>
          </div>
        </div>
      )}

      {/* Sections */}
      <div>
        {/* Giving Section with Tabs */}
        <Section id="giving" title="Giving History" icon={<Gift className="w-5 h-5" />}>
          {/* Fiscal Year Chart */}
          {fyData.length > 0 && (
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Fiscal Year Breakdown</h4>
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
                <div className="flex items-end justify-between gap-2" style={{ minHeight: '100px' }}>
                  {fyData.map((fy, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full flex flex-col items-center justify-end" style={{ height: '80px' }}>
                        <div
                          className={`w-full max-w-[40px] rounded-t ${fy.amount > 0 ? 'bg-indigo-500' : 'bg-gray-300 dark:bg-gray-600'}`}
                          style={{ height: `${Math.max((fy.amount / maxFYAmount) * 100, 8)}%`, minHeight: '4px' }}
                        />
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-gray-500 dark:text-gray-400">{fy.year}</div>
                        <div className="text-xs font-medium text-gray-700 dark:text-gray-300">{formatCurrency(fy.amount)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Key Gift Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            <div className="p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
              <div className="text-xs text-gray-500">Last Gift</div>
              <div className="font-bold text-gray-900 dark:text-gray-100">{formatCurrency(giving.lastGiftAmount)}</div>
              {giving.lastGiftDate && <div className="text-xs text-gray-500">{giving.lastGiftDate}</div>}
            </div>
            <div className="p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
              <div className="text-xs text-gray-500">Largest Gift</div>
              <div className="font-bold text-gray-900 dark:text-gray-100">{formatCurrency(giving.largestGiftAmount)}</div>
              {giving.largestGiftDate && <div className="text-xs text-gray-500">{giving.largestGiftDate}</div>}
            </div>
            <div className="p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
              <div className="text-xs text-gray-500">Avg Gift Size</div>
              <div className="font-bold text-gray-900 dark:text-gray-100">{formatCurrency(giving.avgGiftSize)}</div>
            </div>
            <div className="p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
              <div className="text-xs text-gray-500">First Gift</div>
              <div className="font-bold text-gray-900 dark:text-gray-100">{formatCurrency(giving.firstGiftAmount)}</div>
              {giving.firstGiftDate && <div className="text-xs text-gray-500">{giving.firstGiftDate}</div>}
            </div>
            <div className="p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
              <div className="text-xs text-gray-500">Years of Giving</div>
              <div className="font-bold text-gray-900 dark:text-gray-100">{giving.numberOfFYsGave || 0}</div>
            </div>
            <div className="p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
              <div className="text-xs text-gray-500">Last 5 Years</div>
              <div className="font-bold text-gray-900 dark:text-gray-100">{formatCurrency(giving.sumLast5Years)}</div>
            </div>
          </div>

          {/* Tabs for Gifts, Pledges, Opportunities */}
          <div className="border-b border-gray-200 dark:border-gray-700 mb-4">
            <div className="flex gap-1 -mb-px">
              <Tab id="gifts" label="Gifts" count={giving.totalGiftCount || allGifts.length} icon={<DollarSign className="w-4 h-4" />} />
              <Tab id="pledges" label="Pledges" count={pledges.length} icon={<FileCheck className="w-4 h-4" />} />
              <Tab id="opportunities" label="Opportunities" count={opportunities.length} icon={<Target className="w-4 h-4" />} />
            </div>
          </div>

          {/* Tab Content */}
          <div className="min-h-[200px]">
            {/* Gifts Tab */}
            {activeTab === 'gifts' && (
              <div>
                {allGifts.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">No gifts found</div>
                ) : (
                  <>
                    <div className="space-y-2">
                      {allGifts.slice(0, giftsShown).map((gift, idx) => (
                        <div key={gift.id || idx} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                                {gift.designation.replace(/^\*+/, '').trim()}
                              </div>
                              <div className="text-xs text-gray-500">
                                {gift.date} {gift.fiscalYear && `(${gift.fiscalYear})`}
                              </div>
                            </div>
                          </div>
                          <div className="font-bold text-indigo-600 dark:text-indigo-400 flex-shrink-0 ml-2">
                            {formatCurrency(gift.amount)}
                          </div>
                        </div>
                      ))}
                    </div>
                    {allGifts.length > giftsShown && (
                      <button
                        onClick={() => setGiftsShown(prev => prev + ITEMS_PER_PAGE)}
                        className="w-full mt-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg"
                      >
                        Show {Math.min(ITEMS_PER_PAGE, allGifts.length - giftsShown)} more ({allGifts.length - giftsShown} remaining)
                      </button>
                    )}
                    {giving.totalGiftCount && giving.totalGiftCount > allGifts.length && giftsShown >= allGifts.length && (
                      <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-center">
                        <span className="text-sm text-amber-700 dark:text-amber-400">
                          Showing {allGifts.length} of {giving.totalGiftCount} gifts. Ask for "full gift list" to see all.
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Pledges Tab */}
            {activeTab === 'pledges' && (
              <div>
                {pledges.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">No active pledges</div>
                ) : (
                  <>
                    <div className="space-y-3">
                      {pledges.slice(0, pledgesShown).map((pledge) => (
                        <div key={pledge.id} className="p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div className="font-medium text-gray-900 dark:text-gray-100 truncate max-w-[200px]">
                              {pledge.designation.replace(/^\*+/, '').trim()}
                            </div>
                            {pledge.stage && (
                              <span className="px-2 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs rounded flex-shrink-0">
                                {pledge.stage}
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-sm">
                            <div>
                              <div className="text-xs text-gray-500">Original</div>
                              <div className="font-medium text-gray-700 dark:text-gray-300">{formatCurrency(pledge.originalAmount)}</div>
                            </div>
                            <div>
                              <div className="text-xs text-gray-500">Paid</div>
                              <div className="font-medium text-green-600 dark:text-green-400">{formatCurrency(pledge.amountPaid)}</div>
                            </div>
                            <div>
                              <div className="text-xs text-gray-500">Balance</div>
                              <div className="font-medium text-amber-600 dark:text-amber-400">{formatCurrency(pledge.balance)}</div>
                            </div>
                          </div>
                          {pledge.date && (
                            <div className="text-xs text-gray-500 mt-2">Pledge Date: {pledge.date}</div>
                          )}
                        </div>
                      ))}
                    </div>
                    {pledges.length > pledgesShown && (
                      <button
                        onClick={() => setPledgesShown(prev => prev + ITEMS_PER_PAGE)}
                        className="w-full mt-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg"
                      >
                        Show {Math.min(ITEMS_PER_PAGE, pledges.length - pledgesShown)} more ({pledges.length - pledgesShown} remaining)
                      </button>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Opportunities Tab */}
            {activeTab === 'opportunities' && (
              <div>
                {opportunities.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">No opportunities found</div>
                ) : (
                  <>
                    <div className="space-y-3">
                      {opportunities.slice(0, opportunitiesShown).map((opp) => (
                        <div key={opp.id} className="p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="font-medium text-gray-900 dark:text-gray-100 flex-1 min-w-0">
                              {opp.name || 'Unnamed Opportunity'}
                            </div>
                            {opp.stage && (
                              <span className={`px-2 py-1 text-xs rounded flex-shrink-0 ${getStageColor(opp.stage, opp.isClosed, opp.isWon)}`}>
                                {opp.stage}
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            {opp.amount && (
                              <div>
                                <div className="text-xs text-gray-500">Amount</div>
                                <div className="font-medium text-purple-600 dark:text-purple-400">{formatCurrency(opp.amount)}</div>
                              </div>
                            )}
                            {opp.type && (
                              <div>
                                <div className="text-xs text-gray-500">Type</div>
                                <div className="font-medium text-gray-700 dark:text-gray-300">{opp.type}</div>
                              </div>
                            )}
                            {opp.closeDate && (
                              <div>
                                <div className="text-xs text-gray-500">Close Date</div>
                                <div className="font-medium text-gray-700 dark:text-gray-300">{opp.closeDate}</div>
                              </div>
                            )}
                            {opp.fiscalYear && (
                              <div>
                                <div className="text-xs text-gray-500">Fiscal Year</div>
                                <div className="font-medium text-gray-700 dark:text-gray-300">FY{opp.fiscalYear}</div>
                              </div>
                            )}
                          </div>
                          {opp.proposalCategory && (
                            <div className="text-xs text-gray-500 mt-2">Category: {opp.proposalCategory}</div>
                          )}
                        </div>
                      ))}
                    </div>
                    {opportunities.length > opportunitiesShown && (
                      <button
                        onClick={() => setOpportunitiesShown(prev => prev + ITEMS_PER_PAGE)}
                        className="w-full mt-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg"
                      >
                        Show {Math.min(ITEMS_PER_PAGE, opportunities.length - opportunitiesShown)} more ({opportunities.length - opportunitiesShown} remaining)
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </Section>

        {/* Contact Section */}
        <Section id="contact" title="Contact Information" icon={<Mail className="w-5 h-5" />}>
          <div className="space-y-3">
            {contact.email && (
              <a href={`mailto:${contact.email}`} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/30">
                <Mail className="w-5 h-5 text-indigo-600" />
                <span className="text-gray-900 dark:text-gray-100">{contact.email}</span>
              </a>
            )}
            {contact.phone && (
              <a href={`tel:${contact.phone}`} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/30">
                <Phone className="w-5 h-5 text-indigo-600" />
                <span className="text-gray-900 dark:text-gray-100">{contact.phone}</span>
              </a>
            )}
            {contact.address && (
              <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
                <MapPin className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                <div className="text-gray-900 dark:text-gray-100">
                  {contact.address}
                </div>
              </div>
            )}
            {!contact.address && contact.mailingStreet && (
              <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
                <MapPin className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                <div className="text-gray-900 dark:text-gray-100">
                  <div>{contact.mailingStreet}</div>
                  <div>{[contact.mailingCity, contact.mailingState, contact.mailingPostalCode].filter(Boolean).join(', ')}</div>
                </div>
              </div>
            )}
          </div>
        </Section>

        {/* Planned Giving Section - only show if there are planned gifts */}
        {plannedGiving.length > 0 && (
          <Section id="plannedGiving" title="Planned Giving" icon={<Landmark className="w-5 h-5" />}>
            <div className="space-y-3">
              {plannedGiving.map((pg) => (
                <div key={pg.id} className="p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-medium text-gray-900 dark:text-gray-100">
                      {pg.name || pg.type || 'Planned Gift'}
                    </div>
                    {pg.stage && (
                      <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 text-xs rounded">
                        {pg.stage}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {pg.type && (
                      <div>
                        <div className="text-xs text-gray-500">Type</div>
                        <div className="font-medium text-gray-700 dark:text-gray-300">{pg.type}</div>
                      </div>
                    )}
                    {(pg.amount || pg.estimatedAmount) && (
                      <div>
                        <div className="text-xs text-gray-500">{pg.amount ? 'Amount' : 'Estimated'}</div>
                        <div className="font-medium text-purple-600 dark:text-purple-400">
                          {formatCurrency(pg.amount || pg.estimatedAmount)}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-4 mt-2 text-xs text-gray-500">
                    {pg.date && <span>Date: {pg.date}</span>}
                    {pg.expectedMaturityYear && <span>Expected: {pg.expectedMaturityYear}</span>}
                  </div>
                </div>
              ))}
            </div>
          </Section>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 bg-gray-50 dark:bg-gray-900/30 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-end text-xs text-gray-500">
          <span>Soft Credits: {softCreditsCount}</span>
        </div>
      </div>
    </div>
  );
}
