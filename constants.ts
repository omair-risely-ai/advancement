/**
 * Application-wide constants for Risely University SDK
 */

/**
 * Text truncation configuration
 * Used by components that need to truncate long text content
 */
export const TEXT_TRUNCATION = {
  /**
   * The ideal height (in pixels) for truncated text before showing "See more"
   */
  IDEAL_HEIGHT: 80,
} as const;

/**
 * Priority levels for alerts and notifications
 */
export const PRIORITY_LEVELS = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
  INFO: 'info',
} as const;

/**
 * Common date format patterns
 */
export const DATE_FORMATS = {
  SHORT: 'MM/DD/YYYY',
  LONG: 'MMMM DD, YYYY',
  WITH_TIME: 'MM/DD/YYYY HH:mm',
} as const;
