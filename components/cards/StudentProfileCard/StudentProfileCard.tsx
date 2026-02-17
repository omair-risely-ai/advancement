import React from 'react';
import { Typography } from '@/components/ui-elements';
import { getValidContent } from '@/utils';
import { cn } from '@/lib/utils';

export interface StudentProfileCardProps {
  name: string;
  studentId?: string;
  major?: string;
  minor?: string;
  academicYear?: string;
  expectedGraduationDate?: string;
  className?: string;
}

interface ProgramInfoItemProps {
  label: string;
  value?: string;
}

const ProgramInfoItem: React.FC<ProgramInfoItemProps> = ({ label, value }) => {
  return (
    <div className="flex flex-col gap-1.5 flex-1 min-w-0">
      <Typography
        variant="p5"
        weight="semibold"
        color="var(--text-secondary)"
        className="whitespace-nowrap"
      >
        {label}
      </Typography>
      <Typography
        variant="p3"
        weight="regular"
        color="var(--text-primary)"
        className="whitespace-nowrap"
      >
        {getValidContent(value)}
      </Typography>
    </div>
  );
};

const StudentProfileCard: React.FC<StudentProfileCardProps> = ({
  name,
  studentId,
  major,
  minor,
  academicYear,
  expectedGraduationDate,
  className = '',
}) => {
  return (
    <div
      className={cn(
        "border rounded-lg p-3 flex flex-col gap-3 relative w-full box-border",
        "max-[480px]:p-2 max-[480px]:gap-2",
        className
      )}
      style={{ background: 'var(--white)', borderColor: 'var(--stroke)' }}
    >
      <div className="flex items-center justify-between w-full max-md:flex-col max-md:items-start max-md:gap-2">
        <Typography variant="h5" weight="bold" className="m-0 whitespace-nowrap">
          {getValidContent(name)}
        </Typography>
        <div
          className="rounded px-2 py-1.5 flex items-center justify-center gap-1.5 shrink-0"
          style={{ background: 'var(--draft-bg)' }}
        >
          <Typography
            variant="p5"
            weight="bold"
            color="var(--text-secondary)"
            className="whitespace-nowrap"
          >
            ID: {getValidContent(studentId)}
          </Typography>
        </div>
      </div>
      <div className="flex gap-6 items-start w-full max-lg:gap-4 max-md:flex-col max-md:gap-3 max-[480px]:gap-2">
        <ProgramInfoItem label="Major(s)" value={major} />
        <ProgramInfoItem label="Minor(s):" value={minor} />
        <ProgramInfoItem label="Academic Year:" value={academicYear} />
        <ProgramInfoItem label="Exp. Grad Date" value={expectedGraduationDate} />
      </div>
    </div>
  );
};

export default StudentProfileCard;
