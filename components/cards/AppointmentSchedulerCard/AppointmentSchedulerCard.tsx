import React, { useState } from 'react';
import { Typography, Badge, Button, RadioInput } from '@/components/ui-elements';
import { getValidContent } from '@/utils';
import { cn } from '@/lib/utils';

export interface TimeSlot {
  id: string;
  timeRange: string;
  duration: string;
}

export interface DaySlot {
  dayName: string;
  dayNumber: string;
  slots: TimeSlot[];
}

export interface AppointmentSchedulerCardProps {
  title: string;
  studentId?: string;
  daySlots: DaySlot[];
  buttonText?: string;
  onButtonClick?: () => void;
  onTimeSlotSelect?: (slotId: string) => void;
  className?: string;
}

export const AppointmentSchedulerCard: React.FC<AppointmentSchedulerCardProps> = ({
  title,
  studentId,
  daySlots,
  buttonText,
  onButtonClick,
  onTimeSlotSelect,
  className = '',
}) => {
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  const handleSlotSelect = (slotId: string) => {
    setSelectedSlotId(slotId);
    onTimeSlotSelect?.(slotId);
  };

  const isButtonDisabled = !selectedSlotId;

  return (
    <div
      className={cn(
        "rounded-lg p-4 flex flex-col gap-4 w-full box-border border",
        "max-md:p-3 max-md:gap-3",
        className
      )}
      style={{
        background: 'var(--white)',
        borderColor: 'var(--stroke)'
      }}
    >
      <div className={cn("flex flex-wrap gap-3 items-center justify-between w-full", "max-md:flex-col max-md:items-start max-md:gap-2")}>
        <div className="flex gap-2 items-center flex-1 min-w-0">
          <Typography variant="h7" weight="semibold" color="var(--text-primary)">
            {getValidContent(title)}
          </Typography>
        </div>
        {studentId && (
          <Badge
            light
            priority="draft"
            label={`Student ID: ${getValidContent(studentId)}`}
            color="var(--text-secondary)"
          />
        )}
      </div>
      <div className="flex flex-col gap-4 w-full">
        {daySlots.map((day, dayIndex) => (
          <div key={dayIndex} className={cn("flex gap-4 items-start w-full", "max-md:gap-3", "max-[480px]:flex-col max-[480px]:gap-2")}>
            <div className={cn("flex flex-col gap-1 items-start w-10 flex-shrink-0", "max-[480px]:w-full max-[480px]:flex-row max-[480px]:gap-2 max-[480px]:items-center")}>
              <Typography variant="p5" weight="semibold" color="var(--text-secondary)">
                {getValidContent(day.dayName)}
              </Typography>
              <Typography variant="h3" weight="bold" color="var(--text-primary)">
                {getValidContent(day.dayNumber)}
              </Typography>
            </div>
            <div className="flex flex-col gap-3 flex-1 min-w-0">
              {day.slots.map((slot) => (
                <div
                  key={slot.id}
                  className={cn("rounded-lg py-2 px-3 flex gap-[14px] items-center cursor-pointer w-full box-border", "max-md:gap-3")}
                  onClick={() => handleSlotSelect(slot.id)}
                  style={{ background: 'var(--surface-tertiary)' }}
                >
                  <RadioInput
                    checked={selectedSlotId === slot.id}
                    onChange={() => handleSlotSelect(slot.id)}
                  />
                  <div className="flex gap-2 items-center flex-1 min-w-0">
                    <Typography variant="p4" weight="medium" color="var(--text-primary)">
                      {getValidContent(slot.timeRange)}
                    </Typography>
                    <span className="text-[15px] leading-5" style={{ color: 'var(--text-primary)' }}>|</span>
                    <Typography variant="h9" weight="semibold" color="var(--text-secondary)">
                      {getValidContent(slot.duration)}
                    </Typography>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {buttonText && (
        <div className="flex items-center justify-start w-full">
          <Button
            variant="primary"
            size="medium"
            onClick={onButtonClick}
            disabled={isButtonDisabled}
          >
            {buttonText}
          </Button>
        </div>
      )}
    </div>
  );
};

export default AppointmentSchedulerCard;
