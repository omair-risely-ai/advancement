/**
 * API Route: /api/students/caseload
 *
 * Returns students assigned to a specific advisor for @mention functionality.
 * Includes basic student info needed for mention dropdown.
 */

import { NextRequest, NextResponse } from "next/server";
import { getStudentsByAdvisor } from "@/lib/tools/shared/data-fetchers";

export async function GET(req: NextRequest) {
  const advisorId = req.nextUrl.searchParams.get("advisorId");

  if (!advisorId) {
    return NextResponse.json(
      { error: "Missing advisorId parameter" },
      { status: 400 }
    );
  }

  const students = getStudentsByAdvisor(advisorId);

  // Return simplified student data for mentions
  const mentionableStudents = students.map((student) => ({
    student_id: student.student_id,
    name_first: student.name_first,
    name_last: student.name_last,
    preferred_name: student.preferred_name,
    email_primary: student.email_primary,
    class_level: student.class_level,
    primary_major_id: student.primary_major_id,
    risk_flags: student.risk_flags,
  }));

  return NextResponse.json({
    success: true,
    advisorId,
    count: mentionableStudents.length,
    students: mentionableStudents,
  });
}
