declare module '@/components/ui/slider' {
  import * as React from 'react';
  
  export interface SliderProps extends React.ComponentPropsWithoutRef<'div'> {
    min?: number;
    max?: number;
    step?: number;
    value: number[];
    onValueChange?: (value: number[]) => void;
    className?: string;
  }
  
  export const Slider: React.ForwardRefExoticComponent<
    SliderProps & React.RefAttributes<HTMLDivElement>
  >;
}

declare module '@/components/ui/tooltip' {
  import * as React from 'react';
  
  export const Tooltip: React.FC<React.PropsWithChildren<{}>>;
  export const TooltipTrigger: React.FC<React.PropsWithChildren<{}>>;
  export const TooltipContent: React.FC<React.PropsWithChildren<{}>>;
  export const TooltipProvider: React.FC<React.PropsWithChildren<{}>>;
} 