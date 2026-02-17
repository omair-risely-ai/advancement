/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
'use client';

import { useState, useMemo } from 'react';
import {
  Gift,
  Clock,
  AlertTriangle,
  User,
  Mail,
  Phone,
  Calendar,
  DollarSign,
  ChevronRight,
  Send
} from 'lucide-react';

interface GiftItem {
  id: string;
  amount: number;
  date: string;
  designation?: string;
  donor: {
    id: string;
    name: string;
    email?: string;
    phone?: string;
    constituency?: string;
  };
  daysSinceGift: number;
  priority: 'urgent' | 'high' | 'medium' | 'low';
  acknowledged?: boolean;
}

interface UnacknowledgedGiftsArtifactProps {
  title: string;
  summary: {
    totalGifts: number;
    totalAmount: number;
    urgentCount: number;
    avgDaysPending: number;
  };
  gifts: GiftItem[];
  dateRange: {
    start: string;
    end: string;
  };
  metadata?: {
    source: string;
    generatedAt: string;
  };
  onSendMessage?: (message: { text: string }) => Promise<void>;
}

export function UnacknowledgedGiftsArtifact({
  title,
  summary,
  gifts,
  dateRange,
  metadata,
  onSendMessage,
}: UnacknowledgedGiftsArtifactProps) {
  const [selectedGift, setSelectedGift] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'urgent' | 'high' | 'medium'>('all');
  const [displayCount, setDisplayCount] = useState(20);

  const filteredGifts = useMemo(() => {
    if (filter === 'all') return gifts;
    return gifts.filter(g => g.priority === filter);
  }, [gifts, filter]);

  const displayedGifts = useMemo(() => {
    return filteredGifts.slice(0, displayCount);
  }, [filteredGifts, displayCount]);

  const hasMore = displayCount < filteredGifts.length;

  const handleShowMore = () => {
    setDisplayCount(prev => Math.min(prev + 20, filteredGifts.length));
  };

  const getPriorityConfig = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return {
          color: 'text-red-600 dark:text-red-400',
          bg: 'bg-red-50 dark:bg-red-900/20',
          border: 'border-red-200 dark:border-red-800',
          badge: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
          icon: AlertTriangle,
        };
      case 'high':
        return {
          color: 'text-amber-600 dark:text-amber-400',
          bg: 'bg-amber-50 dark:bg-amber-900/20',
          border: 'border-amber-200 dark:border-amber-800',
          badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300',
          icon: Clock,
        };
      case 'medium':
        return {
          color: 'text-blue-600 dark:text-blue-400',
          bg: 'bg-blue-50 dark:bg-blue-900/20',
          border: 'border-blue-200 dark:border-blue-800',
          badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
          icon: Clock,
        };
      default:
        return {
          color: 'text-slate-600 dark:text-slate-400',
          bg: 'bg-slate-50 dark:bg-slate-900/20',
          border: 'border-slate-200 dark:border-slate-700',
          badge: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
          icon: Gift,
        };
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const urgentGifts = gifts.filter(g => g.priority === 'urgent').length;
  const highGifts = gifts.filter(g => g.priority === 'high').length;

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-900 dark:to-slate-800">
      {/* Filter Pills */}
      <div className="px-6 py-4 border-b border-amber-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="text-sm text-slate-500 dark:text-slate-400">
            {dateRange.start} - {dateRange.end}
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-700 rounded-lg">
            {['all', 'urgent', 'high', 'medium'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f as typeof filter)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all capitalize ${
                  filter === f
                    ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Alert Banner for Urgent */}
      {urgentGifts > 0 && (
        <div className="mx-4 mt-4 p-3 bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
          <div className="flex-1">
            <div className="font-semibold text-red-800 dark:text-red-200">
              {urgentGifts} urgent gift{urgentGifts !== 1 ? 's' : ''} need immediate acknowledgment
            </div>
            <div className="text-sm text-red-600 dark:text-red-400">
              Major gifts ($10k+) should be acknowledged within 24-48 hours
            </div>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 p-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-2">
            <Gift className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Pending Gifts</span>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {summary.totalGifts}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-emerald-500" />
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Total Value</span>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(summary.totalAmount)}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Urgent</span>
          </div>
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">
            {summary.urgentCount}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-blue-500" />
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Avg Days</span>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {summary.avgDaysPending.toFixed(1)}
          </div>
        </div>
      </div>

      {/* Gifts List */}
      <div className="flex-1 overflow-auto px-4 pb-4">
        {/* Count indicator */}
        {filteredGifts.length > 0 && (
          <div className="mb-3 text-sm text-slate-600 dark:text-slate-400">
            Showing {displayedGifts.length} of {filteredGifts.length} gifts
          </div>
        )}

        <div className="space-y-3">
          {displayedGifts.map((gift) => {
            const config = getPriorityConfig(gift.priority);
            const PriorityIcon = config.icon;
            const isSelected = selectedGift === gift.id;

            return (
              <div
                key={gift.id}
                className={`bg-white dark:bg-slate-800 rounded-xl border transition-all overflow-hidden ${config.border} hover:shadow-md`}
              >
                {/* Main Row */}
                <button
                  onClick={() => setSelectedGift(isSelected ? null : gift.id)}
                  className="w-full p-4 flex items-center gap-4 text-left"
                  aria-expanded={isSelected}
                  aria-label={`${isSelected ? 'Collapse' : 'Expand'} details for ${gift.donor.name}'s gift of ${formatCurrency(gift.amount)}`}
                >
                  {/* Priority Indicator */}
                  <div className={`p-2 rounded-lg ${config.bg}`}>
                    <PriorityIcon className={`w-5 h-5 ${config.color}`} />
                  </div>

                  {/* Gift Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {gift.donor.name}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${config.badge}`}>
                        {gift.priority}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(gift.date)}
                      </span>
                      {gift.designation && (
                        <span className="truncate">{gift.designation}</span>
                      )}
                    </div>
                  </div>

                  {/* Amount */}
                  <div className="text-right">
                    <div className="text-xl font-bold text-slate-900 dark:text-white">
                      {formatCurrency(gift.amount)}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {gift.daysSinceGift} day{gift.daysSinceGift !== 1 ? 's' : ''} ago
                    </div>
                  </div>

                  {/* Expand Icon */}
                  <ChevronRight className={`w-5 h-5 text-slate-400 transition-transform ${isSelected ? 'rotate-90' : ''}`} />
                </button>

                {/* Expanded Details */}
                {isSelected && (
                  <div className="px-4 pb-4 border-t border-slate-100 dark:border-slate-700">
                    <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Contact Info */}
                      <div className="space-y-2">
                        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Contact Info</h4>
                        {gift.donor.email && (
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="w-4 h-4 text-slate-400" />
                            <a href={`mailto:${gift.donor.email}`} className="text-blue-600 hover:underline">
                              {gift.donor.email}
                            </a>
                          </div>
                        )}
                        {gift.donor.phone && (
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="w-4 h-4 text-slate-400" />
                            <a href={`tel:${gift.donor.phone}`} className="text-blue-600 hover:underline">
                              {gift.donor.phone}
                            </a>
                          </div>
                        )}
                        {gift.donor.constituency && (
                          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                            <User className="w-4 h-4 text-slate-400" />
                            {gift.donor.constituency}
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="space-y-2">
                        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Actions</h4>
                        <div className="flex flex-wrap gap-2">
                          {gift.donor.email && onSendMessage && (
                            <button
                              onClick={async (e) => {
                                e.stopPropagation();
                                // Ask the AI to draft a personalized thank you email for this donor
                                await onSendMessage({
                                  text: `Draft a personalized thank you email for ${gift.donor.name} for their recent gift of $${gift.amount.toLocaleString()} given on ${formatDate(gift.date)}. Use the prepareDonorEmail tool to get their donor context and then write a warm, personalized thank you message.`
                                });
                              }}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:hover:bg-blue-900/70 transition-colors"
                            >
                              <Send className="w-4 h-4" />
                              Draft Thank You Email
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Show More Button */}
        {hasMore && (
          <div className="mt-4 flex justify-center">
            <button
              onClick={handleShowMore}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors font-medium text-sm"
            >
              Show More ({filteredGifts.length - displayCount} remaining)
            </button>
          </div>
        )}

        {filteredGifts.length === 0 && (
          <div className="text-center py-12">
            <Gift className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <div className="text-slate-500 dark:text-slate-400">
              No gifts match the selected filter
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      {metadata && (
        <div className="px-6 py-3 border-t border-amber-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Source: {metadata.source}</span>
            <span>Generated: {metadata.generatedAt}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default UnacknowledgedGiftsArtifact;
