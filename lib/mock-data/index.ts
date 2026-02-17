/**
 * Mock Data Index
 * Central export file for all mock data modules
 *
 * This mock data infrastructure supports all 9 AI Advisor sub-agents:
 * 1. Scribe - Documents all interactions
 * 2. CaseloadMonitor - Tracks advisor caseloads and cohorts
 * 3. GraduationRiskAnalyzer - Identifies at-risk students
 * 4. DegreeAuditExplainer - Translates degree requirements
 * 5. DegreePlanning - Creates semester-by-semester plans
 * 6. MajorChangeCounselor - Analyzes major change impacts
 * 7. Intervention - Provides personalized support recommendations
 * 8. ConversationRouter - Routes queries to appropriate sub-agents
 * 9. CoursePlanning - Optimizes course schedules
 *
 * Plus Advancement Agent data for donor management and fundraising
 */

// Student Data
export * from './students';
export * from './courses';
export * from './enrollments';
export * from './transcripts';
export * from './lms-activity';

// Support & Advising
export * from './advisors';
export * from './interventions';
export * from './meetings';

// Academic Progress
export * from './degrees';

// Financial
export * from './financial';

// Advancement & Fundraising
export * from './donors';
export * from './donations';

// Re-export commonly used helper functions
import { mockStudents } from './students';
import { mockCatalogCourses, mockCourseOfferings } from './courses';
import { mockEnrollments } from './enrollments';
import { mockTranscriptRecords, mockTermGPAs } from './transcripts';
import { mockEngagementSummaries } from './lms-activity';
import { mockAdvisors, mockAdvisorCaseloads, mockAdvisingNotes } from './advisors';
import { mockDegreeRequirements, mockProgramPlans, mockDegreeAudits } from './degrees';
import { mockInvoices, mockFinancialAidPackages, mockFinancialHolds } from './financial';
import { mockStudentAlerts, mockInterventionRecords, mockStudentTags, mockSupportCases } from './interventions';
import { mockMeetingNotes, mockMeetingTranscripts } from './meetings';
import { mockDonors } from './donors';
import { mockDonations } from './donations';

/**
 * Get complete student profile with all related data
 */
export function getCompleteStudentProfile(studentId: string) {
  const student = mockStudents.find(s => s.student_id === studentId);
  if (!student) return null;

  return {
    // Core identity
    student,

    // Academic progress
    enrollments: mockEnrollments.filter(e => e.student_id === studentId),
    transcript: mockTranscriptRecords.filter(t => t.student_id === studentId),
    termGPAs: mockTermGPAs.filter(t => t.student_id === studentId),
    programPlan: mockProgramPlans.find(p => p.student_id === studentId && p.active_flag),
    degreeAudit: mockDegreeAudits.find(a => a.student_id === studentId),

    // Engagement
    engagement: mockEngagementSummaries.find(e => e.student_id === studentId),

    // Support & Advising
    advisor: mockAdvisors.find(a => {
      const caseload = mockAdvisorCaseloads.find(
        c => c.student_id === studentId && c.primary_advisor
      );
      return a.faculty_id === caseload?.advisor_id;
    }),
    advisingNotes: mockAdvisingNotes.filter(n => n.student_id === studentId),
    meetingNotes: mockMeetingNotes.filter(m => m.student_id === studentId),

    // Alerts & Interventions
    alerts: mockStudentAlerts.filter(a => a.student_id === studentId),
    interventions: mockInterventionRecords.filter(i => i.student_id === studentId),
    tags: mockStudentTags.filter(t => t.student_id === studentId && t.active),
    supportCases: mockSupportCases.filter(c => c.student_id === studentId),

    // Financial
    invoice: mockInvoices.find(i => i.student_id === studentId),
    financialAid: mockFinancialAidPackages.find(a => a.student_id === studentId),
    holds: mockFinancialHolds.filter(h => h.student_id === studentId && h.status === 'Active'),
  };
}

/**
 * Get at-risk students across all risk categories
 */
export function getAtRiskStudents() {
  const atRiskStudentIds = new Set<string>();

  // Low GPA
  mockStudents.forEach(s => {
    if (s.cumulative_gpa < 2.0 || s.term_gpa < 2.0) {
      atRiskStudentIds.add(s.student_id);
    }
  });

  // Poor engagement
  mockEngagementSummaries.forEach(e => {
    if (e.at_risk) {
      atRiskStudentIds.add(e.student_id);
    }
  });

  // Critical/high alerts
  mockStudentAlerts.forEach(a => {
    if ((a.severity === 'Critical' || a.severity === 'High') && a.status !== 'Closed') {
      atRiskStudentIds.add(a.student_id);
    }
  });

  // Financial holds
  mockFinancialHolds.forEach(h => {
    if (h.status === 'Active' && h.blocks_registration) {
      atRiskStudentIds.add(h.student_id);
    }
  });

  return Array.from(atRiskStudentIds).map(id =>
    mockStudents.find(s => s.student_id === id)
  ).filter(Boolean);
}

/**
 * Get students by risk category
 */
export function getStudentsByRiskCategory(category: 'academic' | 'financial' | 'engagement' | 'wellness') {
  const students: string[] = [];

  switch (category) {
    case 'academic':
      mockStudents.forEach(s => {
        if (s.cumulative_gpa < 2.5 || s.risk_flags.includes('low_gpa') || s.student_status === 'Probation') {
          students.push(s.student_id);
        }
      });
      break;

    case 'financial':
      mockFinancialHolds.forEach(h => {
        if (h.status === 'Active' && h.category === 'Financial') {
          students.push(h.student_id);
        }
      });
      break;

    case 'engagement':
      mockEngagementSummaries.forEach(e => {
        if (e.engagement_score < 50) {
          students.push(e.student_id);
        }
      });
      break;

    case 'wellness':
      mockStudentAlerts.forEach(a => {
        if (a.alert_type === 'Wellness' && a.status !== 'Closed') {
          students.push(a.student_id);
        }
      });
      break;
  }

  return [...new Set(students)].map(id =>
    mockStudents.find(s => s.student_id === id)
  ).filter(Boolean);
}

/**
 * Get advisor dashboard summary
 */
export function getAdvisorDashboard(advisorId: string) {
  const advisor = mockAdvisors.find(a => a.faculty_id === advisorId);
  if (!advisor) return null;

  const caseload = mockAdvisorCaseloads.filter(c => c.advisor_id === advisorId);
  const atRiskCount = caseload.filter(c => c.student_status === 'At-Risk').length;
  const pendingNotes = mockAdvisingNotes.filter(
    n => n.advisor_id === advisorId && n.follow_up_required && !n.follow_up_date
  ).length;

  return {
    advisor,
    totalStudents: caseload.length,
    atRiskStudents: atRiskCount,
    onTrackStudents: caseload.filter(c => c.student_status === 'On-Track').length,
    pendingFollowUps: pendingNotes,
    recentNotes: mockAdvisingNotes
      .filter(n => n.advisor_id === advisorId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 10),
    caseload,
  };
}

/**
 * Get complete donor profile with giving history
 */
export function getCompleteDonorProfile(donorId: string) {
  const donor = mockDonors.find(d => d.donor_id === donorId);
  if (!donor) return null;

  const givingHistory = mockDonations
    .filter(t => t.donor_id === donorId)
    .sort((a, b) => new Date(b.gift_date).getTime() - new Date(a.gift_date).getTime());

  return {
    donor,
    givingHistory,
    totalTransactions: givingHistory.length,
    recentGifts: givingHistory.slice(0, 5),
    pledges: givingHistory.filter(t => t.is_pledge),
    outstandingPledges: givingHistory.filter(t => t.is_pledge && t.balance && t.balance > 0),
  };
}

/**
 * Get LYBUNT donors (Last Year But Unfortunately Not This Year)
 */
export function getLYBUNTDonors() {
  return mockDonors.filter(d => d.is_lybunt);
}

/**
 * Get lapsed donors (no gift in 2+ years)
 */
export function getLapsedDonors(yearsLapsed = 2) {
  const cutoffDate = new Date();
  cutoffDate.setFullYear(cutoffDate.getFullYear() - yearsLapsed);

  return mockDonors.filter(d => {
    const lastGift = new Date(d.last_gift_date);
    return lastGift < cutoffDate && d.lifetime_giving > 0;
  });
}

/**
 * Get major donors (lifetime giving >= $10k)
 */
export function getMajorDonors() {
  return mockDonors.filter(d => d.is_major_donor);
}

/**
 * Get donors by constituency
 */
export function getDonorsByConstituency(constituency: 'alumni' | 'parent' | 'friend' | 'corporation' | 'foundation' | 'other') {
  return mockDonors.filter(d => d.constituency === constituency);
}

/**
 * Get high capacity prospects (high RFM score but lower giving)
 */
export function getHighCapacityProspects() {
  return mockDonors.filter(d => d.rfm_score >= 70 && d.lifetime_giving < 50000);
}

/**
 * Get overdue pledges
 */
export function getOverduePledges(daysOverdue = 90) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOverdue);

  return mockDonations.filter(t => {
    if (!t.is_pledge || !t.balance || t.balance <= 0) return false;

    const lastPayment = t.last_payment_date ? new Date(t.last_payment_date) : new Date(t.gift_date);
    return lastPayment < cutoffDate;
  }).map(pledge => {
    const donor = mockDonors.find(d => d.donor_id === pledge.donor_id);
    return {
      ...pledge,
      donor_name: donor?.organization_name || `${donor?.first_name} ${donor?.last_name}`,
      donor_email: donor?.primary_email,
    };
  });
}

/**
 * Calculate giving trends
 */
export function getGivingTrends() {
  const cfyTotal = mockDonors.reduce((sum, d) => sum + d.cfy_giving, 0);
  const lfyTotal = mockDonors.reduce((sum, d) => sum + d.lfy_giving, 0);
  const lifetimeTotal = mockDonors.reduce((sum, d) => sum + d.lifetime_giving, 0);

  return {
    currentFiscalYear: cfyTotal,
    lastFiscalYear: lfyTotal,
    lifetimeGiving: lifetimeTotal,
    yearOverYearChange: ((cfyTotal - lfyTotal) / lfyTotal) * 100,
    activeDonors: mockDonors.filter(d => d.is_active).length,
    lapsedDonors: mockDonors.filter(d => !d.is_active).length,
  };
}

/**
 * Mock data statistics
 */
export const mockDataStats = {
  students: mockStudents.length,
  courses: mockCatalogCourses.length,
  courseOfferings: mockCourseOfferings.length,
  enrollments: mockEnrollments.length,
  transcriptRecords: mockTranscriptRecords.length,
  advisors: mockAdvisors.length,
  degreePrograms: mockDegreeRequirements.length,
  alerts: mockStudentAlerts.length,
  interventions: mockInterventionRecords.length,
  supportCases: mockSupportCases.length,
  meetingNotes: mockMeetingNotes.length,
  meetingTranscripts: mockMeetingTranscripts.length,
  donors: mockDonors.length,
  donations: mockDonations.length,
};
