import React, { useState } from 'react';
import { Typography, Icon } from '@/components/ui-elements';
import { getValidContent } from '@/utils';
import { cn } from '@/lib/utils';
import MarkdownChat from '@/components/layout/MarkdownChat';

export interface Note {
  date: string;
  content: string;
  author?: string;
}

export interface NotesAccordianCardProps {
  title?: string;
  notes: Note[];
  className?: string;
  isExpanded?: boolean;
  onToggle?: (expanded: boolean) => void;
}

const NotesAccordianCard: React.FC<NotesAccordianCardProps> = ({
  title = 'Notes Summary',
  notes,
  className = '',
  isExpanded: controlledExpanded,
  onToggle,
}) => {
  const [internalExpanded, setInternalExpanded] = useState(true);

  // Use controlled state if provided, otherwise use internal state
  const isExpanded = controlledExpanded !== undefined ? controlledExpanded : internalExpanded;

  const handleToggle = () => {
    const newExpanded = !isExpanded;
    if (controlledExpanded === undefined) {
      setInternalExpanded(newExpanded);
    }
    onToggle?.(newExpanded);
  };

  // Don't render if no notes provided
  if (!notes || notes.length === 0) {
    return null;
  }

  return (
    <div
      className={cn("rounded-lg border w-full box-border", className)}
      style={{
        background: 'var(--surface-primary)',
        borderColor: 'var(--stroke)'
      }}
    >
      <div className="flex items-center justify-between p-4 cursor-pointer" onClick={handleToggle}>
        <Typography variant="h7" weight="semibold" color="var(--text-primary)">
          {getValidContent(title)}
        </Typography>
        <div className="flex-shrink-0">
          <Icon
            name="caret-down-solid"
            size={20}
            color="var(--icon)"
            className={cn("transition-transform duration-200", isExpanded && "rotate-180")}
          />
        </div>
      </div>

      {isExpanded && (
        <div className="p-4 pt-0">
          <div className="flex flex-col gap-4">
            {notes.map((note, index) => (
              <div key={index} className="flex flex-col gap-2">
                <div className="flex flex-col gap-2">
                  <MarkdownChat content={getValidContent(note.content)} />
                  <Typography variant="h9" weight="semibold" color="var(--text-primary)">
                    {`${note.author ? getValidContent(note.author) : 'N/A'} | ${getValidContent(note.date)}`}
                  </Typography>
                </div>
                {index < notes.length - 1 && <div className="h-px w-full" style={{ background: 'var(--stroke)' }} />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotesAccordianCard;
