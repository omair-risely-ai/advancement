import React from 'react';
import { MetricSummaryCard } from '../MetricSummaryCard/MetricSummaryCard';
import { cn } from '@/lib/utils';

export interface StudentAlertsRundownCardProps {
  highPriorityStudents: number;
  positiveUpdates: number;
  className?: string;
}

export const StudentAlertsRundownCard: React.FC<StudentAlertsRundownCardProps> = ({
  highPriorityStudents,
  positiveUpdates,
  className = '',
}) => {
  return (
    <div className={cn("w-full", className)}>
      <div className="flex gap-4 items-stretch w-full max-md:flex-col">
        <MetricSummaryCard
          title="High-Priority Students"
          value={`${highPriorityStudents}`}
          className="flex-1 min-w-0"
        />
        <MetricSummaryCard
          title="Positive Updates"
          value={`${positiveUpdates}`}
          className="flex-1 min-w-0"
        />
      </div>
    </div>
  );
};

export default StudentAlertsRundownCard;
