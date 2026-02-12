import React from 'react';

export type ShipVariant = 'sailboat' | 'lighthouse' | 'compass' | 'anchor';

interface ShipIconProps {
  variant?: ShipVariant;
  className?: string;
  size?: number;
  color?: string;
}

const ShipIcon: React.FC<ShipIconProps> = ({ 
  variant = 'sailboat', 
  className = '',
  size = 24,
  color = 'currentColor'
}) => {
  const iconVariants = {
    // Sailboat variant
    sailboat: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M3 18h18a9 9 0 0 0-9-9c-4.97 0-9 4.03-9 9Z" />
        <path d="M12 9V4l-4 3.5" />
        <path d="M12 9l-3 9" />
        <path d="M13 9l5 2" />
        <path d="M16 17.2c-.8.5-1.7.8-2.7.8-2.8 0-5-2.2-5-5" />
        <path d="M2 22h20" />
      </svg>
    ),
    
    // Lighthouse variant
    lighthouse: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M12 2v2M12 6v2M12 10v2" />
        <rect x="8" y="14" width="8" height="8" />
        <path d="M8 22v-2a4 4 0 0 1 8 0v2" />
        <path d="M2 22h20" />
        <path d="M5 10h14" />
        <path d="M6 6h12" />
        <rect x="9" y="2" width="6" height="2" />
      </svg>
    ),
    
    // Compass variant
    compass: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="12" r="10" />
        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2" />
        <path d="m15 15 2 2M7 7l2 2M7 15l-2 2M15 7l2-2" />
      </svg>
    ),
    
    // Anchor variant
    anchor: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="5" r="3" />
        <line x1="12" y1="22" x2="12" y2="8" />
        <path d="M5 12H2a10 10 0 0 0 20 0h-3" />
      </svg>
    )
  };

  return iconVariants[variant];
};

export default ShipIcon; 