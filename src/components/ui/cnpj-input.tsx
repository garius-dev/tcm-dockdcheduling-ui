
import * as React from "react"
import InputMask from "react-input-mask"
import { cn } from "@/lib/utils"

interface CnpjInputProps extends Omit<React.ComponentProps<"input">, 'onChange'> {
  value?: string
  onChange?: (value: string) => void
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void
}

const CnpjInput = React.forwardRef<HTMLInputElement, CnpjInputProps>(
  ({ className, value, onChange, onBlur, ...props }, ref) => {
    const [internalValue, setInternalValue] = React.useState("")
    const isControlled = value !== undefined
    const displayValue = isControlled ? value : internalValue

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = event.target.value
      if (!isControlled) {
        setInternalValue(newValue)
      }
      onChange?.(newValue)
    }

    return (
      <InputMask
        mask="99.999.999/9999-99"
        maskChar={null}
        value={displayValue}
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
CnpjInput.displayName = "CnpjInput"

export { CnpjInput }
