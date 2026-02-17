/**
 * Tool: get_student_financialaid_data
 *
 * Retrieves financial aid information including outstanding balances,
 * holds, and aid packages from actual mock data.
 */

import { tool } from 'ai';
import { z } from 'zod';
import type { FinancialAidData } from '../../types';
import { getStudentById, getStudentFinancialData } from '../../shared/data-fetchers';
import { mockFinancialAidPackages } from '@/lib/mock-data/financial';

export async function getStudentFinancialAidData(
  student_id: string
): Promise<FinancialAidData | null> {
  const student = getStudentById(student_id);

  if (!student) {
    return null;
  }

  const financialData = getStudentFinancialData(student_id);
  const aidPackage = mockFinancialAidPackages.find((a) => a.student_id === student_id);

  const data: FinancialAidData = {
    student_id: student.student_id,
    outstanding_balance: financialData.outstanding_balance,
    holds: financialData.hold_details.map((h) => ({
      hold_type: h.category,
      source: h.category === 'Financial' ? "Bursar's Office" : 'Registrar',
      description: h.reason,
      amount: h.amount_owed || 0,
    })),
    aid_packages: getAidPackages(aidPackage, student),
  };

  return data;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getAidPackages(aidPackage: any, student: any) {
  const packages = [];

  // Use actual aid package data if available
  if (aidPackage) {
    if (aidPackage.federal_pell_grant > 0) {
      packages.push({
        package_type: 'Federal Pell Grant',
        amount: aidPackage.federal_pell_grant,
        status: aidPackage.disbursement_status === 'Full' ? 'disbursed' as const : 'awarded' as const,
      });
    }
    if (aidPackage.federal_direct_loan_sub > 0) {
      packages.push({
        package_type: 'Federal Direct Loan (Subsidized)',
        amount: aidPackage.federal_direct_loan_sub,
        status: 'accepted' as const,
      });
    }
    if (aidPackage.federal_direct_loan_unsub > 0) {
      packages.push({
        package_type: 'Federal Direct Loan (Unsubsidized)',
        amount: aidPackage.federal_direct_loan_unsub,
        status: 'accepted' as const,
      });
    }
    if (aidPackage.institutional_scholarships > 0) {
      packages.push({
        package_type: 'Institutional Scholarship',
        amount: aidPackage.institutional_scholarships,
        status: 'disbursed' as const,
      });
    }
    if (aidPackage.merit_scholarships > 0) {
      packages.push({
        package_type: 'Merit Scholarship',
        amount: aidPackage.merit_scholarships,
        status: 'disbursed' as const,
      });
    }
    if (aidPackage.state_grants > 0) {
      packages.push({
        package_type: 'State Grant',
        amount: aidPackage.state_grants,
        status: 'accepted' as const,
      });
    }
    if (aidPackage.external_scholarships > 0) {
      packages.push({
        package_type: 'External Scholarship',
        amount: aidPackage.external_scholarships,
        status: 'disbursed' as const,
      });
    }
    return packages;
  }

  // Fallback to generated data if no actual package exists
  if (student.cumulative_gpa > 3.0) {
    packages.push({
      package_type: 'Merit Scholarship',
      amount: 5000,
      status: 'disbursed' as const,
    });
  }

  if (student.residency_status !== 'Non-Resident') {
    packages.push({
      package_type: 'State Grant',
      amount: 3000,
      status: 'accepted' as const,
    });
  }

  packages.push({
    package_type: 'Federal Pell Grant',
    amount: 6495,
    status: 'awarded' as const,
  });

  return packages;
}

export const getStudentFinancialAidDataTool = tool({
  description:
    'Get financial aid and bursar information for a student including outstanding balances, financial holds, and aid packages. Critical for understanding financial barriers to enrollment.',
  inputSchema: z.object({
    student_id: z.string().describe('The unique student ID'),
  }),
  execute: async ({ student_id }) => {
    const data = await getStudentFinancialAidData(student_id);

    if (!data) {
      return {
        success: false,
        error: `Student with ID ${student_id} not found`,
      };
    }

    return {
      success: true,
      data,
    };
  },
});
