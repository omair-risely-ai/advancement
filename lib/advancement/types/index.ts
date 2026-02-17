/**
 * Advancement Module Types
 *
 * Comprehensive types for donor management, giving tracking, and advancement operations.
 * Based on production Salesforce data model from westmont-university.
 */

// =============================================================================
// CORE DONOR TYPES
// =============================================================================

export interface Donor {
  // --- Internal Identity ---
  id: string;
  firstName?: string;
  lastName?: string;
  organizationName?: string; // For corporate/foundation donors
  primaryEmail?: string;
  primaryPhone?: string;
  constituency?: string; // alumni, parent, friend, corporation, foundation
  givingLevel?: string; // major_donor, presidents_associates, annual, lapsed
  assignedOfficer?: string;
  status: string; // active, lapsed, deceased, do_not_contact
  notes?: string;
  createdAt: Date;
  updatedAt: Date;

  // --- Salesforce System Metadata ---
  sfId?: string;
  sfOwnerId?: string;
  sfAccountId?: string;
  sfAddress?: string;
  lastSyncedAt?: Date;

  // --- Lifetime & Core Financial Metrics ---
  lifetimeGiving: number;
  totalGiftCount?: number;
  cfyGiftCount?: number;
  lfyGiftCount?: number;
  avgGiftSize?: number;
  givingFrequency?: 'monthly' | 'quarterly' | 'annual' | 'sporadic' | 'one-time';
  numberOfFYsGave?: number;
  uniqueFYsGave?: string; // "'19, '22" format

  // --- Current & Last Fiscal Year (General) ---
  cfyGiving?: number;
  lfyGiving?: number;
  x2fyGiving?: number;
  x3fyGiving?: number;
  x4fyGiving?: number;
  sumLast5Years?: number;

  // --- Designation-Specific ---
  cfyWestmontFund?: number;
  lfyWestmontFund?: number;
  cfyAthletics?: number;
  lfyAthletics?: number;
  cfyMusic?: number;
  lfyMusic?: number;
  cfyMuseum?: number;
  lfyMuseum?: number;

  // --- Gift History: Latest ---
  lastGiftDate?: Date;
  lastGiftAmount?: number;
  latestGiftDesignation?: string;

  // --- Gift History: Largest ---
  largestGiftAmount?: number;
  largestGiftDate?: Date;
  largestGiftDesignation?: string;

  // --- Gift History: First ---
  firstGiftAmount?: number;
  firstGiftDate?: Date;
  firstGiftDesignation?: string;

  // --- AI & Engagement Scores ---
  rfmScore?: number; // 0-100
  velocityScore?: number; // -3 to +3
  consistencyScore?: number; // 0-100%

  // --- RFM Components ---
  recency?: number;
  frequency?: number;
  monetaryValue?: number;

  // --- Retention Patterns ---
  retentionPattern?: string; // "0 | 0 | 0 | 0 | 50" or "1111110"
  generalRetentionText?: string; // "No Gift | Gave"

  // --- Context & Categorization ---
  averageWfTier?: string; // "Micro", "Small", "Mid-Size", "TPA-Level"
  preferredContact?: boolean;

  // --- Computed/Derived ---
  isLYBUNT?: boolean;
  isSYBUNT?: boolean;
  isMajorDonor?: boolean;
  isActive?: boolean;

  // Relations (populated on demand)
  contacts?: Contact[];
  givingRecords?: Giving[];
}

// =============================================================================
// CONTACT TYPES
// =============================================================================

export interface Contact {
  id: string;
  donorId: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  mobilePhone?: string;
  mailingStreet?: string;
  mailingCity?: string;
  mailingState?: string;
  mailingPostalCode?: string;
  mailingCountry?: string;
  emailable?: boolean;
  sfId?: string;
}

// =============================================================================
// GIVING/GIFT TYPES
// =============================================================================

export interface Giving {
  id: string;
  donorId: string;

  // --- Core Gift Fields ---
  amount: number;
  giftDate?: Date;
  stage?: string; // Completed, Pending, etc.
  fiscalYear?: string; // FY19, FY22
  calendarYear?: string;
  paymentDetails?: string; // Check, Credit Card

  // --- Designation & Purpose ---
  description?: string;
  department?: string;
  division?: string;
  type?: string; // Programs, Capital, etc.
  designationText?: string;
  fund?: string;

  // --- Acknowledgment & Status ---
  acknowledged?: boolean;
  receipted?: boolean;
  receiptSentDate?: Date;
  anonymous?: boolean;

  // --- Pledge Information ---
  originalAmount?: number;
  balance?: number;
  amountPaid?: number;
  numberOfPayments?: number;
  numberOfOpenPayments?: number;
  lastPaymentDate?: Date;
  lastPaymentAmount?: number;

  // --- Special Gift Types ---
  matchingGift?: boolean;

  // --- Salesforce ---
  sfId?: string;
  sfDonorId?: string;
  sfCreatedDate?: Date;
}

// =============================================================================
// PLEDGE TYPES
// =============================================================================

export interface Pledge {
  id: string;
  donorId: string;
  originalAmount: number;
  balance: number;
  amountPaid: number;
  pledgeDate: Date;
  designation: string;
  lastPaymentDate?: Date;
  lastPaymentAmount?: number;
  numberOfPayments?: number;
  daysOverdue?: number;
  neverPaid?: boolean;
  fiscalYear?: string;
  status: 'active' | 'completed' | 'overdue' | 'written_off';
}

// =============================================================================
// ACCOUNT/HOUSEHOLD TYPES
// =============================================================================

export interface Account {
  id: string;
  name: string;
  type?: string; // Household, Organization
  sfId?: string;
  primaryContactId?: string;
  totalGiving?: number;
  contacts?: Contact[];
  contactReports?: ContactReport[];
}

// =============================================================================
// CONTACT REPORT/ACTIVITY TYPES
// =============================================================================

export interface ContactReport {
  id: string;
  accountId: string;
  date: Date;
  subject: string;
  description?: string;
  type?: string; // Meeting, Call, Email, Event
  author?: string;
  sfId?: string;
}

// =============================================================================
// SCHOLARSHIP/STEWARDSHIP TYPES
// =============================================================================

export interface ScholarshipData {
  id: string;
  name: string;
  fundCode?: string;
  totalAwarded: number;
  numberOfAwardees: number;
  fiscalYear: string;
}

export interface Awardee {
  id: string;
  scholarshipId: string;
  studentName: string;
  awardAmount: number;
  academicYear: string;
  major?: string;
  classYear?: string;
}

export interface ComplianceRecord {
  id: string;
  donorId: string;
  scholarshipId?: string;
  type: 'thank_you' | 'impact_report' | 'annual_report';
  status: 'pending' | 'completed' | 'overdue';
  dueDate: Date;
  completedDate?: Date;
}

// =============================================================================
// CAMPAIGN/FUND TYPES
// =============================================================================

export interface Campaign {
  id: string;
  name: string;
  description?: string;
  goal: number;
  raised: number;
  donorCount: number;
  startDate: Date;
  endDate?: Date;
  status: 'active' | 'completed' | 'planned';
}

export interface Fund {
  id: string;
  name: string;
  code?: string;
  department?: string;
  type?: string; // Unrestricted, Restricted, Endowed
  totalGiving?: number;
  donorCount?: number;
}

// =============================================================================
// TOOL OUTPUT TYPES (for card rendering)
// =============================================================================

export interface DonorGridResult {
  component: 'DonorGridCard';
  title: string;
  subtitle?: string;
  donors: DonorGridItem[];
  searchType?: 'location' | 'scholarship' | 'lybunt' | 'general' | 'criteria_query' | 'crescendo' | 'middle_tier' | 'unassigned' | 'fund';
  summary?: {
    totalDonors: number;
    totalGiven: number;
    totalGifts: number;
    avgGift: number;
  };
  reasoning?: string;
  metadata?: ToolMetadata;
}

export interface DonorGridItem {
  id: string;
  sfId?: string;
  name: string;
  email?: string | null;
  constituency?: string;
  lifetimeGiving: number;
  lifetimeGivingFormatted?: string;
  lastGiftAmount?: number | null;
  lastGiftDate?: string | null;
  rfmScore?: number | null;
  givingPattern?: string;
  assignedOfficer?: string | null;
  city?: string | null;
  state?: string | null;
  phone?: string | null;
  // LYBUNT-specific
  urgency?: 'critical' | 'high' | 'medium' | 'low';
  riskScore?: number;
  yearsOfGiving?: number;
  deviationType?: string;
  monthsSinceLastGift?: number;
  // Crescendo-specific
  growthRate?: number;
  cfyGiving?: number;
  cfyGivingFormatted?: string;
  lfyGiving?: number;
  // Fund-specific
  fundGiving?: {
    total: number;
    totalFormatted: string;
  };
}

export interface DailyPriorityTask {
  id: string;
  priority: 'high' | 'medium' | 'low';
  donorId: string;
  donorName: string;
  reason: string;
  amount?: number;
  email?: string;
  phone?: string;
  address?: string;
  daysOverdue?: number;
}

export interface OverduePledgeItem {
  pledge: {
    id: string;
    balance: number;
    designation: string;
    daysOverdue: number;
    neverPaid: boolean;
    notes?: string;
  };
  donor: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
    tier: string;
  };
  lastContact?: Date;
}

export interface PipelineProspect {
  prospect: {
    id: string;
    stage: string;
    askAmount: number;
    probability: number;
    designation: string;
    nextStepDescription: string;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
  };
  donor: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
    tier: string;
    lifetimeGiving: number;
  };
}

export interface CampaignResult {
  id: string;
  name: string;
  description?: string;
  raised: number;
  raisedFormatted: string;
  goal: number;
  goalFormatted: string;
  progress: number;
  donorCount: number;
  lfyRaised?: number;
  lfyDonorCount?: number;
  yoyChange?: number;
  status: 'on_track' | 'needs_attention' | 'exceeding';
}

// =============================================================================
// TOOL METADATA
// =============================================================================

export interface ToolMetadata {
  source: string;
  fields?: string[];
  recordCount: number;
  toolName: string;
  status?: string;
  generatedAt?: string;
  [key: string]: unknown;
}

// =============================================================================
// TOOL CATEGORY TYPES
// =============================================================================

export type ToolCategory =
  | 'prospect-discovery'
  | 'general-advancement'
  | 'revenue-assurance'
  | 'outreach'
  | 'prospect-research'
  | 'donor-relations'
  | 'web-search'
  | 'fund-analysis';

// =============================================================================
// GIVING PATTERN TYPES
// =============================================================================

export type GivingPattern =
  | 'crescendo' // Increasing year-over-year
  | 'consistent' // Regular annual giving
  | 'sporadic' // Irregular giving
  | 'lybunt' // Last Year But Unfortunately Not This year
  | 'sybunt' // Some Years But Unfortunately Not This year
  | 'lapsed' // No recent giving
  | 'new' // First-time donor
  | 'one-time'; // Single gift only

// =============================================================================
// CONSTITUENCY TYPES
// =============================================================================

export type Constituency =
  | 'alumni'
  | 'parent'
  | 'friend'
  | 'corporation'
  | 'foundation'
  | 'faculty'
  | 'staff'
  | 'board'
  | 'other';

// =============================================================================
// GIVING LEVEL TYPES
// =============================================================================

export type GivingLevel =
  | 'major_donor' // $100K+ lifetime or $25K+ single gift
  | 'leadership' // $25K-$100K lifetime
  | 'mid_level' // $5K-$25K lifetime
  | 'annual' // $1K-$5K lifetime
  | 'first_time' // First gift
  | 'lapsed'; // No recent giving

// =============================================================================
// EMAIL TYPES
// =============================================================================

export interface EmailDraft {
  to: string;
  from: string;
  subject: string;
  body: string;
  donorId?: string;
  donorName?: string;
  emailType?: 'thank_you' | 'solicitation' | 'lapsed_donor' | 'event_invite' | 'follow_up';
}
