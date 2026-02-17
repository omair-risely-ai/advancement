/**
 * Timeline Calculator Utilities
 *
 * Shared utilities for calculating graduation timelines and credit progression.
 */

import type { StudentProfile } from '@/lib/mock-data/students';
import type { GraduationTimeline, RecoveryScenario } from '../types';

/**
 * Calculate projected graduation timeline for a student
 */
export function calculateGraduationTimeline(
  student: StudentProfile,
  degreeRequirements: { total_credits: number }
): GraduationTimeline {
  const creditsRemaining = student.credits_remaining;
  const currentTerm = getCurrentTerm();
  const expectedGrad = student.anticipated_grad_term;

  // Calculate credits per semester needed
  const termsUntilExpectedGrad = calculateTermsBetween(currentTerm, expectedGrad);
  const creditsPerSemesterNeeded = creditsRemaining / Math.max(termsUntilExpectedGrad, 1);

  // Determine if on track (assuming typical 15 credits/semester)
  const on_track = creditsPerSemesterNeeded <= 18;

  // Calculate projected graduation
  const termsNeeded = Math.ceil(creditsRemaining / 15); // Assuming 15 credits per semester
  const projected_graduation = addTerms(currentTerm, termsNeeded);

  // Identify blockers
  const blockers: GraduationTimeline['blockers'] = [];

  if (student.risk_flags.includes('credit_deficit')) {
    blockers.push({
      type: 'credit_pace',
      description: 'Student is behind expected credit pace for class level',
      courses_affected: [],
    });
  }

  if (student.risk_flags.includes('major_change_request')) {
    blockers.push({
      type: 'requirement_missing',
      description: 'Major change requires additional courses',
      courses_affected: [],
    });
  }

  if (student.risk_flags.includes('delayed_graduation')) {
    blockers.push({
      type: 'course_availability',
      description: 'Required courses may have limited availability',
      courses_affected: [],
    });
  }

  return {
    student_id: student.student_id,
    expected_graduation: expectedGrad,
    projected_graduation,
    on_track,
    semesters_remaining: termsNeeded,
    credits_per_semester_needed: Math.ceil(creditsPerSemesterNeeded),
    blockers,
  };
}

/**
 * Generate recovery scenarios for students off-track
 */
export function generateRecoveryScenarios(
  student: StudentProfile,
  timeline: GraduationTimeline
): RecoveryScenario[] {
  const scenarios: RecoveryScenario[] = [];
  const creditsRemaining = student.credits_remaining;

  // Scenario 1: Summer Sessions
  scenarios.push({
    scenario_name: '6-Week Summer Intensive',
    description: 'Take 6 credits each summer to stay on track',
    projected_graduation: timeline.expected_graduation,
    additional_cost: 2400, // Estimated summer tuition
    additional_credits: 0,
    workload_per_semester: 15,
    steps: [
      {
        term: 'Summer 2025',
        action: 'Enroll in 6-credit intensive session',
        courses: ['Required Course 1', 'Required Course 2'],
      },
      {
        term: 'Fall 2025',
        action: 'Regular semester load',
        courses: ['15 credits'],
      },
    ],
    feasibility: 'high',
  });

  // Scenario 2: Overload semesters
  scenarios.push({
    scenario_name: 'Semester Overload',
    description: 'Take 18 credits per semester instead of 15',
    projected_graduation: timeline.expected_graduation,
    additional_cost: 0,
    additional_credits: 0,
    workload_per_semester: 18,
    steps: [
      {
        term: 'Spring 2025',
        action: 'Enroll in 18 credits',
        courses: ['18 credits total'],
      },
      {
        term: 'Fall 2025',
        action: 'Enroll in 18 credits',
        courses: ['18 credits total'],
      },
    ],
    feasibility: 'medium',
  });

  // Scenario 3: Extended timeline
  const extendedGrad = addTerms(timeline.expected_graduation, 1);
  scenarios.push({
    scenario_name: 'One Semester Extension',
    description: 'Extend graduation by one semester with normal course load',
    projected_graduation: extendedGrad,
    additional_cost: 12000, // Estimated additional semester cost
    additional_credits: 0,
    workload_per_semester: 15,
    steps: [
      {
        term: 'All remaining semesters',
        action: 'Maintain 15 credits per semester',
        courses: ['Normal course load'],
      },
    ],
    feasibility: 'high',
  });

  return scenarios;
}

/**
 * Check if student is on pace for their class level
 */
export function checkCreditPace(student: StudentProfile): {
  is_on_pace: boolean;
  expected_credits: number;
  actual_credits: number;
  deficit: number;
} {
  const expectedCredits = getExpectedCreditsForClassLevel(student.class_level);
  const deficit = expectedCredits - student.credits_completed;

  return {
    is_on_pace: deficit <= 0,
    expected_credits: expectedCredits,
    actual_credits: student.credits_completed,
    deficit: Math.max(deficit, 0),
  };
}

/**
 * Get expected credits for a given class level
 */
function getExpectedCreditsForClassLevel(classLevel: string): number {
  switch (classLevel) {
    case 'FR':
      return 30; // End of freshman year
    case 'SO':
      return 60; // End of sophomore year
    case 'JR':
      return 90; // End of junior year
    case 'SR':
      return 120; // Graduation
    case 'GR':
      return 0; // Graduate students vary
    default:
      return 0;
  }
}

/**
 * Get current academic term
 */
function getCurrentTerm(): string {
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();

  if (month >= 8) {
    return `Fall ${year}`;
  } else if (month >= 5) {
    return `Summer ${year}`;
  } else {
    return `Spring ${year}`;
  }
}

/**
 * Calculate number of terms between two term strings
 */
function calculateTermsBetween(start: string, end: string): number {
  const startParts = start.split(' ');
  const endParts = end.split(' ');

  const startYear = parseInt(startParts[1]);
  const endYear = parseInt(endParts[1]);
  const yearDiff = endYear - startYear;

  const termOrder = { Spring: 0, Summer: 1, Fall: 2 };
  const startTermIndex = termOrder[startParts[0] as keyof typeof termOrder] || 0;
  const endTermIndex = termOrder[endParts[0] as keyof typeof termOrder] || 0;

  return yearDiff * 3 + (endTermIndex - startTermIndex);
}

/**
 * Add terms to a given term string
 */
function addTerms(term: string, termsToAdd: number): string {
  const parts = term.split(' ');
  const year = parseInt(parts[1]);
  const termType = parts[0];

  const termOrder = ['Spring', 'Summer', 'Fall'];
  let currentIndex = termOrder.indexOf(termType);
  let currentYear = year;

  for (let i = 0; i < termsToAdd; i++) {
    currentIndex++;
    if (currentIndex >= 3) {
      currentIndex = 0;
      currentYear++;
    }
  }

  return `${termOrder[currentIndex]} ${currentYear}`;
}
