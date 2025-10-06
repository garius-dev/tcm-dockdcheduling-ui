import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface WeekdaySelectorProps {
  value: number[];
  onChange: (value: number[]) => void;
  className?: string;
}

const WEEKDAYS = [
  { value: 0, label: "D" }, // Domingo
  { value: 1, label: "S" }, // Segunda
  { value: 2, label: "T" }, // Terça
  { value: 3, label: "Q" }, // Quarta
  { value: 4, label: "Q" }, // Quinta
  { value: 5, label: "S" }, // Sexta
  { value: 6, label: "S" }, // Sábado
];

export const WeekdaySelector = ({ value = [], onChange, className }: WeekdaySelectorProps) => {
  const handleDayToggle = (dayValue: number) => {
    const currentDays = [...value];
    const index = currentDays.indexOf(dayValue);
    
    if (index > -1) {
      currentDays.splice(index, 1);
    } else {
      currentDays.push(dayValue);
    }
    
    onChange(currentDays);
  };

  return (
    <div className={cn("flex gap-1", className)}>
      {WEEKDAYS.map((day) => (
        <Button
          key={day.value}
          type="button"
          variant={value.includes(day.value) ? "default" : "outline"}
          size="sm"
          className={cn(
            "w-10 h-10 p-0 text-sm font-medium rounded-md transition-all",
            "hover:scale-105 active:scale-95",
            value.includes(day.value) 
              ? "bg-primary text-primary-foreground shadow-md" 
              : "bg-background text-foreground border-border hover:bg-muted"
          )}
          onClick={() => handleDayToggle(day.value)}
        >
          {day.label}
        </Button>
      ))}
    </div>
  );
};