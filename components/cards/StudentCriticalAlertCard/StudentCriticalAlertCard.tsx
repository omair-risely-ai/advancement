import React from 'react';
import { Typography } from '@/components/ui-elements';
import { cn } from '@/lib/utils';
import { getValidContent } from '@/utils';
import MarkdownChat from '@/components/layout/MarkdownChat';

export interface StudentCriticalAlertCardProps {
  holdTitle?: string;
  holdType?: string;
  source?: string;
  description?: string;
  className?: string;
}

export const StudentCriticalAlertCard: React.FC<StudentCriticalAlertCardProps> = ({
  holdTitle,
  holdType,
  source,
  description,
  className = '',
}) => {
  // Don't render if no data is provided
  if (!holdTitle && !holdType && !source && !description) {
    return null;
  }

  return (
    <div
      className={cn(
        "rounded-lg p-4 flex flex-col gap-3 w-full box-border border",
        "max-md:p-3 max-md:gap-2",
        className
      )}
      style={{
        background: 'var(--error-bg)',
        borderColor: 'var(--error)'
      }}
    >
      <div className="flex flex-wrap gap-3 items-center justify-between w-full max-md:flex-col max-md:items-start max-md:gap-2">
        <div className="flex gap-2 items-center flex-1 min-w-0">
          <Typography variant="h7" weight="semibold" color="var(--text-primary)">
            {getValidContent(holdTitle)}
          </Typography>
        </div>
        <div className="flex gap-2 flex-wrap">
          {holdType && (
            <div className="rounded-2xl py-1 px-3" style={{ background: 'var(--surface-secondary)' }}>
              <Typography variant="h9" weight="bold" color="var(--text-secondary)">
                {getValidContent(holdType)}
              </Typography>
            </div>
          )}
          {source && (
            <div className="rounded-2xl py-1 px-3" style={{ background: 'var(--surface-secondary)' }}>
              <Typography variant="h9" weight="bold" color="var(--text-secondary)">
                Source: {getValidContent(source)}
              </Typography>
            </div>
          )}
        </div>
      </div>
      <div className="h-px w-full m-0" style={{ background: 'var(--stroke)' }} />
      <div className="w-full">
        <MarkdownChat content={getValidContent(description)} />
      </div>
    </div>
  );
};

export default StudentCriticalAlertCard;
