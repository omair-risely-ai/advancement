/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities, @typescript-eslint/no-unused-vars, prefer-const */
'use client';

import React from 'react';
import { GraduationCap, Users, TrendingUp, DollarSign, UserX } from 'lucide-react';

interface AlumniSummary {
  totalAlumni: number;
  totalDonors: number;
  totalNonDonors: number;
  participationRate: number;
  totalLifetimeGiving: number;
  totalLifetimeGivingFormatted: string;
  avgGiftPerDonor: number;
  avgGiftPerDonorFormatted: string;
}

interface ParticipationByYear {
  classYear: string;
  totalAlumni: number;
  donors: number;
  participationRate: number;
  totalGiving: number;
  totalGivingFormatted: string;
}

interface Alumni {
  id: string;
  name: string;
  email: string | null;
  classYear: string | null;
  degree: string | null;
  major: string | null;
  constituency: string | null;
  lifetimeGiving: number;
  lifetimeGivingFormatted: string;
  lastGiftDate: string | null;
  cfyGiving: number;
  lfyGiving: number;
}

interface AlumniAnalysisCardProps {
  title: string;
  summary: AlumniSummary;
  participationByYear: ParticipationByYear[];
  alumni: Alumni[];
  showingNonDonors: boolean;
  filterApplied: string | null;
}

export function AlumniAnalysisCard({
  title,
  summary,
  participationByYear,
  alumni,
  showingNonDonors,
  filterApplied,
}: AlumniAnalysisCardProps) {
  return (
    <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/20 rounded-lg">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">{title}</h3>
            {filterApplied && (
              <p className="text-sm text-white/80">Filtered by class year: {filterApplied}</p>
            )}
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-muted/30">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 text-muted-foreground mb-1">
            <Users className="w-4 h-4" />
            <span className="text-xs uppercase tracking-wide">Total Alumni</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{summary.totalAlumni.toLocaleString()}</p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 text-muted-foreground mb-1">
            <TrendingUp className="w-4 h-4" />
            <span className="text-xs uppercase tracking-wide">Participation</span>
          </div>
          <p className="text-2xl font-bold text-green-600">{summary.participationRate}%</p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 text-muted-foreground mb-1">
            <DollarSign className="w-4 h-4" />
            <span className="text-xs uppercase tracking-wide">Total Giving</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{summary.totalLifetimeGivingFormatted}</p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 text-muted-foreground mb-1">
            <UserX className="w-4 h-4" />
            <span className="text-xs uppercase tracking-wide">Non-Donors</span>
          </div>
          <p className="text-2xl font-bold text-orange-600">{summary.totalNonDonors.toLocaleString()}</p>
        </div>
      </div>

      {/* Participation by Year */}
      {participationByYear.length > 0 && (
        <div className="px-6 py-4 border-t border-border">
          <h4 className="text-sm font-semibold text-foreground mb-3">Participation by Class Year</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground border-b border-border">
                  <th className="pb-2 font-medium">Year</th>
                  <th className="pb-2 font-medium text-right">Alumni</th>
                  <th className="pb-2 font-medium text-right">Donors</th>
                  <th className="pb-2 font-medium text-right">Rate</th>
                  <th className="pb-2 font-medium text-right">Total Giving</th>
                </tr>
              </thead>
              <tbody>
                {participationByYear.slice(0, 10).map((year) => (
                  <tr key={year.classYear} className="border-b border-border/50">
                    <td className="py-2 font-medium text-foreground">{year.classYear}</td>
                    <td className="py-2 text-right text-muted-foreground">{year.totalAlumni}</td>
                    <td className="py-2 text-right text-muted-foreground">{year.donors}</td>
                    <td className="py-2 text-right">
                      <span className={`font-medium ${year.participationRate >= 20 ? 'text-green-600' : year.participationRate >= 10 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {year.participationRate}%
                      </span>
                    </td>
                    <td className="py-2 text-right text-muted-foreground">{year.totalGivingFormatted}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Alumni List */}
      {alumni.length > 0 && (
        <div className="px-6 py-4 border-t border-border">
          <h4 className="text-sm font-semibold text-foreground mb-3">
            {showingNonDonors ? 'Non-Donor Alumni' : 'Alumni Donors'} ({alumni.length})
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground border-b border-border">
                  <th className="pb-2 font-medium">Name</th>
                  <th className="pb-2 font-medium">Class</th>
                  <th className="pb-2 font-medium">Major</th>
                  <th className="pb-2 font-medium text-right">Lifetime</th>
                  <th className="pb-2 font-medium text-right">Last Gift</th>
                </tr>
              </thead>
              <tbody>
                {alumni.slice(0, 20).map((alum) => (
                  <tr key={alum.id} className="border-b border-border/50 hover:bg-muted/50">
                    <td className="py-2">
                      <div className="font-medium text-foreground">{alum.name}</div>
                      {alum.email && (
                        <div className="text-xs text-muted-foreground">{alum.email}</div>
                      )}
                    </td>
                    <td className="py-2 text-muted-foreground">{alum.classYear || '-'}</td>
                    <td className="py-2 text-muted-foreground">{alum.major || '-'}</td>
                    <td className="py-2 text-right font-medium text-foreground">
                      {alum.lifetimeGivingFormatted}
                    </td>
                    <td className="py-2 text-right text-muted-foreground">
                      {alum.lastGiftDate || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default AlumniAnalysisCard;
