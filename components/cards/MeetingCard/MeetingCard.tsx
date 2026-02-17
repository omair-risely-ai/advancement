import React from 'react';
import { Typography } from '@/components/ui-elements';
import { cn } from '@/lib/utils';

export interface MeetingCardProps {
  /**
   * The title of the meeting
   */
  title: string;
  /**
   * The time of the meeting (e.g., "2:30 PM - 3:00 PM")
   */
  time: string;
  /**
   * The month abbreviation (e.g., "Oct")
   */
  month: string;
  /**
   * The day of the month (e.g., "10")
   */
  day: string;
  /**
   * Additional CSS class name
   */
  className?: string;
  /**
   * Optional click handler
   */
  onClick?: () => void;
}

const MeetingCard: React.FC<MeetingCardProps> = ({
  title,
  time,
  month,
  day,
  className = '',
  onClick,
}) => {
  return (
    <div
      className={cn(
        "flex py-2 pr-3 pl-2 items-center gap-2 self-stretch rounded-lg border max-md:min-h-[70px] max-[480px]:min-h-[60px]",
        className
      )}
      onClick={onClick}
      style={{
        borderColor: 'var(--stroke)',
        background: 'var(--surface-primary)'
      }}
    >
      {/* Date Indicator */}
      <div
        className={cn(
          "flex min-w-[48px] h-[48px] p-[1.778px] justify-center items-center gap-[8.889px] rounded-[3.556px] flex-shrink-0",
          "max-md:min-w-[50px]",
          "max-[480px]:min-w-[45px]"
        )}
        style={{ background: 'var(--feature-indigo-bg)' }}
      >
        <div className={cn("flex min-w-[25.778px] flex-col items-center flex-shrink-0", "max-md:min-w-[30px]", "max-[480px]:min-w-[25px]")}>
          <Typography
            variant="p6"
            weight="medium"
            color="var(--feature-indigo)"
            className="uppercase tracking-[0.5px]"
          >
            {month}
          </Typography>
          <Typography
            variant="h6"
            weight="bold"
            color="var(--feature-indigo)"
          >
            {day}
          </Typography>
        </div>
      </div>

      {/* Meeting Content */}
      <div className={cn("flex flex-col justify-center flex-1 gap-1 min-w-0 overflow-hidden", "max-md:p-3", "max-[480px]:p-[10px]")}>
        <Typography
          variant="h7"
          weight="semibold"
          color="var(--text-primary)"
          className="m-0"
          truncate={true}
          showTooltip={true}
        >
          {title}
        </Typography>
        <Typography
          variant="p5"
          weight="medium"
          color="var(--text-secondary)"
          className="m-0"
        >
          {time}
        </Typography>
      </div>
    </div>
  );
};

export default MeetingCard;
