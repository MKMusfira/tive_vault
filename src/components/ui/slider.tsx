import * as React from "react"
import * as SliderPrimitive from "@radix-ui/react-slider"
import { cn } from "@/lib/utils"

interface SliderProps extends React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> {
  label?: string;
  valueLabel?: string;
  showValue?: boolean;
  step?: number;
  min?: number;
  max?: number;
  defaultValue?: number[];
  onValueChange?: (value: number[]) => void;
}

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  SliderProps
>(({ 
  className, 
  label, 
  valueLabel, 
  showValue = true, 
  step = 0.1, 
  min = 0, 
  max = 10, 
  defaultValue = [0], 
  onValueChange,
  ...props 
}, ref) => (
  <div className="w-full space-y-3">
    {label && (
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground">{label}</label>
        {showValue && (
          <span className="text-sm text-muted-foreground">
            {valueLabel || `${defaultValue[0]} ETH`}
          </span>
        )}
      </div>
    )}
    
    <SliderPrimitive.Root
      ref={ref}
      className={cn(
        "relative flex w-full touch-none select-none items-center",
        className
      )}
      defaultValue={defaultValue}
      max={max}
      min={min}
      step={step}
      onValueChange={onValueChange}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-3 w-full grow overflow-hidden rounded-full bg-secondary border border-border">
        <SliderPrimitive.Range className="absolute h-full bg-gradient-primary rounded-full" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb className="block h-6 w-6 rounded-full border-2 border-primary bg-white shadow-lg ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:scale-110" />
    </SliderPrimitive.Root>
    
    {/* Value indicators */}
    <div className="flex justify-between text-xs text-muted-foreground">
      <span>{min} ETH</span>
      <span>{max} ETH</span>
    </div>
  </div>
))

Slider.displayName = SliderPrimitive.Root.displayName

export { Slider }
