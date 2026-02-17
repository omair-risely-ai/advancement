import React from 'react';
import { Typography } from '@/components/ui-elements';
import { getValidContent } from '@/utils';
import { cn } from '@/lib/utils';

export interface MetricSummaryCardProps {
  title: string;
  value: string | number;
  valueColor?: string;
  description?: string;
  className?: string;
}

export const MetricSummaryCard: React.FC<MetricSummaryCardProps> = ({
  title,
  value,
  description,
  valueColor,
  className = '',
}) => {
  return (
    <div
      className={cn(
        "border rounded-lg p-4 flex flex-col gap-4 relative my-2 min-w-[200px] w-full box-border",
        "max-lg:min-w-[180px]",
        "max-md:min-w-[160px] max-md:p-3 max-md:gap-3",
        "max-[480px]:min-w-0 max-[480px]:w-full max-[480px]:p-[10px] max-[480px]:gap-[10px] max-[480px]:my-1",
        className
      )}
      style={{ background: 'var(--white)', borderColor: 'var(--stroke)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between w-full">
        <Typography variant="h8" weight="semibold" color="var(--text-primary)">
          {getValidContent(title)}
        </Typography>
        {/*{showMore && <Icon name="ellipsis-vertical" size={24} />}*/}
      </div>

      {/* Stats */}
      <div className="flex gap-[10px] items-end">
        <Typography variant="h2" weight="semibold" color={valueColor || 'var(--text-primary)'}>
          {getValidContent(value)}
        </Typography>
      </div>

      {/* Description */}
      {description && (
        <div className="flex w-full -mt-2">
          <Typography variant="p4" weight="medium" color="var(--text-secondary)">
            {getValidContent(description)}
          </Typography>
        </div>
      )}
    </div>
  );
};

export default MetricSummaryCard;
