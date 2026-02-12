import React from 'react';

interface LoadingSpinnerProps {
  size?: number;
  className?: string;
}

export function LoadingSpinner({ size = 60, className = '' }: LoadingSpinnerProps) {
  return (
    <div className={`inline-flex flex-col items-center justify-center gap-4 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 500 500"
        className="animate-float"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          className="fill-black dark:fill-white"
          d="m33.94,125.78v249.48l216.06,124.74,216.06-124.74V125.78L250,1.04,33.94,125.78Zm325.05,121.18v96.6h-61.81v-96.97c0-21.1-10.73-31.46-32.2-31.46h-61.81v128.43h-62.18v-184.68h125.47c60.7,0,92.53,32.19,92.53,88.08Z"
        />
      </svg>
      <div className="w-32 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div className="h-full bg-black dark:bg-white rounded-full animate-loading-bar"></div>
      </div>
    </div>
  );
}

export function LoadingSpinnerFullPage() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50">
      <LoadingSpinner size={100} />
    </div>
  );
}

export function LoadingSpinnerCentered({ size = 60 }: { size?: number }) {
  return (
    <div className="flex items-center justify-center w-full h-full min-h-[200px]">
      <LoadingSpinner size={size} />
    </div>
  );
}
