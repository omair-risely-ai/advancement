import React from 'react';
import { Typography, Icon } from '@/components/ui-elements';
import { cn } from '@/lib/utils';

export interface TranslationCardProps {
  title?: string;
  technical: string;
  plain: string;
  examples?: string[];
  className?: string;
}

const TranslationCard: React.FC<TranslationCardProps> = ({
  title = 'Plain Language',
  technical,
  plain,
  examples,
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
      {/* Title */}
      <Typography variant="h8" weight="semibold" style={{ color: 'var(--text-primary)' }}>
        {title}
      </Typography>

      {/* Technical requirement */}
      <div
        className="p-3 rounded-md max-md:p-2 max-[480px]:p-1.5"
        style={{ backgroundColor: 'var(--surface)' }}
      >
        <Typography variant="p5" style={{ color: 'var(--text-tertiary)' }} className="mb-1">
          Technical Requirement
        </Typography>
        <Typography variant="p4" weight="medium" style={{ color: 'var(--text-primary)' }}>
          {technical}
        </Typography>
      </div>

      {/* Arrow down */}
      <div className="flex justify-center">
        <Icon name="arrow-down" size={24} color="var(--primary-purple)" />
      </div>

      {/* Plain language translation */}
      <div
        className="p-3 rounded-md max-md:p-2 max-[480px]:p-1.5"
        style={{ backgroundColor: 'var(--surface-purple)' }}
      >
        <Typography
          variant="p5"
          style={{ color: 'var(--primary-purple)' }}
          className="mb-1"
        >
          What This Means
        </Typography>
        <Typography variant="p3" style={{ color: 'var(--text-primary)' }}>
          {plain}
        </Typography>
      </div>

      {/* Examples */}
      {examples && examples.length > 0 && (
        <div className="flex flex-col gap-2">
          <Typography variant="p5" style={{ color: 'var(--text-tertiary)' }}>
            Examples of qualifying courses:
          </Typography>
          <div className="flex flex-wrap gap-2">
            {examples.map((example, index) => (
              <div
                key={index}
                className="px-2 py-1 rounded"
                style={{ backgroundColor: 'var(--surface)' }}
              >
                <Typography variant="p5" style={{ color: 'var(--text-primary)' }}>
                  {example}
                </Typography>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TranslationCard;
