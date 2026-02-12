import React from 'react';
import { motion } from 'framer-motion';
import ShipIcon, { ShipVariant } from './icons/ShipIcon';

interface FeatureCardProps {
  iconVariant?: ShipVariant;
  title: string;
  description: string;
  iconColor?: string;
}

const FeatureCard = ({ iconVariant = 'sailboat', title, description, iconColor = 'rgb(var(--primary))' }: FeatureCardProps) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      whileHover={{ 
        y: -8,
        transition: { duration: 0.2 }
      }}
      className="relative bg-opacity-5 backdrop-blur-sm rounded-lg p-6 h-full"
      style={{
        background: 'linear-gradient(145deg, rgba(var(--card-bg), 0.8), rgba(var(--card-bg), 0.6))',
        borderTop: '1px solid rgba(var(--cloud-white), 0.1)',
        borderLeft: '1px solid rgba(var(--cloud-white), 0.1)',
        boxShadow: '0 8px 25px -5px rgba(0, 0, 0, 0.1), 0 0 5px rgba(var(--primary), 0.1)',
      }}
    >
      {/* Modern grid background */}
      <div className="absolute inset-0 overflow-hidden rounded-lg">
        <div className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `
              linear-gradient(rgba(var(--primary), 0.3) 1px, transparent 1px),
              linear-gradient(90deg, rgba(var(--primary), 0.3) 1px, transparent 1px)
            `,
            backgroundSize: '30px 30px'
          }}
        ></div>
      </div>
      
      {/* Decorative accent */}
      <div className="absolute top-0 left-4 right-4 h-1 rounded-b-full" 
        style={{ 
          background: 'linear-gradient(to right, rgb(var(--primary)), rgb(var(--accent)))',
          opacity: 0.8
        }}
      />
      
      {/* Corner accent */}
      <motion.div 
        className="absolute top-3 right-3 h-2 w-2 rounded-full"
        style={{ background: 'rgb(var(--accent))' }}
        animate={{ scale: [1, 1.5, 1] }}
        transition={{ duration: 3, repeat: Infinity }}
      />
      
      <div className="relative z-10 flex flex-col h-full">
        <div className="feature-icon-container mb-5 p-3 rounded-lg" style={{
          background: 'rgba(var(--primary), 0.08)',
          border: '1px solid rgba(var(--primary), 0.1)',
        }}>
          <ShipIcon variant={iconVariant} size={28} color={iconColor} />
        </div>
        
        <h3 className="text-xl font-semibold mb-3" style={{ color: 'rgb(var(--cloud-white))' }}>
          {title}
        </h3>
        
        <p className="opacity-70 flex-grow text-base leading-relaxed">
          {description}
        </p>
        
        {/* Modern indicator badge */}
        <div className="mt-6 pt-4 flex items-center justify-between text-sm opacity-70" 
          style={{ borderTop: '1px solid rgba(var(--cloud-white), 0.1)' }}>
          <div className="badge badge-primary text-xs">
            {iconVariant?.toUpperCase()}
          </div>
          
          <motion.div 
            className="flex items-center"
            whileHover={{ x: 3 }}
          >
            <span className="mr-2 font-medium text-xs">Learn more</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M5 12H19M19 12L12 5M19 12L12 19" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"/>
            </svg>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default FeatureCard; 