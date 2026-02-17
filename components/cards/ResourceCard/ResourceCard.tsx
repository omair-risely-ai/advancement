import React from 'react';
import { Icon, Typography } from '@/components/ui-elements';
import { getValidContent } from '@/utils';
import { cn } from '@/lib/utils';

interface ResourceItemProps {
  title: string;
}

const ResourceCard: React.FC<ResourceItemProps> = ({ title }) => {
  return (
    <div
      className={cn(
        "flex p-3 flex-col justify-center items-start gap-3 flex-1 rounded-lg border min-w-[300px] w-full box-border",
        "max-lg:min-w-[250px]",
        "max-md:min-w-[200px] max-md:p-[10px]",
        "max-[480px]:min-w-0 max-[480px]:w-full max-[480px]:p-2 max-[480px]:gap-2"
      )}
      style={{
        borderColor: 'var(--stroke)',
        background: 'var(--white)'
      }}
    >
      <div className="flex items-center gap-2 self-stretch justify-between">
        <div className="flex gap-2 items-center">
          <Icon name="pdf" size={20} renderAsOriginal={true} />
          <Typography variant="p4" weight="medium" color="var(--text-primary)">
            {getValidContent(title)}
          </Typography>
        </div>
        <Icon name="download" color="var(--icon)" size={20} />
      </div>
    </div>
  );
};

export default ResourceCard;
