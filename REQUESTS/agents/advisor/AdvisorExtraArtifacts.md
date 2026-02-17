# New Artifacts

We have already designed and finalized the DegreePlan Canvas and the Scribe Canvas. I am proposing introducing two new canvas:
1. **Comparison Canvas:** reusable across multiple agents, decision-support core
2. **InterventionCanvas:** critical for retention outcomes, differentiating capability

I'll draft engineering specs for both canvases that give your lead engineer enough to build a functional first version while leaving room for design refinement.
* * *
## ComparisonCanvas Specification
### Purpose
Enable side-by-side evaluation of 2-n options across multiple dimensions. Reusable across contexts: major comparison, recovery scenarios, transfer credit evaluation, course section selection.
### Core Interaction Model
User (or agent) presents options → Canvas renders columns → User can toggle dimensions, reorder, add/remove options → User makes decision or exports comparison.
### Layout Structure

```sql
┌─────────────────────────────────────────────────────────────────────────────┐
│ ComparisonHeader                                                            │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ Title: "Major Comparison for Marcus Johnson"                            │ │
│ │ Context: Current Major: CS | Class: Junior | Credits: 87/120            │ │
│ │ Actions: [Add Option] [Export PDF] [Share] [Close]                      │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────────────────────┤
│ ComparisonGrid                                                              │
│ ┌──────────────┬──────────────┬──────────────┬──────────────┐              │
│ │  Dimension   │   Option A   │   Option B   │   Option C   │              │
│ │              │ Biology (BA) │ Psychology   │ Current (CS) │              │
│ ├──────────────┼──────────────┼──────────────┼──────────────┤              │
│ │ Graduation   │ Spring 2027  │ Spring 2026  │ Spring 2026  │              │
│ │ Timeline     │ +2 semesters │ On time      │ On time      │              │
│ │              │ 🔴           │ 🟢           │ 🟢           │              │
│ ├──────────────┼──────────────┼──────────────┼──────────────┤              │
│ │ Additional   │ 42 credits   │ 18 credits   │ 0 credits    │              │
│ │ Credits      │ 🔴           │ 🟡           │ 🟢           │              │
│ ├──────────────┼──────────────┼──────────────┼──────────────┤              │
│ │ Course       │ 12 courses   │ 6 courses    │ N/A          │              │
│ │ Overlap      │ transfer     │ transfer     │              │              │
│ ├──────────────┼──────────────┼──────────────┼──────────────┤              │
│ │ Est. Cost    │ +$24,000     │ +$0          │ $0           │              │
│ │ Impact       │ 🔴           │ 🟢           │ 🟢           │              │
│ ├──────────────┼──────────────┼──────────────┼──────────────┤              │
│ │ Career       │ Expand →     │ Expand →     │ Expand →     │              │
│ │ Outcomes     │              │              │              │              │
│ └──────────────┴──────────────┴──────────────┴──────────────┘              │
├─────────────────────────────────────────────────────────────────────────────┤
│ SidePanel (collapsible)                                                     │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ [Chat] [Details]                                                        │ │
│ │                                                                         │ │
│ │ Agent: "Psychology has the fastest path to graduation with full         │ │
│ │ course overlap. Biology would require 2 extra semesters due to          │ │
│ │ lab sequence requirements. Want me to show the semester-by-semester     │ │
│ │ breakdown for Psychology?"                                              │ │
│ │                                                                         │ │
│ │ [Show Breakdown] [Compare with Minor Added]                             │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Data Model

```scss
interface ComparisonCanvas {
  id: string;
  title: string;
  context: ComparisonContext;
  options: ComparisonOption[];
  dimensions: Dimension[];
  settings: CanvasSettings;
}

interface ComparisonContext {
  // Who/what is being compared for
  entityType: 'student' | 'course' | 'transfer_batch';
  entityId: string;
  metadata: Record<string, any>; // student info, current state, etc.
}

interface ComparisonOption {
  id: string;
  label: string;           // "Biology (BA)"
  subtitle?: string;       // "College of Science"
  isCurrent?: boolean;     // highlight as baseline
  isRecommended?: boolean; // agent recommendation
  values: DimensionValue[];
}

interface Dimension {
  id: string;
  label: string;           // "Graduation Timeline"
  description?: string;    // tooltip explanation
  type: 'text' | 'number' | 'date' | 'currency' | 'expandable';
  sortable: boolean;
  visible: boolean;        // user can toggle
  sortDirection?: 'asc' | 'desc' | 'none';
  comparator?: 'lower_better' | 'higher_better' | 'neutral';
}

interface DimensionValue {
  dimensionId: string;
  rawValue: any;           // for sorting/computation
  displayValue: string;    // formatted for display
  sentiment?: 'positive' | 'negative' | 'neutral' | 'warning';
  detail?: ExpandableDetail; // for expandable dimensions
}

interface ExpandableDetail {
  summary: string;
  content: any; // could be card data, table, chart, etc.
}

interface CanvasSettings {
  maxOptions: number;      // default 4, max 6
  allowReorder: boolean;
  allowAddRemove: boolean;
  showRecommendation: boolean;
}
```

### Component Hierarchy

```scss
ComparisonCanvas
├── ComparisonHeader
│   ├── TitleBar (title, context summary)
│   ├── ActionBar (Add Option, Export, Share, Close)
│   └── ContextBadges (student info, current state)
├── ComparisonGrid
│   ├── DimensionColumn (sticky left column)
│   │   └── DimensionRow[] (label + toggle visibility + sort)
│   └── OptionColumn[] (one per option)
│       ├── OptionHeader (label, subtitle, badges)
│       └── ValueCell[] (one per dimension)
│           ├── SimpleValue (text, number, date)
│           ├── SentimentIndicator (🟢🟡🔴)
│           └── ExpandableValue (click to expand detail)
└── SidePanel
    ├── ChatTab (agent conversation)
    └── DetailsTab (selected cell deep-dive)
```

### Interactions

| Action | Trigger | Result |
| ---| ---| --- |
| Add option | Click "Add Option" | Modal to search/select, new column appears |
| Remove option | Click X on column header | Column removed, grid reflows |
| Reorder options | Drag column header | Columns reorder |
| Toggle dimension | Click eye icon on dimension row | Row shows/hides |
| Sort by dimension | Click dimension label | All options sort by that dimension |
| Expand detail | Click expandable cell | SidePanel shows detail OR inline expansion |
| Ask agent | Type in chat | Agent can add options, explain differences, recommend |
| Export | Click Export PDF | Generate comparison report |

### Agent Integration
The agent can:
**Read:**
*   Current options and their values
*   Which dimensions are visible
*   User's focus (selected cells, expanded details)
**Write:**
*   Add new options (e.g., "What about adding a minor?")
*   Highlight recommended option
*   Add new dimensions dynamically
*   Update values if underlying data changes
**Actions the agent might take:**

```sql
"I've added Economics as a fourth option since it has similar course overlap to Psychology."
→ [New column appears]

"Based on your interest in research, I'd recommend Biology despite the longer timeline."
→ [Biology column gets 'Recommended' badge]

"Let me show you the semester breakdown for each option."
→ [New 'Semester Plan' dimension appears as expandable row]
```

### Use Cases Supported

| Use Case | Options | Key Dimensions |
| ---| ---| --- |
| Major comparison | 2-4 majors | Timeline, credits, overlap, cost, careers |
| Recovery scenarios | 2-3 paths (summer, overload, delay) | Timeline, cost, workload, risk |
| Transfer credit | 2-3 equivalency options | Match confidence, credit count, requirement fulfilled |
| Course sections | 2-5 sections | Time, instructor, seats, location |

### First Version Scope
**Build:**
*   Static grid with 2-4 columns
*   Fixed dimension set (configurable per use case)
*   Sentiment indicators (color dots)
*   Expandable rows (show/hide detail)
*   Basic chat panel integration
*   PDF export (simple table format)
**Defer:**
*   Drag reorder columns
*   Dynamic dimension toggle
*   Agent-initiated column additions
*   Rich expandable content (charts, nested tables)
*   Share functionality
* * *
## InterventionCanvas Specification - WIP
### Purpose
Track and coordinate multi-touchpoint intervention plans across services (advising, tutoring, counseling, faculty) with real-time status updates and escalation management.
### Core Interaction Model
Agent creates intervention plan → Canvas renders timeline with touchpoints → Status updates as student engages → Escalations surface automatically → Outcomes logged → Case closed or escalated.
### Layout Structure

```yaml
┌─────────────────────────────────────────────────────────────────────────────┐
│ InterventionHeader                                                          │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ Student: Jane Smith | Risk Level: High | Case Opened: Nov 15, 2024      │ │
│ │ Primary Owner: Sarah Chen (Success Coach)                               │ │
│ │ Status: In Progress (3/7 touchpoints complete)                          │ │
│ │ Actions: [Add Touchpoint] [Escalate] [Close Case] [Export]              │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────────────────────┤
│ InterventionTimeline                                                        │
│                                                                             │
│ Nov 15        Nov 18        Nov 20        Nov 22        Nov 25             │
│ ────●────────────●────────────●────────────○────────────○─────────→        │
│     │            │            │            │            │                   │
│ ┌───┴───┐    ┌───┴───┐    ┌───┴───┐    ┌───┴───┐    ┌───┴───┐             │
│ │ ✓     │    │ ✓     │    │ ✓     │    │ ⏳    │    │ ○     │             │
│ │Advisor│    │Tutor  │    │Email  │    │Faculty│    │Followup│            │
│ │Mtg    │    │Referral│   │Check-in│   │Consult│    │Meeting │            │
│ │       │    │       │    │       │    │       │    │        │             │
│ │Completed│  │Attended│   │No Reply│   │Pending│    │Scheduled│           │
│ │Nov 15  │   │Nov 18  │   │⚠️ Day 4│   │Nov 22 │    │Nov 25   │           │
│ └───────┘    └───────┘    └───────┘    └───────┘    └────────┘             │
│                               │                                             │
│                          [Escalation Alert: No response to email - Day 4]   │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│ Swimlane View (toggle)                                                      │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ Advising    │ ●━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━●       │ │
│ │ Tutoring    │      ●━━━━━━━━━━━━━━━━━━━━━━━━━━                          │ │
│ │ Outreach    │           ●━━━━━━━━━━━━⚠️                                 │ │
│ │ Faculty     │                              ○━━━━━━━━━                   │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────────────────────┤
│ SidePanel                                                                   │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ [Chat] [Touchpoint Detail] [Student Context] [History]                  │ │
│ │                                                                         │ │
│ │ Selected: Email Check-in (Nov 20)                                       │ │
│ │ Status: No Response                                                     │ │
│ │ Days waiting: 4 (escalation threshold: 3)                               │ │
│ │                                                                         │ │
│ │ Sent message: "Hi Jane, checking in after our advising..."              │ │
│ │                                                                         │ │
│ │ Recommended actions:                                                    │ │
│ │ [Send Follow-up] [Try SMS] [Escalate to Supervisor]                     │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Data Model

```typescript
interface InterventionCanvas {
  id: string;
  student: StudentReference;
  riskProfile: RiskProfile;
  status: CaseStatus;
  owner: StaffReference;
  collaborators: StaffReference[];
  touchpoints: Touchpoint[];
  escalations: Escalation[];
  outcome?: CaseOutcome;
  createdAt: DateTime;
  updatedAt: DateTime;
}

interface StudentReference {
  id: string;
  name: string;
  email: string;
  phone?: string;
  major: string;
  classYear: string;
  advisorId: string;
}

interface RiskProfile {
  level: 'low' | 'medium' | 'high' | 'critical';
  factors: RiskFactor[];
  score?: number;
}

interface RiskFactor {
  type: string;           // 'failing_courses', 'attendance', 'engagement'
  description: string;    // 'Failing CHEM 301 and BIOL 201'
  severity: 'warning' | 'critical';
  detectedAt: DateTime;
}

type CaseStatus = 'planned' | 'in_progress' | 'waiting' | 'escalated' | 'resolved' | 'closed';

interface Touchpoint {
  id: string;
  type: TouchpointType;
  serviceCategory: 'advising' | 'tutoring' | 'counseling' | 'faculty' | 'outreach' | 'financial_aid';
  title: string;
  description?: string;
  assignedTo: StaffReference;
  scheduledDate: DateTime;
  completedDate?: DateTime;
  status: TouchpointStatus;
  escalation?: EscalationRule;
  notes?: string;
  communications?: Communication[];
}

type TouchpointType = 
  | 'meeting'
  | 'referral' 
  | 'email'
  | 'phone_call'
  | 'sms'
  | 'faculty_consult'
  | 'service_enrollment'
  | 'follow_up';

type TouchpointStatus = 
  | 'scheduled'      // ○ future
  | 'pending'        // ⏳ awaiting action
  | 'waiting'        // ⏳ awaiting response
  | 'completed'      // ✓ done successfully
  | 'no_response'    // ⚠️ student didn't engage
  | 'declined'       // ✗ student declined
  | 'escalated';     // 🔴 escalated to supervisor

interface EscalationRule {
  triggerType: 'no_response_days' | 'missed_appointment' | 'declined_service';
  threshold: number;      // e.g., 3 days
  escalateTo: StaffReference;
  autoEscalate: boolean;
}

interface Escalation {
  id: string;
  touchpointId: string;
  reason: string;
  triggeredAt: DateTime;
  escalatedTo: StaffReference;
  status: 'pending' | 'acknowledged' | 'resolved';
  resolution?: string;
}

interface Communication {
  id: string;
  channel: 'email' | 'sms' | 'phone' | 'in_person';
  direction: 'outbound' | 'inbound';
  content: string;
  sentAt: DateTime;
  deliveryStatus?: 'sent' | 'delivered' | 'opened' | 'bounced';
}

interface CaseOutcome {
  result: 'improved' | 'stable' | 'declined' | 'withdrew' | 'transferred';
  summary: string;
  closedAt: DateTime;
  closedBy: StaffReference;
  metrics?: OutcomeMetrics;
}

interface OutcomeMetrics {
  gpaChange?: number;
  attendanceChange?: number;
  engagementChange?: number;
  coursesRecovered?: number;
}
```

### Component Hierarchy

```scss
InterventionCanvas
├── InterventionHeader
│   ├── StudentBadge (name, risk level, photo)
│   ├── CaseStatusBar (status, progress, owner)
│   ├── ActionBar (Add Touchpoint, Escalate, Close, Export)
│   └── CollaboratorAvatars (who's involved)
├── TimelineView
│   ├── TimelineAxis (date markers)
│   ├── TouchpointNode[] (positioned on timeline)
│   │   ├── StatusIcon (✓ ⏳ ○ ⚠️ 🔴)
│   │   ├── TouchpointCard (mini card with key info)
│   │   └── ConnectorLine (to next touchpoint)
│   └── EscalationBanner[] (alerts below timeline)
├── SwimLaneView (toggle alternative to timeline)
│   └── ServiceLane[] (one per service category)
│       └── TouchpointBar[] (horizontal bars showing duration/status)
├── SidePanel
│   ├── ChatTab (agent conversation)
│   ├── DetailTab (selected touchpoint deep-dive)
│   ├── ContextTab (student academic context)
│   └── HistoryTab (past interventions for this student)
└── EscalationModal (when escalation triggered)
```

### Interactions

| Action | Trigger | Result |
| ---| ---| --- |
| View touchpoint | Click node on timeline | SidePanel shows touchpoint detail |
| Add touchpoint | Click "Add Touchpoint" | Modal to configure new touchpoint, appears on timeline |
| Update status | Click status in detail panel | Dropdown to change status, triggers rules |
| Log communication | Click "Log" in touchpoint detail | Add email/call/note to touchpoint |
| Escalate manually | Click "Escalate" button | Modal to select escalation path |
| Acknowledge escalation | Click on escalation banner | Mark as acknowledged, assign action |
| Close case | Click "Close Case" | Modal to log outcome, case archived |
| Toggle view | Click Timeline/Swimlane toggle | Switch visualization mode |
| Ask agent | Type in chat | Agent can suggest touchpoints, draft outreach, explain status |

### Escalation Logic

```javascript
// Runs on schedule (e.g., every hour) or on status change
function checkEscalations(canvas: InterventionCanvas): Escalation[] {
  const newEscalations: Escalation[] = [];
  
  for (const touchpoint of canvas.touchpoints) {
    if (!touchpoint.escalation) continue;
    
    const rule = touchpoint.escalation;
    
    if (rule.triggerType === 'no_response_days') {
      const daysSinceScheduled = daysBetween(touchpoint.scheduledDate, now());
      if (touchpoint.status === 'waiting' && daysSinceScheduled >= rule.threshold) {
        newEscalations.push({
          touchpointId: touchpoint.id,
          reason: `No response for ${daysSinceScheduled} days (threshold: ${rule.threshold})`,
          escalatedTo: rule.escalateTo,
          // ...
        });
      }
    }
    
    // Similar logic for other trigger types
  }
  
  return newEscalations;
}
```

### Agent Integration
The agent can:
**Read:**
*   Full intervention plan state
*   Student context and risk profile
*   Communication history
*   Escalation status
**Write:**
*   Create new touchpoints
*   Draft outreach messages
*   Suggest escalation actions
*   Log outcomes
**Actions the agent might take:**

```sql
"Jane hasn't responded to email in 4 days. I recommend trying SMS - she has a mobile number on file. Want me to draft a message?"
→ [Draft SMS button appears]

"Based on her tutoring attendance, she's engaging with that service. I suggest scheduling a follow-up advising meeting to check progress."
→ [Add Follow-up Meeting button appears]

"This case has been open for 3 weeks with good engagement. Her midterm grades improved in both courses. Ready to close as 'Improved'?"
→ [Close Case modal pre-filled]
```

### Use Cases Supported

| Scenario | Typical Touchpoints | Duration |
| ---| ---| --- |
| Early alert response | Email → Meeting → Tutoring referral → Follow-up | 2-3 weeks |
| Academic probation | Meeting → Study skills → Faculty consult → Weekly check-ins | Full semester |
| Mental health concern | Meeting → Counseling referral → Wellness check → Follow-up | Ongoing |
| Financial crisis | Meeting → Financial aid consult → Emergency fund → Follow-up | 1-2 weeks |

### First Version Scope
**Build:**
*   Timeline view with touchpoint nodes
*   Touchpoint status management (click to update)
*   Basic touchpoint types (meeting, email, referral, follow-up)
*   Manual escalation (button, not auto-triggered)
*   Side panel with touchpoint detail
*   Simple chat integration
*   Case open/close with outcome logging
**Defer:**
*   Swimlane view
*   Automatic escalation triggers
*   Communication logging (email/SMS integration)
*   Delivery status tracking
*   Outcome metrics calculation
*   Multi-case dashboard view
*   Collaboration features (multiple staff editing)
* * *