import React from 'react';
import { Typography, Badge, Button } from '@/components/ui-elements';
import { getValidContent } from '@/utils';
import { cn } from '@/lib/utils';

export interface ReferralCardProps {
  title: string;
  studentId?: string;
  dateTime?: string;
  contact?: string;
  reason: string;
  primaryButtonText?: string;
  secondaryButtonText?: string;
  onPrimaryButtonClick?: () => void;
  onSecondaryButtonClick?: () => void;
  className?: string;
}

export const ReferralCard: React.FC<ReferralCardProps> = ({
  title,
  studentId,
  dateTime,
  contact,
  reason,
  primaryButtonText,
  secondaryButtonText,
  onPrimaryButtonClick,
  onSecondaryButtonClick,
  className = '',
}) => {
  return (
    <div
      className={cn(
        "rounded-lg p-4 flex flex-col gap-[14px] w-full box-border border",
        "max-lg:p-[14px] max-lg:gap-3",
        "max-md:p-3 max-md:gap-[10px]",
        "max-[480px]:p-[10px] max-[480px]:gap-2",
        className
      )}
      style={{
        background: 'var(--white)',
        borderColor: 'var(--stroke)'
      }}
    >
      <div className={cn("flex flex-wrap gap-3 items-center justify-between w-full", "max-md:flex-col max-md:items-start max-md:gap-2")}>
        <div className="flex gap-2 items-center flex-1 min-w-0">
          <Typography variant="h7" weight="semibold" color="var(--text-primary)">
            {getValidContent(title)}
          </Typography>
        </div>
        {studentId && (
          <Badge
            light
            priority="draft"
            label={`Student ID: ${getValidContent(studentId)}`}
            color="var(--text-secondary)"
          />
        )}
      </div>
      <div className="h-px w-full m-0" style={{ background: 'var(--stroke)' }} />
      <div className="rounded-lg p-2 w-full box-border" style={{ background: 'var(--ai-gradient-lighter)' }}>
        <Typography variant="p3" weight="regular" color="var(--text-primary)">
          <span className="font-semibold">Reason: </span>
          {getValidContent(reason)}
        </Typography>
      </div>
      {(dateTime || contact) && (
        <div className={cn("flex flex-wrap gap-6 items-start w-full", "max-md:flex-col max-md:gap-3")}>
          {dateTime && (
            <div className="flex gap-1 items-center whitespace-nowrap">
              <Typography variant="h8" weight="semibold" color="var(--text-primary)">
                Date & Time:
              </Typography>
              <Typography variant="p4" weight="regular" color="var(--text-primary)">
                {getValidContent(dateTime)}
              </Typography>
            </div>
          )}
          {contact && (
            <div className="flex gap-1 items-center whitespace-nowrap">
              <Typography variant="h8" weight="semibold" color="var(--text-primary)">
                Contact:
              </Typography>
              <Typography variant="p4" weight="regular" color="var(--text-primary)">
                {getValidContent(contact)}
              </Typography>
            </div>
          )}
        </div>
      )}
      {(primaryButtonText || secondaryButtonText) && (
        <div className={cn("flex gap-[6px] items-center justify-start w-full", "max-md:flex-col")}>
          {primaryButtonText && (
            <Button variant="primary" size="medium" onClick={onPrimaryButtonClick}>
              {primaryButtonText}
            </Button>
          )}
          {secondaryButtonText && (
            <Button variant="secondary" size="medium" onClick={onSecondaryButtonClick}>
              {secondaryButtonText}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default ReferralCard;
