import React from 'react';
import { Typography, VerticalLine, Icon } from '@/components/ui-elements';
import { getValidContent } from '@/utils';
import { cn } from '@/lib/utils';

export interface InterventionItem {
  dateTime: string;
  interventionType: string;
  performedBy: string;
  action: string;
  outcome: string;
}

export interface InterventionTimelineCardProps {
  interventions: InterventionItem[];
  className?: string;
}

export const InterventionHistoryCard: React.FC<InterventionTimelineCardProps> = ({
  interventions,
  className = '',
}) => {
  if (!interventions || interventions.length === 0) {
    return null;
  }

  return (
    <div className={cn("flex flex-col gap-3 w-full relative", className)}>
      {interventions.map((intervention, index) => (
        <div key={index} className={cn("flex gap-4 items-start w-full relative", "max-md:gap-3")}>
          <div className="relative flex-shrink-0 w-2 h-2 flex items-center justify-center mt-2">
            <Icon name="empty-circle" size={8} color="var(--text-tertiary)" />
          </div>
          <div className="flex-1 flex flex-col gap-2 min-w-0">
            <div className="rounded inline-flex items-center w-fit py-1 px-2" style={{ background: 'var(--surface-secondary)' }}>
              <Typography variant="h9" weight="semibold" color="var(--text-secondary)">
                {getValidContent(intervention.dateTime)}
              </Typography>
            </div>
            <div className="flex gap-1 items-start flex-wrap">
              <Typography variant="p3" weight="semibold" color="var(--text-primary)">
                Intervention Type:
              </Typography>
              <Typography variant="p3" weight="regular" color="var(--text-primary)">
                {getValidContent(intervention.interventionType)}
              </Typography>
            </div>
            <div className="flex gap-1 items-start flex-wrap">
              <Typography variant="p3" weight="semibold" color="var(--text-primary)">
                Performed by:
              </Typography>
              <Typography variant="p3" weight="regular" color="var(--text-primary)">
                {getValidContent(intervention.performedBy)}
              </Typography>
            </div>
            <div className="flex gap-1 items-start flex-wrap">
              <Typography variant="p3" weight="semibold" color="var(--text-primary)">
                Action:
              </Typography>
              <Typography variant="p3" weight="regular" color="var(--text-primary)">
                {getValidContent(intervention.action)}
              </Typography>
            </div>
            <div className="flex gap-1 items-start flex-wrap">
              <Typography variant="p3" weight="semibold" color="var(--text-primary)">
                Outcome:
              </Typography>
              <Typography variant="p3" weight="regular" color="var(--text-primary)">
                {getValidContent(intervention.outcome)}
              </Typography>
            </div>
          </div>
          <div className={cn("absolute left-1 w-px", "top-[25px] bottom-[-12px]", "max-md:top-[34px]")}>
            <VerticalLine
              height={index === interventions.length - 1 ? '90%' : '100%'}
              color="var(--stroke)"
              thickness={1}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export default InterventionHistoryCard;
