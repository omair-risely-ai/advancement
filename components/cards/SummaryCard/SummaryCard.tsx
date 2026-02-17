import React from 'react';
import { Typography, Icon } from '@/components/ui-elements';
import { cn } from '@/lib/utils';

export interface SummaryMetric {
  label: string;
  value: string | number;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  icon?: string;
  color?: string;
}

export interface SummaryCardProps {
  title: string;
  metrics: SummaryMetric[];
  description?: string;
  variant?: 'grid' | 'list';
  className?: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  metrics,
  description,
  variant = 'grid',
  className,
}) => {
  const getTrendColor = (trend?: 'up' | 'down' | 'neutral') => {
    switch (trend) {
      case 'up':
        return 'var(--success)';
      case 'down':
        return 'var(--error)';
      default:
        return 'var(--text-tertiary)';
    }
  };

  const getTrendIcon = (trend?: 'up' | 'down' | 'neutral') => {
    switch (trend) {
      case 'up':
        return 'arrow-up';
      case 'down':
        return 'arrow-down';
      default:
        return null;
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
      <div
        className={cn(
          variant === 'grid'
            ? 'grid grid-cols-2 gap-4 max-md:gap-3 max-[480px]:gap-2'
            : 'flex flex-col gap-3'
        )}
      >
        {metrics.map((metric, index) => (
          <div
            key={index}
            className={cn(
              'flex flex-col gap-1 p-3 rounded-md',
              'max-md:p-2',
              'max-[480px]:p-1.5',
              variant === 'list' && 'border'
            )}
            style={{
              backgroundColor: variant === 'list' ? 'var(--surface-primary)' : 'var(--surface)',
              ...(variant === 'list' ? { borderColor: 'var(--stroke)' } : {}),
            }}
          >
            {/* Label with optional icon */}
            <div className="flex items-center gap-1.5">
              {metric.icon && (
                <Icon
                  name={metric.icon}
                  size={14}
                  color={metric.color || 'var(--icon)'}
                />
              )}
              <Typography
                variant="p5"
                style={{ color: 'var(--text-secondary)' }}
                className="uppercase tracking-wide"
              >
                {metric.label}
              </Typography>
            </div>

            {/* Value */}
            <div className="flex items-baseline gap-2">
              <Typography
                variant="h6"
                weight="bold"
                style={{ color: metric.color || 'var(--text-primary)' }}
              >
                {metric.value}
              </Typography>

              {/* Trend indicator */}
              {metric.trend && metric.trendValue && (
                <div
                  className="flex items-center gap-1"
                  style={{ color: getTrendColor(metric.trend) }}
                >
                  {getTrendIcon(metric.trend) && (
                    <Icon
                      name={getTrendIcon(metric.trend)!}
                      size={12}
                      color={getTrendColor(metric.trend)}
                    />
                  )}
                  <Typography
                    variant="p6"
                    weight="medium"
                    style={{ color: getTrendColor(metric.trend) }}
                  >
                    {metric.trendValue}
                  </Typography>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SummaryCard;
