/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React, { useState } from 'react';
import {
  MapPin,
  Navigation,
  Users,
  Star,
  Search,
  DollarSign,
  Calendar,
  Mail,
  Phone,
  ChevronDown,
  Building2,
  MessageSquare
} from 'lucide-react';

interface TripProspect {
  id: string;
  sfId?: string;
  name: string;
  constituency?: string;
  lifetimeGiving: number;
  lifetimeGivingFormatted: string;
  lastGiftDate?: string;
  rfmScore?: number | null;
  givingPattern?: string;
  assignedOfficer?: string | null;
  city?: string;
  state?: string;
  fullAddress?: string;
  email?: string | null;
  phone?: string | null;
  category: 'anchor' | 'discovery' | 'connector';
  visitContext?: string;
}

interface TripPlannerCardProps {
  title: string;
  subtitle?: string;
  location: { city?: string; state?: string; region?: string };
  anchors: TripProspect[];
  discovery: TripProspect[];
  connectors: TripProspect[];
  summary: {
    totalProspects: number;
    totalLifetimeValue: string;
    unassignedOpportunities: number;
  };
  recommendations: (string | null)[];
}

export function TripPlannerCard({
  title,
  subtitle,
  location,
  anchors,
  discovery,
  connectors,
  summary,
  recommendations,
}: TripPlannerCardProps) {
  const [expandedSection, setExpandedSection] = useState<'anchors' | 'discovery' | 'connectors' | null>('anchors');
  const [expandedProspect, setExpandedProspect] = useState<string | null>(null);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'anchor': return <Star className="w-4 h-4" />;
      case 'discovery': return <Search className="w-4 h-4" />;
      case 'connector': return <Users className="w-4 h-4" />;
      default: return <MapPin className="w-4 h-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'anchor': return 'bg-green-500';
      case 'discovery': return 'bg-amber-500';
      case 'connector': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const ProspectList = ({ prospects, category, categoryLabel, categoryDescription }: {
    prospects: TripProspect[];
    category: 'anchors' | 'discovery' | 'connectors';
    categoryLabel: string;
    categoryDescription: string;
  }) => {
    const isExpanded = expandedSection === category;
    const categoryColors = {
      anchors: { bg: 'bg-green-50 dark:bg-green-900/20', border: 'border-green-200 dark:border-green-800', text: 'text-green-700 dark:text-green-400' },
      discovery: { bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-200 dark:border-amber-800', text: 'text-amber-700 dark:text-amber-400' },
      connectors: { bg: 'bg-blue-50 dark:bg-blue-900/20', border: 'border-blue-200 dark:border-blue-800', text: 'text-blue-700 dark:text-blue-400' },
    };
    const colors = categoryColors[category];

    return (
      <div className={`rounded-lg border ${colors.border} overflow-hidden`}>
        <button
          onClick={() => setExpandedSection(isExpanded ? null : category)}
          className={`w-full flex items-center justify-between p-4 ${colors.bg}`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${getCategoryColor(prospects[0]?.category || category)} text-white`}>
              {getCategoryIcon(prospects[0]?.category || category)}
            </div>
            <div className="text-left">
              <h4 className={`font-semibold ${colors.text}`}>{categoryLabel}</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">{categoryDescription}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-2xl font-bold ${colors.text}`}>{prospects.length}</span>
            <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
          </div>
        </button>

        {isExpanded && prospects.length > 0 && (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {prospects.map((prospect, idx) => (
              <div key={prospect.id} className="bg-white dark:bg-gray-800">
                <div
                  className="p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/30"
                  onClick={() => setExpandedProspect(expandedProspect === prospect.id ? null : prospect.id)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`w-6 h-6 flex items-center justify-center rounded-full text-white text-xs font-bold ${getCategoryColor(prospect.category)}`}>
                          {idx + 1}
                        </span>
                        <h5 className="font-semibold text-gray-900 dark:text-gray-100 truncate">{prospect.name}</h5>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                        {prospect.constituency && (
                          <span className="flex items-center gap-1">
                            <Building2 className="w-3 h-3" />
                            {prospect.constituency}
                          </span>
                        )}
                        {(prospect.city || prospect.state) && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {[prospect.city, prospect.state].filter(Boolean).join(', ')}
                          </span>
                        )}
                      </div>
                      {prospect.visitContext && (
                        <div className="mt-2 p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded text-sm text-indigo-700 dark:text-indigo-300">
                          <MessageSquare className="w-3 h-3 inline mr-1" />
                          {prospect.visitContext}
                        </div>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        {prospect.lifetimeGivingFormatted}
                      </div>
                      <div className="text-xs text-gray-500">lifetime</div>
                    </div>
                  </div>

                  {/* Expanded Contact Info */}
                  {expandedProspect === prospect.id && (
                    <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        {prospect.lastGiftDate && (
                          <div>
                            <span className="text-gray-500">Last Gift:</span>
                            <span className="ml-2 font-medium text-gray-900 dark:text-gray-100">{prospect.lastGiftDate}</span>
                          </div>
                        )}
                        {prospect.rfmScore && (
                          <div>
                            <span className="text-gray-500">RFM Score:</span>
                            <span className="ml-2 font-medium text-indigo-600">{prospect.rfmScore}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-4 mt-2">
                        {prospect.email && (
                          <a href={`mailto:${prospect.email}`} className="flex items-center gap-1 text-indigo-600 hover:underline text-sm">
                            <Mail className="w-4 h-4" />
                            {prospect.email}
                          </a>
                        )}
                        {prospect.phone && (
                          <a href={`tel:${prospect.phone}`} className="flex items-center gap-1 text-indigo-600 hover:underline text-sm">
                            <Phone className="w-4 h-4" />
                            {prospect.phone}
                          </a>
                        )}
                      </div>
                      {prospect.fullAddress && (
                        <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                          <MapPin className="w-3 h-3 inline mr-1" />
                          {prospect.fullAddress}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {isExpanded && prospects.length === 0 && (
          <div className="p-4 text-center text-gray-500 dark:text-gray-400 text-sm">
            No {categoryLabel.toLowerCase()} found in this area
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm my-4 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-xl text-white">
              <Navigation className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{title}</h3>
              {subtitle && <p className="text-sm text-white/80 mt-1">{subtitle}</p>}
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="text-center p-3 bg-white/10 rounded-lg">
            <div className="text-2xl font-bold text-white">{summary.totalProspects}</div>
            <div className="text-xs text-white/70">Total Prospects</div>
          </div>
          <div className="text-center p-3 bg-white/10 rounded-lg">
            <div className="text-2xl font-bold text-white">{summary.totalLifetimeValue}</div>
            <div className="text-xs text-white/70">Lifetime Value</div>
          </div>
        </div>
      </div>

      {/* Category Sections */}
      <div className="p-4 space-y-4">
        <ProspectList
          prospects={anchors}
          category="anchors"
          categoryLabel="Anchor Donors"
          categoryDescription="Must visit - major donors requiring stewardship"
        />
        <ProspectList
          prospects={discovery}
          category="discovery"
          categoryLabel="Discovery Prospects"
          categoryDescription="Opportunity visits - unassigned high-potential donors"
        />
        <ProspectList
          prospects={connectors}
          category="connectors"
          categoryLabel="Connectors"
          categoryDescription="Networkers who can facilitate introductions"
        />
      </div>

      {/* Recommendations */}
      {recommendations.filter(Boolean).length > 0 && (
        <div className="px-4 pb-4">
          <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
            <h4 className="font-semibold text-indigo-700 dark:text-indigo-400 mb-2">Trip Recommendations</h4>
            <ul className="space-y-2">
              {recommendations.filter(Boolean).map((rec, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-indigo-600 dark:text-indigo-300">
                  <span className="font-bold">{idx + 1}.</span>
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

    </div>
  );
}
