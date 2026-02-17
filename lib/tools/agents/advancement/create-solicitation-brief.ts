/**
 * Tool: create_solicitation_brief
 *
 * Creates a formal, comprehensive solicitation brief document for a donor.
 * Generates a 2-3 page professional document with donor background, giving history,
 * capacity analysis, solicitation strategy, and talking points.
 *
 * Used by: AdvancementAgent
 */

import { tool } from 'ai';
import { z } from 'zod';
import { mockDonors } from '@/lib/mock-data/donors';

/**
 * Generate a formal solicitation brief document
 */
function generateSolicitationBrief(donor: typeof mockDonors[0]): string {
  const fullName = donor.organization_name || `${donor.first_name || ''} ${donor.last_name || ''}`.trim();
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const capacity = donor.capacity_rating || donor.lifetime_giving * 3;
  const suggestedAsk = Math.round(capacity * 0.05 / 1000) * 1000;
  const yearsGiving = donor.first_gift_date
    ? Math.round((Date.now() - new Date(donor.first_gift_date).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
    : 0;

  return `# SOLICITATION BRIEF
## ${fullName}

---

**Prepared by:** Office of Advancement
**Date:** ${today}
**Classification:** Confidential - Internal Use Only
**Brief Type:** Major Gift Solicitation Strategy

---

## EXECUTIVE SUMMARY

This solicitation brief provides a comprehensive overview of **${fullName}** in preparation for an upcoming major gift conversation. ${fullName} represents a significant opportunity for increased philanthropic engagement based on demonstrated capacity, consistent giving history, and strong affinity indicators.

**Key Metrics at a Glance:**

| Metric | Value |
|--------|-------|
| Lifetime Giving | $${donor.lifetime_giving.toLocaleString()} |
| Current Fiscal Year | $${donor.cfy_giving.toLocaleString()} |
| Total Gifts | ${donor.total_gift_count} |
| Years of Giving | ${yearsGiving} |
| RFM Score | ${donor.rfm_score}/100 |
| Estimated Capacity | $${capacity.toLocaleString()} |
| **Recommended Ask** | **$${suggestedAsk.toLocaleString()}** |

---

## I. DONOR PROFILE

### Personal Information

**Full Name:** ${fullName}
**Constituency:** ${donor.constituency.charAt(0).toUpperCase() + donor.constituency.slice(1)}
**Giving Level:** ${donor.giving_level} Donor
${donor.employer ? `**Employer:** ${donor.employer}` : ''}
${donor.job_title ? `**Position:** ${donor.job_title}` : ''}
**Location:** ${donor.city}, ${donor.state}
**Primary Email:** ${donor.primary_email}
${donor.phone ? `**Phone:** ${donor.phone}` : ''}

### Relationship to Institution

${fullName} has maintained an active philanthropic relationship with our institution for **${yearsGiving} years**, demonstrating consistent commitment through ${donor.giving_frequency} giving patterns. As a ${donor.constituency} constituent, ${fullName} has shown particular interest in supporting programs aligned with ${donor.preferred_designation || 'institutional priorities'}.

${donor.constituency === 'alumni' ? `
**Alumni Information:**
- Class Year: ${donor.class_year || 'Not on file'}
- Degree: ${donor.degree || 'Not on file'}
- Major: ${donor.major || 'Not on file'}
` : ''}

### Professional Background

${donor.employer ? `${fullName} currently serves as ${donor.job_title || 'a professional'} at ${donor.employer}. This position suggests significant professional accomplishment and potential corporate matching gift opportunities.` : 'Professional information to be confirmed during cultivation.'}

---

## II. GIVING HISTORY ANALYSIS

### Overview

${fullName} has contributed **$${donor.lifetime_giving.toLocaleString()}** over **${donor.total_gift_count} gifts** since ${donor.first_gift_date ? new Date(donor.first_gift_date).getFullYear() : 'their first gift'}. This giving pattern demonstrates sustained commitment and positions ${fullName} as a reliable donor with potential for increased engagement.

### Giving Pattern Analysis

| Period | Amount | Gifts | Trend |
|--------|--------|-------|-------|
| Current Fiscal Year | $${donor.cfy_giving.toLocaleString()} | ${Math.round(donor.cfy_giving / donor.avg_gift_size) || 0} | ${donor.cfy_giving > donor.lfy_giving ? '↑ Increasing' : donor.cfy_giving < donor.lfy_giving ? '↓ Decreasing' : '→ Stable'} |
| Last Fiscal Year | $${donor.lfy_giving.toLocaleString()} | ${Math.round(donor.lfy_giving / donor.avg_gift_size) || 0} | — |
| Lifetime Average | $${donor.avg_gift_size.toLocaleString()} | — | — |
| Largest Gift | $${donor.largest_gift?.toLocaleString() || 'N/A'} | — | — |

### Giving Frequency

${fullName} maintains a **${donor.giving_frequency}** giving pattern, which indicates ${
  donor.giving_frequency === 'monthly' ? 'exceptional commitment through recurring support' :
  donor.giving_frequency === 'quarterly' ? 'strong engagement through regular, planned giving' :
  donor.giving_frequency === 'annual' ? 'reliable annual support, typically aligned with fiscal year-end' :
  'periodic engagement with cultivation opportunities'
}.

### Preferred Designations

Historical giving has been directed toward:
- **${donor.preferred_designation || 'Unrestricted/Annual Fund'}** (Primary)
${donor.secondary_designation ? `- **${donor.secondary_designation}** (Secondary)` : ''}

### Recent Transaction History

| Date | Amount | Designation | Method |
|------|--------|-------------|--------|
| ${donor.last_gift_date || 'N/A'} | $${donor.last_gift_amount?.toLocaleString() || 'N/A'} | ${donor.preferred_designation || 'Annual Fund'} | ${donor.preferred_payment_method || 'Check'} |

---

## III. CAPACITY & AFFINITY ASSESSMENT

### Capacity Rating

Based on comprehensive wealth screening and giving history analysis, ${fullName} has an estimated philanthropic capacity of **$${capacity.toLocaleString()}**.

**Capacity Indicators:**

| Indicator | Assessment | Confidence |
|-----------|------------|------------|
| Lifetime Giving | $${donor.lifetime_giving.toLocaleString()} | Verified |
| RFM Score | ${donor.rfm_score}/100 (${donor.rfm_score >= 80 ? 'Excellent' : donor.rfm_score >= 60 ? 'Good' : 'Moderate'}) | Verified |
| Giving Velocity | ${donor.giving_frequency} | Verified |
| Professional Position | ${donor.job_title || 'Not confirmed'} | ${donor.job_title ? 'Likely' : 'Unverified'} |
| Geographic Location | ${donor.city}, ${donor.state} | Verified |

### Affinity Assessment

**Engagement Score:** ${donor.rfm_score >= 80 ? 'Very High' : donor.rfm_score >= 60 ? 'High' : donor.rfm_score >= 40 ? 'Moderate' : 'Low'}

${fullName}'s affinity indicators suggest strong alignment with institutional mission:

1. **Longevity of Relationship:** ${yearsGiving} years of consecutive giving demonstrates deep commitment
2. **Giving Consistency:** ${donor.giving_frequency} contributions indicate planned, intentional philanthropy
3. **Designation Loyalty:** Consistent support for ${donor.preferred_designation || 'institutional priorities'}
4. **Engagement Level:** RFM score of ${donor.rfm_score} places donor in top ${100 - donor.rfm_score}% of donor base

---

## IV. SOLICITATION STRATEGY

### Recommended Ask Amount

**Primary Ask:** $${suggestedAsk.toLocaleString()}
**Stretch Goal:** $${(suggestedAsk * 1.5).toLocaleString()}
**Minimum Acceptable:** $${(suggestedAsk * 0.6).toLocaleString()}

This recommendation is based on:
- Estimated capacity of $${capacity.toLocaleString()}
- Historical giving patterns (largest gift: $${donor.largest_gift?.toLocaleString() || donor.avg_gift_size.toLocaleString()})
- Current engagement level (RFM: ${donor.rfm_score})
- Peer giving analysis

### Proposed Designation

**Primary Recommendation:** ${donor.preferred_designation || 'Scholarship Fund'}

Based on historical giving patterns and expressed interests, we recommend directing this solicitation toward ${donor.preferred_designation || 'the Scholarship Fund'}. This aligns with ${fullName}'s demonstrated philanthropic priorities while supporting institutional strategic objectives.

**Alternative Options:**
1. ${donor.secondary_designation || 'Capital Campaign - New Science Center'}
2. Endowed Fund (naming opportunity at $${(suggestedAsk * 2).toLocaleString()}+)
3. Unrestricted support for greatest institutional need

### Gift Vehicle Recommendations

Based on ${fullName}'s preferred payment method (${donor.preferred_payment_method || 'Check'}) and giving patterns:

1. **Outright Gift** - Most straightforward, immediate impact
2. **Pledged Gift** - Multi-year commitment (3-5 years) for larger amount
3. **Stock Transfer** - Potential tax advantages${donor.preferred_payment_method === 'Stock' ? ' (previously utilized)' : ''}
4. **Donor Advised Fund** - If applicable

### Timing Considerations

**Optimal Solicitation Window:** ${
  new Date().getMonth() >= 9 ? 'Year-end (November-December) for tax planning' :
  new Date().getMonth() >= 3 && new Date().getMonth() <= 5 ? 'Fiscal year-end push' :
  'Current quarter - maintain engagement momentum'
}

---

## V. MEETING PREPARATION

### Talking Points

**Opening:**
- Express gratitude for ${yearsGiving} years of generous support
- Reference recent gift of $${donor.last_gift_amount?.toLocaleString() || 'N/A'} to ${donor.preferred_designation || 'the institution'}
- Acknowledge impact of cumulative $${donor.lifetime_giving.toLocaleString()} lifetime giving

**Cultivation Points:**
1. Share specific impact stories related to ${donor.preferred_designation || 'their areas of interest'}
2. Discuss institutional priorities and strategic initiatives
3. Explore ${fullName}'s philanthropic goals and timeline
4. Present naming or recognition opportunities if appropriate

**The Ask:**
- "We're inviting you to consider a leadership gift of $${suggestedAsk.toLocaleString()} to ${donor.preferred_designation || 'support our mission'}..."
- Emphasize transformational impact at this giving level
- Offer flexible payment options (pledge over 3-5 years)

**Handling Objections:**

| Objection | Response Strategy |
|-----------|-------------------|
| "The amount is too high" | Offer pledge period; emphasize flexibility |
| "I need to think about it" | Set specific follow-up date; provide written proposal |
| "I prefer to give annually" | Discuss multi-year pledge structure |
| "My circumstances have changed" | Express understanding; explore alternative amounts |

### Questions to Ask

1. "What motivated your first gift to us ${yearsGiving} years ago?"
2. "What aspect of our mission resonates most with you?"
3. "Are there specific programs or initiatives you'd like to learn more about?"
4. "How would you like to see your philanthropy create lasting impact?"
5. "Have you considered including us in your estate plans?"

---

## VI. FOLLOW-UP PROTOCOL

### Post-Meeting Actions

- [ ] Send personalized thank-you note within 24 hours
- [ ] Provide written proposal if requested
- [ ] Schedule follow-up call/meeting (within 2 weeks)
- [ ] Update donor record with meeting notes
- [ ] Alert gift processing of potential incoming gift

### Stewardship Plan

Upon gift receipt:
1. Immediate acknowledgment (within 48 hours)
2. Personal call from institutional leadership
3. Impact report (quarterly)
4. Recognition in donor publications
5. Invitation to exclusive donor events

---

## VII. APPENDIX

### Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | ${today} | Office of Advancement | Initial brief |

### Confidentiality Notice

This document contains confidential donor information intended solely for authorized advancement staff. Do not distribute externally. Handle in accordance with institutional data privacy policies.

---

*Brief generated by Risely AI Advancement Assistant*
*For questions, contact the Office of Advancement*
`;
}

/**
 * Implementation function
 */
export async function createSolicitationBrief(params: {
  donorName: string;
}): Promise<{
  success: boolean;
  data?: {
    donorId: string;
    donorName: string;
    title: string;
    content: string;
  };
  error?: string;
}> {
  const { donorName } = params;

  // Find donor in mock data
  const searchName = donorName.toLowerCase().trim();
  const donor = mockDonors.find((d) => {
    const fullName = d.organization_name || `${d.first_name || ''} ${d.last_name || ''}`.trim();
    return fullName.toLowerCase().includes(searchName) ||
           searchName.includes(fullName.toLowerCase());
  });

  if (!donor) {
    return {
      success: false,
      error: `Donor "${donorName}" not found in database`,
    };
  }

  const fullName = donor.organization_name || `${donor.first_name || ''} ${donor.last_name || ''}`.trim();
  const content = generateSolicitationBrief(donor);

  return {
    success: true,
    data: {
      donorId: donor.donor_id,
      donorName: fullName,
      title: `Solicitation Brief: ${fullName}`,
      content,
    },
  };
}

/**
 * AI SDK Tool Definition
 */
export const createSolicitationBriefTool = tool({
  description:
    'Create a formal, comprehensive solicitation brief document for a specific donor. Generates a 2-3 page professional document with donor background, giving history analysis, capacity assessment, solicitation strategy, talking points, and follow-up protocol. Use this when asked to create a solicitation brief, donor brief, or prospect brief.',
  inputSchema: z.object({
    donorName: z
      .string()
      .describe('Name of the donor to create the solicitation brief for'),
  }),
  execute: async (input) => {
    const result = await createSolicitationBrief(input);
    return result;
  },
});
