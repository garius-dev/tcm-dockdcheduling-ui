import { useState, useEffect } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Clock } from "lucide-react";

interface TimeSelectProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  minTime?: string;
  className?: string;
}

const TimeSelect = ({ value, onChange, placeholder = "Selecione o horário", disabled = false, minTime, className }: TimeSelectProps) => {
  const [timeOptions, setTimeOptions] = useState<string[]>([]);

  // Gerar opções de horário de 00:00 às 23:59 com intervalos de 30 minutos
  useEffect(() => {
    const options: string[] = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        
        // Se há um tempo mínimo definido, filtrar as opções
        if (minTime) {
          const [minHour, minMinute] = minTime.split(':').map(Number);
          const currentTimeMinutes = hour * 60 + minute;
          const minTimeMinutes = minHour * 60 + minMinute;
          
          if (currentTimeMinutes >= minTimeMinutes) {
            options.push(timeString);
          }
        } else {
          options.push(timeString);
        }
      }
    }
    setTimeOptions(options);
  }, [minTime]);

  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger className={`bg-background hover:bg-accent/5 transition-colors ${className}`}>
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <SelectValue placeholder={placeholder} />
        </div>
      </SelectTrigger>
      <SelectContent className="bg-background border border-border z-50 max-h-[300px]">
        {timeOptions.map(time => (
          <SelectItem 
            key={time} 
            value={time}
            className="hover:bg-accent/10 cursor-pointer focus:bg-accent/20"
          >
            <div className="flex items-center gap-2">
              <span className="font-mono">{time}</span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default TimeSelect;