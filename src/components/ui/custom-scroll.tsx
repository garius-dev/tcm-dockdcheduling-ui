
import * as React from "react"
import { cn } from "@/lib/utils"

interface CustomScrollProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

const CustomScroll = React.forwardRef<HTMLDivElement, CustomScrollProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "overflow-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-gray-300 hover:scrollbar-thumb-gray-400 dark:scrollbar-thumb-gray-600 dark:hover:scrollbar-thumb-gray-500",
          "scrollbar-thumb-rounded-full scrollbar-track-rounded-full",
          "[&::-webkit-scrollbar]:w-2",
          "[&::-webkit-scrollbar-track]:bg-transparent", 
          "[&::-webkit-scrollbar-thumb]:bg-gray-300",
          "[&::-webkit-scrollbar-thumb]:rounded-full",
          "[&::-webkit-scrollbar-thumb]:border-transparent",
          "hover:[&::-webkit-scrollbar-thumb]:bg-gray-400",
          "dark:[&::-webkit-scrollbar-thumb]:bg-gray-600",
          "dark:hover:[&::-webkit-scrollbar-thumb]:bg-gray-500",
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)
CustomScroll.displayName = "CustomScroll"

export { CustomScroll }
