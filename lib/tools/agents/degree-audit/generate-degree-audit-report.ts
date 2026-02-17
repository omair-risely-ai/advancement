import { tool } from "ai";
import { z } from "zod";
import { runDegreeAudit } from "./run-degree-audit";
import { identifyMissingRequirements } from "./identify-missing-requirements";
import { verifyGraduationEligibility } from "./verify-graduation-eligibility";
import { mockStudents } from "@/lib/mock-data";

export async function generateDegreeAuditReport(student_id: string): Promise<string> {
  try {
    const student = mockStudents.find(s => s.student_id === student_id);
    if (!student) return "Student not found";

    const audit = await runDegreeAudit(student_id);
    const missing = await identifyMissingRequirements(student_id);
    const eligibility = await verifyGraduationEligibility(student_id);

    if (!audit || !eligibility) return "Error generating report";

    // Generate comprehensive report in markdown format
    const report = `
# DEGREE AUDIT REPORT

**Student:** ${student.name_first} ${student.name_last} (${student.student_id})
**Major:** ${student.primary_major_id}
**Class Level:** ${student.class_level}
**Cumulative GPA:** ${student.cumulative_gpa.toFixed(2)}
**Credits Earned:** ${student.credits_completed}
**Report Date:** ${new Date().toISOString().split('T')[0]}

---

## OVERALL PROGRESS

- **Total Credits Required:** ${audit.requirements.reduce((sum, r) => sum + r.credits_required, 0)}
- **Total Credits Completed:** ${audit.requirements.reduce((sum, r) => sum + r.credits_completed, 0)}
- **Completion Rate:** ${Math.round((audit.requirements.reduce((sum, r) => sum + r.credits_completed, 0) / audit.requirements.reduce((sum, r) => sum + r.credits_required, 0)) * 100)}%

---

## REQUIREMENT BREAKDOWN

${audit.requirements.map(req => `
### ${req.category}: ${req.requirement_name}

- **Status:** ${req.status === 'complete' ? '✅ COMPLETE' : req.status === 'in_progress' ? '⏳ IN PROGRESS' : '❌ NOT STARTED'}
- **Credits Required:** ${req.credits_required}
- **Credits Completed:** ${req.credits_completed}
- **Credits Remaining:** ${req.credits_required - req.credits_completed}

**Courses Applied:**
${req.courses_applied.length > 0 ? req.courses_applied.map(c => `- ${c.course_code} (${c.credits} credits)`).join('\n') : '- None yet'}
`).join('\n')}

---

## MISSING REQUIREMENTS

${missing.length > 0 ? missing.map((m, i) => `
${i + 1}. **${m.requirement}** (${m.category})
   - Credits Needed: ${m.credits_needed}
   - Priority: ${m.priority.toUpperCase()}
   - Suggested Courses: ${m.suggested_courses.join(', ')}
`).join('\n') : 'All requirements completed! ✅'}

---

## GRADUATION ELIGIBILITY

**Status:** ${eligibility.is_eligible ? '✅ ELIGIBLE TO GRADUATE' : '❌ NOT YET ELIGIBLE'}

### Requirement Checks:

- **Minimum Credits (120):** ${eligibility.checks.minimum_credits.passes ? '✅' : '❌'} ${eligibility.checks.minimum_credits.completed}/${eligibility.checks.minimum_credits.required}
- **Minimum GPA (2.0):** ${eligibility.checks.minimum_gpa.passes ? '✅' : '❌'} ${eligibility.checks.minimum_gpa.current.toFixed(2)}/${eligibility.checks.minimum_gpa.required}
- **Major Requirements:** ${eligibility.checks.major_requirements.passes ? '✅' : '❌'} ${eligibility.checks.major_requirements.missing_count === 0 ? 'Complete' : `${eligibility.checks.major_requirements.missing_count} incomplete`}
- **Financial Clearance:** ${eligibility.checks.financial_clearance.passes ? '✅' : '❌'}
- **Administrative Clearance:** ${eligibility.checks.administrative_clearance.passes ? '✅' : '❌'}

${eligibility.blockers.length > 0 ? `
### Blockers to Graduation:

${eligibility.blockers.map((b, i) => `
${i + 1}. **${b.type.toUpperCase()}: ${b.description}**

   Resolution Steps:
${b.resolution_steps.map(s => `   - ${s}`).join('\n')}
`).join('\n')}
` : ''}

---

## NEXT STEPS

${eligibility.is_eligible
  ? `1. Submit graduation application by deadline
2. Complete exit survey for ${student.primary_major_id} department
3. Order cap and gown
4. Attend commencement rehearsal
5. Celebrate! 🎓`
  : `1. Review missing requirements listed above
2. Meet with academic advisor to create completion plan
3. Address any holds or blockers
4. Register for remaining required courses
5. Monitor progress toward eligibility`}

---

*This report is for advising purposes only. Official degree certification is provided by the Registrar's Office.*
`;

    return report.trim();
  } catch (error) {
    console.error("Error generating degree audit report:", error);
    return "Error generating report";
  }
}

export const generateDegreeAuditReportTool = tool({
  description: `Generates comprehensive degree audit report in formatted text.
  Includes:
  - Student information and overall progress
  - Detailed requirement breakdown
  - Missing requirements with suggestions
  - Graduation eligibility check
  - Specific next steps

  Report is formatted for printing or emailing to student.
  Use this to provide official audit documentation.`,
  inputSchema: z.object({
    student_id: z.string().describe("The student's unique identifier"),
  }),
  execute: async ({ student_id }) => {
    const report = await generateDegreeAuditReport(student_id);

    return {
      success: true,
      report,
      message: "Degree audit report generated successfully.",
    };
  },
});
