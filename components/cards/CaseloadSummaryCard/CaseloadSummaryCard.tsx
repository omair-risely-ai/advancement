import React from 'react';
import { Typography, Badge, Button } from '@/components/ui-elements';
import { MetricSummaryCard } from '@/components/cards/MetricSummaryCard/MetricSummaryCard';
import { getValidContent } from '@/utils';
import { cn } from '@/lib/utils';

export interface SummaryCardProps {
  title: string;
  totalStudents?: number;
  primaryButtonText?: string;
  secondaryButtonText?: string;
  onPrimaryButtonClick?: () => void;
  onSecondaryButtonClick?: () => void;
  className?: string;
  totalAlerts?: number;
  criticalAlerts?: number;
  pendingTasks?: number;
  upcomingAppointments?: number;
}

export const CaseloadSummaryCard: React.FC<SummaryCardProps> = ({
  title,
  totalStudents,
  totalAlerts,
  criticalAlerts,
  pendingTasks,
  upcomingAppointments,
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
        {totalStudents !== undefined && (
          <Badge
            light
            priority="medium"
            label={`Total Students: ${totalStudents}`}
            color="var(--info)"
          />
        )}
      </div>
      <div className="h-px w-full m-0" style={{ background: 'var(--stroke)' }} />
      <div className={cn("flex flex-row gap-4 items-stretch w-full", "max-lg:gap-3", "max-md:flex-wrap max-md:gap-2", "max-[640px]:flex-col")}>
        <MetricSummaryCard
          title="Total Alerts"
          value={totalAlerts ?? ''}
          className={cn("flex-1 min-w-0 m-0", "max-md:flex-[1_1_calc(50%-4px)] max-md:min-w-[200px]", "max-[640px]:flex-1 max-[640px]:w-full")}
        />
        <MetricSummaryCard
          title="Critical Alerts"
          value={criticalAlerts ?? ''}
          valueColor="var(--error)"
          className={cn("flex-1 min-w-0 m-0", "max-md:flex-[1_1_calc(50%-4px)] max-md:min-w-[200px]", "max-[640px]:flex-1 max-[640px]:w-full")}
        />
        <MetricSummaryCard
          title="Pending Tasks"
          value={pendingTasks ?? ''}
          className={cn("flex-1 min-w-0 m-0", "max-md:flex-[1_1_calc(50%-4px)] max-md:min-w-[200px]", "max-[640px]:flex-1 max-[640px]:w-full")}
        />
        <MetricSummaryCard
          title="Upcoming Appointments"
          value={upcomingAppointments ?? ''}
          className={cn("flex-1 min-w-0 m-0", "max-md:flex-[1_1_calc(50%-4px)] max-md:min-w-[200px]", "max-[640px]:flex-1 max-[640px]:w-full")}
        />
      </div>
      {(primaryButtonText || secondaryButtonText) && (
        <div className={cn("flex gap-2 items-center justify-start w-full", "max-md:flex-col")}>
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

export default CaseloadSummaryCard;
