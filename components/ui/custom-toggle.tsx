"use client"

import { FC, memo } from 'react';

interface CustomToggleProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  enabledText?: string;
  disabledText?: string;
  disabled?: boolean;
}

// Use memo to prevent unnecessary re-renders
const CustomToggle: FC<CustomToggleProps> = memo(({
  enabled,
  onToggle,
  enabledText = 'Enabled',
  disabledText = 'Disabled',
  disabled = false
}) => {
  // Handle the toggle click with better performance
  const handleToggle = () => {
    if (!disabled) {
      onToggle(!enabled);
    }
  };

  return (
    <div 
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        disabled 
          ? 'opacity-50 cursor-not-allowed'
          : 'cursor-pointer'
      } ${
        enabled 
          ? 'bg-blue-600 dark:bg-blue-500' 
          : 'bg-slate-300 dark:bg-slate-600'
      }`}
      onClick={handleToggle}
    >
      <span 
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          enabled ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </div>
  );
});

// Add display name for debugging
CustomToggle.displayName = 'CustomToggle';

export { CustomToggle };