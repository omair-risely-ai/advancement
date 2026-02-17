import React from 'react';
import { Typography, Icon } from '@/components/ui-elements';
import { cn } from '@/lib/utils';

export interface PlanStep {
  title: string;
  description?: string;
  date?: string;
  status?: 'completed' | 'in-progress' | 'pending' | 'blocked';
  courses?: string[];
  notes?: string;
}

export interface PlanCardProps {
  title: string;
  planType?: 'semester' | 'intervention' | 'recovery';
  steps: PlanStep[];
  totalSteps?: number;
  completedSteps?: number;
  className?: string;
}

const PlanCard: React.FC<PlanCardProps> = ({
  title,
  planType = 'semester',
  steps,
  totalSteps,
  completedSteps,
  className,
}) => {
  const getStatusColor = (status?: PlanStep['status']) => {
    switch (status) {
      case 'completed':
        return 'var(--success)';
      case 'in-progress':
        return 'var(--primary-purple)';
      case 'blocked':
        return 'var(--error)';
      default:
        return 'var(--text-tertiary)';
    }
  };

  const getStatusIcon = (status?: PlanStep['status']) => {
    switch (status) {
      case 'completed':
        return 'check';
      case 'in-progress':
        return 'arrow-right';
      case 'blocked':
        return 'xmark';
      default:
        return 'empty-circle';
    }
  };

  const progress = totalSteps && completedSteps ? (completedSteps / totalSteps) * 100 : 0;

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
      {/* Header with progress */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <Typography variant="h8" weight="semibold" style={{ color: 'var(--text-primary)' }}>
            {title}
          </Typography>
          {totalSteps && completedSteps !== undefined && (
            <Typography variant="p5" style={{ color: 'var(--text-tertiary)' }}>
              {completedSteps}/{totalSteps}
            </Typography>
          )}
        </div>

        {/* Progress bar */}
        {totalSteps && completedSteps !== undefined && (
          <div className="w-full bg-[var(--stroke)] rounded-full h-1.5 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progress}%`,
                backgroundColor: 'var(--primary-purple)',
              }}
            />
          </div>
        )}
      </div>

      {/* Plan steps */}
      <div className="flex flex-col gap-0">
        {steps.map((step, index) => (
          <div
            key={index}
            className={cn(
              'flex gap-3 py-3',
              index !== steps.length - 1 && 'border-b',
              'max-md:py-2',
              'max-[480px]:py-1.5'
            )}
            style={{ borderColor: 'var(--stroke)' }}
          >
            {/* Status indicator with connecting line */}
            <div className="flex flex-col items-center gap-1 pt-1">
              <Icon
                name={getStatusIcon(step.status)}
                size={16}
                color={getStatusColor(step.status)}
                className="flex-shrink-0"
              />
              {index !== steps.length - 1 && (
                <div
                  className="w-0.5 flex-1 min-h-[20px]"
                  style={{ backgroundColor: 'var(--stroke)' }}
                />
              )}
            </div>

            {/* Step content */}
            <div className="flex-1 flex flex-col gap-1">
              {/* Title and date */}
              <div className="flex items-start justify-between gap-2">
                <Typography
                  variant="p3"
                  weight="semibold"
                  style={{
                    color: step.status === 'completed' ? 'var(--text-secondary)' : 'var(--text-primary)',
                    textDecoration: step.status === 'completed' ? 'line-through' : 'none',
                  }}
                >
                  {step.title}
                </Typography>
                {step.date && (
                  <Typography
                    variant="p6"
                    style={{ color: 'var(--text-tertiary)' }}
                    className="flex-shrink-0"
                  >
                    {step.date}
                  </Typography>
                )}
              </div>

              {/* Description */}
              {step.description && (
                <Typography variant="p5" style={{ color: 'var(--text-secondary)' }}>
                  {step.description}
                </Typography>
              )}

              {/* Courses (for semester plans) */}
              {step.courses && step.courses.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {step.courses.map((course, cIndex) => (
                    <div
                      key={cIndex}
                      className="px-2 py-0.5 rounded text-xs"
                      style={{
                        backgroundColor: 'var(--surface)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {course}
                    </div>
                  ))}
                </div>
              )}

              {/* Notes */}
              {step.notes && (
                <div
                  className="p-2 rounded mt-1"
                  style={{ backgroundColor: 'var(--surface)', borderLeft: `3px solid ${getStatusColor(step.status)}` }}
                >
                  <Typography variant="p6" style={{ color: 'var(--text-secondary)' }}>
                    {step.notes}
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

export default PlanCard;
