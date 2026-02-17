import React from 'react';
import { Typography, Badge, Button } from '@/components/ui-elements';
import { getValidContent } from '@/utils';
import { cn } from '@/lib/utils';

export interface TableColumn {
  columnKey: string;
  columnLabel: string;
}

export interface TableRowData {
  columnKey: string;
  data: string[];
}

export interface TableGridCardProps {
  columns: TableColumn[];
  data: TableRowData[];
  studentName?: string;
  studentId?: string;
  primaryButtonText?: string;
  onPrimaryButtonClick?: () => void;
  className?: string;
}

const TableGridCard: React.FC<TableGridCardProps> = ({
  columns,
  data,
  studentName,
  studentId,
  primaryButtonText,
  onPrimaryButtonClick,
  className = '',
}) => {
  if (!columns || columns.length === 0 || !data || data.length === 0) {
    return null;
  }

  // Create a map of column data for easy lookup
  const dataMap = data.reduce(
    (acc, row) => {
      acc[row.columnKey] = row.data;
      return acc;
    },
    {} as Record<string, string[]>,
  );

  // Get the number of rows from the first column's data
  const rowCount = data[0]?.data?.length || 0;

  const showHeader = studentName || studentId;

  // Helper function to get color based on grade value
  const getGradeColor = (grade: string | null | undefined): string => {
    if (!grade) return 'var(--stroke)';

    const numericValue = parseFloat(grade);
    if (isNaN(numericValue)) return 'var(--stroke)';

    if (numericValue >= 80) {
      return 'var(--success)';
    } else if (numericValue >= 70) {
      return 'var(--warning)';
    } else {
      return 'var(--error)';
    }
  };

  return (
    <div
      className={cn(
        "rounded-lg p-4 flex flex-col gap-4 w-full box-border border",
        "max-md:p-3",
        className
      )}
      style={{
        background: 'var(--white)',
        borderColor: 'var(--stroke)'
      }}
    >
      {showHeader && (
        <div className="flex flex-wrap gap-3 items-center justify-between w-full max-md:flex-col max-md:items-start max-md:gap-2">
          {studentName && (
            <div className="flex gap-2 items-center flex-1 min-w-0">
              <Typography variant="h7" weight="semibold" color="var(--text-primary)">
                Course Progress: {getValidContent(studentName)}
              </Typography>
            </div>
          )}
          {studentId && (
            <Badge
              light
              priority="draft"
              label={`Student ID: ${getValidContent(studentId)}`}
              color="var(--text-secondary)"
            />
          )}
        </div>
      )}
      <div className="flex gap-2 overflow-x-auto w-full">
        {columns.map((column) => (
          <div key={column.columnKey} className="flex flex-col gap-2 min-w-[140px] flex-1">
            {/* Header */}
            <div className="p-2 rounded-t-lg" style={{ background: 'var(--surface-secondary)' }}>
              <Typography
                variant="p5"
                weight="semibold"
                color="var(--text-secondary)"
                truncate={true}
                showTooltip={true}
                maxWidth="180px"
              >
                {column.columnLabel}
              </Typography>
            </div>

            {/* Data rows */}
            {Array.from({ length: rowCount }, (_, rowIndex) => {
              const cellData = dataMap[column.columnKey]?.[rowIndex];
              const isGradeColumn = column.columnKey === 'grade';
              const gradeColor = isGradeColumn ? getGradeColor(cellData) : undefined;

              return (
                <div key={rowIndex} className="relative p-3 rounded border" style={{ background: 'var(--surface-primary)', borderColor: 'var(--stroke)' }}>
                  {isGradeColumn && (
                    <div
                      className="absolute left-0 top-0 bottom-0 w-1 rounded-l"
                      style={{ backgroundColor: gradeColor }}
                    />
                  )}
                  <Typography
                    variant="p3"
                    weight="regular"
                    color="var(--text-primary)"
                    truncate={true}
                    showTooltip={true}
                    maxWidth="180px"
                  >
                    {getValidContent(cellData)}
                  </Typography>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {primaryButtonText && (
        <div className="flex items-center justify-start w-full pt-2">
          <Button variant="primary" size="small" onClick={onPrimaryButtonClick}>
            {primaryButtonText}
          </Button>
        </div>
      )}
    </div>
  );
};

export default TableGridCard;
