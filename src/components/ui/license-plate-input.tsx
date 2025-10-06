import { forwardRef, useState } from "react";
import { Input } from "./input";
import { cn } from "@/lib/utils";

export interface LicensePlateInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value?: string;
  onChange?: (value: string) => void;
}

const LicensePlateInput = forwardRef<HTMLInputElement, LicensePlateInputProps>(
  ({ className, value = "", onChange, ...props }, ref) => {
    const [displayValue, setDisplayValue] = useState(value);

    const formatLicensePlate = (input: string): string => {
      // Remove hífen e converte para maiúscula
      const cleaned = input.replace(/-/g, '').toUpperCase();
      
      if (cleaned.length === 0) return '';
      
      // Validar caractere por caractere conforme a posição
      let result = '';
      for (let i = 0; i < cleaned.length && i < 7; i++) {
        const char = cleaned[i];
        
        if (i < 3) {
          // Primeiras 3 posições: apenas letras
          if (/[A-Z]/.test(char)) {
            result += char;
          }
        } else if (i === 3) {
          // 4ª posição: apenas números
          if (/\d/.test(char)) {
            result += char;
          }
        } else if (i === 4) {
          // 5ª posição: número (formato antigo) ou letra (Mercosul)
          if (/[A-Z0-9]/.test(char)) {
            result += char;
          }
        } else if (i >= 5) {
          // 6ª e 7ª posições: apenas números
          if (/\d/.test(char)) {
            result += char;
          }
        }
      }
      
      // Adicionar hífen após as 3 primeiras letras
      if (result.length > 3) {
        return `${result.slice(0, 3)}-${result.slice(3)}`;
      }
      
      return result;
    };

    const isValidLicensePlate = (plate: string): boolean => {
      // Regex para placas antigas (ABC-1234) e Mercosul (ABC-1A23)
      const oldFormat = /^[A-Z]{3}-\d{4}$/;
      const mercosulFormat = /^[A-Z]{3}-\d[A-Z]\d{2}$/;
      
      return oldFormat.test(plate) || mercosulFormat.test(plate);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;
      const formatted = formatLicensePlate(inputValue);
      
      setDisplayValue(formatted);
      onChange?.(formatted);
    };

    return (
      <Input
        {...props}
        ref={ref}
        value={displayValue}
        onChange={handleChange}
        placeholder="ABC-1234 ou ABC-1A23"
        maxLength={8} // 3 letras + hífen + 4 caracteres
        className={cn(
          "uppercase font-mono",
          !displayValue || isValidLicensePlate(displayValue) 
            ? "" 
            : "border-destructive focus-visible:ring-destructive",
          className
        )}
      />
    );
  }
);

LicensePlateInput.displayName = "LicensePlateInput";

export { LicensePlateInput };