/**
 * API Route: /api/donors/caseload
 *
 * Returns donors for @mention functionality in advancement chat.
 * Includes basic donor info needed for mention dropdown.
 */

import { NextRequest, NextResponse } from "next/server";
import { mockDonors } from "@/lib/mock-data/donors";

export async function GET(req: NextRequest) {
  const advisorId = req.nextUrl.searchParams.get("advisorId");

  // For advancement, we return all donors (advancement staff typically work with all donors)
  // In a real system, you might filter by assigned portfolio or other criteria

  // Return simplified donor data for mentions
  const mentionableDonors = mockDonors.map((donor) => ({
    donor_id: donor.donor_id,
    first_name: donor.first_name,
    last_name: donor.last_name,
    organization_name: donor.organization_name,
    primary_email: donor.primary_email,
    constituency: donor.constituency,
    giving_level: donor.giving_level,
    lifetime_giving: donor.lifetime_giving,
  }));

  return NextResponse.json({
    success: true,
    advisorId: advisorId || 'all',
    count: mentionableDonors.length,
    donors: mentionableDonors,
  });
}
