import React from 'react';
import { Typography, Icon } from '@/components/ui-elements';
import { cn } from '@/lib/utils';
import MarkdownChat from '@/components/layout/MarkdownChat';

export interface NoteCardProps {
  /**
   * The title of the note
   */
  title: string;
  /**
   * The details/description of the note (e.g., "Your & Norma Hanif")
   */
  details: string;
  /**
   * Additional CSS class name
   */
  className?: string;
  /**
   * Optional click handler
   */
  onClick?: () => void;
}

const NoteCard: React.FC<NoteCardProps> = ({ title, details, className = '', onClick }) => {
  return (
    <div
      className={cn(
        "flex py-2 pr-3 pl-2 items-center gap-2 self-stretch rounded-lg border box-border",
        "md:min-h-[70px]",
        "max-md:min-h-[60px]",
        className
      )}
      style={{ borderColor: 'var(--stroke)', background: 'var(--surface-primary)' }}
      onClick={onClick}
    >
      {/* Icon Container */}
      <div
        className="flex w-12 h-12 p-[1.778px] justify-center items-center gap-[8.889px] rounded-[3.556px] shrink-0 md:min-w-[50px] md:py-[10px] md:px-3 max-md:min-w-[45px] max-md:py-2 max-md:px-[10px]"
        style={{ background: 'var(--slate-blue-bg)' }}
      >
        <div className="flex w-[22.756px] h-[22.756px] flex-col justify-center items-center shrink-0">
          <Icon name="note-card" size={19.2} renderAsOriginal={true} />
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col justify-center flex-1 gap-1 min-w-0 md:p-3 max-md:p-[10px]">
        <Typography
          variant="h7"
          weight="semibold"
          color="var(--text-primary)"
          className="m-0"
          truncate={true}
          showTooltip={true}
        >
          {title}
        </Typography>
        <div className="flex items-center gap-2">
          <MarkdownChat content={details} />
        </div>
      </div>
    </div>
  );
};

export default NoteCard;
