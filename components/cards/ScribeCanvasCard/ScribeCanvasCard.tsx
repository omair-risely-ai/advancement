import React from 'react';
import { Typography, Icon } from '@/components/ui-elements';
import { cn } from '@/lib/utils';

export interface ScribeCanvasCardProps {
  /**
   * Meeting title
   */
  meetingTitle: string;
  /**
   * Student's database ID
   */
  studentId: string;
  /**
   * Student's name for display
   */
  studentName: string;
  /**
   * External meeting ID from calendar
   */
  meetingId: string;
  /**
   * Meeting time (e.g., "2:30 PM - 3:30 PM")
   */
  meetingTime?: string;
  /**
   * Meeting date (e.g., "Today", "Tomorrow", "Nov 15")
   */
  meetingDate?: string;
  /**
   * Meeting location
   */
  location?: string;
  /**
   * Additional CSS class name
   */
  className?: string;
}

const ScribeCanvasCard: React.FC<ScribeCanvasCardProps> = ({
  meetingTitle,
  studentId,
  studentName,
  meetingId,
  meetingTime = '',
  meetingDate = 'Today',
  location = '',
  className = '',
}) => {
  const navigate = () => {
    // Placeholder for navigation logic
    console.log('Navigating to Scribe Agent with params:', {
      studentId,
      meetingId,
      meetingTitle,
    });
  };

  const handleOpenCanvas = () => {
    const params = new URLSearchParams({
      studentId,
      meetingId,
      meetingTitle,
    });
  };

  return (
    <div
      className={cn("rounded-xl p-4 flex flex-col gap-3 border", className)}
      style={{
        background: 'var(--surface-primary)',
        borderColor: 'var(--border-secondary)'
      }}
    >
      <div className="flex items-center gap-2">
        <Icon name="edit" size={20} style={{ color: 'var(--feature-indigo)' }} />
        <Typography variant="h7" weight="semibold" color="var(--text-primary)">
          Ready to Take Notes
        </Typography>
      </div>

      <div className="flex flex-col gap-1 pl-7">
        <Typography
          variant="p4"
          weight="medium"
          color="var(--text-primary)"
          className="mb-1"
        >
          {meetingTitle}
        </Typography>

        <div className="flex flex-col gap-[2px]">
          {meetingDate && (
            <Typography variant="p5" weight="regular" color="var(--text-secondary)">
              {meetingDate}
              {meetingTime && ` • ${meetingTime}`}
            </Typography>
          )}
          {location && (
            <Typography variant="p5" weight="regular" color="var(--text-tertiary)">
              {location}
            </Typography>
          )}
        </div>

        <Typography variant="p5" weight="regular" color="var(--text-secondary)">
          Student: {studentName}
        </Typography>
      </div>

      <button
        className="flex items-center justify-center gap-2 rounded-lg py-[10px] px-4 border-none cursor-pointer transition-all duration-200 mt-1 hover:bg-[var(--feature-indigo-dark)] active:scale-[0.98]"
        onClick={handleOpenCanvas}
        style={{ background: 'var(--feature-indigo)' }}
      >
        <Typography variant="p4" weight="semibold" color="white">
          Open Notes Canvas
        </Typography>
        <Icon name="chevron-right" size={16} color="white" />
      </button>
    </div>
  );
};

export default ScribeCanvasCard;
