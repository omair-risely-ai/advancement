'use client';

import React from 'react';

interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  source: string;
  relevance: 'high' | 'medium' | 'low';
}

interface WealthIndicator {
  type: 'real_estate' | 'business_affiliation' | 'board_membership' | 'philanthropy' | 'public_records';
  description: string;
  estimatedValue?: string;
  confidence: 'verified' | 'likely' | 'possible';
  source: string;
}

export interface ProspectResearchCardProps {
  prospectName: string;
  companyName?: string;
  location?: string;
  searchResults: SearchResult[];
  wealthIndicators: WealthIndicator[];
  capacityScore: number;
  suggestedAskRange?: {
    min: number;
    max: number;
    label: string;
  };
  researchDate: string;
  nextSteps: string[];
}

const ProspectResearchCard: React.FC<ProspectResearchCardProps> = ({
  prospectName,
  companyName,
  location,
  searchResults = [],
  wealthIndicators = [],
  capacityScore = 0,
  suggestedAskRange,
  researchDate,
  nextSteps = [],
}) => {
  const getRelevanceColor = (relevance: string) => {
    if (relevance === 'high') return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    if (relevance === 'medium') return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    return 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400';
  };

  const getCapacityColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-blue-600 dark:text-blue-400';
    if (score >= 40) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-gray-600 dark:text-gray-400';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4">
      <div className="border-b border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              🔍 Prospect Research: {prospectName}
            </h3>
            <div className="flex items-center gap-3 mt-2 text-sm text-gray-600 dark:text-gray-400">
              {companyName && <span>{companyName}</span>}
              {location && <span>{location}</span>}
            </div>
          </div>
          <div className="text-right">
            <div className={"text-3xl font-bold " + getCapacityColor(capacityScore)}>
              {capacityScore}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Capacity Score</div>
          </div>
        </div>
      </div>

      {suggestedAskRange && (
        <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Suggested Ask Range</div>
              <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                ${(suggestedAskRange.min / 1000).toFixed(0)}K - ${(suggestedAskRange.max / 1000).toFixed(0)}K
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">{suggestedAskRange.label}</div>
            </div>
          </div>
        </div>
      )}

      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Wealth & Capacity Indicators</h4>
        <div className="space-y-3">
          {wealthIndicators.map((indicator, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg border border-gray-200 dark:border-gray-700"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100 capitalize">
                    {indicator.type.replace(/_/g, ' ')}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                    {indicator.confidence}
                  </span>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">{indicator.description}</p>
                {indicator.estimatedValue && (
                  <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                    {indicator.estimatedValue}
                  </p>
                )}
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Source: {indicator.source}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Research Findings</h4>
        <div className="space-y-3">
          {searchResults.map((result, idx) => (
            <div
              key={idx}
              className="border-l-2 border-indigo-600 dark:border-indigo-400 pl-3 py-2"
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <a
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                >
                  {result.title}
                </a>
                <span className={"px-2 py-0.5 text-xs font-medium rounded-full " + getRelevanceColor(result.relevance)}>
                  {result.relevance}
                </span>
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">{result.snippet}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">via {result.source}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 bg-gray-50 dark:bg-gray-900/30 border-b border-gray-200 dark:border-gray-700">
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Recommended Next Steps</h4>
        <ul className="space-y-2">
          {nextSteps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
              <span className="text-indigo-600 dark:text-indigo-400 font-bold">{idx + 1}.</span>
              {step}
            </li>
          ))}
        </ul>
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
        <div className="ml-auto text-xs text-gray-500 dark:text-gray-400">
          Research Date: {new Date(researchDate).toLocaleDateString()}
        </div>
      </div>
    </div>
  );
};

export default ProspectResearchCard;
