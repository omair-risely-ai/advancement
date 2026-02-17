import React from 'react';
import { Badge, Button, Typography } from '@/components/ui-elements';
import { getValidContent } from '@/utils';
import { cn } from '@/lib/utils';
import MarkdownChat from '@/components/layout/MarkdownChat';

export type PriorityLevel = 'critical' | 'high' | 'medium' | 'success' | 'low' | 'draft';

export interface StudentAlertCardProps {
  alertTitle: string;
  titlePrefix?: string;
  studentId?: string;
  priority: PriorityLevel;
  alertMessage: string;
  primaryButtonText?: string;
  secondaryButtonText?: string;
  onPrimaryButtonClick?: () => void;
  onSecondaryButtonClick?: () => void;
}

export const StudentAlertCard: React.FC<StudentAlertCardProps> = ({
  alertTitle,
  titlePrefix = 'Alert:',
  studentId,
  priority,
  alertMessage,
  primaryButtonText,
  secondaryButtonText,
  onPrimaryButtonClick,
  onSecondaryButtonClick,
}) => {
  return (
    <div
      className={cn(
        "rounded-lg p-4 flex flex-col gap-[14px] relative w-full box-border border",
        "max-lg:p-[14px] max-lg:gap-3",
        "max-md:p-3 max-md:gap-[10px]",
        "max-[480px]:p-[10px] max-[480px]:gap-2"
      )}
      style={{
        background: 'var(--white)',
        borderColor: 'var(--stroke)'
      }}
    >
      <div className={cn("flex flex-wrap gap-3 items-center justify-between w-full", "max-md:flex-col max-md:items-start max-md:gap-2")}>
        <div className="flex gap-2 items-center flex-1 min-w-0">
          <Typography variant="h7" weight="semibold" color="var(--text-primary)">
            {titlePrefix} {getValidContent(alertTitle)}
          </Typography>
        </div>
        <div className={cn("flex gap-2 items-center flex-shrink-0", "max-md:w-full max-md:justify-start")}>
          {studentId && (
            <Badge
              light
              priority="draft"
              label={`Student ID: ${getValidContent(studentId)}`}
              color="var(--text-secondary)"
            />
          )}
          <Badge priority={priority} />
        </div>
      </div>
      <div className="h-px w-full m-0" style={{ background: 'var(--stroke)' }} />
      <div className="w-full">
        <MarkdownChat content={getValidContent(alertMessage)} />
      </div>
      {(primaryButtonText || secondaryButtonText) && (
        <div className={cn("flex gap-2 items-center justify-start w-full", "max-md:flex-col")}>
          {primaryButtonText && (
            <Button variant="primary" size="small" onClick={onPrimaryButtonClick}>
              {primaryButtonText}
            </Button>
          )}
          {secondaryButtonText && (
            <Button variant="secondary" size="small" onClick={onSecondaryButtonClick}>
              {secondaryButtonText}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default StudentAlertCard;
