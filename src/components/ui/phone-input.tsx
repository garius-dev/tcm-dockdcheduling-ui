
import * as React from "react"
import InputMask from "react-input-mask"
import { cn } from "@/lib/utils"

interface PhoneInputProps extends Omit<React.ComponentProps<"input">, 'onChange'> {
  value?: string
  onChange?: (value: string) => void
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void
}

const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(
  ({ className, value = "", onChange, onBlur, ...props }, ref) => {
    const [mask, setMask] = React.useState("(99) 99999-9999")
    
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = event.target.value
      const digitsOnly = inputValue.replace(/\D/g, '')
      
      // Determina a máscara baseada no número de dígitos
      // Telefone celular: 11 dígitos (com 9 no início do número)
      // Telefone fixo: 10 dígitos
      if (digitsOnly.length >= 11 || (digitsOnly.length >= 3 && digitsOnly[2] === '9')) {
        setMask("(99) 99999-9999") // Celular
      } else {
        setMask("(99) 9999-9999") // Telefone fixo
      }
      
      onChange?.(inputValue)
    }

    // Ajusta a máscara inicial baseada no valor existente
    React.useEffect(() => {
      const digitsOnly = value.replace(/\D/g, '')
      if (digitsOnly.length >= 11 || (digitsOnly.length >= 3 && digitsOnly[2] === '9')) {
        setMask("(99) 99999-9999") // Celular
      } else {
        setMask("(99) 9999-9999") // Telefone fixo
      }
    }, [value])

    return (
      <InputMask
        mask={mask}
        maskChar={null}
        value={value}
        onChange={handleChange}
        onBlur={onBlur}
        {...props}
      >
        {(inputProps: any) => (
          <input
            {...inputProps}
            ref={ref}
            className={cn(
              "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
              className
            )}
          />
        )}
      </InputMask>
    )
  }
)
PhoneInput.displayName = "PhoneInput"

export { PhoneInput }
