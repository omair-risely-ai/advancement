import React from 'react';
import { cn } from '@/lib/utils';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export type PriorityLevel = 'high' | 'medium' | 'low' | 'critical' | 'info' | 'draft' | 'success';

export type TypographyVariant =
  | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'h7' | 'h8' | 'h9'
  | 'p1' | 'p2' | 'p3' | 'p4' | 'p5' | 'p6';

export type TypographyWeight =
  | 'regular' | 'medium' | 'semibold' | 'bold';

// ============================================================================
// TYPOGRAPHY COMPONENT
// ============================================================================

interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  variant?: TypographyVariant;
  weight?: TypographyWeight;
  color?: string;
  className?: string;
  children: React.ReactNode;
  truncate?: boolean;
  showTooltip?: boolean;
  maxWidth?: string;
}

export const Typography: React.FC<TypographyProps> = ({
  variant = 'p3',
  weight = 'regular',
  color,
  className,
  children,
  truncate = false,
  showTooltip = false,
  maxWidth,
  style,
  ...props
}) => {
  const variantStyles: Record<TypographyVariant, string> = {
    h1: 'text-5xl leading-tight',
    h2: 'text-4xl leading-tight',
    h3: 'text-3xl leading-snug',
    h4: 'text-2xl leading-snug',
    h5: 'text-xl leading-normal',
    h6: 'text-lg leading-normal',
    h7: 'text-base leading-normal',
    h8: 'text-sm leading-normal',
    h9: 'text-xs leading-normal',
    p1: 'text-lg leading-relaxed',
    p2: 'text-base leading-relaxed',
    p3: 'text-sm leading-relaxed',
    p4: 'text-xs leading-relaxed',
    p5: 'text-[11px] leading-relaxed',
    p6: 'text-[10px] leading-relaxed',
  };

  const weightStyles: Record<TypographyWeight, string> = {
    regular: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold',
  };

  // Map variant to actual HTML tag
  const getHtmlTag = (v: TypographyVariant): string => {
    if (v === 'h7' || v === 'h8' || v === 'h9') return 'div';
    if (v.startsWith('h')) return v;
    return 'p';
  };

  const Tag = getHtmlTag(variant) as React.ElementType;

  const combinedStyle = {
    ...style,
    ...(color ? { color } : {}),
    ...(maxWidth ? { maxWidth } : {}),
  };

  return React.createElement(
    Tag,
    {
      className: cn(
        variantStyles[variant],
        weightStyles[weight],
        truncate && 'truncate',
        className
      ),
      style: Object.keys(combinedStyle).length > 0 ? combinedStyle : undefined,
      title: showTooltip && truncate && typeof children === 'string' ? children : undefined,
      ...props,
    },
    children
  );
};

// ============================================================================
// ICON COMPONENT
// ============================================================================

interface IconProps extends React.HTMLAttributes<HTMLSpanElement> {
  name: string;
  size?: number;
  color?: string;
  className?: string;
  renderAsOriginal?: boolean;
}

export const Icon: React.FC<IconProps> = ({
  name,
  size = 24,
  color,
  className,
  style,
  renderAsOriginal = false,
  ...props
}) => {
  const iconPath = `/icons/${name}.svg`;

  // For colored/original icons, render as <img>
  if (renderAsOriginal) {
    return (
      <img
        src={iconPath}
        alt={name}
        className={cn('inline-flex items-center justify-center flex-shrink-0', className)}
        style={{
          ...style,
          width: size,
          height: size,
        }}
        {...props}
      />
    );
  }

  // For monochrome icons, use CSS mask to apply color
  return (
    <span
      className={cn('inline-flex items-center justify-center flex-shrink-0', className)}
      style={{
        ...style,
        width: size,
        height: size,
        backgroundColor: color || 'currentColor',
        mask: `url(${iconPath}) no-repeat center / contain`,
        WebkitMask: `url(${iconPath}) no-repeat center / contain`,
      }}
      {...props}
    />
  );
};

// ============================================================================
// BADGE COMPONENT
// ============================================================================

interface BadgeProps {
  priority?: PriorityLevel;
  label?: string;
  children?: React.ReactNode;
  className?: string;
  color?: string;
  light?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({ priority = 'info', label, children, className, color, light }) => {
  const priorityStyles: Record<PriorityLevel, string> = {
    critical: 'bg-red-100 text-red-800 border-red-200',
    high: 'bg-orange-100 text-orange-800 border-orange-200',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    low: 'bg-blue-100 text-blue-800 border-blue-200',
    info: 'bg-gray-100 text-gray-800 border-gray-200',
    draft: 'bg-gray-100 text-gray-700 border-gray-300',
    success: 'bg-green-100 text-green-800 border-green-200',
  };

  const displayText = children || label || (priority ? priority.charAt(0).toUpperCase() + priority.slice(1) : '');

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        light && 'bg-opacity-50',
        priorityStyles[priority],
        className
      )}
      style={color ? { backgroundColor: color, borderColor: color } : undefined}
    >
      {displayText}
    </span>
  );
};

// ============================================================================
// BUTTON COMPONENT
// ============================================================================

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'text';
  size?: 'sm' | 'md' | 'lg' | 'small' | 'medium' | 'large';
  children: React.ReactNode;
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  className,
  ...props
}) => {
  const variantStyles = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 border-transparent',
    secondary: 'bg-gray-600 text-white hover:bg-gray-700 border-transparent',
    outline: 'bg-transparent border-gray-300 hover:bg-gray-50',
    ghost: 'bg-transparent border-transparent hover:bg-gray-100',
    text: 'bg-transparent border-transparent hover:bg-gray-100 text-gray-700',
  };

  // Normalize size
  const normalizedSize = size === 'small' ? 'sm' : size === 'medium' ? 'md' : size === 'large' ? 'lg' : size;

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-md font-medium transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'border',
        variantStyles[variant],
        sizeStyles[normalizedSize],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

// ============================================================================
// VERTICAL LINE COMPONENT
// ============================================================================

interface VerticalLineProps {
  height?: string | number;
  color?: string;
  thickness?: number;
  className?: string;
}

export const VerticalLine: React.FC<VerticalLineProps> = ({
  height = '100%',
  color = 'var(--stroke)',
  thickness = 1,
  className,
}) => {
  return (
    <div
      className={cn(className)}
      style={{
        width: `${thickness}px`,
        height: typeof height === 'number' ? `${height}px` : height,
        backgroundColor: color,
      }}
    />
  );
};

// ============================================================================
// RADIO INPUT COMPONENT
// ============================================================================

interface RadioInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  className?: string;
}

export const RadioInput: React.FC<RadioInputProps> = ({
  label,
  className,
  id,
  ...props
}) => {
  const radioId = id || `radio-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <input
        type="radio"
        id={radioId}
        className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
        {...props}
      />
      {label && (
        <label htmlFor={radioId} className="text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
    </div>
  );
};

// ============================================================================
// TEXTAREA COMPONENT
// ============================================================================

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  className?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  error,
  className,
  id,
  ...props
}) => {
  const textareaId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={textareaId} className="text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        className={cn(
          'w-full px-3 py-2 border rounded-md shadow-sm',
          'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          error ? 'border-red-300' : 'border-gray-300',
          className
        )}
        {...props}
      />
      {error && (
        <span className="text-xs text-red-600">{error}</span>
      )}
    </div>
  );
};
