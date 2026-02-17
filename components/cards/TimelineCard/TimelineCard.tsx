import React from 'react';
import { Typography, Icon } from '@/components/ui-elements';
import { cn } from '@/lib/utils';

export interface TimelineCardProps {
  title: string;
  expected: {
    date: string;
    label?: string;
  };
  projected: {
    date: string;
    label?: string;
  };
  status?: 'on-track' | 'at-risk' | 'delayed';
  description?: string;
  className?: string;
}

const TimelineCard: React.FC<TimelineCardProps> = ({
  title,
  expected,
  projected,
  status = 'on-track',
  description,
  className,
}) => {
  const getStatusColor = (s: typeof status) => {
    switch (s) {
      case 'on-track':
        return 'var(--success)';
      case 'at-risk':
        return 'var(--warning)';
      case 'delayed':
        return 'var(--error)';
    }
  };

  const getStatusBg = (s: typeof status) => {
    switch (s) {
      case 'on-track':
        return 'var(--success-bg)';
      case 'at-risk':
        return 'var(--warning-bg)';
      case 'delayed':
        return 'var(--error-bg)';
    }
  };

  const getStatusLabel = (s: typeof status) => {
    switch (s) {
      case 'on-track':
        return 'On Track';
      case 'at-risk':
        return 'At Risk';
      case 'delayed':
        return 'Delayed';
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
      <div className="flex items-center justify-between gap-2">
        <Typography variant="h8" weight="semibold" style={{ color: 'var(--text-primary)' }}>
          {title}
        </Typography>
        <div
          className="px-2 py-1 rounded-full"
          style={{ backgroundColor: getStatusBg(status) }}
        >
          <Typography
            variant="p6"
            weight="medium"
            style={{ color: getStatusColor(status) }}
          >
            {getStatusLabel(status)}
          </Typography>
        </div>
      </div>

      {/* Timeline visualization */}
      <div className="flex flex-col gap-3">
        {/* Expected date */}
        <div className="flex items-start gap-3">
          <div className="flex flex-col items-center gap-1 mt-1">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: 'var(--primary-purple)' }}
            />
            <div className="w-0.5 h-full" style={{ backgroundColor: 'var(--stroke)' }} />
          </div>
          <div className="flex-1 flex flex-col gap-1">
            <Typography variant="p5" style={{ color: 'var(--text-tertiary)' }}>
              {expected.label || 'Expected'}
            </Typography>
            <Typography variant="p3" weight="semibold" style={{ color: 'var(--text-primary)' }}>
              {expected.date}
            </Typography>
          </div>
        </div>

        {/* Projected date */}
        <div className="flex items-start gap-3">
          <div className="flex flex-col items-center gap-1 mt-1">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: getStatusColor(status) }}
            />
          </div>
          <div className="flex-1 flex flex-col gap-1">
            <Typography variant="p5" style={{ color: 'var(--text-tertiary)' }}>
              {projected.label || 'Projected'}
            </Typography>
            <Typography
              variant="p3"
              weight="semibold"
              style={{ color: getStatusColor(status) }}
            >
              {projected.date}
            </Typography>
          </div>
        </div>
      </div>

      {/* Description */}
      {description && (
        <Typography variant="p4" style={{ color: 'var(--text-secondary)' }}>
          {description}
        </Typography>
      )}
    </div>
  );
};

export default TimelineCard;
