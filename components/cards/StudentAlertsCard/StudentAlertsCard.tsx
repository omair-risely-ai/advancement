import React from 'react';
import KeyInsightsCard from '../KeyInsightsCard/KeyInsightsCard';
import { StudentAlertCard } from '../StudentAlertCard/StudentAlertCard';
import { MetricSummaryCard } from '../MetricSummaryCard/MetricSummaryCard';
import { cn } from '@/lib/utils';

type Alert = {
  studentName: string;
  priority: 'critical' | 'high' | 'medium' | 'success' | 'low' | 'draft';
  description: string;
};

type MetricItem = {
  title: string;
  value: string;
  subtitle?: string;
  description?: string;
  showMore?: boolean;
  showUp?: boolean;
  showDown?: boolean;
  onMoreClick?: () => void;
};

export interface StudentAlertsCardProps {
  insights?: string;
  alerts: Alert[];
  rundown?: MetricItem[];
  className?: string;
}

export const StudentAlertsCard: React.FC<StudentAlertsCardProps> = ({
  insights,
  alerts,
  rundown,
  className = '',
}) => {
  const hasRundown = rundown && rundown.length > 0;
  const shouldShowContainer = insights || alerts.length > 0 || hasRundown;

  if (!shouldShowContainer) {
    return null;
  }

  return (
    <div
      className={cn(
        "border rounded-lg p-4 flex flex-col gap-3 relative my-2 w-full box-border",
        "max-md:p-3",
        "max-[480px]:p-[10px] max-[480px]:gap-2 max-[480px]:my-1",
        className
      )}
      style={{ background: 'var(--white)', borderColor: 'var(--stroke)' }}
    >
      {/* Insights Section */}
      {insights && (
        <KeyInsightsCard title="Insights:" description={insights} showInline={true} />
      )}

      {/* Alerts Container - Horizontal Scroll */}
      {alerts.length > 0 && (
        <div
          className={cn(
            "flex flex-row gap-4 max-w-[850px] overflow-x-auto",
            "max-lg:max-w-full max-lg:gap-3",
            "max-md:flex-col max-md:gap-2 max-md:overflow-x-visible",
            "[&>*]:w-[-webkit-fill-available]"
          )}
        >
          {alerts.map((alert, index) => (
            <StudentAlertCard
              key={index}
              alertTitle={alert.studentName}
              priority={alert.priority}
              alertMessage={alert.description}
            />
          ))}
        </div>
      )}

      {/* Rundown/Metrics Container */}
      {hasRundown && (
        <div
          className={cn(
            "flex flex-row gap-4 w-full mt-3 flex-wrap",
            "max-lg:gap-3",
            "max-md:mt-2 max-md:gap-2",
            "max-[640px]:flex-col",
            "max-[480px]:mt-1.5 max-[480px]:gap-1.5",
            "[&>*]:flex-1 [&>*]:min-w-0",
            "max-[640px]:[&>*]:w-full"
          )}
        >
          {rundown.map((metric, index) => (
            <MetricSummaryCard
              key={index}
              title={metric.title}
              value={metric.value}
              description={metric.description}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentAlertsCard;
