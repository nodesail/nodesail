"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Server } from 'lucide-react';

const PricingHero = () => {
  return (
    <div 
      className="relative overflow-hidden pt-8 pb-12 sm:pt-10 sm:pb-16"
      style={{ 
        backgroundColor: 'rgb(var(--bg-color))'
      }}
    >
      {/* Background decorative elements */}
      <div className="absolute inset-0 opacity-10">
        <svg className="absolute top-0 left-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path 
            d="M0,0 L100,0 L100,100 L0,100 Z" 
            fill="none" 
            stroke="rgba(var(--primary), 0.5)" 
            strokeWidth="0.1"
          />
          <g className="grid" stroke="rgba(var(--primary), 0.2)" strokeWidth="0.05">
            {Array.from({ length: 10 }).map((_, i) => (
              <React.Fragment key={i}>
                <line x1={i * 10} y1="0" x2={i * 10} y2="100" />
                <line x1="0" y1={i * 10} x2="100" y2={i * 10} />
              </React.Fragment>
            ))}
          </g>
        </svg>
      </div>

      <div className="container mx-auto px-4 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto"
        >
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Cloud Server Pricing Calculator
          </h1>
        </motion.div>
      </div>
    </div>
  );
};

export default PricingHero; 