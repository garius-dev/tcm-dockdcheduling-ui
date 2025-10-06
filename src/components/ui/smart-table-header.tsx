import * as React from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface SmartTableHeaderProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  placeholder?: string;
  resultCount?: number;
  totalCount?: number;
  className?: string;
}

export function SmartTableHeader({
  searchTerm,
  onSearchChange,
  placeholder = "Buscar...",
  resultCount,
  totalCount,
  className,
}: SmartTableHeaderProps) {
  const [internalValue, setInternalValue] = React.useState(searchTerm);
  const timeoutRef = React.useRef<NodeJS.Timeout>();

  React.useEffect(() => {
    setInternalValue(searchTerm);
  }, [searchTerm]);

  const handleChange = (value: string) => {
    setInternalValue(value);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      onSearchChange(value);
    }, 300);
  };

  const handleClear = () => {
    setInternalValue("");
    onSearchChange("");
  };

  return (
    <div className={cn("flex items-center gap-4 mb-4", className)}>
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={placeholder}
          value={internalValue}
          onChange={(e) => handleChange(e.target.value)}
          className="pl-9 pr-9"
        />
        {internalValue && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2"
            onClick={handleClear}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
      {resultCount !== undefined && totalCount !== undefined && (
        <Badge variant="secondary" className="shrink-0">
          {resultCount} de {totalCount}
        </Badge>
      )}
    </div>
  );
}
