"use client";

import { cn } from "@/lib/utils";
import type { Touchpoint, Escalation } from "@/lib/types";
import { EscalationBanner } from "./EscalationBanner";

interface TouchpointDetailProps {
  touchpoint: Touchpoint;
  escalation?: Escalation;
  onClose: () => void;
  onUpdateStatus?: (status: Touchpoint["status"]) => void;
  onAcknowledgeEscalation?: (escalationId: string) => void;
  onResolveEscalation?: (escalationId: string) => void;
  className?: string;
}

/**
 * Format date and time
 */
function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

/**
 * Get department display name
 */
function getDepartmentName(department: Touchpoint["department"]): string {
  const names: Record<Touchpoint["department"], string> = {
    advising: "Academic Advising",
    tutoring: "Tutoring Center",
    counseling: "Counseling Services",
    faculty: "Faculty/Instructor",
    financial_aid: "Financial Aid Office",
  };
  return names[department];
}

/**
 * Get touchpoint type display name
 */
function getTypeName(type: Touchpoint["type"]): string {
  const names: Record<Touchpoint["type"], string> = {
    meeting: "In-Person Meeting",
    email: "Email Outreach",
    referral: "Service Referral",
    call: "Phone Call",
    follow_up: "Follow-Up Check",
  };
  return names[type];
}

/**
 * Status options for dropdown
 */
const statusOptions: { value: Touchpoint["status"]; label: string }[] = [
  { value: "scheduled", label: "Scheduled" },
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Completed" },
  { value: "no_response", label: "No Response" },
  { value: "escalated", label: "Escalated" },
];

/**
 * Detailed view of a single touchpoint
 */
export function TouchpointDetail({
  touchpoint,
  escalation,
  onClose,
  onUpdateStatus,
  onAcknowledgeEscalation,
  onResolveEscalation,
  className,
}: TouchpointDetailProps) {
  return (
    <div className={cn("flex flex-col h-full", className)} style={{ background: 'var(--white)' }}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
          Touchpoint Details
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center justify-center rounded-md border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:border-gray-300 dark:hover:border-gray-600 transition-colors h-7 w-7"
          aria-label="Close details"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="w-4 h-4"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4 space-y-4">
        {/* Escalation Alert */}
        {escalation && escalation.status !== "resolved" && (
          <EscalationBanner
            escalation={escalation}
            onAcknowledge={onAcknowledgeEscalation}
            onResolve={onResolveEscalation}
          />
        )}

        {/* Title */}
        <div>
          <h4 className="text-lg font-medium text-gray-900 dark:text-gray-100">
            {touchpoint.title}
          </h4>
          {touchpoint.description && (
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              {touchpoint.description}
            </p>
          )}
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4">
          <DetailItem label="Type" value={getTypeName(touchpoint.type)} />
          <DetailItem label="Department" value={getDepartmentName(touchpoint.department)} />
          <DetailItem label="Scheduled" value={formatDateTime(touchpoint.scheduledDate)} />
          {touchpoint.completedDate && (
            <DetailItem label="Completed" value={formatDateTime(touchpoint.completedDate)} />
          )}
        </div>

        {/* Assignee */}
        <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
            Assigned To
          </p>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
              <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                {touchpoint.assignedTo.name.split(" ").map((n) => n[0]).join("")}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {touchpoint.assignedTo.name}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                ID: {touchpoint.assignedTo.id}
              </p>
            </div>
          </div>
        </div>

        {/* Status */}
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
            Status
          </p>
          {onUpdateStatus ? (
            <select
              value={touchpoint.status}
              onChange={(e) => onUpdateStatus(e.target.value as Touchpoint["status"])}
              className="w-full rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:border-gray-300 dark:focus:border-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:focus:ring-gray-700"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          ) : (
            <StatusBadge status={touchpoint.status} />
          )}
        </div>

        {/* Notes */}
        {touchpoint.notes && (
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
              Notes
            </p>
            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
              {touchpoint.notes}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Detail item component
 */
function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
        {label}
      </p>
      <p className="mt-0.5 text-sm text-gray-900 dark:text-gray-100">{value}</p>
    </div>
  );
}

/**
 * Status badge component
 */
function StatusBadge({ status }: { status: Touchpoint["status"] }) {
  const styles: Record<Touchpoint["status"], string> = {
    scheduled: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    pending: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    completed: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    no_response: "bg-orange-500/20 text-orange-300 border-orange-500/30",
    escalated: "bg-red-500/20 text-red-300 border-red-500/30",
  };

  const labels: Record<Touchpoint["status"], string> = {
    scheduled: "Scheduled",
    pending: "Pending",
    completed: "Completed",
    no_response: "No Response",
    escalated: "Escalated",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium",
        styles[status]
      )}
    >
      {labels[status]}
    </span>
  );
}

export default TouchpointDetail;
