import { tool } from "ai";
import { z } from "zod";

export interface SubstitutionCheck {
  substitute_course: string;
  required_course: string;
  is_eligible: boolean;
  reason: string;
  requires_petition: boolean;
  petition_likelihood: 'high' | 'medium' | 'low' | 'n/a';
}

export async function checkSubstitutionEligibility(
  substitute_course_code: string,
  required_course_code: string
): Promise<SubstitutionCheck> {
  try {
    // Parse course codes to determine department and level
    const subDept = substitute_course_code.substring(0, 3);
    const subLevel = parseInt(substitute_course_code.match(/\d+/)?.[0] || '0');
    const reqDept = required_course_code.substring(0, 3);
    const reqLevel = parseInt(required_course_code.match(/\d+/)?.[0] || '0');

    let is_eligible = false;
    let reason = '';
    let requires_petition = false;
    let petition_likelihood: SubstitutionCheck['petition_likelihood'] = 'n/a';

    // Same course = automatic yes
    if (substitute_course_code === required_course_code) {
      is_eligible = true;
      reason = 'Exact course match';
    }
    // Same department, same level = likely substitution
    else if (subDept === reqDept && Math.abs(subLevel - reqLevel) <= 10) {
      is_eligible = true;
      reason = 'Same department and equivalent level';
    }
    // Same department, higher level = usually accepted
    else if (subDept === reqDept && subLevel > reqLevel) {
      is_eligible = true;
      reason = 'Same department, higher level course exceeds requirement';
    }
    // Same department, lower level = petition needed
    else if (subDept === reqDept && subLevel < reqLevel) {
      is_eligible = false;
      requires_petition = true;
      petition_likelihood = 'low';
      reason = 'Lower level course - petition required, unlikely to be approved';
    }
    // Transfer course or different department = petition needed
    else if (subDept !== reqDept) {
      is_eligible = false;
      requires_petition = true;

      // Check if related departments
      const relatedDepts: { [key: string]: string[] } = {
        'CSC': ['IST', 'INF', 'CIS'],
        'BIO': ['ENV', 'CHM'],
        'MAT': ['STA', 'CSC'],
        'PSY': ['SOC', 'SWK'],
      };

      const isRelated = relatedDepts[reqDept]?.includes(subDept) ||
                        relatedDepts[subDept]?.includes(reqDept);

      if (isRelated && Math.abs(subLevel - reqLevel) <= 50) {
        petition_likelihood = 'high';
        reason = 'Related department - petition required, likely to be approved if content aligns';
      } else if (Math.abs(subLevel - reqLevel) <= 100) {
        petition_likelihood = 'medium';
        reason = 'Different department - petition required, approval depends on syllabus review';
      } else {
        petition_likelihood = 'low';
        reason = 'Unrelated department or significant level difference - unlikely to be approved';
      }
    }

    return {
      substitute_course: substitute_course_code,
      required_course: required_course_code,
      is_eligible,
      reason,
      requires_petition,
      petition_likelihood,
    };
  } catch (error) {
    console.error("Error checking substitution eligibility:", error);
    return {
      substitute_course: substitute_course_code,
      required_course: required_course_code,
      is_eligible: false,
      reason: 'Error evaluating substitution',
      requires_petition: true,
      petition_likelihood: 'n/a',
    };
  }
}

export const checkSubstitutionEligibilityTool = tool({
  description: `Checks if a course can substitute for a required course in degree audit.
  Evaluates based on:
  - Department match
  - Course level comparison
  - Transfer credit equivalency

  Returns eligibility status and petition requirements if needed.
  Use this when student has transfer credits or wants to use different course.`,
  inputSchema: z.object({
    substitute_course_code: z.string().describe("Course code student wants to use (e.g., 'CSC-201', 'MATH-150')"),
    required_course_code: z.string().describe("Required course code from degree audit (e.g., 'CSC-101', 'MATH-101')"),
  }),
  execute: async ({ substitute_course_code, required_course_code }) => {
    const check = await checkSubstitutionEligibility(substitute_course_code, required_course_code);

    let message = check.is_eligible
      ? `${substitute_course_code} can substitute for ${required_course_code}. ${check.reason}.`
      : `${substitute_course_code} cannot directly substitute for ${required_course_code}. ${check.reason}.`;

    if (check.requires_petition) {
      message += ` Petition required (${check.petition_likelihood} likelihood of approval).`;
    }

    return {
      success: true,
      ...check,
      message,
    };
  },
});
