import React from 'react';
import { Typography, Icon } from '@/components/ui-elements';
import { cn } from '@/lib/utils';

export interface ReasoningCardProps {
  question: string;
  answer: string;
  reasoning?: string[];
  conclusion?: string;
  variant?: 'default' | 'error' | 'success' | 'warning';
  className?: string;
}

const ReasoningCard: React.FC<ReasoningCardProps> = ({
  question,
  answer,
  reasoning,
  conclusion,
  variant = 'default',
  className,
}) => {
  const getVariantColor = (v: typeof variant) => {
    switch (v) {
      case 'error':
        return 'var(--error)';
      case 'success':
        return 'var(--success)';
      case 'warning':
        return 'var(--warning)';
      default:
        return 'var(--primary-purple)';
    }
  };

  const getVariantBg = (v: typeof variant) => {
    switch (v) {
      case 'error':
        return 'var(--error-bg)';
      case 'success':
        return 'var(--success-bg)';
      case 'warning':
        return 'var(--warning-bg)';
      default:
        return 'var(--surface-purple)';
    }
  };

  const getVariantIcon = (v: typeof variant) => {
    switch (v) {
      case 'error':
        return 'xmark';
      case 'success':
        return 'check';
      case 'warning':
        return 'alert';
      default:
        return 'ai-bulb';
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
      {/* Question */}
      <div className="flex items-start gap-2">
        <Icon
          name={getVariantIcon(variant)}
          size={18}
          color={getVariantColor(variant)}
          renderAsOriginal={variant === 'default'}
          className="mt-0.5 flex-shrink-0"
        />
        <Typography variant="h8" weight="semibold" style={{ color: 'var(--text-primary)' }}>
          {question}
        </Typography>
      </div>

      {/* Answer */}
      <div
        className="p-3 rounded-md max-md:p-2 max-[480px]:p-1.5"
        style={{ backgroundColor: getVariantBg(variant) }}
      >
        <Typography variant="p3" weight="medium" style={{ color: getVariantColor(variant) }}>
          {answer}
        </Typography>
      </div>

      {/* Reasoning steps */}
      {reasoning && reasoning.length > 0 && (
        <div className="flex flex-col gap-2">
          <Typography variant="p5" weight="semibold" style={{ color: 'var(--text-secondary)' }}>
            Why:
          </Typography>
          <div className="flex flex-col gap-2 pl-3 border-l-2" style={{ borderColor: 'var(--stroke)' }}>
            {reasoning.map((step, index) => (
              <div key={index} className="flex items-start gap-2">
                <Typography variant="p5" weight="medium" style={{ color: 'var(--text-tertiary)' }}>
                  {index + 1}.
                </Typography>
                <Typography variant="p4" style={{ color: 'var(--text-secondary)' }}>
                  {step}
                </Typography>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Conclusion */}
      {conclusion && (
        <div
          className="p-2 rounded border-l-4 max-md:p-1.5"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: getVariantColor(variant),
          }}
        >
          <Typography variant="p4" style={{ color: 'var(--text-primary)' }}>
            {conclusion}
          </Typography>
        </div>
      )}
    </div>
  );
};

export default ReasoningCard;
