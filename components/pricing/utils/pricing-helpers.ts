import { CURRENCY_SYMBOLS } from '@/lib/contexts/CurrencyContext';
import { ServerConfig, ServerLocation, DedicatedServerConfig, StorageServerConfig, GPUOption } from '../types/pricing-types';

// Helper function to get currency symbol
export const getCurrencySymbol = (currency?: string): string => {
  return CURRENCY_SYMBOLS[currency as keyof typeof CURRENCY_SYMBOLS] || currency || '$';
};

// Helper function to convert country code to flag emoji
export const getFlagEmoji = (countryCode: string): string => {
  if (!countryCode || countryCode.length < 2) return '🌐';
  
  try {
    // Convert country code to regional indicator symbols
    // Each letter is represented by a Unicode Regional Indicator Symbol
    const codePoints = [...countryCode.toUpperCase()]
      .map(char => 127397 + char.charCodeAt(0));
    
    return String.fromCodePoint(...codePoints);
  } catch (error) {
    console.warn('Error converting country code to flag:', error);
    return '🌐'; // Default globe emoji as fallback
  }
};

// Helper function to calculate RAM price for bare metal servers
export const ramPriceCalculation = (selectedRam: number, baseRam: number, config: any): number => {
  if (selectedRam === baseRam) return 0;
  
  const ramConfigs = config.ramConfigs || config.RamConfig || [];
  const ramConfig = ramConfigs.find((ram: any) => ram.size === selectedRam);
  
  if (ramConfig && typeof ramConfig.price === 'number') {
    return ramConfig.price;
  }
  
  // Fallback calculation if no specific pricing is found
  const ramDiff = selectedRam - baseRam;
  return ramDiff * 0.25; // Estimate price based on difference
};

// Helper function to get the multiplied location price for display
export const getDisplayLocationPrice = (location: ServerLocation, config?: ServerConfig | DedicatedServerConfig | StorageServerConfig | null): number => {
  // If no location or price is 0, return 0
  if (!location || location.price === 0) return 0;
  
  // Check if this is a virtual server with location-specific pricing
  if (config && 'locationId' in config && config.locationId && 'locationPrice' in config && config.locationPrice) {
    try {
      // Parse locationId and locationPrice if they're stored as JSON strings
      let locationIds = [];
      let locationPrices = [];
      
      try {
        locationIds = typeof config.locationId === 'string' 
          ? JSON.parse(config.locationId) 
          : config.locationId;
          
        locationPrices = typeof config.locationPrice === 'string'
          ? JSON.parse(config.locationPrice)
          : config.locationPrice;
      } catch (e) {
        console.error('Error parsing location data in getDisplayLocationPrice:', e);
      }
      
      // If we have valid arrays, find the location-specific price
      if (Array.isArray(locationIds) && Array.isArray(locationPrices)) {
        const index = locationIds.findIndex((id: string) => id === location.id);
        if (index !== -1 && locationPrices[index] !== undefined) {
          return parseFloat(locationPrices[index]);
        }
      }
    } catch (e) {
      console.error('Error in getDisplayLocationPrice:', e);
    }
  }
  
  // Fall back to location price multiplier if specific price not found
  if (config && config.locationPriceMultiplier) {
    return location.price * config.locationPriceMultiplier;
  }
  
  // Otherwise return the base price
  return location.price;
};

// Safe flag display function with fallback
export const safeDisplayFlag = (location: ServerLocation | undefined | null): React.ReactNode => {
  if (!location || !location.flag) {
    return '🌐';
  }
  return location.flag;
};

// GPU pricing options
export const gpuPricingOptions: Record<GPUOption, number> = {
  'None': 0,
  'NVIDIA RTX 4060': 24.99,
  'NVIDIA RTX 4070': 39.99,
  'NVIDIA RTX 4080': 69.99,
  'NVIDIA RTX 4090': 119.99,
  'AMD Radeon RX 6800 XT': 34.99,
  'AMD Radeon RX 7900 XTX': 89.99,
  'Nvidia Tesla A2 16GB': 490.86
};

// RAM upgrade pricing (price per GB above base configuration)
export const ramPricing = {
  pricePerGB: 0.35 // $0.35 per GB for additional RAM
};

// CSS classes for responsive components
export const responsiveStorageDropdown = "h-8 text-xs bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 w-full min-w-[110px] max-w-full relative z-20";
export const responsiveDropdownContent = "min-w-[180px] max-w-[250px] z-50";

// Default empty location object to prevent undefined errors
export const defaultLocation: ServerLocation = {
  id: 'default',
  name: 'Default Location',
  description: 'Default location for fallback',
  price: 0,
  flag: '🌐'
};