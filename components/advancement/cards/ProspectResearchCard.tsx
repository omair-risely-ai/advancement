/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React, { useState } from 'react';
import { ExternalLink, TrendingUp, Building2, Home, Heart, Users, CheckCircle2, AlertCircle, ChevronDown, ChevronRight, Globe, FileText } from 'lucide-react';

interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  source: string;
  relevance: 'high' | 'medium' | 'low';
}

interface WealthIndicator {
  type: 'real_estate' | 'business_affiliation' | 'board_membership' | 'philanthropy' | 'public_records' | 'news';
  description: string;
  estimatedValue?: string;
  confidence: 'verified' | 'likely' | 'possible';
  source: string;
  sourceUrl?: string;
}

interface ProspectResearchCardProps {
  prospectName: string;
  companyName?: string;
  location?: string;
  searchResults?: SearchResult[];
  wealthIndicators?: WealthIndicator[];
  capacityScore?: number;
  suggestedAskRange?: {
    min: number;
    max: number;
    label: string;
  };
  researchDate?: string;
  nextSteps?: string[];
  noResultsMessage?: string;
  sourcesForBrief?: Array<{ title: string; url: string; source: string }>;
}

// Individual indicator item with expandable content
function IndicatorItem({
  indicator,
  getConfidenceIcon
}: {
  indicator: WealthIndicator;
  getConfidenceIcon: (confidence: string) => React.ReactNode;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const description = indicator.description || '';
  const isLong = description.length > 150;

  return (
    <div className="py-3 border-b border-gray-100 dark:border-gray-700 last:border-0">
      <div className="flex items-start gap-2 mb-2">
        {getConfidenceIcon(indicator.confidence)}
        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 capitalize">
          {indicator.confidence}
        </span>
        {indicator.estimatedValue && (
          <span className="text-xs font-semibold text-green-600 dark:text-green-400">
            {indicator.estimatedValue}
          </span>
        )}
      </div>

      <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
        {isLong && !isExpanded ? description.slice(0, 150) + '...' : description}
      </p>

      {isLong && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }}
          className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline mt-2 font-medium block"
        >
          {isExpanded ? '← Show less' : 'Read more →'}
        </button>
      )}

      {/* Source link */}
      <div className="mt-2">
        {indicator.sourceUrl && (
          <a
            href={indicator.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            <Globe className="w-3 h-3" />
            View Source
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  );
}

// Collapsible section for grouped indicators
function IndicatorSection({
  title,
  icon,
  indicators,
  defaultOpen = false,
  getConfidenceIcon,
}: {
  title: string;
  icon: React.ReactNode;
  indicators: WealthIndicator[];
  defaultOpen?: boolean;
  getConfidenceIcon: (confidence: string) => React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  if (indicators.length === 0) return null;

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden mb-3">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900/50 hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-indigo-600 dark:text-indigo-400">{icon}</span>
          <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400">
            {indicators.length}
          </span>
        </div>
        {isOpen ? (
          <ChevronDown className="w-4 h-4 text-gray-500" />
        ) : (
          <ChevronRight className="w-4 h-4 text-gray-500" />
        )}
      </button>
      {isOpen && (
        <div className="px-4 py-2 bg-white dark:bg-gray-800">
          {indicators.map((indicator, idx) => (
            <IndicatorItem
              key={idx}
              indicator={indicator}
              getConfidenceIcon={getConfidenceIcon}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Generic collapsible section component
function CollapsibleSection({
  title,
  count,
  icon,
  defaultOpen = false,
  children,
}: {
  title: string;
  count?: number;
  icon: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-gray-200 dark:border-gray-700">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-indigo-600 dark:text-indigo-400">{icon}</span>
          <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</span>
          {count !== undefined && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400">
              {count}
            </span>
          )}
        </div>
        {isOpen ? (
          <ChevronDown className="w-4 h-4 text-gray-500" />
        ) : (
          <ChevronRight className="w-4 h-4 text-gray-500" />
        )}
      </button>
      {isOpen && (
        <div className="px-4 pb-4">
          {children}
        </div>
      )}
    </div>
  );
}

export function ProspectResearchCard({
  prospectName,
  companyName,
  location,
  searchResults = [],
  wealthIndicators = [],
  capacityScore = 0,
  suggestedAskRange,
  researchDate,
  nextSteps = [],
  noResultsMessage,
}: ProspectResearchCardProps) {

  const getConfidenceIcon = (confidence: string) => {
    if (confidence === 'verified') return <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />;
    if (confidence === 'likely') return <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />;
    return <AlertCircle className="w-4 h-4 text-gray-400" />;
  };

  const getCapacityColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-blue-600 dark:text-blue-400';
    if (score >= 40) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-gray-600 dark:text-gray-400';
  };

  const getRelevanceColor = (relevance: string) => {
    if (relevance === 'high') return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    if (relevance === 'medium') return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    return 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400';
  };

  // Group indicators by type
  const groupedIndicators = {
    business_affiliation: wealthIndicators.filter(i => i.type === 'business_affiliation'),
    philanthropy: wealthIndicators.filter(i => i.type === 'philanthropy'),
    board_membership: wealthIndicators.filter(i => i.type === 'board_membership'),
    real_estate: wealthIndicators.filter(i => i.type === 'real_estate'),
    public_records: wealthIndicators.filter(i => i.type === 'public_records'),
    news: wealthIndicators.filter(i => i.type === 'news'),
  };

  // Count total verified indicators
  const verifiedCount = wealthIndicators.filter(i => i.confidence === 'verified').length;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Prospect Research: {prospectName}
            </h3>
            <div className="flex items-center gap-3 mt-2 text-sm text-gray-600 dark:text-gray-400">
              {companyName && (
                <span className="flex items-center gap-1">
                  <Building2 className="w-4 h-4" />
                  {companyName}
                </span>
              )}
              {location && (
                <span className="flex items-center gap-1">
                  <Home className="w-4 h-4" />
                  {location}
                </span>
              )}
            </div>
            {/* Quick stats */}
            <div className="flex items-center gap-4 mt-3">
              <span className="text-xs px-2 py-1 rounded bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
                {searchResults.length} sources found
              </span>
              <span className="text-xs px-2 py-1 rounded bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                {verifiedCount} verified
              </span>
              <span className="text-xs px-2 py-1 rounded bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400">
                {wealthIndicators.length} indicators
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className={`text-3xl font-bold ${getCapacityColor(capacityScore)}`}>
              {capacityScore}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Capacity Score</div>
          </div>
        </div>
      </div>

      {/* No Results Message */}
      {noResultsMessage && (
        <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border-b border-gray-200 dark:border-gray-700">
          <p className="text-sm text-amber-700 dark:text-amber-400">{noResultsMessage}</p>
        </div>
      )}

      {/* Suggested Ask Range */}
      {suggestedAskRange && suggestedAskRange.min > 0 && (
        <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Suggested Ask Range</div>
              <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                ${(suggestedAskRange.min / 1000).toFixed(0)}K - ${(suggestedAskRange.max / 1000).toFixed(0)}K
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">{suggestedAskRange.label}</div>
            </div>
            <TrendingUp className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          </div>
        </div>
      )}

      {/* Grouped Wealth Indicators */}
      {wealthIndicators.length > 0 && (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Wealth & Capacity Indicators
          </h4>

          <IndicatorSection
            title="Business Affiliations"
            icon={<Building2 className="w-5 h-5" />}
            indicators={groupedIndicators.business_affiliation}
            defaultOpen={true}
            getConfidenceIcon={getConfidenceIcon}
          />

          <IndicatorSection
            title="Philanthropy"
            icon={<Heart className="w-5 h-5" />}
            indicators={groupedIndicators.philanthropy}
            defaultOpen={true}
            getConfidenceIcon={getConfidenceIcon}
          />

          <IndicatorSection
            title="Board Memberships"
            icon={<Users className="w-5 h-5" />}
            indicators={groupedIndicators.board_membership}
            defaultOpen={groupedIndicators.board_membership.length > 0}
            getConfidenceIcon={getConfidenceIcon}
          />

          <IndicatorSection
            title="Real Estate"
            icon={<Home className="w-5 h-5" />}
            indicators={groupedIndicators.real_estate}
            defaultOpen={false}
            getConfidenceIcon={getConfidenceIcon}
          />

          <IndicatorSection
            title="Public Records"
            icon={<FileText className="w-5 h-5" />}
            indicators={groupedIndicators.public_records}
            defaultOpen={false}
            getConfidenceIcon={getConfidenceIcon}
          />

          <IndicatorSection
            title="News & Press"
            icon={<Globe className="w-5 h-5" />}
            indicators={groupedIndicators.news}
            defaultOpen={false}
            getConfidenceIcon={getConfidenceIcon}
          />
        </div>
      )}

      {/* Web Search Results - Collapsible */}
      {searchResults.length > 0 && (
        <CollapsibleSection
          title="Research Sources"
          count={searchResults.length}
          icon={<Globe className="w-5 h-5" />}
          defaultOpen={true}
        >
          <div className="space-y-3">
            {searchResults.map((result, idx) => (
              <SearchResultItem key={idx} result={result} getRelevanceColor={getRelevanceColor} />
            ))}
          </div>
        </CollapsibleSection>
      )}

      {/* Next Steps - Collapsible */}
      {nextSteps.length > 0 && (
        <CollapsibleSection
          title="Recommended Next Steps"
          count={nextSteps.length}
          icon={<CheckCircle2 className="w-5 h-5" />}
          defaultOpen={false}
        >
          <ul className="space-y-2">
            {nextSteps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                <span className="text-indigo-600 dark:text-indigo-400 font-bold">{idx + 1}.</span>
                {step}
              </li>
            ))}
          </ul>
        </CollapsibleSection>
      )}

    </div>
  );
}

// Search result item with expandable snippet
function SearchResultItem({
  result,
  getRelevanceColor
}: {
  result: SearchResult;
  getRelevanceColor: (relevance: string) => string;
}) {
  const [expanded, setExpanded] = useState(false);
  const snippet = result.snippet || '';
  const isLong = snippet.length > 200;
  const displayText = expanded || !isLong ? snippet : snippet.slice(0, 200) + '...';

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-3 hover:bg-gray-50 dark:hover:bg-gray-900/30 transition-colors">
      <div className="flex items-start justify-between gap-2 mb-2">
        <a
          href={result.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
        >
          {result.title}
          <ExternalLink className="w-3 h-3 flex-shrink-0" />
        </a>
        <span className={`px-2 py-0.5 text-xs font-medium rounded-full flex-shrink-0 ${getRelevanceColor(result.relevance)}`}>
          {result.relevance}
        </span>
      </div>
      <p className="text-sm text-gray-700 dark:text-gray-300 mb-2 leading-relaxed">{displayText}</p>
      {isLong && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
      <div className="mt-2 flex items-center gap-2">
        <a
          href={result.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1"
        >
          <Globe className="w-3 h-3" />
          {result.source}
        </a>
      </div>
    </div>
  );
}
