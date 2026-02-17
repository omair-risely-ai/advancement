import React from 'react';
import { Typography, Icon } from '@/components/ui-elements';
import { getValidContent } from '@/utils';
import { cn } from '@/lib/utils';
import MarkdownChat from '@/components/layout/MarkdownChat';

export interface DeadlineCardProps {
  title: string;
  deadline: string;
  description?: string;
  className?: string;
}

const DeadlineCard: React.FC<DeadlineCardProps> = ({
  title,
  deadline,
  description,
  className = '',
}) => {
  return (
    <div
      className={cn("flex flex-col rounded-lg p-3 gap-3 border", className)}
      style={{
        background: 'var(--surface-primary)',
        borderColor: 'var(--stroke)'
      }}
    >
      <div className="flex items-start justify-between gap-3 max-[480px]:flex-col max-[480px]:gap-2">
        <Typography
          variant="h6"
          weight="semibold"
          truncate={true}
          showTooltip={true}
          maxWidth="250px"
        >
          {getValidContent(title)}
        </Typography>
        <div className="flex items-center gap-1 flex-shrink-0 max-[480px]:self-end">
          <Icon name="calendar" size={20} color="var(--text-secondary)" />
          <MarkdownChat content={getValidContent(deadline)} />
        </div>
      </div>

      <Typography variant="p3" weight="regular">
        {getValidContent(description)}
      </Typography>
    </div>
  );
};

export default DeadlineCard;
