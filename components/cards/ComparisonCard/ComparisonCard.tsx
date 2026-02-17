import React from 'react';
import { Typography, Badge } from '@/components/ui-elements';
import { cn } from '@/lib/utils';

export interface ComparisonOption {
  title: string;
  subtitle?: string;
  recommended?: boolean;
  metrics: {
    label: string;
    value: string;
    highlight?: boolean;
  }[];
  pros?: string[];
  cons?: string[];
}

export interface ComparisonCardProps {
  title: string;
  description?: string;
  options: ComparisonOption[];
  className?: string;
}

const ComparisonCard: React.FC<ComparisonCardProps> = ({
  title,
  description,
  options,
  className,
}) => {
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

      {/* Comparison grid */}
      <div
        className={cn(
          'grid gap-3',
          options.length === 2 && 'grid-cols-2 max-md:grid-cols-1',
          options.length === 3 && 'grid-cols-3 max-md:grid-cols-1',
          options.length > 3 && 'grid-cols-2 max-md:grid-cols-1'
        )}
      >
        {options.map((option, index) => (
          <div
            key={index}
            className={cn(
              'border rounded-lg p-3 flex flex-col gap-3',
              'max-md:p-2',
              'max-[480px]:p-1.5',
              option.recommended && 'border-2'
            )}
            style={{
              borderColor: option.recommended ? 'var(--primary-purple)' : 'var(--stroke)',
              backgroundColor: option.recommended ? 'var(--surface-purple)' : 'var(--surface-primary)',
            }}
          >
            {/* Option header */}
            <div className="flex flex-col gap-1">
              <div className="flex items-start justify-between gap-2">
                <Typography variant="h9" weight="bold" style={{ color: 'var(--text-primary)' }}>
                  {option.title}
                </Typography>
                {option.recommended && (
                  <Badge
                    label="Recommended"
                    className="flex-shrink-0"
                    color="var(--primary-purple)"
                  />
                )}
              </div>
              {option.subtitle && (
                <Typography variant="p6" style={{ color: 'var(--text-secondary)' }}>
                  {option.subtitle}
                </Typography>
              )}
            </div>

            {/* Metrics */}
            <div className="flex flex-col gap-2">
              {option.metrics.map((metric, mIndex) => (
                <div
                  key={mIndex}
                  className={cn(
                    'flex items-center justify-between gap-2 pb-2 border-b',
                    mIndex === option.metrics.length - 1 && 'border-b-0'
                  )}
                  style={{ borderColor: 'var(--stroke)' }}
                >
                  <Typography variant="p5" style={{ color: 'var(--text-secondary)' }}>
                    {metric.label}
                  </Typography>
                  <Typography
                    variant="p4"
                    weight={metric.highlight ? 'bold' : 'medium'}
                    style={{
                      color: metric.highlight ? 'var(--primary-purple)' : 'var(--text-primary)',
                    }}
                  >
                    {metric.value}
                  </Typography>
                </div>
              ))}
            </div>

            {/* Pros & Cons */}
            {(option.pros || option.cons) && (
              <div className="flex flex-col gap-2">
                {option.pros && option.pros.length > 0 && (
                  <div className="flex flex-col gap-1">
                    <Typography variant="p6" weight="semibold" style={{ color: 'var(--success)' }}>
                      Pros:
                    </Typography>
                    {option.pros.map((pro, pIndex) => (
                      <Typography key={pIndex} variant="p6" style={{ color: 'var(--text-secondary)' }}>
                        • {pro}
                      </Typography>
                    ))}
                  </div>
                )}
                {option.cons && option.cons.length > 0 && (
                  <div className="flex flex-col gap-1">
                    <Typography variant="p6" weight="semibold" style={{ color: 'var(--error)' }}>
                      Cons:
                    </Typography>
                    {option.cons.map((con, cIndex) => (
                      <Typography key={cIndex} variant="p6" style={{ color: 'var(--text-secondary)' }}>
                        • {con}
                      </Typography>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ComparisonCard;
