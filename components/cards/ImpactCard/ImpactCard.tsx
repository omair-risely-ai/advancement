import React from 'react';
import { Typography, Icon } from '@/components/ui-elements';
import { cn } from '@/lib/utils';

export interface ImpactMetric {
  label: string;
  current: string;
  impact: string;
  change: 'positive' | 'negative' | 'neutral';
}

export interface ImpactCardProps {
  title: string;
  metrics: ImpactMetric[];
  description?: string;
  className?: string;
}

const ImpactCard: React.FC<ImpactCardProps> = ({
  title,
  metrics,
  description,
  className,
}) => {
  const getChangeColor = (change: 'positive' | 'negative' | 'neutral') => {
    switch (change) {
      case 'positive':
        return 'var(--success)';
      case 'negative':
        return 'var(--error)';
      default:
        return 'var(--text-tertiary)';
    }
  };

  const getChangeBg = (change: 'positive' | 'negative' | 'neutral') => {
    switch (change) {
      case 'positive':
        return 'var(--success-bg)';
      case 'negative':
        return 'var(--error-bg)';
      default:
        return 'var(--surface)';
    }
  };

  return (
    <div
      className={cn(
        'border rounded-lg p-4 flex flex-col gap-3 w-full box-border',
        'max-md:p-3',
        'max-[480px]:p-[10px] max-[480px]:gap-2',
        className
      )}
      style={{ background: 'var(--white)', borderColor: 'var(--stroke)' }}
    >
      {/* Header */}
      <div className="flex flex-col gap-1">
        <Typography variant="h8" weight="semibold" style={{ color: 'var(--text-primary)' }}>
          {title}
        </Typography>
        {description && (
          <Typography variant="p5" style={{ color: 'var(--text-secondary)' }}>
            {description}
          </Typography>
        )}
      </div>

      {/* Metrics */}
      <div className="flex flex-col gap-2">
        {metrics.map((metric, index) => (
          <div
            key={index}
            className={cn(
              'flex items-center justify-between gap-3 p-3 rounded-md',
              'max-md:p-2',
              'max-[480px]:flex-col max-[480px]:items-start max-[480px]:p-1.5'
            )}
            style={{ backgroundColor: getChangeBg(metric.change) }}
          >
            {/* Label & Current Value */}
            <div className="flex flex-col gap-0.5 flex-1">
              <Typography variant="p5" style={{ color: 'var(--text-secondary)' }}>
                {metric.label}
              </Typography>
              <Typography variant="p3" weight="semibold" style={{ color: 'var(--text-primary)' }}>
                {metric.current}
              </Typography>
            </div>

            {/* Arrow */}
            <Icon
              name="arrow-right"
              size={20}
              color="var(--text-tertiary)"
              className="max-[480px]:rotate-90 max-[480px]:self-center"
            />

            {/* Impact Value */}
            <div className="flex flex-col gap-0.5 flex-1 max-[480px]:w-full">
              <Typography variant="p5" style={{ color: 'var(--text-secondary)' }}>
                Impact
              </Typography>
              <Typography
                variant="p3"
                weight="bold"
                style={{ color: getChangeColor(metric.change) }}
              >
                {metric.impact}
              </Typography>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImpactCard;
