import React from 'react';
import { Icon, Typography } from '@/components/ui-elements';
import { getValidContent } from '@/utils';
import { cn } from '@/lib/utils';
import MarkdownChat from '@/components/layout/MarkdownChat';

export interface KeyInsightsCardProps {
  title: string;
  description: string;
  showInline?: boolean;
}

const KeyInsightsCard: React.FC<KeyInsightsCardProps> = ({ title, description, showInline }) => {
  return (
    <div
      className={cn(
        "rounded-lg py-3 px-4 flex gap-2 w-full box-border",
        showInline ? "flex-row max-md:flex-col" : "flex-col",
        "max-md:py-[10px] max-md:px-3",
        "max-[480px]:py-2 max-[480px]:px-[10px] max-[480px]:gap-1.5"
      )}
      style={{ background: 'var(--ai-gradient-lighter)' }}
    >
      <div className="flex items-center gap-1.5">
        <Icon name="ai-bulb" size={18} renderAsOriginal={true} />
        <Typography variant="h8" weight="bold" className="m-0">
          {getValidContent(title)}
        </Typography>
      </div>
      <MarkdownChat content={getValidContent(description)} />
    </div>
  );
};

export default KeyInsightsCard;
