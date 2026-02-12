import React from 'react';
import { Slider as BaseSlider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';

type SliderProps = React.ComponentProps<typeof BaseSlider> & {
  showProgressBar?: boolean;
  min: number;
  max: number;
  value: number[];
  className?: string;
  progressBarClassName?: string;
};

const SliderAdapter = ({
  showProgressBar = true,
  min,
  max,
  value,
  className,
  progressBarClassName,
  ...props
}: SliderProps) => {
  // Calculate percentage for visual indicators
  const percentage = ((value[0] - min) / (max - min)) * 100;
  
  return (
    <div className="relative py-6 px-1 mt-1">
      {/* Removed tooltip */}
      
      <BaseSlider
        min={min}
        max={max}
        value={value}
        className={cn("relative z-10", className)}
        {...props}
      />
    </div>
  );
};

export { SliderAdapter }; 