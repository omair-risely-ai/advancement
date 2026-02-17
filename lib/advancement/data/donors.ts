/**
 * Mock Donor Data for Advancement Module
 *
 * Comprehensive donor profiles covering diverse giving patterns, constituencies,
 * and engagement levels for testing all advancement tools.
 */

import { Donor, Contact } from '../types';

// Helper to create dates
const daysAgo = (days: number): Date => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
};

const monthsAgo = (months: number): Date => {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  return d;
};

// =============================================================================
// MOCK CONTACTS
// =============================================================================

export const mockContacts: Contact[] = [
  // Emily Sommermann's contact
  {
    id: 'CON001',
    donorId: 'DNR001',
    firstName: 'Emily',
    lastName: 'Sommermann',
    email: 'emily.sommermann@techventures.com',
    phone: '805-555-0101',
    mailingCity: 'Santa Barbara',
    mailingState: 'CA',
    mailingPostalCode: '93101',
    emailable: true,
    sfId: 'SF_CON001',
  },
  // Marcus Kurschat's contact
  {
    id: 'CON002',
    donorId: 'DNR002',
    firstName: 'Marcus',
    lastName: 'Kurschat',
    email: 'marcus.kurschat@investco.com',
    phone: '310-555-0202',
    mailingCity: 'Los Angeles',
    mailingState: 'CA',
    mailingPostalCode: '90210',
    emailable: true,
    sfId: 'SF_CON002',
  },
  // Add more contacts as needed...
];

// =============================================================================
// MOCK DONORS - COMPREHENSIVE DATASET
// =============================================================================

export const mockDonors: Donor[] = [
  // =========================================================================
  // MAJOR DONORS (Lifetime $100K+)
  // =========================================================================

  // Major Donor - Alumni, Consistent Multi-Year Giver
  {
    id: 'DNR001',
    firstName: 'Emily',
    lastName: 'Sommermann',
    primaryEmail: 'emily.sommermann@techventures.com',
    primaryPhone: '805-555-0101',
    sfAddress: '1425 Riviera Drive, Santa Barbara, CA 93101',
    constituency: 'alumni',
    givingLevel: 'major_donor',
    assignedOfficer: 'Reed Sheard',
    status: 'active',
    createdAt: new Date('2008-09-01'),
    updatedAt: new Date(),
    sfId: 'SF_DNR001',
    lifetimeGiving: 287500,
    totalGiftCount: 47,
    cfyGiftCount: 3,
    lfyGiftCount: 4,
    avgGiftSize: 6117,
    givingFrequency: 'quarterly',
    numberOfFYsGave: 16,
    cfyGiving: 75000,
    lfyGiving: 50000,
    x2fyGiving: 45000,
    x3fyGiving: 40000,
    x4fyGiving: 35000,
    sumLast5Years: 245000,
    cfyWestmontFund: 25000,
    lfyWestmontFund: 20000,
    cfyAthletics: 25000,
    cfyMusic: 25000,
    lastGiftDate: daysAgo(45),
    lastGiftAmount: 25000,
    latestGiftDesignation: 'Scholarship Fund',
    largestGiftAmount: 50000,
    largestGiftDate: new Date('2022-12-15'),
    firstGiftDate: new Date('2008-12-15'),
    firstGiftAmount: 500,
    rfmScore: 95,
    velocityScore: 2.5,
    consistencyScore: 98,
    retentionPattern: '1111111111111111',
    isLYBUNT: false,
    isSYBUNT: false,
    isMajorDonor: true,
    isActive: true,
  },

  // Major Donor - Friend, Recent Large Gift, High Engagement
  {
    id: 'DNR002',
    firstName: 'Marcus',
    lastName: 'Kurschat',
    primaryEmail: 'marcus.kurschat@investco.com',
    primaryPhone: '310-555-0202',
    sfAddress: '2100 Mission Canyon Road, Santa Barbara, CA 93105',
    constituency: 'friend',
    givingLevel: 'major_donor',
    assignedOfficer: 'Neil Anderson',
    status: 'active',
    createdAt: new Date('2015-03-20'),
    updatedAt: new Date(),
    sfId: 'SF_DNR002',
    lifetimeGiving: 450000,
    totalGiftCount: 28,
    cfyGiftCount: 2,
    lfyGiftCount: 3,
    avgGiftSize: 16071,
    givingFrequency: 'quarterly',
    numberOfFYsGave: 9,
    cfyGiving: 125000,
    lfyGiving: 75000,
    x2fyGiving: 65000,
    sumLast5Years: 380000,
    cfyWestmontFund: 50000,
    cfyAthletics: 50000,
    cfyMusic: 25000,
    lastGiftDate: daysAgo(30),
    lastGiftAmount: 50000,
    latestGiftDesignation: 'STEM Programs',
    largestGiftAmount: 100000,
    largestGiftDate: new Date('2023-06-15'),
    firstGiftDate: new Date('2015-03-20'),
    firstGiftAmount: 5000,
    rfmScore: 98,
    velocityScore: 3.0,
    consistencyScore: 95,
    retentionPattern: '111111111',
    isLYBUNT: false,
    isSYBUNT: false,
    isMajorDonor: true,
    isActive: true,
  },

  // Major Donor - Foundation
  {
    id: 'DNR003',
    organizationName: 'Smith Family Foundation',
    primaryEmail: 'grants@smithfoundation.org',
    primaryPhone: '310-555-0808',
    sfAddress: '9000 Wilshire Boulevard, Suite 1200, Los Angeles, CA 90036',
    constituency: 'foundation',
    givingLevel: 'major_donor',
    assignedOfficer: 'Reed Sheard',
    status: 'active',
    createdAt: new Date('2017-09-15'),
    updatedAt: new Date(),
    sfId: 'SF_DNR003',
    lifetimeGiving: 1250000,
    totalGiftCount: 8,
    cfyGiftCount: 1,
    lfyGiftCount: 1,
    avgGiftSize: 156250,
    givingFrequency: 'annual',
    numberOfFYsGave: 7,
    cfyGiving: 250000,
    lfyGiving: 200000,
    x2fyGiving: 175000,
    sumLast5Years: 825000,
    lastGiftDate: daysAgo(120),
    lastGiftAmount: 250000,
    latestGiftDesignation: 'Scholarship Fund',
    largestGiftAmount: 500000,
    largestGiftDate: new Date('2020-07-10'),
    firstGiftDate: new Date('2017-09-15'),
    firstGiftAmount: 100000,
    rfmScore: 90,
    velocityScore: 1.5,
    consistencyScore: 100,
    retentionPattern: '1111111',
    isLYBUNT: false,
    isSYBUNT: false,
    isMajorDonor: true,
    isActive: true,
  },

  // Major Donor - Corporation
  {
    id: 'DNR004',
    organizationName: 'Pacific Tech Industries',
    primaryEmail: 'giving@pacifictech.com',
    primaryPhone: '650-555-0606',
    sfAddress: '5000 Technology Drive, San Francisco, CA 94105',
    constituency: 'corporation',
    givingLevel: 'major_donor',
    assignedOfficer: 'Neil Anderson',
    status: 'active',
    createdAt: new Date('2015-01-15'),
    updatedAt: new Date(),
    sfId: 'SF_DNR004',
    lifetimeGiving: 875000,
    totalGiftCount: 15,
    cfyGiftCount: 2,
    lfyGiftCount: 1,
    avgGiftSize: 58333,
    givingFrequency: 'annual',
    numberOfFYsGave: 10,
    cfyGiving: 200000,
    lfyGiving: 150000,
    x2fyGiving: 125000,
    sumLast5Years: 575000,
    lastGiftDate: daysAgo(90),
    lastGiftAmount: 100000,
    latestGiftDesignation: 'STEM Programs',
    largestGiftAmount: 150000,
    largestGiftDate: new Date('2021-08-30'),
    firstGiftDate: new Date('2015-01-15'),
    firstGiftAmount: 50000,
    rfmScore: 92,
    velocityScore: 2.0,
    consistencyScore: 100,
    retentionPattern: '1111111111',
    isLYBUNT: false,
    isSYBUNT: false,
    isMajorDonor: true,
    isActive: true,
  },

  // Major Donor - Long-time Loyal Alumni
  {
    id: 'DNR005',
    firstName: 'Margaret',
    lastName: 'Sullivan',
    primaryEmail: 'msullivan@sbcglobal.net',
    primaryPhone: '805-555-1313',
    sfAddress: '2200 Cliff Drive, Santa Barbara, CA 93109',
    constituency: 'alumni',
    givingLevel: 'major_donor',
    assignedOfficer: 'Reed Sheard',
    status: 'active',
    createdAt: new Date('1979-06-15'),
    updatedAt: new Date(),
    sfId: 'SF_DNR005',
    lifetimeGiving: 325000,
    totalGiftCount: 142,
    cfyGiftCount: 3,
    lfyGiftCount: 4,
    avgGiftSize: 2289,
    givingFrequency: 'quarterly',
    numberOfFYsGave: 45,
    cfyGiving: 15000,
    lfyGiving: 12000,
    x2fyGiving: 10000,
    sumLast5Years: 55000,
    cfyWestmontFund: 5000,
    cfyMusic: 10000,
    lastGiftDate: daysAgo(15),
    lastGiftAmount: 5000,
    latestGiftDesignation: 'Music Program',
    largestGiftAmount: 25000,
    largestGiftDate: new Date('2010-12-20'),
    firstGiftDate: new Date('1979-06-15'),
    firstGiftAmount: 100,
    rfmScore: 96,
    velocityScore: 1.0,
    consistencyScore: 100,
    retentionPattern: '1111111111111111111111111111111111111111111111',
    isLYBUNT: false,
    isSYBUNT: false,
    isMajorDonor: true,
    isActive: true,
  },

  // =========================================================================
  // LYBUNT DONORS (Last Year But Unfortunately Not This Year)
  // =========================================================================

  // LYBUNT - Parent, High Value
  {
    id: 'DNR006',
    firstName: 'Michael',
    lastName: 'Thompson',
    primaryEmail: 'mthompson@gmail.com',
    primaryPhone: '949-555-0202',
    sfAddress: '8821 Oak Street, Irvine, CA 92617',
    constituency: 'parent',
    givingLevel: 'mid_level',
    assignedOfficer: 'Neil Anderson',
    status: 'active',
    createdAt: new Date('2019-09-01'),
    updatedAt: new Date(),
    sfId: 'SF_DNR006',
    lifetimeGiving: 42000,
    totalGiftCount: 12,
    cfyGiftCount: 0,
    lfyGiftCount: 2,
    avgGiftSize: 3500,
    givingFrequency: 'annual',
    numberOfFYsGave: 5,
    cfyGiving: 0,
    lfyGiving: 10000,
    x2fyGiving: 8000,
    sumLast5Years: 42000,
    lastGiftDate: monthsAgo(14),
    lastGiftAmount: 5000,
    latestGiftDesignation: 'Athletics',
    largestGiftAmount: 10000,
    largestGiftDate: new Date('2022-11-30'),
    firstGiftDate: new Date('2019-09-01'),
    firstGiftAmount: 2500,
    rfmScore: 48,
    velocityScore: -1.0,
    consistencyScore: 80,
    retentionPattern: '111110',
    isLYBUNT: true,
    isSYBUNT: false,
    isMajorDonor: false,
    isActive: false,
  },

  // LYBUNT - Alumni, Multi-year loyal
  {
    id: 'DNR007',
    firstName: 'Sarah',
    lastName: 'Mitchell',
    primaryEmail: 'sarah.mitchell@email.com',
    primaryPhone: '619-555-1717',
    sfAddress: '4512 Harbor View, San Diego, CA 92101',
    constituency: 'alumni',
    givingLevel: 'mid_level',
    assignedOfficer: 'Reed Sheard',
    status: 'active',
    createdAt: new Date('2003-06-15'),
    updatedAt: new Date(),
    sfId: 'SF_DNR007',
    lifetimeGiving: 35000,
    totalGiftCount: 15,
    cfyGiftCount: 0,
    lfyGiftCount: 3,
    avgGiftSize: 2333,
    givingFrequency: 'annual',
    numberOfFYsGave: 12,
    cfyGiving: 0,
    lfyGiving: 8000,
    x2fyGiving: 6000,
    cfyAthletics: 0,
    lfyAthletics: 8000,
    sumLast5Years: 28000,
    lastGiftDate: monthsAgo(15),
    lastGiftAmount: 3000,
    latestGiftDesignation: 'Athletics',
    largestGiftAmount: 5000,
    largestGiftDate: new Date('2020-10-20'),
    firstGiftDate: new Date('2003-06-15'),
    firstGiftAmount: 500,
    rfmScore: 45,
    velocityScore: -1.5,
    consistencyScore: 85,
    retentionPattern: '111111111111110',
    isLYBUNT: true,
    isSYBUNT: false,
    isMajorDonor: false,
    isActive: false,
  },

  // LYBUNT - Alumni, Business School Supporter
  {
    id: 'DNR008',
    firstName: 'Rachel',
    lastName: 'Bennett',
    primaryEmail: 'rbennett@consulting.com',
    primaryPhone: '310-555-1919',
    sfAddress: '3200 Sunset Boulevard, Los Angeles, CA 90026',
    constituency: 'alumni',
    givingLevel: 'leadership',
    assignedOfficer: 'Neil Anderson',
    status: 'active',
    createdAt: new Date('2008-05-10'),
    updatedAt: new Date(),
    sfId: 'SF_DNR008',
    lifetimeGiving: 52000,
    totalGiftCount: 16,
    cfyGiftCount: 0,
    lfyGiftCount: 3,
    avgGiftSize: 3250,
    givingFrequency: 'annual',
    numberOfFYsGave: 14,
    cfyGiving: 0,
    lfyGiving: 12000,
    x2fyGiving: 10000,
    sumLast5Years: 42000,
    lastGiftDate: monthsAgo(13),
    lastGiftAmount: 5000,
    latestGiftDesignation: 'Business School',
    largestGiftAmount: 8000,
    largestGiftDate: new Date('2021-11-30'),
    firstGiftDate: new Date('2008-05-10'),
    firstGiftAmount: 1000,
    rfmScore: 48,
    velocityScore: -1.0,
    consistencyScore: 90,
    retentionPattern: '11111111111110',
    isLYBUNT: true,
    isSYBUNT: false,
    isMajorDonor: false,
    isActive: false,
  },

  // LYBUNT - Friend, Arts Patron
  {
    id: 'DNR009',
    firstName: 'Catherine',
    lastName: 'Edwards',
    primaryEmail: 'cedwards@artscouncil.org',
    primaryPhone: '805-555-2020',
    sfAddress: '1800 State Street, Santa Barbara, CA 93101',
    constituency: 'friend',
    givingLevel: 'leadership',
    assignedOfficer: 'Reed Sheard',
    status: 'active',
    createdAt: new Date('2018-03-20'),
    updatedAt: new Date(),
    sfId: 'SF_DNR009',
    lifetimeGiving: 65000,
    totalGiftCount: 10,
    cfyGiftCount: 0,
    lfyGiftCount: 2,
    avgGiftSize: 6500,
    givingFrequency: 'annual',
    numberOfFYsGave: 6,
    cfyGiving: 0,
    lfyGiving: 18000,
    x2fyGiving: 15000,
    cfyMusic: 0,
    lfyMusic: 18000,
    sumLast5Years: 53000,
    lastGiftDate: monthsAgo(16),
    lastGiftAmount: 8000,
    latestGiftDesignation: 'Arts Programs',
    largestGiftAmount: 15000,
    largestGiftDate: new Date('2022-09-15'),
    firstGiftDate: new Date('2018-03-20'),
    firstGiftAmount: 5000,
    rfmScore: 40,
    velocityScore: -2.0,
    consistencyScore: 85,
    retentionPattern: '1111110',
    isLYBUNT: true,
    isSYBUNT: false,
    isMajorDonor: false,
    isActive: false,
  },

  // =========================================================================
  // SYBUNT DONORS (Some Years But Unfortunately Not This Year - Lapsed)
  // =========================================================================

  // SYBUNT - Alumni, Long Lapsed
  {
    id: 'DNR010',
    firstName: 'David',
    lastName: 'Kim',
    primaryEmail: 'dkim@techcorp.com',
    primaryPhone: '408-555-0404',
    sfAddress: '742 Park Avenue, San Jose, CA 95112',
    constituency: 'alumni',
    givingLevel: 'lapsed',
    assignedOfficer: undefined,
    status: 'active',
    createdAt: new Date('2006-06-01'),
    updatedAt: new Date(),
    sfId: 'SF_DNR010',
    lifetimeGiving: 18500,
    totalGiftCount: 8,
    cfyGiftCount: 0,
    lfyGiftCount: 0,
    avgGiftSize: 2312,
    givingFrequency: 'annual',
    numberOfFYsGave: 8,
    cfyGiving: 0,
    lfyGiving: 0,
    x2fyGiving: 0,
    x3fyGiving: 2500,
    sumLast5Years: 2500,
    lastGiftDate: monthsAgo(36),
    lastGiftAmount: 2500,
    latestGiftDesignation: 'Annual Fund',
    largestGiftAmount: 5000,
    largestGiftDate: new Date('2018-04-15'),
    firstGiftDate: new Date('2006-06-01'),
    firstGiftAmount: 500,
    rfmScore: 22,
    velocityScore: -3.0,
    consistencyScore: 60,
    retentionPattern: '1111111100000',
    isLYBUNT: false,
    isSYBUNT: true,
    isMajorDonor: false,
    isActive: false,
  },

  // =========================================================================
  // CRESCENDO DONORS (Increasing giving)
  // =========================================================================

  // Crescendo - Young Professional Growing
  {
    id: 'DNR011',
    firstName: 'Alex',
    lastName: 'Patel',
    primaryEmail: 'alex.patel@google.com',
    primaryPhone: '650-555-1414',
    sfAddress: '888 Castro Street, Mountain View, CA 94041',
    constituency: 'alumni',
    givingLevel: 'annual',
    assignedOfficer: 'Neil Anderson',
    status: 'active',
    createdAt: new Date('2016-06-01'),
    updatedAt: new Date(),
    sfId: 'SF_DNR011',
    lifetimeGiving: 12500,
    totalGiftCount: 9,
    cfyGiftCount: 2,
    lfyGiftCount: 1,
    avgGiftSize: 1389,
    givingFrequency: 'annual',
    numberOfFYsGave: 8,
    cfyGiving: 5500,
    lfyGiving: 2500,
    x2fyGiving: 1500,
    x3fyGiving: 1000,
    sumLast5Years: 11500,
    lastGiftDate: daysAgo(60),
    lastGiftAmount: 3000,
    latestGiftDesignation: 'STEM Programs',
    largestGiftAmount: 3000,
    largestGiftDate: daysAgo(60),
    firstGiftDate: new Date('2016-06-01'),
    firstGiftAmount: 250,
    rfmScore: 78,
    velocityScore: 2.5,
    consistencyScore: 95,
    retentionPattern: '11111111',
    isLYBUNT: false,
    isSYBUNT: false,
    isMajorDonor: false,
    isActive: true,
  },

  // Crescendo - Recent Major Upgrade
  {
    id: 'DNR012',
    firstName: 'William',
    lastName: 'Anderson',
    primaryEmail: 'w.anderson@andersonlaw.com',
    primaryPhone: '858-555-1010',
    sfAddress: '7890 La Jolla Boulevard, San Diego, CA 92037',
    constituency: 'alumni',
    givingLevel: 'leadership',
    assignedOfficer: 'Reed Sheard',
    status: 'active',
    createdAt: new Date('1999-05-15'),
    updatedAt: new Date(),
    sfId: 'SF_DNR012',
    lifetimeGiving: 95000,
    totalGiftCount: 22,
    cfyGiftCount: 2,
    lfyGiftCount: 1,
    avgGiftSize: 4318,
    givingFrequency: 'annual',
    numberOfFYsGave: 18,
    cfyGiving: 75000,
    lfyGiving: 5000,
    x2fyGiving: 4000,
    sumLast5Years: 88000,
    cfyMusic: 75000,
    lastGiftDate: daysAgo(30),
    lastGiftAmount: 50000,
    latestGiftDesignation: 'Music Program',
    largestGiftAmount: 50000,
    largestGiftDate: daysAgo(30),
    firstGiftDate: new Date('1999-05-15'),
    firstGiftAmount: 500,
    rfmScore: 94,
    velocityScore: 3.0,
    consistencyScore: 100,
    retentionPattern: '111111111111111111',
    isLYBUNT: false,
    isSYBUNT: false,
    isMajorDonor: false, // Just became major with upgrade
    isActive: true,
  },

  // =========================================================================
  // MIDDLE TIER PROSPECTS (Hidden gems)
  // =========================================================================

  // Middle Tier - High RFM but undergiving
  {
    id: 'DNR013',
    firstName: 'Richard',
    lastName: 'Foster',
    primaryEmail: 'rfoster@fosterventures.com',
    primaryPhone: '949-555-1212',
    sfAddress: '15000 Pacific Coast Highway, Laguna Beach, CA 92651',
    constituency: 'friend',
    givingLevel: 'annual',
    assignedOfficer: undefined, // Unassigned
    status: 'active',
    createdAt: new Date('2023-11-01'),
    updatedAt: new Date(),
    sfId: 'SF_DNR013',
    lifetimeGiving: 5000,
    totalGiftCount: 2,
    cfyGiftCount: 1,
    lfyGiftCount: 1,
    avgGiftSize: 2500,
    givingFrequency: 'annual',
    numberOfFYsGave: 2,
    cfyGiving: 2000,
    lfyGiving: 3000,
    sumLast5Years: 5000,
    lastGiftDate: daysAgo(120),
    lastGiftAmount: 2000,
    latestGiftDesignation: 'Unrestricted',
    largestGiftAmount: 3000,
    largestGiftDate: monthsAgo(14),
    firstGiftDate: new Date('2023-11-01'),
    firstGiftAmount: 3000,
    rfmScore: 72,
    velocityScore: 0.5,
    consistencyScore: 100,
    retentionPattern: '11',
    isLYBUNT: false,
    isSYBUNT: false,
    isMajorDonor: false,
    isActive: true,
  },

  // =========================================================================
  // UNASSIGNED DONORS (Need officer assignment)
  // =========================================================================

  // Unassigned - High Value without Officer
  {
    id: 'DNR014',
    firstName: 'Jennifer',
    lastName: 'Martinez',
    primaryEmail: 'jen.martinez@sbfoundation.org',
    primaryPhone: '805-555-0303',
    sfAddress: '2100 Mission Canyon Road, Santa Barbara, CA 93105',
    constituency: 'friend',
    givingLevel: 'leadership',
    assignedOfficer: undefined, // Unassigned!
    status: 'active',
    createdAt: new Date('2020-01-15'),
    updatedAt: new Date(),
    sfId: 'SF_DNR014',
    lifetimeGiving: 28000,
    totalGiftCount: 6,
    cfyGiftCount: 2,
    lfyGiftCount: 2,
    avgGiftSize: 4667,
    givingFrequency: 'annual',
    numberOfFYsGave: 4,
    cfyGiving: 12000,
    lfyGiving: 8000,
    sumLast5Years: 28000,
    lastGiftDate: daysAgo(45),
    lastGiftAmount: 6000,
    latestGiftDesignation: 'Scholarship Fund',
    largestGiftAmount: 6000,
    largestGiftDate: daysAgo(45),
    firstGiftDate: new Date('2020-01-15'),
    firstGiftAmount: 2000,
    rfmScore: 85,
    velocityScore: 2.0,
    consistencyScore: 100,
    retentionPattern: '1111',
    isLYBUNT: false,
    isSYBUNT: false,
    isMajorDonor: false,
    isActive: true,
  },

  // =========================================================================
  // LOCATION-BASED DONORS (Denver area for trip planning)
  // =========================================================================

  {
    id: 'DNR015',
    firstName: 'Thomas',
    lastName: 'Wilson',
    primaryEmail: 'twilson@denvertech.com',
    primaryPhone: '303-555-1515',
    sfAddress: '1500 Market Street, Denver, CO 80202',
    constituency: 'alumni',
    givingLevel: 'mid_level',
    assignedOfficer: 'Reed Sheard',
    status: 'active',
    createdAt: new Date('2015-06-01'),
    updatedAt: new Date(),
    sfId: 'SF_DNR015',
    lifetimeGiving: 35000,
    totalGiftCount: 12,
    cfyGiftCount: 2,
    lfyGiftCount: 2,
    avgGiftSize: 2917,
    givingFrequency: 'annual',
    numberOfFYsGave: 9,
    cfyGiving: 8000,
    lfyGiving: 6000,
    sumLast5Years: 28000,
    lastGiftDate: daysAgo(60),
    lastGiftAmount: 4000,
    latestGiftDesignation: 'Annual Fund',
    largestGiftAmount: 5000,
    firstGiftDate: new Date('2015-06-01'),
    firstGiftAmount: 1000,
    rfmScore: 75,
    velocityScore: 1.0,
    consistencyScore: 90,
    retentionPattern: '111111111',
    isLYBUNT: false,
    isSYBUNT: false,
    isMajorDonor: false,
    isActive: true,
  },

  {
    id: 'DNR016',
    firstName: 'Amanda',
    lastName: 'Chen',
    primaryEmail: 'achen@coloradofund.org',
    primaryPhone: '303-555-1616',
    sfAddress: '2000 Blake Street, Denver, CO 80205',
    constituency: 'friend',
    givingLevel: 'leadership',
    assignedOfficer: 'Reed Sheard',
    status: 'active',
    createdAt: new Date('2018-09-01'),
    updatedAt: new Date(),
    sfId: 'SF_DNR016',
    lifetimeGiving: 55000,
    totalGiftCount: 8,
    cfyGiftCount: 1,
    lfyGiftCount: 2,
    avgGiftSize: 6875,
    givingFrequency: 'annual',
    numberOfFYsGave: 6,
    cfyGiving: 15000,
    lfyGiving: 12000,
    sumLast5Years: 47000,
    lastGiftDate: daysAgo(90),
    lastGiftAmount: 15000,
    latestGiftDesignation: 'Scholarship Fund',
    largestGiftAmount: 15000,
    firstGiftDate: new Date('2018-09-01'),
    firstGiftAmount: 5000,
    rfmScore: 82,
    velocityScore: 1.5,
    consistencyScore: 95,
    retentionPattern: '111111',
    isLYBUNT: false,
    isSYBUNT: false,
    isMajorDonor: false,
    isActive: true,
  },

  // =========================================================================
  // FIRST-TIME DONORS
  // =========================================================================

  {
    id: 'DNR017',
    firstName: 'Sophia',
    lastName: 'Chen',
    primaryEmail: 'sophia.chen@gmail.com',
    primaryPhone: '626-555-0505',
    sfAddress: '1523 Maple Street, Pasadena, CA 91101',
    constituency: 'alumni',
    givingLevel: 'first_time',
    assignedOfficer: undefined,
    status: 'active',
    createdAt: new Date('2024-06-15'),
    updatedAt: new Date(),
    sfId: 'SF_DNR017',
    lifetimeGiving: 500,
    totalGiftCount: 1,
    cfyGiftCount: 1,
    lfyGiftCount: 0,
    avgGiftSize: 500,
    givingFrequency: 'one-time',
    numberOfFYsGave: 1,
    cfyGiving: 500,
    lfyGiving: 0,
    sumLast5Years: 500,
    lastGiftDate: daysAgo(180),
    lastGiftAmount: 500,
    latestGiftDesignation: 'Annual Fund',
    largestGiftAmount: 500,
    firstGiftDate: daysAgo(180),
    firstGiftAmount: 500,
    rfmScore: 65,
    velocityScore: 0,
    consistencyScore: 100,
    retentionPattern: '1',
    isLYBUNT: false,
    isSYBUNT: false,
    isMajorDonor: false,
    isActive: true,
  },

  // =========================================================================
  // MONTHLY SUSTAINERS
  // =========================================================================

  {
    id: 'DNR018',
    firstName: 'Robert',
    lastName: 'Johnson',
    primaryEmail: 'rob.johnson@email.com',
    primaryPhone: '805-555-0707',
    sfAddress: '456 Garden Street, Santa Barbara, CA 93101',
    constituency: 'friend',
    givingLevel: 'annual',
    assignedOfficer: undefined,
    status: 'active',
    createdAt: new Date('2012-01-01'),
    updatedAt: new Date(),
    sfId: 'SF_DNR018',
    lifetimeGiving: 14400,
    totalGiftCount: 144,
    cfyGiftCount: 12,
    lfyGiftCount: 12,
    avgGiftSize: 100,
    givingFrequency: 'monthly',
    numberOfFYsGave: 12,
    cfyGiving: 1200,
    lfyGiving: 1200,
    sumLast5Years: 6000,
    lastGiftDate: daysAgo(5),
    lastGiftAmount: 100,
    latestGiftDesignation: 'Unrestricted',
    largestGiftAmount: 100,
    firstGiftDate: new Date('2012-01-01'),
    firstGiftAmount: 100,
    rfmScore: 88,
    velocityScore: 0,
    consistencyScore: 100,
    retentionPattern: '111111111111',
    isLYBUNT: false,
    isSYBUNT: false,
    isMajorDonor: false,
    isActive: true,
  },

  // =========================================================================
  // MORE LYBUNT DONORS (for testing bulk detection)
  // =========================================================================

  {
    id: 'DNR019',
    firstName: 'Kevin',
    lastName: 'Nguyen',
    primaryEmail: 'knguyen@techfirm.com',
    primaryPhone: '408-555-2121',
    sfAddress: '5600 Valley Drive, San Jose, CA 95128',
    constituency: 'alumni',
    givingLevel: 'mid_level',
    status: 'active',
    createdAt: new Date('2013-06-01'),
    updatedAt: new Date(),
    sfId: 'SF_DNR019',
    lifetimeGiving: 24000,
    totalGiftCount: 10,
    cfyGiftCount: 0,
    lfyGiftCount: 2,
    avgGiftSize: 2400,
    givingFrequency: 'annual',
    numberOfFYsGave: 9,
    cfyGiving: 0,
    lfyGiving: 7000,
    sumLast5Years: 21000,
    lastGiftDate: monthsAgo(14),
    lastGiftAmount: 3000,
    latestGiftDesignation: 'Engineering Programs',
    rfmScore: 44,
    retentionPattern: '1111111110',
    isLYBUNT: true,
    isSYBUNT: false,
    isActive: false,
  },

  {
    id: 'DNR020',
    firstName: 'Linda',
    lastName: 'Parker',
    primaryEmail: 'lparker@gmail.com',
    primaryPhone: '714-555-2222',
    sfAddress: '920 Maple Avenue, Anaheim, CA 92801',
    constituency: 'parent',
    givingLevel: 'annual',
    status: 'active',
    createdAt: new Date('2020-10-01'),
    updatedAt: new Date(),
    sfId: 'SF_DNR020',
    lifetimeGiving: 18500,
    totalGiftCount: 7,
    cfyGiftCount: 0,
    lfyGiftCount: 2,
    avgGiftSize: 2643,
    givingFrequency: 'annual',
    numberOfFYsGave: 4,
    cfyGiving: 0,
    lfyGiving: 6000,
    sumLast5Years: 18500,
    lastGiftDate: monthsAgo(13),
    lastGiftAmount: 2500,
    latestGiftDesignation: 'Annual Fund',
    rfmScore: 36,
    retentionPattern: '11110',
    isLYBUNT: true,
    isSYBUNT: false,
    isActive: false,
  },
];

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

export function getDonorById(id: string): Donor | undefined {
  return mockDonors.find(d => d.id === id);
}

export function getDonorByName(name: string): Donor | undefined {
  const lowerName = name.toLowerCase();
  return mockDonors.find(d => {
    const fullName = `${d.firstName || ''} ${d.lastName || d.organizationName || ''}`.toLowerCase();
    return fullName.includes(lowerName);
  });
}

export function searchDonors(query: string): Donor[] {
  const lowerQuery = query.toLowerCase();
  return mockDonors.filter(d => {
    const fullName = `${d.firstName || ''} ${d.lastName || d.organizationName || ''}`.toLowerCase();
    const email = (d.primaryEmail || '').toLowerCase();
    return fullName.includes(lowerQuery) || email.includes(lowerQuery);
  });
}

export function getDonorsByConstituency(constituency: string): Donor[] {
  return mockDonors.filter(d => d.constituency === constituency);
}

export function getLYBUNTDonors(): Donor[] {
  return mockDonors.filter(d => d.isLYBUNT);
}

export function getSYBUNTDonors(): Donor[] {
  return mockDonors.filter(d => d.isSYBUNT);
}

export function getMajorDonors(): Donor[] {
  return mockDonors.filter(d => d.isMajorDonor || d.lifetimeGiving >= 100000);
}

export function getActiveDonors(): Donor[] {
  return mockDonors.filter(d => d.isActive);
}

export function getUnassignedDonors(minLifetimeGiving = 5000): Donor[] {
  return mockDonors.filter(d => !d.assignedOfficer && d.lifetimeGiving >= minLifetimeGiving);
}

export function getDonorsByOfficer(officerName: string): Donor[] {
  const lowerName = officerName.toLowerCase();
  return mockDonors.filter(d =>
    d.assignedOfficer && d.assignedOfficer.toLowerCase().includes(lowerName)
  );
}

export function getDonorsByLocation(city?: string, state?: string): Donor[] {
  return mockDonors.filter(d => {
    const address = d.sfAddress || '';
    if (city && !address.toLowerCase().includes(city.toLowerCase())) return false;
    if (state && !address.toLowerCase().includes(state.toLowerCase())) return false;
    return true;
  });
}

export function getCrescendoDonors(): Donor[] {
  return mockDonors.filter(d => {
    if (!d.cfyGiving || !d.lfyGiving) return false;
    const growth = ((d.cfyGiving - d.lfyGiving) / d.lfyGiving) * 100;
    return growth >= 20; // 20%+ growth
  });
}

export default mockDonors;
