import React from 'react';
import { Badge, Button, Typography } from '@/components/ui-elements';
import { getValidContent } from '@/utils';
import { cn } from '@/lib/utils';
import MarkdownChat from '@/components/layout/MarkdownChat';

export type PriorityLevel = 'critical' | 'high' | 'medium' | 'success' | 'low' | 'draft';

export interface TaskCardProps {
  taskTitle: string;
  statusLabel?: string;
  priority: PriorityLevel;
  alertMessage: string;
  dueDate?: string;
  estimatedTime?: string;
  primaryButtonText?: string;
  secondaryButtonText?: string;
  onPrimaryButtonClick?: () => void;
  onSecondaryButtonClick?: () => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  taskTitle,
  statusLabel,
  priority,
  alertMessage,
  dueDate,
  estimatedTime,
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
            Task: {getValidContent(taskTitle)}
          </Typography>
        </div>
        <div className={cn("flex gap-2 items-center flex-shrink-0", "max-md:w-full max-md:justify-start")}>
          {statusLabel && <Badge priority="draft" label={statusLabel} />}
          <Badge priority={priority} />
        </div>
      </div>
      <div className="h-px w-full m-0" style={{ background: 'var(--stroke)' }} />
      <div className="w-full">
        <MarkdownChat content={getValidContent(alertMessage)} />
      </div>
      {(dueDate || estimatedTime) && (
        <div className={cn("flex flex-wrap gap-6 items-start w-full", "max-md:flex-col max-md:gap-3")}>
          {dueDate && (
            <div className="flex gap-1 items-center whitespace-nowrap">
              <Typography variant="h8" weight="semibold" color="var(--text-primary)">
                Due Date:
              </Typography>
              <Typography variant="h8" weight="regular" color="var(--text-primary)">
                {dueDate}
              </Typography>
            </div>
          )}
          {estimatedTime && (
            <div className="flex gap-1 items-center whitespace-nowrap">
              <Typography variant="h8" weight="semibold" color="var(--text-primary)">
                Estimated Time:
              </Typography>
              <Typography variant="h8" weight="regular" color="var(--text-primary)">
                {estimatedTime}
              </Typography>
            </div>
          )}
        </div>
      )}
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

export default TaskCard;
