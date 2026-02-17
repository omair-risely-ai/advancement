"use client";

import { forwardRef, useCallback, useMemo, useState, useEffect } from "react";
import { MentionsInput, Mention, SuggestionDataItem } from "react-mentions";
import type { MentionableStudent, MentionableFile, MentionableDonor } from "@/lib/types";

interface InlineMentionsInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  students?: MentionableStudent[];
  donors?: MentionableDonor[];
  files: MentionableFile[];
  placeholder?: string;
  disabled?: boolean;
  mentionType?: 'student' | 'donor';
}

// Extended suggestion type with full student data
interface StudentSuggestion extends SuggestionDataItem {
  studentId: string;
  firstName: string;
  lastName: string;
  preferredName?: string;
  email: string;
  classLevel: string;
  riskFlags: string[];
}

// Extended suggestion type with full donor data
interface DonorSuggestion extends SuggestionDataItem {
  donorId: string;
  firstName?: string;
  lastName?: string;
  organizationName?: string;
  email?: string;
  constituency: string;
  givingLevel: string;
  lifetimeGiving: number;
}

// Extended suggestion type with full file data
interface FileSuggestion extends SuggestionDataItem {
  fileId: string;
  filename: string;
  title: string;
  fileType?: string;
  totalChunks: number;
}

// Convert students to react-mentions format with full data
function studentsToSuggestions(students: MentionableStudent[]): StudentSuggestion[] {
  return students.map((student) => ({
    id: student.student_id,
    display: `${student.preferred_name || student.name_first} ${student.name_last}`,
    studentId: student.student_id,
    firstName: student.name_first,
    lastName: student.name_last,
    preferredName: student.preferred_name,
    email: student.email_primary,
    classLevel: student.class_level,
    riskFlags: student.risk_flags || [],
  }));
}

// Convert donors to react-mentions format with full data
function donorsToSuggestions(donors: MentionableDonor[]): DonorSuggestion[] {
  return donors.map((donor) => {
    const displayName = donor.organization_name ||
      `${donor.first_name || ''} ${donor.last_name || ''}`.trim();

    return {
      id: donor.donor_id,
      display: displayName,
      donorId: donor.donor_id,
      firstName: donor.first_name,
      lastName: donor.last_name,
      organizationName: donor.organization_name,
      email: donor.primary_email,
      constituency: donor.constituency,
      givingLevel: donor.giving_level,
      lifetimeGiving: donor.lifetime_giving,
    };
  });
}

// Convert files to react-mentions format with full data
function filesToSuggestions(files: MentionableFile[]): FileSuggestion[] {
  return files
    .filter((f) => f.status === "ready")
    .map((file) => ({
      id: file.id,
      display: file.title || file.filename,
      fileId: file.id,
      filename: file.filename,
      title: file.title || file.filename,
      fileType: file.filename.split('.').pop()?.toLowerCase(),
      totalChunks: file.totalChunks || 0,
    }));
}

// Get initials from name
function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

// Get risk indicator color based on flags
function getRiskIndicatorColor(riskFlags: string[]): string | null {
  if (!riskFlags || riskFlags.length === 0) return null;
  // Check for high-priority risk flags
  const hasHighRisk = riskFlags.some(flag =>
    flag.toLowerCase().includes('academic') ||
    flag.toLowerCase().includes('probation') ||
    flag.toLowerCase().includes('alert')
  );
  return hasHighRisk ? '#f59e0b' : '#f59e0b'; // Amber/orange color
}

// Convert class level abbreviation to full word
function formatClassLevel(classLevel: string): string {
  const level = classLevel?.toLowerCase() || '';
  if (level.includes('fresh') || level === 'fr') return 'Freshman';
  if (level.includes('soph') || level === 'so') return 'Sophomore';
  if (level.includes('jun') || level === 'jr') return 'Junior';
  if (level.includes('sen') || level === 'sr') return 'Senior';
  if (level.includes('grad')) return 'Graduate';
  return classLevel || 'Student';
}

export const InlineMentionsInput = forwardRef<HTMLTextAreaElement, InlineMentionsInputProps>(
  function InlineMentionsInput(
    { value, onChange, onSubmit, students, donors, files, placeholder, disabled, mentionType = 'student' },
    ref
  ) {
    const studentSuggestions = useMemo(() => {
      if (!students || students.length === 0) return [];
      const converted = studentsToSuggestions(students);
      return converted;
    }, [students]);

    const donorSuggestions = useMemo(() => {
      if (!donors || donors.length === 0) return [];
      const converted = donorsToSuggestions(donors);
      return converted;
    }, [donors]);

    const fileSuggestions = useMemo(() => {
      const converted = filesToSuggestions(files);
      return converted;
    }, [files]);

    // Determine which @ mention data to use based on mentionType prop
    const atMentionSuggestions = mentionType === 'donor' ? donorSuggestions : studentSuggestions;

    // Track which mention type is currently active
    const [activeMentionType, setActiveMentionType] = useState<'student' | 'donor' | 'file' | null>(null);

    // Detect active mention type from input value
    useEffect(() => {
      // Find the last @ or # before the cursor/end
      const lastAtIndex = value.lastIndexOf('@');
      const lastHashIndex = value.lastIndexOf('#');

      // Check if we're in an unclosed mention
      const textAfterAt = lastAtIndex >= 0 ? value.slice(lastAtIndex) : '';
      const textAfterHash = lastHashIndex >= 0 ? value.slice(lastHashIndex) : '';

      // If @ is more recent and not completed (no closing bracket)
      if (lastAtIndex > lastHashIndex && !textAfterAt.includes(']')) {
        // Use mentionType prop to determine student or donor
        setActiveMentionType(mentionType === 'donor' ? 'donor' : 'student');
      }
      // If # is more recent and not completed
      else if (lastHashIndex > lastAtIndex && !textAfterHash.includes(']')) {
        setActiveMentionType('file');
      }
      else {
        setActiveMentionType(null);
      }
    }, [value, mentionType]);

    const handleChange = useCallback(
      (
        event: { target: { value: string } },
        newValue: string,
      ) => {
        onChange(newValue);
      },
      [onChange]
    );

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
          // Check if suggestions dropdown is visible
          const suggestionsList = document.querySelector(".mention-input__suggestions__list");
          if (suggestionsList && suggestionsList.children.length > 0) {
            return; // Let react-mentions handle the selection
          }

          e.preventDefault();
          onSubmit?.();
        }
      },
      [onSubmit]
    );

    // Rich render for student suggestions (@ mentions)
    const renderStudentSuggestion = useCallback(
      (suggestion: SuggestionDataItem, search: string, highlightedDisplay: React.ReactNode, index: number, focused: boolean) => {
        const student = suggestion as StudentSuggestion;
        const initials = getInitials(student.firstName, student.lastName);
        const riskColor = getRiskIndicatorColor(student.riskFlags);

        return (
          <div className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer ${focused ? 'bg-gray-100 dark:bg-[#3a3a3a]' : ''}`}>
            {/* Avatar with initials and risk indicator */}
            <div className="relative flex-shrink-0">
              <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                  {initials}
                </span>
              </div>
              {riskColor && (
                <div
                  className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white dark:border-[#2a2a2a]"
                  style={{ backgroundColor: riskColor }}
                />
              )}
            </div>

            {/* Student info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  {student.display}
                </span>
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  {student.studentId}
                </span>
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400 truncate">
                {formatClassLevel(student.classLevel)} • {student.email}
              </div>
            </div>
          </div>
        );
      },
      []
    );

    // Rich render for donor suggestions (@ mentions in advancement)
    const renderDonorSuggestion = useCallback(
      (suggestion: SuggestionDataItem, search: string, highlightedDisplay: React.ReactNode, index: number, focused: boolean) => {
        const donor = suggestion as DonorSuggestion;
        const initials = donor.organizationName
          ? donor.organizationName.substring(0, 2).toUpperCase()
          : getInitials(donor.firstName || 'D', donor.lastName || 'N');

        // Color code by giving level
        const givingLevelColor =
          donor.givingLevel === 'Major Donor' ? '#10b981' :
          donor.givingLevel === 'Leadership' ? '#3b82f6' :
          donor.givingLevel === 'Mid-Level' ? '#8b5cf6' :
          '#6b7280';

        return (
          <div className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer ${focused ? 'bg-gray-100 dark:bg-[#3a3a3a]' : ''}`}>
            {/* Avatar with initials and giving level indicator */}
            <div className="relative flex-shrink-0">
              <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                  {initials}
                </span>
              </div>
              <div
                className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white dark:border-[#2a2a2a]"
                style={{ backgroundColor: givingLevelColor }}
              />
            </div>

            {/* Donor info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  {donor.display}
                </span>
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  {donor.donorId}
                </span>
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400 truncate">
                {donor.constituency} • ${donor.lifetimeGiving.toLocaleString()} lifetime
              </div>
            </div>
          </div>
        );
      },
      []
    );

    // Rich render for file suggestions (# mentions) - Google Docs style
    const renderFileSuggestion = useCallback(
      (suggestion: SuggestionDataItem, search: string, highlightedDisplay: React.ReactNode, index: number, focused: boolean) => {
        const file = suggestion as FileSuggestion;

        return (
          <div className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer ${focused ? 'bg-gray-100 dark:bg-[#3a3a3a]' : ''}`}>
            {/* Google Docs style icon */}
            <div className="flex-shrink-0">
              <svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 0H4C1.79 0 0 1.79 0 4V36C0 38.21 1.79 40 4 40H28C30.21 40 32 38.21 32 36V12L20 0Z" fill="#4285F4"/>
                <path d="M20 0V12H32L20 0Z" fill="#A1C2FA"/>
                <path d="M8 20H24V22H8V20ZM8 26H24V28H8V26ZM8 32H18V34H8V32Z" fill="white"/>
              </svg>
            </div>

            {/* File info */}
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                {file.title}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400 truncate">
                {file.filename} • {file.totalChunks} chunks
              </div>
            </div>
          </div>
        );
      },
      []
    );

    // Custom suggestions container with dynamic header
    const customSuggestionsContainer = useCallback(
      (children: React.ReactNode) => {
        const headerText = activeMentionType === 'file'
          ? 'Knowledge Base Documents'
          : mentionType === 'donor'
          ? 'Donors in your portfolio'
          : 'Students in your caseload';

        return (
          <div className="mention-suggestions-container">
            {/* Header */}
            <div className="px-4 py-3 text-sm font-medium text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
              {headerText}
            </div>
            {/* Suggestions list */}
            {children}
          </div>
        );
      },
      [activeMentionType, mentionType]
    );

    return (
      <div className="relative w-full">
        <MentionsInput
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className="mention-input"
          inputRef={ref}
          allowSuggestionsAboveCursor
          a11ySuggestionsListLabel="Suggestions"
          customSuggestionsContainer={customSuggestionsContainer}
        >
          {/* @ mentions - Student or Donor based on mentionType */}
          <Mention
            trigger="@"
            data={atMentionSuggestions}
            markup="@[__display__](__id__)"
            displayTransform={(id, display) => `@${display}`}
            renderSuggestion={mentionType === 'donor' ? renderDonorSuggestion : renderStudentSuggestion}
            className={mentionType === 'donor' ? 'mention-donor' : 'mention-student'}
            appendSpaceOnAdd
          />
          {/* File mentions with # trigger */}
          <Mention
            trigger="#"
            data={fileSuggestions}
            markup="#[__display__](__id__)"
            displayTransform={(id, display) => `#${display}`}
            renderSuggestion={renderFileSuggestion}
            className="mention-file"
            appendSpaceOnAdd
          />
        </MentionsInput>
      </div>
    );
  }
);

// Parse functions to extract mentions from the formatted text
export function parseStudentMentions(text: string): Array<{ student_id: string; display_name: string }> {
  const mentionRegex = /@\[([^\]]+)\]\(([^)]+)\)/g;
  const mentions: Array<{ student_id: string; display_name: string }> = [];
  let match;

  while ((match = mentionRegex.exec(text)) !== null) {
    mentions.push({
      display_name: match[1],
      student_id: match[2],
    });
  }

  return mentions;
}

export function parseDonorMentions(text: string): Array<{ donor_id: string; display_name: string }> {
  const mentionRegex = /@\[([^\]]+)\]\(([^)]+)\)/g;
  const mentions: Array<{ donor_id: string; display_name: string }> = [];
  let match;

  while ((match = mentionRegex.exec(text)) !== null) {
    mentions.push({
      display_name: match[1],
      donor_id: match[2],
    });
  }

  return mentions;
}

export function parseFileMentionsFromText(text: string): Array<{ file_id: string; display_name: string }> {
  const mentionRegex = /#\[([^\]]+)\]\(([^)]+)\)/g;
  const mentions: Array<{ file_id: string; display_name: string }> = [];
  let match;

  while ((match = mentionRegex.exec(text)) !== null) {
    mentions.push({
      display_name: match[1],
      file_id: match[2],
    });
  }

  return mentions;
}

// Convert mention markup to plain text for display
export function mentionsToPlainText(text: string): string {
  return text
    .replace(/@\[([^\]]+)\]\([^)]+\)/g, "@$1")
    .replace(/#\[([^\]]+)\]\([^)]+\)/g, "#$1");
}
