import React from 'react';
import { Button, Typography, Icon } from '@/components/ui-elements';
import { cn } from '@/lib/utils';

export interface GoogleCalendarCardProps {
  /**
   * Whether the integration is already connected
   */
  isConnected?: boolean;
  /**
   * Callback when the connect button is clicked
   */
  onConnect?: () => void;
  /**
   * Additional CSS class name
   */
  className?: string;
}

const GoogleCalendarCard: React.FC<GoogleCalendarCardProps> = ({
  isConnected = false,
  onConnect,
  className = '',
}) => {
  return (
    <div
      className={cn(
        "flex items-center gap-4 py-3 px-4 rounded-lg border w-full box-border min-h-[80px]",
        "max-md:gap-3 max-md:py-[10px] max-md:px-3 max-md:min-h-[70px]",
        "max-[480px]:flex-col max-[480px]:items-start max-[480px]:gap-3 max-[480px]:p-3",
        className
      )}
      style={{
        background: 'var(--white)',
        borderColor: 'var(--stroke)'
      }}
    >
      {/* Google Calendar Icon */}
      <div className="flex items-center justify-center flex-shrink-0 w-8 h-8 max-md:w-7 max-md:h-7">
        <Icon name="logos_google-calendar" size={32} renderAsOriginal={true} />
      </div>

      {/* Content Section */}
      <div className="flex flex-col gap-[2px] flex-1 min-w-0 max-[480px]:w-full">
        <Typography
          variant="h6"
          weight="semibold"
          style={{ color: 'var(--text-primary)' }}
          className="whitespace-nowrap overflow-hidden text-ellipsis"
        >
          Google Calendar
        </Typography>
        <Typography
          variant="p3"
          weight="regular"
          style={{ color: 'var(--text-primary)', lineHeight: '1.5' }}
        >
          Sync calls and schedule follow-ups with your Google Calendar
        </Typography>
      </div>

      {/* Connect Button */}
      <div className="flex items-center flex-shrink-0 max-[480px]:w-full">
        <Button
          variant="primary"
          size="medium"
          onClick={onConnect}
          className="max-[480px]:w-full"
        >
          <Icon name="plus" size={20} color="var(--white)" />
          {isConnected ? 'Connected' : 'Connect'}
        </Button>
      </div>
    </div>
  );
};

export default GoogleCalendarCard;
