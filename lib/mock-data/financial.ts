/**
 * Mock Financial Data
 * Based on: Financial Account/Invoice, Hold from data_model.md
 * Billing, financial aid, and payment records
 */

export interface StudentInvoice {
  invoice_id: string;
  student_id: string;
  term_id: string;
  term_name: string;
  billing_start_date: string;
  billing_end_date: string;

  // Charges
  total_charges: number;
  tuition: number;
  housing: number;
  meal_plan: number;
  fees: number;
  other_charges: number;

  // Credits/Payments
  total_credits: number;
  financial_aid: number;
  scholarships: number;
  payments_made: number;

  // Balance
  balance: number;
  payment_due_date: string;
  registered_units: number;
  status: 'Paid' | 'Partial' | 'Overdue' | 'Pending';
}

export interface FinancialAidPackage {
  package_id: string;
  student_id: string;
  aid_year: string;
  total_aid_offered: number;
  total_aid_accepted: number;
  total_aid_disbursed: number;

  // Federal Aid
  federal_pell_grant: number;
  federal_direct_loan_sub: number;
  federal_direct_loan_unsub: number;
  federal_work_study: number;

  // Institutional Aid
  institutional_grants: number;
  institutional_scholarships: number;
  merit_scholarships: number;

  // State Aid
  state_grants: number;

  // External Aid
  external_scholarships: number;

  // Status
  verification_status: 'Complete' | 'Pending' | 'Not Required';
  disbursement_status: 'Full' | 'Partial' | 'Pending' | 'Held';
  holds: string[];
}

export interface FinancialHold {
  hold_id: string;
  student_id: string;
  category: 'Financial' | 'Academic' | 'Administrative' | 'Library' | 'Parking' | 'Housing';
  status: 'Active' | 'Resolved' | 'Pending';
  start_date: string;
  end_date?: string;
  reason: string;
  resolution?: string;
  amount_owed?: number;
  blocks_registration: boolean;
  blocks_transcripts: boolean;
  blocks_graduation: boolean;
}

export interface PaymentPlan {
  plan_id: string;
  student_id: string;
  term_id: string;
  total_amount: number;
  down_payment: number;
  monthly_installment: number;
  number_of_payments: number;
  payments_made: number;
  next_payment_date: string;
  next_payment_amount: number;
  status: 'Active' | 'Completed' | 'Defaulted' | 'Cancelled';
}

// Mock Invoices
export const mockInvoices: StudentInvoice[] = [
  // STU001 - Sarah Martinez (Has balance)
  {
    invoice_id: 'INV001',
    student_id: 'STU001',
    term_id: 'TERM001',
    term_name: 'Fall 2024',
    billing_start_date: '2024-08-01',
    billing_end_date: '2024-12-31',
    total_charges: 18500,
    tuition: 12000,
    housing: 4500,
    meal_plan: 1500,
    fees: 500,
    other_charges: 0,
    total_credits: 15000,
    financial_aid: 8000,
    scholarships: 5000,
    payments_made: 2000,
    balance: 3500,
    payment_due_date: '2024-12-15',
    registered_units: 12,
    status: 'Partial',
  },

  // STU002 - Marcus Johnson (Paid in full)
  {
    invoice_id: 'INV002',
    student_id: 'STU002',
    term_id: 'TERM001',
    term_name: 'Fall 2024',
    billing_start_date: '2024-08-01',
    billing_end_date: '2024-12-31',
    total_charges: 22000,
    tuition: 15000,
    housing: 5000,
    meal_plan: 1500,
    fees: 500,
    other_charges: 0,
    total_credits: 22000,
    financial_aid: 10000,
    scholarships: 8000,
    payments_made: 4000,
    balance: 0,
    payment_due_date: '2024-12-15',
    registered_units: 15,
    status: 'Paid',
  },

  // STU003 - Emily Chen (Small balance)
  {
    invoice_id: 'INV003',
    student_id: 'STU003',
    term_id: 'TERM001',
    term_name: 'Fall 2024',
    billing_start_date: '2024-08-01',
    billing_end_date: '2024-12-31',
    total_charges: 19500,
    tuition: 13000,
    housing: 4500,
    meal_plan: 1500,
    fees: 500,
    other_charges: 0,
    total_credits: 18500,
    financial_aid: 9000,
    scholarships: 7000,
    payments_made: 2500,
    balance: 1000,
    payment_due_date: '2024-12-15',
    registered_units: 15,
    status: 'Partial',
  },

  // STU006 - Michael Thompson (Overdue balance)
  {
    invoice_id: 'INV006',
    student_id: 'STU006',
    term_id: 'TERM001',
    term_name: 'Fall 2024',
    billing_start_date: '2024-08-01',
    billing_end_date: '2024-12-31',
    total_charges: 20000,
    tuition: 14000,
    housing: 4000,
    meal_plan: 1500,
    fees: 500,
    other_charges: 0,
    total_credits: 14000,
    financial_aid: 7000,
    scholarships: 3000,
    payments_made: 4000,
    balance: 6000,
    payment_due_date: '2024-11-15',
    registered_units: 12,
    status: 'Overdue',
  },

  // STU014 - Carlos Mendez (Veteran, GI Bill)
  {
    invoice_id: 'INV014',
    student_id: 'STU014',
    term_id: 'TERM001',
    term_name: 'Fall 2024',
    billing_start_date: '2024-08-01',
    billing_end_date: '2024-12-31',
    total_charges: 21000,
    tuition: 14000,
    housing: 5000,
    meal_plan: 1500,
    fees: 500,
    other_charges: 0,
    total_credits: 21000,
    financial_aid: 18000,
    scholarships: 3000,
    payments_made: 0,
    balance: 0,
    payment_due_date: '2024-12-15',
    registered_units: 15,
    status: 'Paid',
  },

  // STU019 - Ashley Martinez (Financial Crisis)
  {
    invoice_id: 'INV019',
    student_id: 'STU019',
    term_id: 'TERM001',
    term_name: 'Fall 2024',
    billing_start_date: '2024-08-01',
    billing_end_date: '2024-12-31',
    total_charges: 19000,
    tuition: 12000,
    housing: 5000,
    meal_plan: 1500,
    fees: 500,
    other_charges: 0,
    total_credits: 11000,
    financial_aid: 8000,
    scholarships: 3000,
    payments_made: 0,
    balance: 8000,
    payment_due_date: '2024-11-20',
    registered_units: 12,
    status: 'Overdue',
  },

  // STU020 - Daniel Kim (Graduating with Honors, Paid)
  {
    invoice_id: 'INV020',
    student_id: 'STU020',
    term_id: 'TERM001',
    term_name: 'Fall 2024',
    billing_start_date: '2024-08-01',
    billing_end_date: '2024-12-31',
    total_charges: 16000,
    tuition: 10000,
    housing: 4000,
    meal_plan: 1500,
    fees: 500,
    other_charges: 0,
    total_credits: 16000,
    financial_aid: 5000,
    scholarships: 8000,
    payments_made: 3000,
    balance: 0,
    payment_due_date: '2024-12-15',
    registered_units: 9,
    status: 'Paid',
  },

  // STU021 - Rachel Thompson (Certificate Student)
  {
    invoice_id: 'INV021',
    student_id: 'STU021',
    term_id: 'TERM001',
    term_name: 'Fall 2024',
    billing_start_date: '2024-08-01',
    billing_end_date: '2024-12-31',
    total_charges: 5500,
    tuition: 5000,
    housing: 0,
    meal_plan: 0,
    fees: 500,
    other_charges: 0,
    total_credits: 5500,
    financial_aid: 0,
    scholarships: 0,
    payments_made: 5500,
    balance: 0,
    payment_due_date: '2024-12-15',
    registered_units: 6,
    status: 'Paid',
  },
];

// Mock Financial Aid Packages
export const mockFinancialAidPackages: FinancialAidPackage[] = [
  {
    package_id: 'AID001',
    student_id: 'STU001',
    aid_year: '2024-2025',
    total_aid_offered: 18000,
    total_aid_accepted: 18000,
    total_aid_disbursed: 16000,
    federal_pell_grant: 6500,
    federal_direct_loan_sub: 3500,
    federal_direct_loan_unsub: 2000,
    federal_work_study: 1000,
    institutional_grants: 3000,
    institutional_scholarships: 2000,
    merit_scholarships: 0,
    state_grants: 0,
    external_scholarships: 0,
    verification_status: 'Complete',
    disbursement_status: 'Partial',
    holds: [],
  },
  {
    package_id: 'AID002',
    student_id: 'STU002',
    aid_year: '2024-2025',
    total_aid_offered: 20000,
    total_aid_accepted: 20000,
    total_aid_disbursed: 20000,
    federal_pell_grant: 5000,
    federal_direct_loan_sub: 3500,
    federal_direct_loan_unsub: 2000,
    federal_work_study: 1500,
    institutional_grants: 4000,
    institutional_scholarships: 3000,
    merit_scholarships: 1000,
    state_grants: 0,
    external_scholarships: 0,
    verification_status: 'Complete',
    disbursement_status: 'Full',
    holds: [],
  },
  {
    package_id: 'AID003',
    student_id: 'STU003',
    aid_year: '2024-2025',
    total_aid_offered: 16000,
    total_aid_accepted: 16000,
    total_aid_disbursed: 16000,
    federal_pell_grant: 4000,
    federal_direct_loan_sub: 3500,
    federal_direct_loan_unsub: 2000,
    federal_work_study: 1000,
    institutional_grants: 3000,
    institutional_scholarships: 2000,
    merit_scholarships: 500,
    state_grants: 0,
    external_scholarships: 0,
    verification_status: 'Complete',
    disbursement_status: 'Full',
    holds: [],
  },
  {
    package_id: 'AID005',
    student_id: 'STU005',
    aid_year: '2024-2025',
    total_aid_offered: 15000,
    total_aid_accepted: 15000,
    total_aid_disbursed: 15000,
    federal_pell_grant: 0,
    federal_direct_loan_sub: 0,
    federal_direct_loan_unsub: 5000,
    federal_work_study: 0,
    institutional_grants: 0,
    institutional_scholarships: 5000,
    merit_scholarships: 5000,
    state_grants: 0,
    external_scholarships: 0,
    verification_status: 'Not Required',
    disbursement_status: 'Full',
    holds: [],
  },
  {
    package_id: 'AID006',
    student_id: 'STU006',
    aid_year: '2024-2025',
    total_aid_offered: 14000,
    total_aid_accepted: 14000,
    total_aid_disbursed: 10000,
    federal_pell_grant: 4000,
    federal_direct_loan_sub: 3500,
    federal_direct_loan_unsub: 3500,
    federal_work_study: 0,
    institutional_grants: 2000,
    institutional_scholarships: 1000,
    merit_scholarships: 0,
    state_grants: 0,
    external_scholarships: 0,
    verification_status: 'Pending',
    disbursement_status: 'Held',
    holds: ['Verification Required'],
  },

  // STU014 - Carlos Mendez (Veteran, GI Bill)
  {
    package_id: 'AID014',
    student_id: 'STU014',
    aid_year: '2024-2025',
    total_aid_offered: 21000,
    total_aid_accepted: 21000,
    total_aid_disbursed: 18000,
    federal_pell_grant: 0,
    federal_direct_loan_sub: 0,
    federal_direct_loan_unsub: 0,
    federal_work_study: 0,
    institutional_grants: 0,
    institutional_scholarships: 3000,
    merit_scholarships: 0,
    state_grants: 0,
    external_scholarships: 18000,
    verification_status: 'Complete',
    disbursement_status: 'Partial',
    holds: [],
  },

  // STU019 - Ashley Martinez (Financial Crisis)
  {
    package_id: 'AID019',
    student_id: 'STU019',
    aid_year: '2024-2025',
    total_aid_offered: 16000,
    total_aid_accepted: 16000,
    total_aid_disbursed: 8000,
    federal_pell_grant: 6500,
    federal_direct_loan_sub: 3500,
    federal_direct_loan_unsub: 3000,
    federal_work_study: 1500,
    institutional_grants: 1500,
    institutional_scholarships: 0,
    merit_scholarships: 0,
    state_grants: 0,
    external_scholarships: 0,
    verification_status: 'Pending',
    disbursement_status: 'Held',
    holds: ['SAP Warning', 'Verification Required'],
  },

  // STU020 - Daniel Kim (Graduating with Honors)
  {
    package_id: 'AID020',
    student_id: 'STU020',
    aid_year: '2024-2025',
    total_aid_offered: 15000,
    total_aid_accepted: 15000,
    total_aid_disbursed: 15000,
    federal_pell_grant: 0,
    federal_direct_loan_sub: 0,
    federal_direct_loan_unsub: 2000,
    federal_work_study: 0,
    institutional_grants: 0,
    institutional_scholarships: 5000,
    merit_scholarships: 8000,
    state_grants: 0,
    external_scholarships: 0,
    verification_status: 'Not Required',
    disbursement_status: 'Full',
    holds: [],
  },
];

// Mock Financial Holds
export const mockFinancialHolds: FinancialHold[] = [
  {
    hold_id: 'HOLD001',
    student_id: 'STU001',
    category: 'Financial',
    status: 'Active',
    start_date: '2024-11-01',
    reason: 'Outstanding balance from Fall 2024',
    amount_owed: 3500,
    blocks_registration: true,
    blocks_transcripts: true,
    blocks_graduation: true,
  },
  {
    hold_id: 'HOLD002',
    student_id: 'STU006',
    category: 'Financial',
    status: 'Active',
    start_date: '2024-10-15',
    reason: 'Overdue payment - Fall 2024',
    amount_owed: 6000,
    blocks_registration: true,
    blocks_transcripts: true,
    blocks_graduation: true,
  },
  {
    hold_id: 'HOLD003',
    student_id: 'STU006',
    category: 'Administrative',
    status: 'Active',
    start_date: '2024-11-01',
    reason: 'Financial aid verification required',
    blocks_registration: true,
    blocks_transcripts: false,
    blocks_graduation: false,
  },
  {
    hold_id: 'HOLD004',
    student_id: 'STU003',
    category: 'Library',
    status: 'Resolved',
    start_date: '2024-10-01',
    end_date: '2024-10-15',
    reason: 'Overdue library books',
    resolution: 'Books returned',
    blocks_registration: false,
    blocks_transcripts: true,
    blocks_graduation: false,
  },

  // STU011 - Tyler Brooks (Suspended)
  {
    hold_id: 'HOLD011',
    student_id: 'STU011',
    category: 'Academic',
    status: 'Active',
    start_date: '2024-05-20',
    reason: 'Academic suspension - GPA below 1.5 for two consecutive terms',
    blocks_registration: true,
    blocks_transcripts: false,
    blocks_graduation: true,
  },

  // STU019 - Ashley Martinez (Financial Crisis)
  {
    hold_id: 'HOLD019A',
    student_id: 'STU019',
    category: 'Financial',
    status: 'Active',
    start_date: '2024-11-21',
    reason: 'Overdue payment - $8,000 balance past due',
    amount_owed: 8000,
    blocks_registration: true,
    blocks_transcripts: true,
    blocks_graduation: true,
  },
  {
    hold_id: 'HOLD019B',
    student_id: 'STU019',
    category: 'Administrative',
    status: 'Active',
    start_date: '2024-11-15',
    reason: 'Financial aid verification documents required',
    blocks_registration: true,
    blocks_transcripts: false,
    blocks_graduation: false,
  },
];

// Mock Payment Plans
export const mockPaymentPlans: PaymentPlan[] = [
  {
    plan_id: 'PLAN001',
    student_id: 'STU001',
    term_id: 'TERM001',
    total_amount: 3500,
    down_payment: 500,
    monthly_installment: 750,
    number_of_payments: 4,
    payments_made: 1,
    next_payment_date: '2024-12-01',
    next_payment_amount: 750,
    status: 'Active',
  },
  {
    plan_id: 'PLAN002',
    student_id: 'STU003',
    term_id: 'TERM001',
    total_amount: 1000,
    down_payment: 200,
    monthly_installment: 400,
    number_of_payments: 2,
    payments_made: 1,
    next_payment_date: '2024-12-01',
    next_payment_amount: 400,
    status: 'Active',
  },
  {
    plan_id: 'PLAN003',
    student_id: 'STU006',
    term_id: 'TERM001',
    total_amount: 6000,
    down_payment: 1000,
    monthly_installment: 1250,
    number_of_payments: 4,
    payments_made: 2,
    next_payment_date: '2024-11-15',
    next_payment_amount: 1250,
    status: 'Defaulted',
  },
];

// Helper functions
export function getInvoiceByStudent(studentId: string): StudentInvoice | undefined {
  return mockInvoices.find(i => i.student_id === studentId);
}

export function getFinancialAidPackage(studentId: string): FinancialAidPackage | undefined {
  return mockFinancialAidPackages.find(a => a.student_id === studentId);
}

export function getActiveHolds(studentId: string): FinancialHold[] {
  return mockFinancialHolds.filter(h => h.student_id === studentId && h.status === 'Active');
}

export function hasRegistrationHold(studentId: string): boolean {
  return mockFinancialHolds.some(
    h => h.student_id === studentId && h.status === 'Active' && h.blocks_registration
  );
}

export function getPaymentPlan(studentId: string): PaymentPlan | undefined {
  return mockPaymentPlans.find(p => p.student_id === studentId && p.status === 'Active');
}

export function getTotalOutstandingBalance(studentId: string): number {
  const holds = getActiveHolds(studentId);
  return holds.reduce((sum, hold) => sum + (hold.amount_owed || 0), 0);
}
