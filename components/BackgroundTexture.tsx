"use client"

import React, { useEffect, useState } from 'react';

interface BackgroundTextureProps {
  intensity?: 'low' | 'medium' | 'high';
  animated?: boolean;
}

const BackgroundTexture: React.FC<BackgroundTextureProps> = ({ 
  intensity = 'medium',
  animated = false  // Default to false to prevent animations
}) => {
  const [mounted, setMounted] = useState(false);
  
  // Prevent hydration mismatch with useEffect
  useEffect(() => {
    setMounted(true);
  }, []);

  // Set opacity based on intensity - Updated to follow specification
  const getOpacity = () => {
    switch (intensity) {
      case 'low': return 'opacity-[0.03] dark:opacity-[0.05]';
      case 'high': return 'opacity-[0.08] dark:opacity-[0.12]';
      default: return 'opacity-[0.05] dark:opacity-[0.08]'; // 5% opacity as specified
    }
  };

  return (
    <div className={`absolute inset-0 overflow-hidden z-0 ${mounted ? getOpacity() : 'opacity-0'}`} aria-hidden="true">
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid-pattern" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(var(--primary), 0.3)" strokeWidth="1"/>
          </pattern>
        </defs>
        
        {/* Grid background only - no circular orbs */}
        <rect x="0" y="0" width="100%" height="100%" fill="url(#grid-pattern)" />
      </svg>
    </div>
  );
};

export default BackgroundTexture; 