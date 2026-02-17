'use client';

import React, { useState, useCallback } from 'react';
import { Typography, Textarea, Button, Icon } from '@/components/ui-elements';
import { componentRegistry, ComponentConfig } from '@/components/cards';
import { JsonRenderer } from '@/components/json-elements/JsonRenderer';
import { cn } from '@/lib/utils';

// Define ComponentName type locally to avoid import issues
type ComponentName = keyof typeof componentRegistry;

// Example JSON configurations for each card type
const CARD_EXAMPLES: Record<ComponentName, string> = {
    MarkedDownText: `{
  "component": "MarkedDownText",
  "props": {
    "text": "This is conversational text that flows naturally. It can include **bold**, *italic*, and other markdown formatting."
  }
}`,
    AlertCard: `{
  "component": "AlertCard",
  "props": {
    "content": "Student has missed 3 consecutive classes and is at risk of falling behind. Schedule a meeting to discuss attendance and provide academic support resources.",
    "priority": "high"
  }
}`,
    StudentProfileCard: `{
  "component": "StudentProfileCard",
  "props": {
    "name": "Norma Hanif",
    "studentId": "20251234",
    "major": "Computer Science",
    "minor": "Mathematics",
    "academicYear": "Junior",
    "expectedGraduationDate": "May 2026"
  }
}`,
    KeyInsightsCard: `{
  "component": "KeyInsightsCard",
  "props": {
    "title": "Insight",
    "showInline": true,
    "description": "3 of these students are struggling in the same ECON-101 course."
  }
}`,
    ResourceCard: `{
  "component": "ResourceCard",
  "props": {
    "title": "Norma's Personalized Study Plan.pdf"
  }
}`,
    StudentAlertsRundownCard: `{
  "component": "StudentAlertsRundownCard",
  "props": {
    "highPriorityStudents": 4,
    "positiveUpdates": 7
  }
}`,
    StudentAlertsCard: `{
  "component": "StudentAlertsCard",
  "props": {
    "insights": "2 students are struggling in the same ECON-101 course",
    "alerts": [
      {
        "studentName": "Norma Hanif",
        "priority": "high",
        "description": "Low grade in ECON-101"
      },
      {
        "studentName": "John Doe",
        "priority": "medium",
        "description": "Missing assignments in ECON-101"
      },
      {
        "studentName": "Norma Hanif",
        "priority": "high",
        "description": "Low grade in ECON-101"
      }
    ],
    "rundown": [
      {
        "title": "High-Priority Students",
        "value": "4",
        "description": "Students requiring immediate attention"
      },
      {
        "title": "Positive Updates",
        "value": "7",
        "description": "Students showing improvement this week"
      },
      {
        "title": "High-Priority Students",
        "value": "4",
        "description": "Students requiring immediate attention"
      }
    ]
  }
}`,
    EmailPreviewCard: `{
  "component": "EmailPreviewCard",
  "props": {
    "title": "Norma Hanif Academic Support Email Preview",
    "recipients": ["normahanif@gmail.com", "advisor@university.edu"],
    "subject": "Check-in for Academic Standing",
    "body": "Dear Norma,\\n\\nI hope you're doing well. I wanted to reach out regarding your current academic standing. As you're aware, you've been placed on academic probation, and we're here to support you every step of the way.\\n\\nLet's schedule a 30-minute meeting to discuss how you're doing, explore any challenges you're facing, and build a plan to help you get back on track."
  }
}`,
    DeadlineCard: `{
  "component": "DeadlineCard",
  "props": {
    "title": "Register for Classes",
    "deadline": "August 30, 2025",
    "description": "Last day to enroll in courses for the Fall 2025 semester."
  }
}`,
    NotesAccordianCard: `{
  "component": "NotesAccordianCard",
  "props": {
    "title": "Notes Summary",
    "notes": [
      {
        "date": "28/09/2025",
        "author": "John",
        "content": "Norma is a highly motivated student with strong creative and communication skills, making her an ideal candidate for marketing internships. She would benefit from hands-on experience with marketing analytics tools. Recommend encouraging participation in the upcoming digital marketing bootcamp."
      },
      {
        "date": "18/09/2025",
        "author": "Norma",
        "content": "Norma is a highly motivated student with strong creative and communication skills, making her an ideal candidate for marketing internships. She would benefit from hands-on experience with marketing analytics tools. Recommend encouraging participation in the upcoming digital marketing bootcamp."
      }
    ]
  }
}`,
    TableGridCard: `{
  "component": "TableGridCard",
  "props": {
    "studentName": "Sarah Martinez",
    "studentId": "23467",
    "primaryButtonText": "View All Courses",
    "columns": [
      {
        "columnKey": "course",
        "columnLabel": "Course Code & Name"
      },
      {
        "columnKey": "progress",
        "columnLabel": "Current Progress"
      },
      {
        "columnKey": "grade",
        "columnLabel": "Grade"
      },
      {
        "columnKey": "schedule",
        "columnLabel": "Current Schedule"
      }
    ],
    "data": [
      {
        "columnKey": "course",
        "data": [
          "MATH-201: Calculus II",
          "ENGL-150: College Writing",
          "HIST-210: World History",
          "CS-101: Introduction to Programming",
          "BIO-115: Principles of Biology"
        ]
      },
      {
        "columnKey": "progress",
        "data": [
          "88%",
          "94%",
          "68%",
          "87%",
          "51%"
        ]
      },
      {
        "columnKey": "grade",
        "data": [
          "87",
          "95",
          "73",
          "82",
          "67"
        ]
      },
      {
        "columnKey": "schedule",
        "data": [
          "TuTh 11:00 AM – 12:15 PM",
          "MWF 10:30 AM – 11:30 AM",
          "TuTh 2:00 PM – 3:15 PM",
          "MWF 1:00 PM – 2:00 PM",
          "TuTh 9:30 AM – 10:45 AM"
        ]
      }
    ]
  }
}`,
    BriefingAgentGridCard: `{
  "component": "BriefingAgentGridCard",
  "props": {
    "columns": [
      {
        "columnKey": "course",
        "columnLabel": "Course Code & Name"
      },
      {
        "columnKey": "progress",
        "columnLabel": "Current Progress"
      },
      {
        "columnKey": "grade",
        "columnLabel": "Grade"
      },
      {
        "columnKey": "schedule",
        "columnLabel": "Current Schedule"
      }
    ],
    "data": [
      {
        "columnKey": "course",
        "data": [
          "MATH-201: Calculus II",
          "ENGL-150: College Writing",
          "HIST-210: World History",
          "CS-101: Introduction to Programming",
          "BIO-115: Principles of Biology"
        ]
      },
      {
        "columnKey": "progress",
        "data": [
          "88%",
          "94%",
          "68%",
          "87%",
          "51%"
        ]
      },
      {
        "columnKey": "grade",
        "data": [
          "B+",
          "A",
          "C",
          "B-",
          "D+"
        ]
      },
      {
        "columnKey": "schedule",
        "data": [
          "TuTh 11:00 AM – 12:15 PM",
          "MWF 10:30 AM – 11:30 AM",
          "TuTh 2:00 PM – 3:15 PM",
          "MWF 1:00 PM – 2:00 PM",
          "TuTh 9:30 AM – 10:45 AM"
        ]
      }
    ]
  }
}`,
    StudentCriticalAlertCard: `{
  "component": "StudentCriticalAlertCard",
  "props": {
    "holdTitle": "Hold Title",
    "holdType": "Financial Hold",
    "source": "Bursar's Office",
    "description": "The student's account has an outstanding balance of $1,200, preventing registration for upcoming courses."
  }
}`,
    GoogleCalendarCard: `{
  "component": "GoogleCalendarCard",
  "props": {
    "isConnected": false,
    "onConnect": null
  }
}`,
    MeetingCard: `{
  "component": "MeetingCard",
  "props": {
    "title": "Follow-up Meeting with Adams Smith",
    "time": "2:30 PM - 3:00 PM",
    "month": "Oct",
    "day": "10"
  }
}`,
    NoteCard: `{
  "component": "NoteCard",
  "props": {
    "title": "Note Title",
    "details": "Your & Norma Hanif"
  }
}`,
    StudentAlertCard: `{
  "component": "StudentAlertCard",
  "props": {
    "alertTitle": "Review Special Circumstances Appeal",
    "studentId": "24345",
    "priority": "high",
    "alertMessage": "Sarah Martinez submitted appeal for additional aid due to parent job loss. Requires review within 48 hours.",
    "primaryButtonText": "Draft Outreach",
    "secondaryButtonText": "Referral"
  }
}`,
    TaskCard: `{
  "component": "TaskCard",
  "props": {
    "taskTitle": "Review Special Circumstances Appeal",
    "statusLabel": "Document Review",
    "priority": "high",
    "dueDate": "Nov 5, 2023",
    "estimatedTime": "30 mins",
    "alertMessage": "Sarah Martinez submitted appeal for additional aid due to parent job loss. Requires review within 48 hours.",
    "primaryButtonText": "Review",
    "secondaryButtonText": "Dismiss"
  }
}`,
    InterventionHistoryCard: `{
  "component": "InterventionHistoryCard",
  "props": {
    "interventions": [
      {
        "dateTime": "Oct 26, 2023, 10:15 AM",
        "interventionType": "Advisor Meeting",
        "performedBy": "Sarah Martinez",
        "action": "Discussed attendance concerns and academic support options",
        "outcome": "Student committed to attending all classes; referred to tutoring"
      },
      {
        "dateTime": "Oct 26, 2023, 10:15 AM",
        "interventionType": "Check_in",
        "performedBy": "Sarah Martinez",
        "action": "Beginning of semester check-in",
        "outcome": "Student engaged and optimistic"
      }
    ]
  }
}`,
    AppointmentSchedulerCard: `{
  "component": "AppointmentSchedulerCard",
  "props": {
    "title": "Urgent check in with [student_name]",
    "studentId": "23467",
    "buttonText": "Schedule Meeting",
    "daySlots": [
      {
        "dayName": "Mon",
        "dayNumber": "16",
        "slots": [
          {
            "id": "1",
            "timeRange": "09:00 AM – 09:30 AM",
            "duration": "30 mins"
          },
          {
            "id": "2",
            "timeRange": "10:00 AM – 10:30 AM",
            "duration": "30 mins"
          },
          {
            "id": "3",
            "timeRange": "02:00 PM – 02:30 PM",
            "duration": "30 mins"
          }
        ]
      },
      {
        "dayName": "Tue",
        "dayNumber": "17",
        "slots": [
          {
            "id": "4",
            "timeRange": "08:30 AM – 09:00 AM",
            "duration": "30 mins"
          },
          {
            "id": "5",
            "timeRange": "11:00 AM – 11:30 AM",
            "duration": "30 mins"
          },
          {
            "id": "6",
            "timeRange": "01:00 PM – 01:30 PM",
            "duration": "30 mins"
          }
        ]
      },
      {
        "dayName": "Wed",
        "dayNumber": "18",
        "slots": [
          {
            "id": "7",
            "timeRange": "09:30 AM – 10:00 AM",
            "duration": "30 mins"
          },
          {
            "id": "8",
            "timeRange": "12:00 PM – 12:30 PM",
            "duration": "30 mins"
          },
          {
            "id": "9",
            "timeRange": "03:00 PM – 03:30 PM",
            "duration": "30 mins"
          }
        ]
      }
    ]
  }
}`,
    ReferralCard: `{
  "component": "ReferralCard",
  "props": {
    "title": "Refer [student_name] to Academic Success Center",
    "studentId": "23467",
    "dateTime": "Mon-Fri 9am-8pm",
    "contact": "tutoring@university.edu",
    "reason": "Student struggling with course content and attendance",
    "primaryButtonText": "Send Referral",
    "secondaryButtonText": "Dismiss"
  }
}`,
    CaseloadSummaryCard: `{
  "component": "CaseloadSummaryCard",
  "props": {
    "title": "Summary Card",
    "totalStudents": 42,
    "totalAlerts": 12,
    "criticalAlerts": 3,
    "pendingTasks": 8,
    "upcomingAppointments": 5,
    "primaryButtonText": "View At-Risk Students",
    "secondaryButtonText": "View My Pending Tasks"
  }
}`,
    CohortsAnalyticsCard: `{
  "component": "CohortsAnalyticsCard",
  "props": {
    "title": "Cohorts Analytics Card",
    "totalStudents": 42,
    "averageGpa": 3.28,
    "retentionRate": "87%",
    "progression": "15%",
    "primaryButtonText": "View At-Risk Students"
  }
}`,
    MetricSummaryCard: `{
  "component": "MetricSummaryCard",
  "props": {
    "title": "Time Savings",
    "value": "45%",
    "description": "4 New High-Priority Students"
  }
}`,
    ScribeCanvasCard: `{
  "component": "ScribeCanvasCard",
  "props": {
    "meetingTitle": "Monthly Sync Up with Jireh-Lynn Ngirachemoi",
    "studentId": "481",
    "studentName": "Jireh-Lynn Ngirachemoi",
    "meetingId": "google-cal-001",
    "meetingTime": "2:30 PM - 3:30 PM",
    "meetingDate": "Today",
    "location": "Virtual - Zoom"
  }
}`,
    ProgressCard: `{
  "component": "ProgressCard",
  "props": {
    "title": "Degree Completion Progress",
    "current": 87,
    "total": 120,
    "variant": "bar",
    "description": "Credits completed toward Bachelor of Science",
    "showPercentage": true
  }
}`,
    SummaryCard: `{
  "component": "SummaryCard",
  "props": {
    "title": "Academic Performance Summary",
    "description": "Current semester metrics and trends",
    "variant": "grid",
    "metrics": [
      {
        "label": "Cumulative GPA",
        "value": "3.45",
        "icon": "star",
        "color": "var(--success)"
      },
      {
        "label": "Credits Enrolled",
        "value": "15",
        "icon": "book",
        "color": "var(--primary-purple)"
      },
      {
        "label": "Attendance Rate",
        "value": "94%",
        "trend": "up",
        "trendValue": "+2%",
        "icon": "calendar",
        "color": "var(--success)"
      },
      {
        "label": "Assignment Completion",
        "value": "87%",
        "trend": "down",
        "trendValue": "-5%",
        "icon": "check",
        "color": "var(--warning)"
      }
    ]
  }
}`,
    TimelineCard: `{
  "component": "TimelineCard",
  "props": {
    "title": "Graduation Timeline",
    "expected": {
      "date": "May 2025",
      "label": "Original Target"
    },
    "projected": {
      "date": "December 2025",
      "label": "Current Projection"
    },
    "status": "at-risk",
    "description": "Student needs 18 additional credits due to major change. Summer enrollment recommended to stay on track."
  }
}`,
    ImpactCard: `{
  "component": "ImpactCard",
  "props": {
    "title": "Major Change Impact Analysis",
    "description": "Projected outcomes of switching from Business to Computer Science",
    "metrics": [
      {
        "label": "Graduation Date",
        "current": "May 2025",
        "impact": "December 2025",
        "change": "negative"
      },
      {
        "label": "Total Credits",
        "current": "120 credits",
        "impact": "135 credits",
        "change": "negative"
      },
      {
        "label": "Career Salary (Median)",
        "current": "$65K",
        "impact": "$95K",
        "change": "positive"
      },
      {
        "label": "Job Market Demand",
        "current": "Moderate",
        "impact": "High",
        "change": "positive"
      }
    ]
  }
}`,
    TranslationCard: `{
  "component": "TranslationCard",
  "props": {
    "title": "Understanding Degree Requirements",
    "technical": "Students must complete a minimum of 12 credit hours in upper-division coursework (300-400 level) within their major concentration, with at least 6 hours at the 400 level.",
    "plain": "You need to take 4 advanced classes (numbered 300-499) in your major. At least 2 of these must be senior-level classes (400-499).",
    "examples": [
      "CS-301",
      "CS-410",
      "CS-425",
      "CS-450"
    ]
  }
}`,
    ReasoningCard: `{
  "component": "ReasoningCard",
  "props": {
    "question": "Can I graduate on time if I drop MATH-301 this semester?",
    "answer": "No - dropping MATH-301 will delay graduation by one semester",
    "variant": "error",
    "reasoning": [
      "MATH-301 is a prerequisite for CS-410 and CS-425, which you planned to take in Fall 2025",
      "Both CS-410 and CS-425 are required courses for your Computer Science major",
      "MATH-301 is only offered in Spring semesters, so you'd need to wait until Spring 2026",
      "This pushes your required CS courses to Spring 2026, delaying graduation to May 2026"
    ],
    "conclusion": "Consider tutoring support or reduced course load instead. The Academic Success Center offers free MATH-301 tutoring Mon-Fri 2-5pm."
  }
}`,
    ComparisonCard: `{
  "component": "ComparisonCard",
  "props": {
    "title": "Summer Session Options",
    "description": "Compare enrollment options to stay on track for May 2025 graduation",
    "options": [
      {
        "title": "6-Week Intensive",
        "subtitle": "June 1 - July 15",
        "recommended": true,
        "metrics": [
          {
            "label": "Credit Hours",
            "value": "6",
            "highlight": true
          },
          {
            "label": "Cost",
            "value": "$2,400"
          },
          {
            "label": "Time Commitment",
            "value": "20 hrs/week"
          }
        ],
        "pros": [
          "Fastest path to graduation",
          "Finish before fall semester",
          "Smaller class sizes"
        ],
        "cons": [
          "Very intensive pace",
          "Limited course selection"
        ]
      },
      {
        "title": "12-Week Standard",
        "subtitle": "June 1 - August 20",
        "metrics": [
          {
            "label": "Credit Hours",
            "value": "6"
          },
          {
            "label": "Cost",
            "value": "$2,400"
          },
          {
            "label": "Time Commitment",
            "value": "12 hrs/week"
          }
        ],
        "pros": [
          "More manageable pace",
          "Better for working students",
          "More course options"
        ],
        "cons": [
          "Overlaps with fall semester start",
          "Longer commitment"
        ]
      },
      {
        "title": "Online Asynchronous",
        "subtitle": "Self-paced, complete by Aug 31",
        "metrics": [
          {
            "label": "Credit Hours",
            "value": "3"
          },
          {
            "label": "Cost",
            "value": "$1,200"
          },
          {
            "label": "Time Commitment",
            "value": "Flexible"
          }
        ],
        "pros": [
          "Complete flexibility",
          "Work at your own pace",
          "Lowest time commitment"
        ],
        "cons": [
          "Only 3 credits available",
          "Requires strong self-discipline",
          "Won't meet graduation timeline"
        ]
      }
    ]
  }
}`,
    PlanCard: `{
  "component": "PlanCard",
  "props": {
    "title": "4-Year Degree Plan",
    "planType": "semester",
    "totalSteps": 8,
    "completedSteps": 5,
    "steps": [
      {
        "title": "Fall 2023 - Freshman Year",
        "status": "completed",
        "date": "Completed",
        "courses": [
          "ENGL-101",
          "MATH-201",
          "CS-101",
          "HIST-110"
        ]
      },
      {
        "title": "Spring 2024 - Freshman Year",
        "status": "completed",
        "date": "Completed",
        "courses": [
          "ENGL-102",
          "MATH-202",
          "CS-201",
          "PHYS-101"
        ]
      },
      {
        "title": "Fall 2024 - Sophomore Year",
        "status": "completed",
        "date": "Completed",
        "courses": [
          "CS-210",
          "CS-220",
          "MATH-301",
          "ECON-101"
        ]
      },
      {
        "title": "Spring 2025 - Sophomore Year",
        "status": "in-progress",
        "date": "In Progress",
        "description": "Currently enrolled in 15 credit hours",
        "courses": [
          "CS-310",
          "CS-320",
          "STAT-301",
          "PHIL-101"
        ],
        "notes": "Meeting with advisor on March 15 to discuss summer options"
      },
      {
        "title": "Summer 2025 - Optional",
        "status": "pending",
        "date": "Jun-Aug 2025",
        "description": "Take 6 credits to stay on track",
        "courses": [
          "CS-330",
          "CS-340"
        ],
        "notes": "Recommended to graduate on time"
      },
      {
        "title": "Fall 2025 - Junior Year",
        "status": "pending",
        "date": "Aug 2025",
        "courses": [
          "CS-410",
          "CS-425",
          "CS-Elective",
          "Gen-Ed"
        ]
      },
      {
        "title": "Spring 2026 - Junior Year",
        "status": "pending",
        "date": "Jan 2026",
        "courses": [
          "CS-420",
          "CS-430",
          "CS-Elective",
          "Gen-Ed"
        ]
      },
      {
        "title": "Fall 2026 - Senior Year",
        "status": "pending",
        "date": "Aug 2026",
        "courses": [
          "CS-490 (Capstone)",
          "CS-Elective",
          "CS-Elective",
          "Gen-Ed"
        ]
      }
    ]
  }
}`,
};

interface CardLibraryProps {
    selectedCard?: ComponentName;
}

function CardsLibrary({ selectedCard }: CardLibraryProps) {

    const [selectedCardType, setSelectedCardType] = useState<ComponentName>(
        selectedCard || 'AlertCard',
    );
    const [jsonInput, setJsonInput] = useState(CARD_EXAMPLES[selectedCardType]);
    const [renderedConfig, setRenderedConfig] = useState<ComponentConfig[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [showAllCards, setShowAllCards] = useState(false);

    // Selection mode state
    const [selectionMode, setSelectionMode] = useState(false);
    const [selectedCards, setSelectedCards] = useState<ComponentName[]>([]);

    // Search state
    const [searchQuery, setSearchQuery] = useState('');

    const availableCards = (Object.keys(componentRegistry) as ComponentName[]).sort((a, b) =>
        a.localeCompare(b),
    );

    // Filter cards based on search query
    const filteredCards = availableCards.filter((cardType) =>
        cardType.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    const handleCardTypeChange = useCallback((cardType: ComponentName) => {
        setSelectedCardType(cardType);
        setJsonInput(CARD_EXAMPLES[cardType]);
        setError(null);
        setRenderedConfig([]);
        setShowAllCards(false);
    }, []);

    const handleShowAllCards = useCallback(() => {
        const allCardsJson = availableCards
            .map((cardType) => {
                try {
                    return JSON.parse(CARD_EXAMPLES[cardType]);
                } catch {
                    return null;
                }
            })
            .filter(Boolean);

        const allCardsJsonString = JSON.stringify(allCardsJson, null, 2);
        setJsonInput(allCardsJsonString);
        setShowAllCards(true);
        setError(null);
        setRenderedConfig([]);
    }, [availableCards]);

    const handleJsonChange = useCallback((event: React.ChangeEvent<HTMLTextAreaElement>) => {
        setJsonInput(event.target.value);
        setError(null);
    }, []);

    const validateComponentStructure = useCallback(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (component: any, index: number | string): string | null => {
            // Check if component is an object
            if (!component || typeof component !== 'object') {
                return `Component at index ${index} must be an object`;
            }

            // Check if component has required 'component' property
            if (!component.component || typeof component.component !== 'string') {
                return `Component at index ${index} must have a 'component' property (string)`;
            }

            // Check if component has 'props' property
            if (!component.props || typeof component.props !== 'object') {
                return `Component at index ${index} must have a 'props' property (object)`;
            }

            return null;
        },
        [],
    );

    const handleRender = useCallback(() => {
        try {
            const parsed = JSON.parse(jsonInput);

            // Handle both single component and array of components
            const components = Array.isArray(parsed) ? parsed : [parsed];

            // Validate each component
            for (let i = 0; i < components.length; i++) {
                const validationError = validateComponentStructure(components[i], i);
                if (validationError) {
                    throw new Error(validationError);
                }
            }

            setRenderedConfig(components);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Invalid JSON');
            setRenderedConfig([]);
        }
    }, [jsonInput, validateComponentStructure]);

    const handleReset = useCallback(() => {
        setJsonInput(CARD_EXAMPLES[selectedCardType]);
        setRenderedConfig([]);
        setError(null);
        setShowAllCards(false);
    }, [selectedCardType]);

    const handleCopyJson = useCallback(() => {
        navigator.clipboard.writeText(jsonInput);
    }, [jsonInput]);

    const toggleSelectionMode = useCallback(() => {
        setSelectionMode(!selectionMode);
        if (!selectionMode) {
            setSelectedCards([]);
            setShowAllCards(false);
        }
    }, [selectionMode]);

    const handleCardSelection = useCallback((cardType: ComponentName) => {
        setSelectedCards((prev) => {
            if (prev.includes(cardType)) {
                return prev.filter((c) => c !== cardType);
            } else {
                return [...prev, cardType];
            }
        });
    }, []);

    const handleMoveCard = useCallback((cardType: ComponentName, direction: 'up' | 'down') => {
        setSelectedCards((prev) => {
            const index = prev.indexOf(cardType);
            if (index === -1) return prev;

            const newIndex = direction === 'up' ? index - 1 : index + 1;
            if (newIndex < 0 || newIndex >= prev.length) return prev;

            const newArray = [...prev];
            [newArray[index], newArray[newIndex]] = [newArray[newIndex], newArray[index]];
            return newArray;
        });
    }, []);

    const handleBuildJsonFromSelection = useCallback(() => {
        if (selectedCards.length === 0) {
            setError('Please select at least one card');
            return;
        }

        const selectedCardsJson = selectedCards
            .map((cardType) => {
                try {
                    return JSON.parse(CARD_EXAMPLES[cardType]);
                } catch {
                    return null;
                }
            })
            .filter(Boolean);

        const jsonString = JSON.stringify(selectedCardsJson, null, 2);
        setJsonInput(jsonString);
        setSelectionMode(false);
        setError(null);
        setRenderedConfig([]);
    }, [selectedCards]);

    const handleClearSelection = useCallback(() => {
        setSelectedCards([]);
    }, []);

    const handleSearchChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        setSearchQuery(event.target.value);
    }, []);

    return (
        <div className="flex flex-col min-h-screen w-full" style={{ background: 'var(--surface-primary)' }}>
            <div className="border-b w-full" style={{ borderColor: 'var(--stroke)' }}>
                <div className="max-w-[1400px] mx-auto px-6 py-8">
                    <div className="flex flex-col gap-2">
                        <Typography variant="h3" weight="bold" color="var(--text-primary)">
                            Cards Library
                        </Typography>
                        <Typography variant="h6" weight="medium" color="var(--text-secondary)">
                            Explore and test all available card components with live JSON editing
                        </Typography>
                    </div>
                </div>
            </div>

            <div className="flex flex-1 max-w-[1400px] mx-auto w-full">
                <div className="flex flex-col w-[280px] border-r overflow-y-auto" style={{ borderColor: 'var(--stroke)', background: 'var(--surface-secondary)' }}>
                    <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'var(--stroke)' }}>
                        <Typography variant="h5" weight="semibold" color="var(--text-primary)">
                            {selectionMode ? 'Select Cards' : 'Card Types'}
                        </Typography>
                        <Button
                            variant={selectionMode ? 'primary' : 'secondary'}
                            size="small"
                            onClick={toggleSelectionMode}
                        >
                            <Icon name={selectionMode ? 'check' : 'plus'} size={16} />
                            {selectionMode ? 'Done' : 'Select'}
                        </Button>
                    </div>

                    <div className="flex items-center gap-2 px-3 py-2 m-3 rounded-lg border" style={{ borderColor: 'var(--stroke)', background: 'var(--surface-primary)' }}>
                        <Icon name="search" size={16} color="var(--text-tertiary)" />
                        <input
                            type="text"
                            placeholder="Search cards..."
                            value={searchQuery}
                            onChange={handleSearchChange}
                            className="flex-1 bg-transparent border-none outline-none text-sm"
                            style={{ color: 'var(--text-primary)' }}
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="p-1 rounded hover:bg-opacity-10 transition-colors"
                                aria-label="Clear search"
                                style={{ background: 'transparent' }}
                            >
                                <Icon name="x" size={16} color="var(--text-tertiary)" />
                            </button>
                        )}
                    </div>

                    {selectionMode && selectedCards.length > 0 && (
                        <div className="flex flex-col gap-2 px-3 pb-3 border-b" style={{ borderColor: 'var(--stroke)' }}>
                            <div className="flex items-center justify-between">
                                <Typography variant="p4" weight="semibold" color="var(--text-secondary)">
                                    Selected ({selectedCards.length})
                                </Typography>
                                <div className="flex items-center gap-2">
                                    <Button variant="text" size="small" onClick={handleClearSelection}>
                                        Clear
                                    </Button>
                                    <Button variant="primary" size="small" onClick={handleBuildJsonFromSelection}>
                                        <Icon name="code" size={16} />
                                        Build JSON
                                    </Button>
                                </div>
                            </div>
                            <div className="flex flex-col gap-1">
                                {selectedCards.map((cardType, index) => (
                                    <div key={cardType} className="flex items-center justify-between p-2 rounded border" style={{ borderColor: 'var(--stroke)', background: 'var(--surface-primary)' }}>
                                        <Typography variant="p4" weight="medium">
                                            {index + 1}. {cardType}
                                        </Typography>
                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() => handleMoveCard(cardType, 'up')}
                                                disabled={index === 0}
                                                className={cn(
                                                    "p-1 rounded transition-colors",
                                                    index === 0 ? "opacity-30 cursor-not-allowed" : "hover:bg-opacity-10 cursor-pointer"
                                                )}
                                                style={{ background: 'transparent' }}
                                            >
                                                <Icon name="chevron-up" size={14} />
                                            </button>
                                            <button
                                                onClick={() => handleMoveCard(cardType, 'down')}
                                                disabled={index === selectedCards.length - 1}
                                                className={cn(
                                                    "p-1 rounded transition-colors",
                                                    index === selectedCards.length - 1 ? "opacity-30 cursor-not-allowed" : "hover:bg-opacity-10 cursor-pointer"
                                                )}
                                                style={{ background: 'transparent' }}
                                            >
                                                <Icon name="chevron-down" size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex flex-col flex-1 overflow-y-auto">
                        {!selectionMode && (
                            <button
                                className={cn(
                                    "flex items-center justify-between px-4 py-3 border-b transition-colors cursor-pointer",
                                    showAllCards ? "bg-opacity-5" : "hover:bg-opacity-5"
                                )}
                                style={{
                                    borderColor: 'var(--stroke)',
                                    background: showAllCards ? 'var(--primary)' : 'transparent'
                                }}
                                onClick={handleShowAllCards}
                            >
                                <div className="flex items-center justify-between w-full">
                                    <Typography variant="p3" weight="medium">
                                        Show All Cards
                                    </Typography>
                                    <Icon name="grid" size={16} />
                                </div>
                            </button>
                        )}
                        {filteredCards.map((cardType) => (
                            <button
                                key={cardType}
                                className={cn(
                                    "flex items-center justify-between px-4 py-3 border-b transition-colors cursor-pointer",
                                    selectionMode && selectedCards.includes(cardType) && "bg-opacity-5",
                                    !selectionMode && selectedCardType === cardType && !showAllCards && "bg-opacity-5",
                                    !selectionMode && "hover:bg-opacity-5"
                                )}
                                style={{
                                    borderColor: 'var(--stroke)',
                                    background: (selectionMode && selectedCards.includes(cardType)) || (!selectionMode && selectedCardType === cardType && !showAllCards)
                                        ? 'var(--primary)'
                                        : 'transparent'
                                }}
                                onClick={() =>
                                    selectionMode ? handleCardSelection(cardType) : handleCardTypeChange(cardType)
                                }
                            >
                                <div className="flex items-center justify-between w-full gap-2">
                                    {selectionMode && (
                                        <input
                                            type="checkbox"
                                            checked={selectedCards.includes(cardType)}
                                            onChange={() => { }}
                                            className="w-4 h-4 rounded border cursor-pointer"
                                            style={{ borderColor: 'var(--stroke)' }}
                                        />
                                    )}
                                    <Typography variant="p3" weight="medium" className="flex-1 text-left">
                                        {cardType}
                                    </Typography>
                                    {!selectionMode && <Icon name="chevron-right" size={16} />}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex flex-1 flex-col gap-6 p-6 lg:gap-8 lg:p-8">
                    <div className="flex w-full flex-col gap-4 lg:max-w-[640px]">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <Typography variant="h5" weight="semibold" color="var(--text-primary)">
                                JSON Configuration
                            </Typography>
                            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                                <Button variant="secondary" size="small" onClick={handleShowAllCards}>
                                    <Icon name="grid" size={16} />
                                    Show All Cards
                                </Button>
                                <Button variant="secondary" size="small" onClick={handleCopyJson}>
                                    <Icon name="copy" size={16} />
                                    Copy JSON
                                </Button>
                                <Button variant="secondary" size="small" onClick={handleReset}>
                                    <Icon name="refresh" size={16} />
                                    Reset
                                </Button>
                                <Button variant="primary" size="small" onClick={handleRender}>
                                    <Icon name="play" size={16} />
                                    Render
                                </Button>
                            </div>
                        </div>

                        <div
                            className="rounded-xl border bg-[var(--surface-primary)] shadow-sm"
                            style={{ borderColor: 'var(--stroke)' }}
                        >
                            <Textarea
                                value={jsonInput}
                                onChange={handleJsonChange}
                                placeholder="Enter JSON configuration..."
                                className="min-h-[380px] border-[var(--stroke)] bg-[var(--surface-primary)] font-mono text-sm text-[var(--text-primary)]"
                                style={{ color: 'var(--text-primary)' }}
                                rows={20}
                            />
                        </div>

                        {error && (
                            <div
                                className="mt-2 flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"
                                style={{ borderColor: 'var(--error)', background: 'rgba(239, 68, 68, 0.08)' }}
                            >
                                <Icon name="error" size={16} color="var(--error)" />
                                <Typography variant="p4" weight="medium" color="var(--error)">
                                    {error}
                                </Typography>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-1 flex-col gap-3">
                        <Typography variant="h5" weight="semibold" color="var(--text-primary)">
                            Live Preview
                        </Typography>
                        <div
                            className="flex-1 rounded-xl border bg-[var(--surface-primary)] p-4 lg:p-6"
                            style={{ borderColor: 'var(--stroke)' }}
                        >
                            {renderedConfig.length > 0 ? (
                                <JsonRenderer config={renderedConfig} />
                            ) : showAllCards ? (
                                <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-3 text-center">
                                    <Icon name="grid" size={48} color="var(--text-tertiary)" />
                                    <Typography variant="h6" weight="medium" color="var(--text-secondary)">
                                        All {availableCards.length} cards JSON loaded. Click &quot;Render&quot; to see all cards
                                        preview
                                    </Typography>
                                </div>
                            ) : (
                                <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-3 text-center">
                                    <Icon name="eye" size={48} color="var(--text-tertiary)" />
                                    <Typography variant="h6" weight="medium" color="var(--text-secondary)">
                                        Select a card type and click &quot;Render&quot; to see the preview
                                    </Typography>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CardsLibrary;
