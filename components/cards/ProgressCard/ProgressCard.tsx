import React from 'react';
import { Typography } from '@/components/ui-elements';
import { cn } from '@/lib/utils';

export interface ProgressCardProps {
  title: string;
  current: number;
  total: number;
  variant?: 'bar' | 'radial';
  description?: string;
  showPercentage?: boolean;
  className?: string;
}

const ProgressCard: React.FC<ProgressCardProps> = ({
  title,
  current,
  total,
  variant = 'bar',
  description,
  showPercentage = true,
  className,
}) => {
  const percentage = total > 0 ? Math.round((current / total) * 100) : 0;
  const isComplete = current >= total;

  if (variant === 'radial') {
    // Radial/circular progress
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;

    return (
      <div
        className={cn(
          'border rounded-lg p-4 flex flex-col items-center gap-3 w-full box-border',
          'max-md:p-3',
          'max-[480px]:p-[10px] max-[480px]:gap-2',
          className
        )}
        style={{ background: 'var(--white)', borderColor: 'var(--stroke)' }}
      >
        <Typography variant="h8" weight="semibold" className="text-center">
          {title}
        </Typography>

        {/* Radial Progress Circle */}
        <div className="relative w-24 h-24 max-md:w-20 max-md:h-20">
          <svg className="transform -rotate-90 w-full h-full">
            {/* Background circle */}
            <circle
              cx="50%"
              cy="50%"
              r={radius}
              stroke="var(--stroke)"
              strokeWidth="8"
              fill="none"
            />
            {/* Progress circle */}
            <circle
              cx="50%"
              cy="50%"
              r={radius}
              stroke={isComplete ? 'var(--success)' : 'var(--primary-purple)'}
              strokeWidth="8"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 0.5s ease' }}
            />
          </svg>
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Typography variant="h5" weight="bold" style={{ color: 'var(--text-primary)' }}>
              {showPercentage ? `${percentage}%` : `${current}/${total}`}
            </Typography>
          </div>
        </div>

        {description && (
          <Typography variant="p4" style={{ color: 'var(--text-secondary)' }} className="text-center">
            {description}
          </Typography>
        )}

        <Typography variant="p5" style={{ color: 'var(--text-tertiary)' }} className="text-center">
          {current} of {total} completed
        </Typography>
      </div>
    );
  }

  // Bar progress (default)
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
        {showPercentage && (
          <Typography variant="h8" weight="bold" style={{ color: isComplete ? 'var(--success)' : 'var(--primary-purple)' }}>
            {percentage}%
          </Typography>
        )}
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-[var(--stroke)] rounded-full h-2 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${percentage}%`,
            backgroundColor: isComplete ? 'var(--success)' : 'var(--primary-purple)',
          }}
        />
      </div>

      {/* Description & Stats */}
      <div className="flex items-center justify-between gap-2">
        {description ? (
          <Typography variant="p4" style={{ color: 'var(--text-secondary)' }}>
            {description}
          </Typography>
        ) : (
          <Typography variant="p5" style={{ color: 'var(--text-tertiary)' }}>
            {current} of {total} completed
          </Typography>
        )}
      </div>
    </div>
  );
};

export default ProgressCard;
