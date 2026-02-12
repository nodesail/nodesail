"use client";

import * as React from "react";
import { useState, useEffect, useRef } from 'react';
import {
  Cpu, HardDrive, Wifi, Server,
  PlusCircle, Check, X, Info, Gift, Calculator,
  CreditCard, MemoryStick, Settings2,
  Monitor, LayoutPanelLeft, AppWindow, ClipboardList, ChevronLeft, Zap, ChevronRight, MapPin, Send,
  Mail, AlertCircle, Shield, Headphones, Network, Upload, Box, ExternalLink,
  CircuitBoard, BarChart3, GanttChart, FileText, Minus, ChevronDown, ShoppingCart,
  Download, Save, FileCog
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { SliderAdapter } from '@/components/ui/slider-adapter';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { CustomToggle } from '@/components/ui/custom-toggle';
import { Label } from '@/components/ui/label';
import { AdditionalServicesSection, AdditionalService } from '@/components/pricing/AdditionalServicesSection';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/custom-select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/use-toast';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useSession, signIn } from "next-auth/react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useCurrency, CURRENCY_SYMBOLS } from '@/lib/contexts/CurrencyContext';
import { downloadInvoicePDF } from './InvoicePDF';
import { downloadConfigurationPDF } from './ConfigurationPDF';

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandInput, CommandList, CommandGroup, CommandItem, CommandEmpty } from "@/components/ui/command";
import { Checkbox } from "@/components/ui/checkbox";

// Helper function to get currency symbol
const getCurrencySymbol = (currency?: string): string => {
  return CURRENCY_SYMBOLS[currency as keyof typeof CURRENCY_SYMBOLS] || currency || '$';
};

// Define types for our data structures
type ServerConfig = {
  id: string;
  name: string;
  description?: string;
  cpu: number;
  ram: number;
  storage: number;
  bandwidth: number | string;
  bandwidthDescription?: string;
  port?: string;
  price: number;
  isActive?: boolean;
  isFree?: boolean;
  tierDays?: number;
  storageType?: string;
  alternativeStorage?: number;
  primaryStorageSize?: number;
  defaultStorageSize?: number;
  tags?: string[];
  dataTransferNote?: string;
  storageOptions?: Array<{
    type: string;
    size: number;
    price: number;
  }>;
  locationPriceMultiplier?: number;
  locationId?: string | string[];
  locationPrice?: string | number[];
  selectedLocations?: Array<{
    id: string;
    name: string;
    price: number;
  }>;
};

type AdditionalStorageOption = {
  id: string;
  size: number;
  type: 'SSD' | 'NVMe';
  price: number;
  serverType?: string;
};

type OSVersion = {
  id: string;
  version: string;
  osId: string;
  isActive: boolean;
  price?: number;
};

type OperatingSystem = {
  id: string;
  name: string;
  description?: string;
  logo?: string;
  price: number;
  isActive?: boolean;
  versions: OSVersion[];
};

type ControlPanel = {
  id: string;
  name: string;
  description?: string;
  logo?: string;
  price: number;
  isActive?: boolean;
  versions?: {
    id: string;
    version: string;
    price: number;
    isActive?: boolean;
  }[];
};

type Application = {
  id: string;
  name: string;
  description?: string;
  category: string;
  logo?: string;
  price: number;
  isActive?: boolean;
};

type BillingCycle = {
  id: string;
  name: string;
  multiplier: number;
  discount: number;
};

// Default billing cycles as fallback when API is not available
const defaultBillingCycles: BillingCycle[] = [
  { id: 'monthly', name: 'Monthly', multiplier: 1, discount: 0 },
  { id: 'quarterly', name: 'Quarterly', multiplier: 3, discount: 10 },
  { id: 'half-yearly', name: 'Half-Yearly', multiplier: 6, discount: 15 },
  { id: 'yearly', name: 'Yearly', multiplier: 12, discount: 20 },
];

type DedicatedServerConfig = {
  id: string;
  name: string;
  description?: string;
  cpu: number;
  ram: number;
  storage: number;
  bandwidth: number;
  bandwidthDescription?: string;
  price: number;
  isActive?: boolean;
  port?: string; // Added port information
  gpu?: GPUOption; // Added GPU information
  supportedGPUs?: GPUOption[]; // For GPU dropdown options
  cpuModel?: string;
  ramType?: string;
  maxRam?: number;
  maxBandwidth?: number;
  baseRam?: number;  // Base RAM included in price
  selectedRam?: RAMOption; // Currently selected RAM amount
  supportedRAM?: RAMOption[]; // Available RAM options
  baseStorage?: number; // Base storage included in price
  selectedStorage?: number; // Currently selected storage amount
  selectedStorageType?: string; // Currently selected storage type
  supportedStorage?: number[]; // Available storage options
  storageConfigs?: StorageOption[]; // Storage configurations with pricing
  StorageConfig?: StorageOption[]; // Alternative field name for storage configurations
  selectedStorageOptions?: StorageOption[]; // Multiple selected storage options
  dataTransferNote?: string;
  locationPriceMultiplier?: number; // Added price multiplier for locations
  bandwidthOptions?: {
    id: string;
    amount: number;
    customPrice?: number;
  }[];
};

type StorageServerConfig = {
  id: string;
  name: string;
  description?: string;
  cpu: number;
  ram: number;
  storage: number;
  bandwidth: number;
  bandwidthDescription?: string;
  port?: string;
  price: number;
  isActive?: boolean;
  dataTransferNote?: string;
  locationPriceMultiplier?: number; // Added price multiplier for locations
  storageType?: string; // Added storage type field
  capacityType?: string; // Added capacity type field
  storageDescription?: string; // Added storage description field
};

type AdditionalBandwidthOption = {
  id: string;
  amount: number; // in TB
  price: number;
  serverType?: string;
};

type AdditionalIPv4Option = {
  id: string;
  quantity: number;
  price: number;
  serverType?: string;
};

// Add Backup Space option type
type BackupSpaceOption = {
  id: string;
  size: number; // in GB
  price: number;
  serverType?: string;
};

// Add KVM option type
type KVMOption = {
  id: string;
  name: string;
  description?: string;
  price: number;
  serverType?: string;
};

// Note: All billing cycles are now loaded dynamically from database
// No fallback data is provided to ensure progressive loading behavior

// Note: All server location data is now fetched from the database via API
// No hardcoded fallback data is used to ensure consistency with admin panel

// All server configurations are loaded dynamically from database
// No fallback data is provided to ensure progressive loading behavior
// Per memory requirements: skeleton placeholders must remain visible when database is unavailable

// Empty configurations for progressive loading - no hardcoded fallback data
const initialDedicatedServerConfigurations: DedicatedServerConfig[] = [];
const storageServerConfigurations: StorageServerConfig[] = [];
const objectStorageConfigurations: any[] = [];
const bareMetalServerConfigurations: any[] = [];

// Additional storage options
const additionalStorageOptions: AdditionalStorageOption[] = [];

// Additional bandwidth options
const additionalBandwidthOptions: AdditionalBandwidthOption[] = [];

// GPU types
type GPUOption = 'None' | 'NVIDIA RTX 4060' | 'NVIDIA RTX 4070' | 'NVIDIA RTX 4080' | 'NVIDIA RTX 4090' | 'AMD Radeon RX 6800 XT' | 'AMD Radeon RX 7900 XTX' | 'Nvidia Tesla A2 16GB';

// GPU pricing options
const gpuPricingOptions: Record<GPUOption, number> = {
  'None': 0,
  'NVIDIA RTX 4060': 24.99,
  'NVIDIA RTX 4070': 39.99,
  'NVIDIA RTX 4080': 69.99,
  'NVIDIA RTX 4090': 119.99,
  'AMD Radeon RX 6800 XT': 34.99,
  'AMD Radeon RX 7900 XTX': 89.99,
  'Nvidia Tesla A2 16GB': 490.86
};

// RAM capacity options in GB for upgrading
type RAMOption = 32 | 64 | 128 | 256 | 512 | 768;

// Storage options
type StorageOption = {
  id: string;
  size: number;
  type: 'SSD' | 'NVMe' | 'HDD';
  price: number;
  isActive?: boolean;
  isSelected?: boolean;
};

// RAM upgrade pricing (price per GB above base configuration)
const ramPricing = {
  pricePerGB: 0.35 // $0.35 per GB for additional RAM
};

// Add this custom CSS class for the storage dropdown
const responsiveStorageDropdown = "h-8 text-xs bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 w-full min-w-[110px] max-w-full relative z-20";
const responsiveDropdownContent = "min-w-[180px] max-w-[250px] z-50";

// Define an interface for server location data from API
interface ApiServerLocation {
  id: string;
  name: string;
  city?: string;
  region?: string;
  code?: string;
  description?: string;
  pricingType?: 'free' | 'paid';
  pricingPeriod?: 'one-time' | 'monthly';
  price: number;
  priceMultiplier?: number;
  isActive?: boolean;
  isDefault?: boolean;
  serverType?: string;
  flag?: string;
}

// Update ServerLocation type to include pricingType and pricingPeriod
type ServerLocation = {
  id: string;
  name: string;
  description: string;
  city?: string;
  region?: string;
  flag?: string;
  price: number;
  priceMultiplier?: number;
  pricingType?: 'free' | 'paid';
  pricingPeriod?: 'one-time' | 'monthly';
};

// Helper function to convert country code to flag emoji
const getFlagEmoji = (countryCode: string): string => {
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
const ramPriceCalculation = (selectedRam: number, baseRam: number, config: any): number => {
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
const getDisplayLocationPrice = (location: ServerLocation, config?: ServerConfig | DedicatedServerConfig | StorageServerConfig | null): number => {
  // If no location, return 0
  if (!location) return 0;

  // FIRST: Check if this server config has location-specific pricing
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
          const customPrice = parseFloat(locationPrices[index]);
          // Return custom price even if it's 0 (explicitly set to free for this server)
          return customPrice;
        }
      }
    } catch (e) {
      console.error('Error in getDisplayLocationPrice:', e);
    }
  }

  // SECOND: Fall back to location price multiplier if specific price not found
  if (config && config.locationPriceMultiplier && location.price > 0) {
    return location.price * config.locationPriceMultiplier;
  }

  // THIRD: Return the base location price (from serverLocation table)
  return location.price || 0;
};

// Add this function before the PricingCalculator component
// Safe flag display function with fallback
const safeDisplayFlag = (location: ServerLocation | undefined | null): React.ReactNode => {
  if (!location || !location.flag) {
    return '🌐';
  }
  return location.flag;
};

// Default empty location object to prevent undefined errors
const defaultLocation: ServerLocation = {
  id: 'default',
  name: 'Default Location',
  description: 'Default location for fallback',
  price: 0,
  flag: '🌐'
};

// Draggable Current Plan component
interface DraggablePlanDisplayProps {
  serverTypeTab: string;
  selectedConfig: any;
  selectedDedicatedConfig: any;
  selectedBareMetalConfig: any;
  selectedStorageConfig: any;
  selectedObjectStorageConfig: any;
  customStorageEnabled: boolean;
  customStorageSize: number;
  selectedBillingCycle: any;
  formatPrice: (price: number) => string;
  calculateTotalPrice: () => any;
  onClose: () => void;
}

const DraggablePlanDisplay = ({
  serverTypeTab,
  selectedConfig,
  selectedDedicatedConfig,
  selectedBareMetalConfig,
  selectedStorageConfig,
  selectedObjectStorageConfig,
  customStorageEnabled,
  customStorageSize,
  selectedBillingCycle,
  formatPrice,
  calculateTotalPrice,
  onClose
}: DraggablePlanDisplayProps) => {
  const [position, setPosition] = useState({ y: 25 }); // Start at 25% from top
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<HTMLDivElement>(null);

  // Get current plan name based on server type
  const getCurrentPlanName = () => {
    switch (serverTypeTab) {
      case 'virtual':
        return selectedConfig?.name || 'Select a plan';
      case 'dedicated':
        return selectedDedicatedConfig?.name || 'Select a plan';
      case 'bare-metal':
        return selectedBareMetalConfig?.name || 'Select a plan';
      case 'storage':
        return selectedStorageConfig?.name || 'Select a plan';
      case 'object-storage':
        return customStorageEnabled
          ? `Custom Storage (${customStorageSize} GB)`
          : (selectedObjectStorageConfig?.name || 'Select a plan');
      default:
        return 'Select a plan';
    }
  };

  // Set up drag handlers with useEffect
  useEffect(() => {
    const handleDragStart = (e: MouseEvent) => {
      if (dragRef.current && dragRef.current.contains(e.target as Node)) {
        setIsDragging(true);
        e.preventDefault();
      }
    };

    const handleDragMove = (e: MouseEvent) => {
      if (isDragging) {
        const viewportHeight = window.innerHeight;
        const percentage = (e.clientY / viewportHeight) * 100;
        const boundedPercentage = Math.max(5, Math.min(90, percentage));
        setPosition({ y: boundedPercentage });
      }
    };

    const handleDragEnd = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousedown', handleDragStart);
    document.addEventListener('mousemove', handleDragMove);
    document.addEventListener('mouseup', handleDragEnd);

    return () => {
      document.removeEventListener('mousedown', handleDragStart);
      document.removeEventListener('mousemove', handleDragMove);
      document.removeEventListener('mouseup', handleDragEnd);
    };
  }, [isDragging]);

  return (
    <div
      className={`fixed right-4 z-20 select-none ${isDragging ? 'cursor-grabbing' : ''}`}
      style={{
        top: `${position.y}%`,
        transition: isDragging ? 'none' : 'top 0.2s ease-out'
      }}
    >
      <div className="hidden sm:block bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md shadow-sm dark:shadow-md overflow-hidden w-auto max-w-[10rem] sm:max-w-[11rem]">
        <div
          ref={dragRef}
          className={`px-1.5 sm:px-2 py-0.5 sm:py-1 flex items-center justify-between cursor-grab ${isDragging ? 'cursor-grabbing' : ''}`}
        >
          <div className="flex items-center">
            <Calculator className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-0.5 sm:mr-1 text-primary" />
            <span className="text-[10px] sm:text-xs font-medium">Plan</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
            aria-label="Close"
          >
            <X className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          </button>
        </div>

        <div className="px-1.5 sm:px-2 py-1 sm:py-1.5">
          <div className="text-[10px] sm:text-xs font-medium mb-0.5 sm:mb-1 truncate">
            {getCurrentPlanName()}
          </div>

          {serverTypeTab === 'virtual' && selectedConfig?.isFree ? (
            <Badge className="bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-400 text-[10px] sm:text-xs">
              Free Tier
            </Badge>
          ) : (
            <div className="flex justify-between items-center">
              <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400">
                {selectedBillingCycle.name}
              </span>
              <span className="text-sm sm:text-base font-bold px-1 sm:px-1.5 py-0.5 rounded bg-primary/10 text-[rgb(var(--container-orange))]">
                {formatPrice(calculateTotalPrice()?.totalBillingCyclePrice || 0)}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Near the top of the file, after the imports, add a styled component or CSS rule:

// At the beginning of the PricingCalculator component
const PricingCalculator = () => {
  // State for additional services
  const [additionalServices, setAdditionalServices] = useState<AdditionalService[]>([]);

  // Fetch additional services
  useEffect(() => {
    const fetchAdditionalServicesData = async () => {
      try {
        const response = await fetch('/api/pricing/additional-services?public=true');
        if (response.ok) {
          const data = await response.json();
          setAdditionalServices(data);
        }
      } catch (error) {
        console.error('Error fetching additional services:', error);
      }
    };

    fetchAdditionalServicesData();
  }, []);

  // Add this style to fix checkboxes and improve clickable area
  React.useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      .text-blue-600.dark\\:text-blue-500 {
        display: none !important;
      }
      
      /* Improved dropdown button styling */
      .storage-dropdown-button {
        width: 100%;
        min-height: 38px;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-radius: 6px;
        padding: 8px 12px;
        transition: all 0.2s ease;
        overflow: hidden;
        border: 1px solid #e2e8f0;
        background-color: white;
      }
      @media (prefers-color-scheme: dark) {
        .storage-dropdown-button {
          background-color: #1e293b;
          border-color: #475569;
        }
      }
    `;
    document.head.appendChild(style);
  }, []);

  const { toast } = useToast();

  // Ref to store the custom size change handler
  const customSizeChangeHandlerRef = useRef<((size: number) => void) | null>(null);

  // State variables
  const [isLoading, setIsLoading] = useState(true); // Start with loading state

  // Individual loading states for each server type
  const [virtualServerLoading, setVirtualServerLoading] = useState(true);
  const [dedicatedServerLoading, setDedicatedServerLoading] = useState(true);
  const [bareMetalLoading, setBareMetalLoading] = useState(true);
  const [storageServerLoading, setStorageServerLoading] = useState(true);
  const [objectStorageLoading, setObjectStorageLoading] = useState(true);

  // Loading states for individual server type locations
  const [locationLoadingStates, setLocationLoadingStates] = useState({
    virtual: false,
    dedicated: false,
    'bare-metal': false,
    storage: false,
    'object-storage': false
  });

  // Track which location types have been loaded
  const [loadedLocationTypes, setLoadedLocationTypes] = useState({
    virtual: false,
    dedicated: false,
    'bare-metal': false,
    storage: false,
    'object-storage': false
  });

  // Function to load locations for a specific server type
  const loadServerTypeLocations = async (type: 'virtual' | 'dedicated' | 'bare-metal' | 'storage' | 'object-storage') => {
    // Skip if already loaded or currently loading
    if (loadedLocationTypes[type] || locationLoadingStates[type]) {
      return;
    }

    try {
      setLocationLoadingStates(prev => ({ ...prev, [type]: true }));

      const locationsResponse = await fetch(`/api/locations/server-locations?serverType=${type}`);
      if (locationsResponse.ok) {
        const locationsData = await locationsResponse.json();
        console.log(`Loaded ${type} locations from API:`, locationsData);

        // Map API locations to include price multiplier, pricingType, and pricingPeriod
        const mappedLocations = locationsData.map((loc: ApiServerLocation) => ({
          ...loc,
          description: loc.city || loc.region || '',
          flag: loc.code ? getFlagEmoji(loc.code) : '🌐',
          priceMultiplier: loc.priceMultiplier || 1,
          pricingType: loc.pricingType || 'free',
          pricingPeriod: loc.pricingPeriod || 'one-time'
        }));

        // Update state based on server type
        switch (type) {
          case 'virtual':
            setServerLocations(mappedLocations);
            if (mappedLocations.length > 0) {
              setSelectedLocation(mappedLocations[0]);
            }
            break;
          case 'dedicated':
            setDedicatedServerLocations(mappedLocations);
            if (mappedLocations.length > 0) {
              setSelectedDedicatedLocation(mappedLocations[0]);
            }
            break;
          case 'bare-metal':
            setBareMetalServerLocations(mappedLocations);
            if (mappedLocations.length > 0) {
              setSelectedBareMetalLocation(mappedLocations[0]);
            }
            break;
          case 'storage':
            setStorageServerLocations(mappedLocations);
            if (mappedLocations.length > 0) {
              setSelectedStorageLocation(mappedLocations[0]);
            }
            break;
          case 'object-storage':
            setObjectStorageRegions(mappedLocations);
            if (mappedLocations.length > 0) {
              setSelectedObjectStorageRegion(mappedLocations[0]);
            }
            break;
        }

        // Mark this type as loaded
        setLoadedLocationTypes(prev => ({
          ...prev,
          [type]: true
        }));
      } else {
        console.error(`Failed to fetch ${type} locations from API, using default location`);
        // Use default location for this server type
        const defaultLoc = defaultLocation;
        switch (type) {
          case 'virtual':
            setServerLocations([defaultLoc]);
            setSelectedLocation(defaultLoc);
            break;
          case 'dedicated':
            setDedicatedServerLocations([defaultLoc]);
            setSelectedDedicatedLocation(defaultLoc);
            break;
          case 'bare-metal':
            setBareMetalServerLocations([defaultLoc]);
            setSelectedBareMetalLocation(defaultLoc);
            break;
          case 'storage':
            setStorageServerLocations([defaultLoc]);
            setSelectedStorageLocation(defaultLoc);
            break;
          case 'object-storage':
            setObjectStorageRegions([defaultLoc]);
            setSelectedObjectStorageRegion(defaultLoc);
            break;
        }

        setLoadedLocationTypes(prev => ({
          ...prev,
          [type]: true
        }));
      }
    } catch (error) {
      console.error(`Error fetching ${type} server locations:`, error);
      // Use default location for this server type
      const defaultLoc = defaultLocation;
      switch (type) {
        case 'virtual':
          setServerLocations([defaultLoc]);
          setSelectedLocation(defaultLoc);
          break;
        case 'dedicated':
          setDedicatedServerLocations([defaultLoc]);
          setSelectedDedicatedLocation(defaultLoc);
          break;
        case 'bare-metal':
          setBareMetalServerLocations([defaultLoc]);
          setSelectedBareMetalLocation(defaultLoc);
          break;
        case 'storage':
          setStorageServerLocations([defaultLoc]);
          setSelectedStorageLocation(defaultLoc);
          break;
        case 'object-storage':
          setObjectStorageRegions([defaultLoc]);
          setSelectedObjectStorageRegion(defaultLoc);
          break;
      }

      setLoadedLocationTypes(prev => ({
        ...prev,
        [type]: true
      }));
    } finally {
      setLocationLoadingStates(prev => ({ ...prev, [type]: false }));
    }
  };
  const [activeStep, setActiveStep] = useState('server');
  const [showCurrentPlan, setShowCurrentPlan] = useState(true);

  // Add event handler to make sure checkboxes receive clicks properly
  React.useEffect(() => {
    const handleStorageCheckboxClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // If clicked on the label/wrapper but not directly on checkbox
      if (target.closest('.storage-checkbox-wrapper') && !target.closest('input[type="checkbox"]')) {
        // Find the checkbox inside and click it
        const checkbox = target.closest('.storage-checkbox-wrapper')?.querySelector('input[type="checkbox"]');
        if (checkbox) {
          (checkbox as HTMLInputElement).click();
        }
      }
    };

    document.addEventListener('click', handleStorageCheckboxClick);
    return () => {
      document.removeEventListener('click', handleStorageCheckboxClick);
    };
  }, []);

  const { formatPrice, convertPrice, currency } = useCurrency();
  const { data: session } = useSession();
  const router = useRouter();

  // Email confirmation dialog state removed

  // Server configurations
  const [serverConfigurations, setServerConfigurations] = useState<ServerConfig[]>([]);
  const [selectedConfig, setSelectedConfig] = useState<ServerConfig | null>(null);

  // Software selections
  const [operatingSystems, setOperatingSystems] = useState<OperatingSystem[]>([]);
  const [selectedOS, setSelectedOS] = useState<OperatingSystem | null>(null);
  const [selectedOSVersion, setSelectedOSVersion] = useState<string>('');
  const [osLoading, setOsLoading] = useState(true);

  // Server location state with default values
  const [serverLocations, setServerLocations] = useState<ServerLocation[]>([defaultLocation]);
  const [dedicatedServerLocations, setDedicatedServerLocations] = useState<ServerLocation[]>([defaultLocation]);
  const [bareMetalServerLocations, setBareMetalServerLocations] = useState<ServerLocation[]>([defaultLocation]);
  const [storageServerLocations, setStorageServerLocations] = useState<ServerLocation[]>([defaultLocation]);
  const [objectStorageRegions, setObjectStorageRegions] = useState<ServerLocation[]>([defaultLocation]);

  // Selected location state with defaults to prevent null/undefined errors
  const [selectedLocation, setSelectedLocation] = useState<ServerLocation>(defaultLocation);
  const [selectedDedicatedLocation, setSelectedDedicatedLocation] = useState<ServerLocation>(defaultLocation);
  const [selectedBareMetalLocation, setSelectedBareMetalLocation] = useState<ServerLocation>(defaultLocation);
  const [selectedStorageLocation, setSelectedStorageLocation] = useState<ServerLocation>(defaultLocation);
  const [selectedObjectStorageRegion, setSelectedObjectStorageRegion] = useState<ServerLocation>(defaultLocation);

  // Additional state that was removed
  const [controlPanels, setControlPanels] = useState<ControlPanel[]>([]);
  const [selectedControlPanel, setSelectedControlPanel] = useState<ControlPanel | null>(null);
  const [selectedCPVersion, setSelectedCPVersion] = useState<string>('');
  const [cpLoading, setCpLoading] = useState(true);
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedApplications, setSelectedApplications] = useState<Application[]>([]);
  const [appsLoading, setAppsLoading] = useState(true);

  // Billing options
  const [billingCycles, setBillingCycles] = useState<BillingCycle[]>(defaultBillingCycles);
  const [selectedBillingCycle, setSelectedBillingCycle] = useState<BillingCycle>(defaultBillingCycles[0]);

  // Dedicated server options
  const [dedicatedServerEnabled, setDedicatedServerEnabled] = useState(false);
  const [dedicatedServerConfigs, setDedicatedServerConfigs] = useState<DedicatedServerConfig[]>(initialDedicatedServerConfigurations);
  const [selectedDedicatedConfig, setSelectedDedicatedConfig] = useState<DedicatedServerConfig | null>(null);

  // Storage server options
  const [storageServerEnabled, setStorageServerEnabled] = useState(false);
  const [storageServerConfigs, setStorageServerConfigs] = useState<StorageServerConfig[]>(storageServerConfigurations);
  const [selectedStorageConfig, setSelectedStorageConfig] = useState<StorageServerConfig | null>(null);

  // Bare Metal server options
  const [bareMetalServerEnabled, setBareMetalServerEnabled] = useState(false);
  const [bareMetalConfigs, setBareMetalConfigs] = useState<any[]>(bareMetalServerConfigurations);
  const [selectedBareMetalConfig, setSelectedBareMetalConfig] = useState<any>(null);
  const [selectedStorageOptions, setSelectedStorageOptions] = useState<StorageOption[]>([]);
  const [defaultStorageType, setDefaultStorageType] = useState<'SSD' | 'NVMe' | 'HDD'>('NVMe');
  const [storageOptionQuantities, setStorageOptionQuantities] = useState<Record<string, number>>({});

  // Object Storage options
  const [objectStorageEnabled, setObjectStorageEnabled] = useState(false);
  const [objectStorageConfigs, setObjectStorageConfigs] = useState(objectStorageConfigurations);
  const [selectedObjectStorageConfig, setSelectedObjectStorageConfig] = useState<any>(null);

  // Initialize storage and object storage selections
  useEffect(() => {
    // Set default storage server selection if there are configurations available
    if (storageServerConfigs.length > 0 && !selectedStorageConfig) {
      setSelectedStorageConfig(storageServerConfigs[0]);
    }

    // Set default object storage selection if there are configurations available
    if (objectStorageConfigs.length > 0 && !selectedObjectStorageConfig) {
      setSelectedObjectStorageConfig(objectStorageConfigs[0]);
    }
  }, [storageServerConfigs, objectStorageConfigs]);

  // Additional Storage options
  const [additionalStorageEnabled, setAdditionalStorageEnabled] = useState(false);
  const [selectedAdditionalStorage, setSelectedAdditionalStorage] = useState<AdditionalStorageOption | null>(null);

  const [additionalStorageOptions, setAdditionalStorageOptions] = useState<AdditionalStorageOption[]>([]);

  // Additional IPv4 options
  const [additionalIPv4Enabled, setAdditionalIPv4Enabled] = useState(false);
  const [selectedAdditionalIPv4, setSelectedAdditionalIPv4] = useState<AdditionalIPv4Option | null>(null);
  const [additionalIPv4Options, setAdditionalIPv4Options] = useState<AdditionalIPv4Option[]>([]);

  // Additional bandwidth options
  const [additionalBandwidthEnabled, setAdditionalBandwidthEnabled] = useState(false);
  const [selectedAdditionalBandwidth, setSelectedAdditionalBandwidth] = useState<AdditionalBandwidthOption | null>(null);
  const [additionalBandwidthOptions, setAdditionalBandwidthOptions] = useState<AdditionalBandwidthOption[]>([]);

  // Backup Space options
  const [backupSpaceEnabled, setBackupSpaceEnabled] = useState(false);
  const [selectedBackupSpace, setSelectedBackupSpace] = useState<BackupSpaceOption | null>(null);
  const [backupSpaceOptions, setBackupSpaceOptions] = useState<BackupSpaceOption[]>([]);

  // KVM options
  const [kvmEnabled, setKvmEnabled] = useState(false);
  const [selectedKvm, setSelectedKvm] = useState<KVMOption | null>(null);
  const [kvmOptions, setKvmOptions] = useState<KVMOption[]>([
    { id: 'kvm-standard', name: 'Standard KVM', description: 'Basic remote access', price: 4.99, serverType: 'dedicated' },
    { id: 'kvm-premium', name: 'Premium KVM', description: 'Advanced remote access with features', price: 9.99, serverType: 'bare-metal' }
  ]);

  // Custom Object Storage configuration - no default values to prevent hardcoded data display
  const [customStorageEnabled, setCustomStorageEnabled] = useState(false);
  const [customStorageSize, setCustomStorageSize] = useState(0); // No default value
  const [customStoragePrice, setCustomStoragePrice] = useState(0); // No default value

  // Server type tabs
  const [serverTypeTab, setServerTypeTab] = useState('virtual');

  // Use a ref to track loaded location types to avoid infinite loops
  const loadedLocationTypesRef = useRef(loadedLocationTypes);
  loadedLocationTypesRef.current = loadedLocationTypes;

  // Load locations when server type tab changes
  useEffect(() => {
    const currentLoadedTypes = loadedLocationTypesRef.current;
    if (serverTypeTab === 'dedicated' && !currentLoadedTypes.dedicated) {
      loadServerTypeLocations('dedicated');
    } else if (serverTypeTab === 'bare-metal' && !currentLoadedTypes['bare-metal']) {
      loadServerTypeLocations('bare-metal');
    } else if (serverTypeTab === 'storage' && !currentLoadedTypes.storage) {
      loadServerTypeLocations('storage');
    } else if (serverTypeTab === 'object-storage' && !currentLoadedTypes['object-storage']) {
      loadServerTypeLocations('object-storage');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverTypeTab]);

  // Additional services
  // Replace hardcoded services with dynamic services
  // const [dailyBackupsEnabled, setDailyBackupsEnabled] = useState(false);
  // const [ddosProtectionEnabled, setDdosProtectionEnabled] = useState(false);
  // const [managedSupportEnabled, setManagedSupportEnabled] = useState(false);
  const [enabledAdditionalServices, setEnabledAdditionalServices] = useState<Record<string, number>>({});
  const [additionalServiceVariants, setAdditionalServiceVariants] = useState<Record<string, string>>({});

  // Function to handle toggling additional services
  const handleAdditionalServiceToggle = (serviceId: string, enabled: boolean, price: number, variant?: string) => {
    if (enabled) {
      setEnabledAdditionalServices(prev => ({
        ...prev,
        [serviceId]: price
      }));
      if (variant) {
        setAdditionalServiceVariants(prev => ({
          ...prev,
          [serviceId]: variant
        }));
      }
    } else {
      setEnabledAdditionalServices(prev => {
        const newState = { ...prev };
        delete newState[serviceId];
        return newState;
      });
      setAdditionalServiceVariants(prev => {
        const newState = { ...prev };
        delete newState[serviceId];
        return newState;
      });
    }
  };

  // Fetch additional options on component mount for the default server type
  useEffect(() => {
    const fetchInitialAdditionalOptions = async () => {
      try {
        // Fetch billing cycles immediately on component mount
        try {
          const billingCycleResponse = await fetch('/api/pricing/billing-cycle?public=true');
          if (billingCycleResponse.ok) {
            const billingCycleData = await billingCycleResponse.json();
            if (Array.isArray(billingCycleData) && billingCycleData.length > 0) {
              console.log('Loaded billing cycles from API on initial load:', billingCycleData);
              // Sort by multiplier (ascending)
              const sortedBillingCycles = [...billingCycleData].sort((a, b) => a.multiplier - b.multiplier);
              setBillingCycles(sortedBillingCycles);
              // Set the default selected billing cycle to monthly (multiplier 1)
              const monthlyBilling = sortedBillingCycles.find(cycle => cycle.multiplier === 1) || sortedBillingCycles[0];
              setSelectedBillingCycle(monthlyBilling);
            }
          }
        } catch (error) {
          console.error('Error fetching billing cycles on initial load:', error);
        }

        // Fetch backup space options for the initial server type (virtual)
        const backupResponse = await fetch(`/api/pricing/backup-space?public=true&serverType=virtual`);
        if (backupResponse.ok) {
          const backupData = await backupResponse.json();
          console.log(`Loaded initial backup options:`, backupData);
          setBackupSpaceOptions(backupData);
        }

        // Fetch additional IPv4 options
        const ipv4Response = await fetch(`/api/pricing/additional-ipv4?public=true&serverType=virtual`);
        if (ipv4Response.ok) {
          const ipv4Data = await ipv4Response.json();
          setAdditionalIPv4Options(ipv4Data);
        }

        // Fetch additional storage options
        const storageResponse = await fetch(`/api/pricing/additional-storage?public=true&serverType=virtual`);
        if (storageResponse.ok) {
          const storageData = await storageResponse.json();
          setAdditionalStorageOptions(storageData);
        }

        // Fetch additional bandwidth options
        const bandwidthResponse = await fetch(`/api/pricing/additional-bandwidth?public=true&serverType=virtual`);
        if (bandwidthResponse.ok) {
          const bandwidthData = await bandwidthResponse.json();
          setAdditionalBandwidthOptions(bandwidthData);
        }

        // Fetch KVM options
        const kvmResponse = await fetch(`/api/pricing/kvm?public=true&serverType=virtual`);
        if (kvmResponse.ok) {
          const kvmData = await kvmResponse.json();
          setKvmOptions(kvmData);
        }
      } catch (error) {
        console.error('Error fetching initial additional options:', error);
      }
    };

    fetchInitialAdditionalOptions();
  }, []);

  // Free tier config removed

  // Add this to the state variables in the PricingCalculator component
  const [selectedStorageType, setSelectedStorageType] = useState<'NVMe' | 'SSD'>('NVMe');

  // Inside the component function, after the other useState declarations:
  const [serverStorageSelections, setServerStorageSelections] = useState<Record<string, { type: string, customOption: { type: string, size: number, price: number } | null }>>({});
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invoiceData, setInvoiceData] = useState<any>(null);

  // Add a new state variable to track the selected custom storage option
  const [selectedCustomStorageOption, setSelectedCustomStorageOption] = useState<{ type: string, size: number, price: number } | null>(null);

  // State to control currency warning visibility
  const [showCurrencyWarning, setShowCurrencyWarning] = useState(false);

  // State for inline checkout confirmation
  const [showInlineConfirmation, setShowInlineConfirmation] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Initialize serverStorageSelections with default values when serverConfigurations change
  useEffect(() => {
    if (serverConfigurations.length > 0) {
      const initialStorageSelections = serverConfigurations.reduce((acc, server) => {
        acc[server.id] = {
          // Default to NVMe if available, otherwise SSD
          type: server.storageType || 'NVMe',
          customOption: null
        };
        return acc;
      }, {} as Record<string, { type: string, customOption: { type: string, size: number, price: number } | null }>);

      setServerStorageSelections(prev => ({
        ...prev,
        ...initialStorageSelections
      }));
    }
  }, [serverConfigurations]);

  // Use a ref to track server storage selections to avoid infinite loops
  const serverStorageSelectionsRef = useRef(serverStorageSelections);
  serverStorageSelectionsRef.current = serverStorageSelections;

  // Initialize selectedStorageType when selectedConfig changes
  useEffect(() => {
    if (selectedConfig && selectedConfig.id) {
      const currentSelections = serverStorageSelectionsRef.current;
      // If there's a selected configuration but no corresponding storage selection yet
      if (!currentSelections[selectedConfig.id]) {
        // Create default storage selection for this configuration
        const defaultType = selectedConfig.storageType || 'NVMe';
        setServerStorageSelections(prev => ({
          ...prev,
          [selectedConfig.id]: {
            type: defaultType,
            customOption: null
          }
        }));
        // Also update the selectedStorageType to match
        setSelectedStorageType(defaultType as 'NVMe' | 'SSD');
      } else {
        // Update selectedStorageType to match the existing selection
        setSelectedStorageType(currentSelections[selectedConfig.id].type as 'NVMe' | 'SSD');
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedConfig?.id]);

  // Apply custom bandwidth prices and filter options when a dedicated server is selected
  useEffect(() => {
    if (serverTypeTab === 'dedicated' && selectedDedicatedConfig?.bandwidthOptions) {
      console.log('Checking for bandwidth options in selected dedicated server:', selectedDedicatedConfig);

      // First, get all bandwidth options from the API
      const fetchServerSpecificBandwidthOptions = async () => {
        try {
          const response = await fetch(`/api/pricing/additional-bandwidth?public=true&serverType=${serverTypeTab}`);
          if (response.ok) {
            const allBandwidthOptions = await response.json();
            console.log('All bandwidth options:', allBandwidthOptions);
            console.log('Server bandwidth options:', selectedDedicatedConfig.bandwidthOptions);

            // ONLY show bandwidth options that are in the selected dedicated server's bandwidthOptions array
            const filteredOptions = allBandwidthOptions.filter((option: AdditionalBandwidthOption) => {
              const exists = selectedDedicatedConfig.bandwidthOptions?.some(
                (serverOpt: any) => serverOpt.id === option.id || serverOpt.amount === option.amount
              );
              console.log(`Option ${option.amount}TB ${exists ? 'is' : 'is NOT'} in server's bandwidthOptions`);
              return exists;
            });

            console.log('Filtered bandwidth options:', filteredOptions);

            // Apply custom prices to filtered options
            const processedBandwidthOptions = filteredOptions.map((option: AdditionalBandwidthOption) => {
              // Look for matching option in the selected dedicated server's bandwidthOptions
              const serverOption = selectedDedicatedConfig.bandwidthOptions?.find(
                (opt: any) => opt.id === option.id || (opt.amount === option.amount)
              );

              if (serverOption && serverOption.customPrice !== undefined) {
                console.log(`Using custom price for ${option.amount}TB bandwidth: $${serverOption.customPrice}`);
                // Return option with custom price
                return {
                  ...option,
                  price: serverOption.customPrice
                };
              }

              return option;
            });

            console.log('Final bandwidth options to display:', processedBandwidthOptions);

            // Update the bandwidth options state
            setAdditionalBandwidthOptions(processedBandwidthOptions);

            // If selected bandwidth is not in filtered list anymore, reset selection
            if (selectedAdditionalBandwidth) {
              const stillExists = processedBandwidthOptions.some((opt: AdditionalBandwidthOption) => opt.id === selectedAdditionalBandwidth.id);
              if (!stillExists) {
                setSelectedAdditionalBandwidth(null);
              } else {
                // Update price if needed
                const updatedSelected = processedBandwidthOptions.find((opt: AdditionalBandwidthOption) => opt.id === selectedAdditionalBandwidth.id);
                if (updatedSelected && updatedSelected.price !== selectedAdditionalBandwidth.price) {
                  setSelectedAdditionalBandwidth(updatedSelected);
                }
              }
            }
          }
        } catch (error) {
          console.error('Error fetching bandwidth options for dedicated server:', error);
        }
      };

      fetchServerSpecificBandwidthOptions();
    }
  }, [selectedDedicatedConfig?.id, serverTypeTab, selectedAdditionalBandwidth?.id]);

  // Reset currency warning when currency changes to USD
  useEffect(() => {
    if (currency === 'USD') {
      setShowCurrencyWarning(false);
    }
  }, [currency]);

  // Ensure storage selections are properly synchronized
  // Use refs to avoid infinite loops when checking current values
  const selectedStorageTypeRef = useRef(selectedStorageType);
  selectedStorageTypeRef.current = selectedStorageType;
  const selectedCustomStorageOptionRef = useRef(selectedCustomStorageOption);
  selectedCustomStorageOptionRef.current = selectedCustomStorageOption;

  useEffect(() => {
    if (selectedConfig && serverStorageSelectionsRef.current[selectedConfig.id]) {
      const selection = serverStorageSelectionsRef.current[selectedConfig.id];
      if (selection.type !== selectedStorageTypeRef.current || selection.customOption !== selectedCustomStorageOptionRef.current) {
        setSelectedStorageType(selection.type as 'NVMe' | 'SSD');
        setSelectedCustomStorageOption(selection.customOption);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedConfig?.id]);

  // Fetch data from API with progressive loading
  useEffect(() => {
    // Fetch Virtual Servers first
    const fetchVirtualServers = async () => {
      setVirtualServerLoading(true);
      try {
        const serverConfigResponse = await fetch('/api/pricing/server-config?public=true');

        // Fallback configurations to use when API fails
        // No fallback configurations - show skeleton loading instead
        console.log('No fallback configurations - API data required');

        if (serverConfigResponse.ok) {
          let serverConfigData;
          try {
            serverConfigData = await serverConfigResponse.json();
          } catch (parseError) {
            console.error('Error parsing server configuration data:', parseError);
            // Don't use fallback - keep empty to show skeleton loading
            console.log('JSON parsing failed, showing skeleton loading');

            // Continue with rest of API calls
            fetchOtherData();
            return;
          }

          // Check if we received valid data
          console.log('[PricingCalculator] Server config data received:', serverConfigData?.length, 'items');
          if (Array.isArray(serverConfigData) && serverConfigData.length > 0) {
            // Filter out free tier configurations and sort by price (low to high)
            const paidConfigs = serverConfigData.filter(config => !config.isFree);
            console.log('[PricingCalculator] Paid configs after filter:', paidConfigs.length, 'items');
            const sortedConfigs = [...paidConfigs].sort((a, b) => a.price - b.price);
            // Set server configurations
            console.log('[PricingCalculator] Setting serverConfigurations with', sortedConfigs.length, 'items');
            setServerConfigurations(sortedConfigs);
            // Default select the first regular (non-tier) plan
            const defaultPlan = sortedConfigs.length > 0 ? sortedConfigs[0] : null;
            setSelectedConfig(defaultPlan);

            // Set default storage type for the selected plan
            if (defaultPlan && defaultPlan.id) {
              const defaultType = defaultPlan.storageType || 'NVMe';
              setSelectedStorageType(defaultType as 'NVMe' | 'SSD');
              setServerStorageSelections(prev => ({
                ...prev,
                [defaultPlan.id]: {
                  type: defaultType,
                  customOption: null
                }
              }));
            }
          } else {
            console.log('Invalid server configuration data received from API');
            // Don't use fallback - keep empty to show skeleton loading
            console.log('Invalid data received, showing skeleton loading');
          }
        } else {
          console.log('Failed to fetch server configurations');
          // Don't use fallback - keep empty to show skeleton loading
          console.log('Request failed, showing skeleton loading');
        }

      } catch (error) {
        console.error('Error fetching virtual servers:', error);
      } finally {
        console.log('[PricingCalculator] Setting virtualServerLoading to false');
        setVirtualServerLoading(false);
      }
    };

    // Note: Dedicated, Bare Metal, Storage, and Object Storage server configurations
    // are fetched inside fetchOtherData() function below.
    // The loading states are managed there.

    // Load progressively: Virtual Servers first, then other data
    const loadProgressively = async () => {
      await fetchVirtualServers();
      await fetchOtherData(); // Load OS, control panels, dedicated, bare metal, storage, object storage

      // All done
      setIsLoading(false);
    };

    loadProgressively();

    // Function to fetch OS, control panels, and applications
    async function fetchOtherData() {
      try {
        // Load only virtual server locations initially for better performance
        await loadServerTypeLocations('virtual');

        // Fetch billing cycles
        try {
          const billingCycleResponse = await fetch('/api/pricing/billing-cycle?public=true');
          if (billingCycleResponse.ok) {
            const billingCycleData = await billingCycleResponse.json();
            if (Array.isArray(billingCycleData) && billingCycleData.length > 0) {
              console.log('Loaded billing cycles from API:', billingCycleData);
              // Sort by multiplier (ascending)
              const sortedBillingCycles = [...billingCycleData].sort((a, b) => a.multiplier - b.multiplier);
              setBillingCycles(sortedBillingCycles);
              // Set the default selected billing cycle to monthly (multiplier 1)
              const monthlyBilling = sortedBillingCycles.find(cycle => cycle.multiplier === 1) || sortedBillingCycles[0];
              setSelectedBillingCycle(monthlyBilling);
            } else {
              console.log('No billing cycles found from API, using default values');
              setBillingCycles(defaultBillingCycles);
              setSelectedBillingCycle(defaultBillingCycles[0]);
            }
          } else {
            console.error('Failed to fetch billing cycles');
            setBillingCycles(defaultBillingCycles);
            setSelectedBillingCycle(defaultBillingCycles[0]);
          }
        } catch (error) {
          console.error('Error fetching billing cycles:', error);
          setBillingCycles(defaultBillingCycles);
          setSelectedBillingCycle(defaultBillingCycles[0]);
        }

        // Fetch operating systems
        setOsLoading(true);
        const osResponse = await fetch('/api/pricing/os?public=true');
        if (osResponse.ok) {
          const osData = await osResponse.json();
          setOperatingSystems(osData);
          if (osData.length > 0) {
            setSelectedOS(osData[0]);
            if (osData[0].versions && osData[0].versions.length > 0) {
              setSelectedOSVersion(osData[0].versions[0].id);
            }
          }
          setOsLoading(false);
        } else {
          console.log('Failed to fetch operating systems');
          // Fallback to static data
          setOperatingSystems([
            {
              id: '1',
              name: 'Ubuntu',
              logo: '/images/tools/ubuntu-icon.svg',
              price: 0,
              isActive: true,
              versions: [
                { id: 'v1', version: '22.04 LTS', osId: '1', isActive: true, price: 0 },
                { id: 'v2', version: '20.04 LTS', osId: '1', isActive: true, price: 0 }
              ]
            },
            {
              id: '2',
              name: 'CentOS',
              logo: '/images/tools/centos-icon.svg',
              price: 0,
              isActive: true,
              versions: [
                { id: 'v3', version: '9 Stream', osId: '2', isActive: true, price: 0 },
                { id: 'v4', version: '8 Stream', osId: '2', isActive: true, price: 0 }
              ]
            },
            {
              id: '3',
              name: 'Windows Server',
              logo: '/images/tools/windows-icon.svg',
              price: 10,
              isActive: true,
              versions: [
                { id: 'v5', version: '2022', osId: '3', isActive: true, price: 12 },
                { id: 'v6', version: '2019', osId: '3', isActive: true, price: 10 }
              ]
            }
          ]);
          if (operatingSystems.length > 0) {
            setSelectedOS(operatingSystems[0]);
            if (operatingSystems[0].versions && operatingSystems[0].versions.length > 0) {
              setSelectedOSVersion(operatingSystems[0].versions[0].id);
            }
          }
          setOsLoading(false);
        }

        // Fetch additional IPv4 options
        try {
          const ipv4Response = await fetch(`/api/pricing/additional-ipv4?public=true&serverType=${serverTypeTab}`);
          if (ipv4Response.ok) {
            const ipv4Data = await ipv4Response.json();
            if (Array.isArray(ipv4Data) && ipv4Data.length > 0) {
              console.log('Loaded additional IPv4 options from API:', ipv4Data);
              setAdditionalIPv4Options(ipv4Data);
              setSelectedAdditionalIPv4(null); // Reset selection
            } else {
              console.log('No additional IPv4 data found');
              // Empty array when no data from API
              setAdditionalIPv4Options([]);
            }
          } else {
            console.log('Failed to fetch additional IPv4 options');
            // Empty array on fetch failure
            setAdditionalIPv4Options([]);
          }
        } catch (error) {
          console.error('Error fetching additional IPv4 options:', error);
          // Empty array on error
          setAdditionalIPv4Options([]);
        }

        // Fetch additional storage options
        try {
          const storageOptionsResponse = await fetch(`/api/pricing/additional-storage?public=true&serverType=${serverTypeTab}`);
          if (storageOptionsResponse.ok) {
            const storageOptionsData = await storageOptionsResponse.json();
            if (Array.isArray(storageOptionsData) && storageOptionsData.length > 0) {
              console.log('Loaded additional storage options from API:', storageOptionsData);
              setAdditionalStorageOptions(storageOptionsData);
              setSelectedAdditionalStorage(null); // Reset selection
            } else {
              console.log('No additional storage options found');
              // Empty array when no data from API
              setAdditionalStorageOptions([]);
            }
          } else {
            console.log('Failed to fetch additional storage options');
            // Empty array on fetch failure
            setAdditionalStorageOptions([]);
          }
        } catch (error) {
          console.error('Error fetching additional storage options:', error);
          // Empty array on error
          setAdditionalStorageOptions([]);
        }

        // Fetch additional bandwidth options
        try {
          const bandwidthOptionsResponse = await fetch(`/api/pricing/additional-bandwidth?public=true&serverType=${serverTypeTab}`);
          if (bandwidthOptionsResponse.ok) {
            const bandwidthOptionsData = await bandwidthOptionsResponse.json();
            if (Array.isArray(bandwidthOptionsData) && bandwidthOptionsData.length > 0) {
              console.log('Loaded additional bandwidth options from API:', bandwidthOptionsData);
              setAdditionalBandwidthOptions(bandwidthOptionsData);
              setSelectedAdditionalBandwidth(null); // Reset selection
            } else {
              console.log('No additional bandwidth options found');
              // Empty array when no data from API
              setAdditionalBandwidthOptions([]);
            }
          } else {
            console.log('Failed to fetch additional bandwidth options');
            // Empty array on fetch failure
            setAdditionalBandwidthOptions([]);
          }
        } catch (error) {
          console.error('Error fetching additional bandwidth options:', error);
          // Empty array on error
          setAdditionalBandwidthOptions([]);
        }

        // Fetch dedicated server configurations with cache busting
        setDedicatedServerLoading(true);
        try {
          const timestamp = new Date().getTime();
          const dedicatedResponse = await fetch(`/api/pricing/dedicated-server?public=true&_cache=${timestamp}`);
          if (dedicatedResponse.ok) {
            const dedicatedData = await dedicatedResponse.json();
            if (Array.isArray(dedicatedData) && dedicatedData.length > 0) {
              console.log('Loaded dedicated server data from API:', dedicatedData);
              // Process the servers to ensure storage configurations are properly handled
              const processedServers = dedicatedData.map((server: any) => {
                const normalizedServer = { ...server };

                // Make sure storageConfigs is always available in a consistent property
                if (server.storageConfigs && Array.isArray(server.storageConfigs)) {
                  normalizedServer.storageConfigs = server.storageConfigs;
                  console.log(`Server ${server.name} has ${server.storageConfigs.length} storage configurations`);
                  // Log each storage configuration for debugging
                  server.storageConfigs.forEach((config: any, index: number) => {
                    console.log(`  Storage option ${index + 1}: ${config.size} GB ${config.type} ($${config.price})`);
                  });
                } else if (server.StorageConfig && Array.isArray(server.StorageConfig)) {
                  normalizedServer.storageConfigs = server.StorageConfig;
                  console.log(`Server ${server.name} has ${server.StorageConfig.length} storage configurations (from StorageConfig)`);
                  // Log each storage configuration for debugging
                  server.StorageConfig.forEach((config: any, index: number) => {
                    console.log(`  Storage option ${index + 1}: ${config.size} GB ${config.type} ($${config.price})`);
                  });
                } else {
                  console.log(`No storage configurations found for server ${server.name}, will use fallback options`);
                }

                return normalizedServer;
              });

              // Sort dedicated servers by price (low to high)
              const sortedDedicatedData = [...processedServers].sort((a, b) => a.price - b.price);
              setDedicatedServerConfigs(sortedDedicatedData);
              setSelectedDedicatedConfig(sortedDedicatedData[0]);
            } else {
              console.log('No dedicated server data found - showing skeleton loading instead of fallback');
              // Don't use any fallback - keep empty to show skeleton loading
              setDedicatedServerConfigs([]);
              setSelectedDedicatedConfig(null);
            }
          } else {
            console.log('Failed to fetch dedicated servers - showing skeleton loading instead of fallback');
            // Don't use any fallback - keep empty to show skeleton loading
            setDedicatedServerConfigs([]);
            setSelectedDedicatedConfig(null);
          }
        } catch (error) {
          console.error('Error fetching dedicated server data:', error);
          // Don't use any fallback - keep empty to show skeleton loading
          setDedicatedServerConfigs([]);
          setSelectedDedicatedConfig(null);
        } finally {
          setDedicatedServerLoading(false);
        }

        // Fetch dedicated server locations
        await loadServerTypeLocations('dedicated');

        // Fetch bare metal server configurations with cache busting
        setBareMetalLoading(true);
        try {
          const timestamp = new Date().getTime();
          const bareMetalResponse = await fetch(`/api/pricing/bare-metal-server?public=true&_cache=${timestamp}`);
          if (bareMetalResponse.ok) {
            const bareMetalData = await bareMetalResponse.json();
            if (Array.isArray(bareMetalData) && bareMetalData.length > 0) {
              console.log('Loaded bare metal server data from API:', bareMetalData);

              // Process the servers to include both GPU and RAM configurations properly
              const processedServers = bareMetalData.map((server: any) => {
                // Create a normalized server object
                const normalizedServer = { ...server };

                // Handle different GPU config field names
                if (server.GpuConfig && !server.gpuConfigs) {
                  normalizedServer.gpuConfigs = server.GpuConfig;
                } else if (server.gpuConfigs && !server.GpuConfig) {
                  normalizedServer.GpuConfig = server.gpuConfigs;
                } else if (!server.gpuConfigs && !server.GpuConfig) {
                  normalizedServer.gpuConfigs = [];
                }

                // Add gpu field for backward compatibility
                normalizedServer.gpu = server.selectedGpu || server.gpu || 'None';

                // Add supportedGPUs for dropdown options if not present
                if (!normalizedServer.supportedGPUs) {
                  // Extract GPU names from gpuConfigs if available
                  if (normalizedServer.gpuConfigs && normalizedServer.gpuConfigs.length > 0) {
                    normalizedServer.supportedGPUs = ['None', ...normalizedServer.gpuConfigs.map((g: any) => g.name)];
                  } else {
                    // Fallback to default list
                    normalizedServer.supportedGPUs = [
                      'None',
                      'NVIDIA RTX 4060',
                      'NVIDIA RTX 4070',
                      'NVIDIA RTX 4080',
                      'NVIDIA RTX 4090',
                      'AMD Radeon RX 6800 XT',
                      'AMD Radeon RX 7900 XTX'
                    ];
                  }
                }

                // Handle RAM configurations - IMPROVED
                if (server.ramConfigs && Array.isArray(server.ramConfigs)) {
                  console.log(`Server ${server.name} has ramConfigs:`, server.ramConfigs);
                  // Extract sizes from ramConfigs
                  const ramSizes = server.ramConfigs.map((ram: any) => ram.size);

                  // Make sure the base RAM is included in supportedRAM options
                  if (server.ram && !ramSizes.includes(server.ram)) {
                    ramSizes.unshift(server.ram);
                  }

                  normalizedServer.supportedRAM = ramSizes;
                  // Store the RAM configurations for pricing
                  normalizedServer.ramConfigs = server.ramConfigs;
                } else if (server.RamConfig && Array.isArray(server.RamConfig)) {
                  console.log(`Server ${server.name} has RamConfig:`, server.RamConfig);
                  // Extract sizes from RamConfig
                  const ramSizes = server.RamConfig.map((ram: any) => ram.size);

                  // Make sure the base RAM is included in supportedRAM options
                  if (server.ram && !ramSizes.includes(server.ram)) {
                    ramSizes.unshift(server.ram);
                  }

                  normalizedServer.supportedRAM = ramSizes;
                  // Store the RAM configurations for pricing
                  normalizedServer.ramConfigs = server.RamConfig;
                }

                // Handle Storage configurations
                if (server.storageConfigs && Array.isArray(server.storageConfigs)) {
                  console.log(`Server ${server.name} has storageConfigs:`, server.storageConfigs);
                  // Extract sizes from storageConfigs
                  const storageSizes = server.storageConfigs.map((storage: any) => storage.size);

                  // Make sure the base storage is included in supportedStorage options
                  if (server.storage && !storageSizes.includes(server.storage)) {
                    storageSizes.unshift(server.storage);
                  }

                  normalizedServer.supportedStorage = storageSizes;
                  // Store the storage configurations for pricing
                  normalizedServer.storageConfigs = server.storageConfigs;
                } else if (server.StorageConfig && Array.isArray(server.StorageConfig)) {
                  console.log(`Server ${server.name} has StorageConfig:`, server.StorageConfig);
                  // Extract sizes from StorageConfig
                  const storageSizes = server.StorageConfig.map((storage: any) => storage.size);

                  // Make sure the base storage is included in supportedStorage options
                  if (server.storage && !storageSizes.includes(server.storage)) {
                    storageSizes.unshift(server.storage);
                  }

                  normalizedServer.supportedStorage = storageSizes;
                  // Store the storage configurations for pricing
                  normalizedServer.storageConfigs = server.StorageConfig;
                }

                // Set baseRam if it doesn't exist
                if (!normalizedServer.baseRam && normalizedServer.ram) {
                  normalizedServer.baseRam = normalizedServer.ram;
                }

                return normalizedServer;
              });

              // Add storage options to bare metal servers if not present
              const bareMetalServersWithStorage = processedServers.map((server: any) => {
                // If the server already has storage configs, don't modify it
                if (server.storageConfigs || server.StorageConfig) {
                  return server;
                }

                // Add default storage configurations based on the server's base storage
                const baseStorage = server.storage || 1000;
                const defaultStorageType = 'NVMe';

                // Create default storage options (2x, 3x, 4x the base storage)
                const storageConfigs = [
                  { id: `storage-${server.id}-1`, size: baseStorage * 2, type: 'NVMe', price: baseStorage * 0.05 },
                  { id: `storage-${server.id}-2`, size: baseStorage * 3, type: 'NVMe', price: baseStorage * 0.08 },
                  { id: `storage-${server.id}-3`, size: baseStorage * 4, type: 'NVMe', price: baseStorage * 0.12 },
                  { id: `storage-${server.id}-4`, size: baseStorage * 2, type: 'SSD', price: baseStorage * 0.04 },
                  { id: `storage-${server.id}-5`, size: baseStorage * 3, type: 'SSD', price: baseStorage * 0.07 },
                  { id: `storage-${server.id}-6`, size: baseStorage * 4, type: 'SSD', price: baseStorage * 0.10 }
                ];

                return {
                  ...server,
                  storageConfigs,
                  baseStorage: baseStorage,
                  supportedStorage: [baseStorage, baseStorage * 2, baseStorage * 3, baseStorage * 4]
                };
              });

              // Sort bare metal servers by price (low to high)
              const sortedBareMetalServers = [...bareMetalServersWithStorage].sort((a, b) => a.price - b.price);

              console.log('Bare metal servers with storage:', sortedBareMetalServers);

              setBareMetalConfigs(sortedBareMetalServers);
              setSelectedBareMetalConfig(sortedBareMetalServers[0]);
            } else {
              console.log('No bare metal server data found - showing skeleton loading instead of fallback');
              // Don't use any fallback - keep empty to show skeleton loading
              setBareMetalConfigs([]);
              setSelectedBareMetalConfig(null);
            }
          } else {
            console.log('Failed to fetch bare metal servers');
            // Use fallback data with storage configs
            const fallbacksWithStorage = bareMetalServerConfigurations.map((server: any) => {
              // If the server already has storage configs, don't modify it
              if (server.storageConfigs || server.StorageConfig) {
                return server;
              }

              // Add default storage configurations based on the server's base storage
              const baseStorage = server.storage || 1000;

              // Create default storage options
              const storageConfigs = [
                { id: `storage-${server.id}-1`, size: baseStorage * 2, type: 'NVMe', price: baseStorage * 0.05 },
                { id: `storage-${server.id}-2`, size: baseStorage * 3, type: 'NVMe', price: baseStorage * 0.08 },
                { id: `storage-${server.id}-3`, size: baseStorage * 4, type: 'NVMe', price: baseStorage * 0.12 },
                { id: `storage-${server.id}-4`, size: baseStorage * 2, type: 'SSD', price: baseStorage * 0.04 },
                { id: `storage-${server.id}-5`, size: baseStorage * 3, type: 'SSD', price: baseStorage * 0.07 },
                { id: `storage-${server.id}-6`, size: baseStorage * 4, type: 'SSD', price: baseStorage * 0.10 }
              ];

              return {
                ...server,
                storageConfigs,
                baseStorage: baseStorage,
                supportedStorage: [baseStorage, baseStorage * 2, baseStorage * 3, baseStorage * 4]
              };
            });

            const sortedBareMetalFallbacks = [...fallbacksWithStorage].sort((a, b) => a.price - b.price);
            setBareMetalConfigs(sortedBareMetalFallbacks);
            if (sortedBareMetalFallbacks.length > 0) {
              setSelectedBareMetalConfig(sortedBareMetalFallbacks[0]);
            }
          }
        } catch (error) {
          console.error('Error fetching bare metal server data:', error);
          // Use fallback data with storage configs
          const fallbacksWithStorage = bareMetalServerConfigurations.map((server: any) => {
            // If the server already has storage configs, don't modify it
            if (server.storageConfigs || server.StorageConfig) {
              return server;
            }

            // Add default storage configurations based on the server's base storage
            const baseStorage = server.storage || 1000;

            // Create default storage options
            const storageConfigs = [
              { id: `storage-${server.id}-1`, size: baseStorage * 2, type: 'NVMe', price: baseStorage * 0.05 },
              { id: `storage-${server.id}-2`, size: baseStorage * 3, type: 'NVMe', price: baseStorage * 0.08 },
              { id: `storage-${server.id}-3`, size: baseStorage * 4, type: 'NVMe', price: baseStorage * 0.12 },
              { id: `storage-${server.id}-4`, size: baseStorage * 2, type: 'SSD', price: baseStorage * 0.04 },
              { id: `storage-${server.id}-5`, size: baseStorage * 3, type: 'SSD', price: baseStorage * 0.07 },
              { id: `storage-${server.id}-6`, size: baseStorage * 4, type: 'SSD', price: baseStorage * 0.10 }
            ];

            return {
              ...server,
              storageConfigs,
              baseStorage: baseStorage,
              supportedStorage: [baseStorage, baseStorage * 2, baseStorage * 3, baseStorage * 4]
            };
          });

          const sortedBareMetalFallbacks = [...fallbacksWithStorage].sort((a, b) => a.price - b.price);
          setBareMetalConfigs(sortedBareMetalFallbacks);
          if (sortedBareMetalFallbacks.length > 0) {
            setSelectedBareMetalConfig(sortedBareMetalFallbacks[0]);
          }
        } finally {
          setBareMetalLoading(false);
        }

        // Fetch bare metal server locations
        await loadServerTypeLocations('bare-metal');

        // Fetch storage server configurations
        setStorageServerLoading(true);
        try {
          const storageResponse = await fetch('/api/pricing/storage-server?public=true');
          if (storageResponse.ok) {
            const storageData = await storageResponse.json();
            if (Array.isArray(storageData) && storageData.length > 0) {
              console.log('Loaded storage server data from API:', storageData);
              // Sort storage servers by price (low to high)
              const sortedStorageData = [...storageData].sort((a, b) => a.price - b.price);
              setStorageServerConfigs(sortedStorageData);
              setSelectedStorageConfig(sortedStorageData[0]);
            } else {
              console.log('No storage server data found, using fallback');
              // If no data from API, use the fallback data
              const sortedStorageFallbacks = [...storageServerConfigurations].sort((a, b) => a.price - b.price);
              setStorageServerConfigs(sortedStorageFallbacks);
              if (sortedStorageFallbacks.length > 0) {
                setSelectedStorageConfig(sortedStorageFallbacks[0]);
              }
            }
          } else {
            console.log('Failed to fetch storage servers');
            // Use fallback data
            const sortedStorageFallbacks = [...storageServerConfigurations].sort((a, b) => a.price - b.price);
            setStorageServerConfigs(sortedStorageFallbacks);
            if (sortedStorageFallbacks.length > 0) {
              setSelectedStorageConfig(sortedStorageFallbacks[0]);
            }
          }
        } catch (error) {
          console.error('Error fetching storage server data:', error);
          // Use fallback data
          const sortedStorageFallbacks = [...storageServerConfigurations].sort((a, b) => a.price - b.price);
          setStorageServerConfigs(sortedStorageFallbacks);
          if (sortedStorageFallbacks.length > 0) {
            setSelectedStorageConfig(sortedStorageFallbacks[0]);
          }
        } finally {
          setStorageServerLoading(false);
        }

        // Fetch storage server locations
        await loadServerTypeLocations('storage');

        // Fetch control panels
        setCpLoading(true);
        const cpResponse = await fetch('/api/pricing/control-panel?public=true');
        if (cpResponse.ok) {
          const cpData = await cpResponse.json();
          setControlPanels(cpData);
          // Don't auto-select any control panel by default
          setSelectedControlPanel(null);
          setCpLoading(false);
        } else {
          console.log('Failed to fetch control panels');
          // Fallback to static data
          setControlPanels([
            { id: 'cp1', name: 'None', description: 'No control panel', price: 0, isActive: true },
            {
              id: 'cp2',
              name: 'cPanel',
              description: 'Web hosting control panel',
              logo: '/images/cpanel.svg',
              price: 15,
              isActive: true,
              versions: [
                { id: 'cpv1', version: 'Standard', price: 15, isActive: true },
                { id: 'cpv2', version: 'Premium', price: 20, isActive: true }
              ]
            },
            {
              id: 'cp3',
              name: 'Plesk',
              description: 'Website & server management',
              logo: '/images/plesk.svg',
              price: 12,
              isActive: true,
              versions: [
                { id: 'cpv3', version: 'Web Admin', price: 12, isActive: true },
                { id: 'cpv4', version: 'Web Pro', price: 18, isActive: true }
              ]
            }
          ]);
          // Don't auto-select any control panel by default
          setSelectedControlPanel(null);
          setCpLoading(false);
        }

        // Fetch applications
        setAppsLoading(true);
        const appResponse = await fetch('/api/pricing/application?public=true');
        if (appResponse.ok) {
          const appData = await appResponse.json();
          setApplications(appData);
          setAppsLoading(false);
        } else {
          console.log('Failed to fetch applications');
          // Fallback to static data
          setApplications([
            { id: 'app1', name: 'WordPress', category: 'CMS', description: 'Popular content management system', logo: '/images/wordpress.svg', price: 0, isActive: true },
            { id: 'app2', name: 'MySQL', category: 'Database', description: 'Open-source relational database', logo: '/images/mysql.svg', price: 0, isActive: true },
            { id: 'app3', name: 'Node.js', category: 'Development', description: 'JavaScript runtime environment', logo: '/images/nodejs.svg', price: 0, isActive: true },
            { id: 'app4', name: 'Docker', category: 'Container', description: 'Containerization platform', logo: '/images/docker.svg', price: 5, isActive: true }
          ]);
          setAppsLoading(false);
        }

        // Fetch object storage plans
        setObjectStorageLoading(true);
        try {
          const timestamp = new Date().getTime();
          const objectStorageResponse = await fetch(`/api/pricing/object-storage?public=true&_cache=${timestamp}`);
          if (objectStorageResponse.ok) {
            const objectStorageData = await objectStorageResponse.json();
            if (Array.isArray(objectStorageData) && objectStorageData.length > 0) {
              console.log('Loaded object storage plans from API:', objectStorageData);

              // Map API data to the format expected by the UI
              const mappedObjectStoragePlans = objectStorageData.map((plan: any) => ({
                id: plan.id,
                name: `${plan.storageGB < 1000 ? plan.storageGB : (plan.storageGB / 1000)} ${plan.storageGB < 1000 ? 'GB' : 'TB'} Object Storage`,
                region: 'Europe',
                storage: plan.storageGB,
                price: plan.price,
                isActive: plan.isActive
              }));

              // Sort by storage size
              const sortedPlans = mappedObjectStoragePlans.sort((a: any, b: any) => a.storage - b.storage);
              setObjectStorageConfigs(sortedPlans);

              // Set the default selected plan
              if (sortedPlans.length > 0) {
                setSelectedObjectStorageConfig(sortedPlans[0]);
              }
            } else {
              console.log('No object storage plans found, showing empty state for progressive loading');
              // No fallback data - show empty state for progressive loading
              setObjectStorageConfigs([]);
            }
          } else {
            console.log('Failed to fetch object storage plans, showing empty state for progressive loading');
            // No fallback data - show empty state for progressive loading
            setObjectStorageConfigs([]);
          }
        } catch (error) {
          console.error('Error fetching object storage plans:', error);
          // No fallback data - show empty state for progressive loading
          setObjectStorageConfigs([]);
        } finally {
          setObjectStorageLoading(false);
        }

        // Fetch object storage locations
        await loadServerTypeLocations('object-storage');

        // Fetch custom storage sizes
        try {
          const customStorageResponse = await fetch('/api/pricing/custom-storage-sizes?public=true');
          if (customStorageResponse.ok) {
            const customStorageSizesData = await customStorageResponse.json();
            if (Array.isArray(customStorageSizesData) && customStorageSizesData.length > 0) {
              console.log('Loaded custom storage sizes from API:', customStorageSizesData);

              // Update custom storage slider range based on available sizes
              const minSize = Math.min(...customStorageSizesData.map((item: any) => item.sizeGB));
              const maxSize = Math.max(...customStorageSizesData.map((item: any) => item.sizeGB));

              // Set the initial custom storage size to the first/smallest available size
              if (customStorageSizesData.length > 0) {
                const smallestSizeOption = customStorageSizesData.reduce((prev: any, curr: any) =>
                  prev.sizeGB < curr.sizeGB ? prev : curr
                );

                setCustomStorageSize(smallestSizeOption.sizeGB);
                setCustomStoragePrice(smallestSizeOption.price);
              }

              // Function to get price for a specific size
              const getPriceForSize = (size: number) => {
                const sizeOption = customStorageSizesData.find((item: any) => item.sizeGB === size);
                return sizeOption ? sizeOption.price : null;
              };

              // Create a custom handler for size changes instead of overriding the state setter
              const handleCustomSizeChange = (size: number) => {
                // Update the size state
                setCustomStorageSize(size);

                // Update the price based on the size
                const price = getPriceForSize(size);
                if (price !== null) {
                  setCustomStoragePrice(price);
                } else {
                  // Interpolate price if exact size not found
                  const lowerOption = customStorageSizesData
                    .filter((item: any) => item.sizeGB < size)
                    .reduce((prev: any, curr: any) =>
                      !prev || curr.sizeGB > prev.sizeGB ? curr : prev
                      , null);

                  const higherOption = customStorageSizesData
                    .filter((item: any) => item.sizeGB > size)
                    .reduce((prev: any, curr: any) =>
                      !prev || curr.sizeGB < prev.sizeGB ? curr : prev
                      , null);

                  if (lowerOption && higherOption) {
                    // Linear interpolation between nearest points
                    const ratio = (size - lowerOption.sizeGB) / (higherOption.sizeGB - lowerOption.sizeGB);
                    const interpolatedPrice = lowerOption.price + ratio * (higherOption.price - lowerOption.price);
                    setCustomStoragePrice(parseFloat(interpolatedPrice.toFixed(2)));
                  } else if (lowerOption) {
                    setCustomStoragePrice(lowerOption.price);
                  } else if (higherOption) {
                    setCustomStoragePrice(higherOption.price);
                  }
                }
              };

              // Store the handler in a ref for use in the UI
              customSizeChangeHandlerRef.current = handleCustomSizeChange;
            }
          } else {
            console.log('Failed to fetch custom storage sizes');
          }
        } catch (error) {
          console.error('Error fetching custom storage sizes:', error);
        }
      } catch (error) {
        console.error('Error fetching additional data:', error);
        // Apply fallbacks for all other data
        setOperatingSystems([
          { id: '1', name: 'Ubuntu', logo: '/images/tools/ubuntu-icon.svg', price: 0, isActive: true, versions: [{ id: 'v1', version: '22.04 LTS', osId: '1', isActive: true, price: 0 }] }
        ]);
        setControlPanels([
          { id: 'cp1', name: 'None', description: 'No control panel', price: 0, isActive: true, versions: [] }
        ]);
        setApplications([
          { id: 'app1', name: 'WordPress', category: 'CMS', price: 0, isActive: true }
        ]);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Function to calculate individual line prices for PDF breakdown
  const calculateLineItemPrices = () => {
    const lineItems: Array<{ name: string, price: number }> = [];

    // Base server price
    let baseServerPrice = 0;
    switch (serverTypeTab) {
      case 'virtual':
        if (selectedConfig) {
          baseServerPrice = selectedConfig.price;
          lineItems.push({ name: `${selectedConfig.name} (Virtual Server)`, price: baseServerPrice });
        }
        break;
      case 'dedicated':
        if (selectedDedicatedConfig) {
          baseServerPrice = selectedDedicatedConfig.price;
          lineItems.push({ name: `${selectedDedicatedConfig.name} (Dedicated Server)`, price: baseServerPrice });
        }
        break;
      case 'bare-metal':
        if (selectedBareMetalConfig) {
          baseServerPrice = selectedBareMetalConfig.price;
          lineItems.push({ name: `${selectedBareMetalConfig.name} (Bare Metal Server)`, price: baseServerPrice });
        }
        break;
      case 'storage':
        if (selectedStorageConfig) {
          baseServerPrice = selectedStorageConfig.price;
          lineItems.push({ name: `${selectedStorageConfig.name} (Storage Server)`, price: baseServerPrice });
        }
        break;
      case 'object-storage':
        if (customStorageEnabled && customStorageSize > 0) {
          baseServerPrice = customStoragePrice;
          lineItems.push({ name: `Custom Object Storage (${customStorageSize} GB)`, price: baseServerPrice });
        } else if (selectedObjectStorageConfig) {
          baseServerPrice = selectedObjectStorageConfig.price;
          lineItems.push({ name: `${selectedObjectStorageConfig.name} (Object Storage)`, price: baseServerPrice });
        }
        break;
    }

    // Location pricing
    if (serverTypeTab === 'virtual' && selectedLocation && selectedLocation.price > 0) {
      lineItems.push({ name: `Location: ${selectedLocation.name}`, price: selectedLocation.price });
    } else if (serverTypeTab === 'dedicated' && selectedDedicatedLocation && selectedDedicatedLocation.price > 0) {
      lineItems.push({ name: `Location: ${selectedDedicatedLocation.name}`, price: selectedDedicatedLocation.price });
    } else if (serverTypeTab === 'bare-metal' && selectedBareMetalLocation && selectedBareMetalLocation.price > 0) {
      lineItems.push({ name: `Location: ${selectedBareMetalLocation.name}`, price: selectedBareMetalLocation.price });
    } else if (serverTypeTab === 'storage' && selectedStorageLocation && selectedStorageLocation.price > 0) {
      lineItems.push({ name: `Location: ${selectedStorageLocation.name}`, price: selectedStorageLocation.price });
    } else if (serverTypeTab === 'object-storage' && selectedObjectStorageRegion && selectedObjectStorageRegion.price > 0) {
      lineItems.push({ name: `Region: ${selectedObjectStorageRegion.name}`, price: selectedObjectStorageRegion.price });
    }

    // Software & Add-ons (except for object-storage)
    if (serverTypeTab !== 'object-storage') {
      if (selectedOS && selectedOS.price > 0) {
        lineItems.push({ name: `OS: ${selectedOS.name}`, price: selectedOS.price });
      }

      if (selectedControlPanel) {
        lineItems.push({ name: `Control Panel: ${selectedControlPanel.name}`, price: selectedControlPanel.price });
      }

      selectedApplications.forEach(app => {
        if (app.price > 0) {
          lineItems.push({ name: `Application: ${app.name}`, price: app.price });
        }
      });
    }

    // Additional Configurations
    if (additionalStorageEnabled && selectedAdditionalStorage) {
      lineItems.push({ name: `Additional Storage: ${selectedAdditionalStorage.size >= 1000 ? `${(selectedAdditionalStorage.size / 1000).toFixed(1)} TB` : `${selectedAdditionalStorage.size} GB`} ${selectedAdditionalStorage.type}`, price: selectedAdditionalStorage.price });
    }

    if (additionalIPv4Enabled && selectedAdditionalIPv4) {
      lineItems.push({ name: `Additional IPv4: ${selectedAdditionalIPv4.quantity} Address${selectedAdditionalIPv4.quantity > 1 ? 'es' : ''}`, price: selectedAdditionalIPv4.price });
    }

    if (additionalBandwidthEnabled && selectedAdditionalBandwidth && serverTypeTab !== 'virtual' && serverTypeTab !== 'storage') {
      lineItems.push({ name: `Additional Bandwidth: ${selectedAdditionalBandwidth.amount} TB`, price: selectedAdditionalBandwidth.price });
    }

    if (backupSpaceEnabled && selectedBackupSpace) {
      lineItems.push({ name: `Backup Space: ${selectedBackupSpace.size} GB`, price: selectedBackupSpace.price });
    }

    if (kvmEnabled && selectedKvm) {
      lineItems.push({ name: `KVM Access`, price: selectedKvm.price });
    }

    // Additional enabled services
    Object.entries(enabledAdditionalServices).forEach(([serviceName, price]) => {
      lineItems.push({ name: serviceName.charAt(0).toUpperCase() + serviceName.slice(1), price: price });
    });

    return lineItems;
  };

  // Calculate total price
  const calculateTotalPrice = () => {
    let basePrice = 0;

    // Calculate price based on selected server type
    switch (serverTypeTab) {
      case 'virtual':
        if (!selectedConfig) {
          return {
            baseMonthlyPrice: 0,
            discountedMonthlyPrice: 0,
            totalBillingCyclePrice: 0
          };
        }

        // Free tier check removed

        basePrice = selectedConfig.price;

        // Add custom storage option price if selected
        if (selectedCustomStorageOption) {
          basePrice += selectedCustomStorageOption.price;
        }

        // Add location price
        if (selectedLocation) {
          try {
            let locationPriceApplied = false;

            // First check if there are locations stored as JSON arrays in the server config
            if (selectedConfig && selectedConfig.locationId && selectedConfig.locationPrice) {
              let locationIds = [];
              let locationPrices = [];

              // Parse location IDs and prices from JSON strings if needed
              try {
                locationIds = typeof selectedConfig.locationId === 'string'
                  ? JSON.parse(selectedConfig.locationId)
                  : selectedConfig.locationId;

                locationPrices = typeof selectedConfig.locationPrice === 'string'
                  ? JSON.parse(selectedConfig.locationPrice)
                  : selectedConfig.locationPrice;
              } catch (e) {
                console.error('Error parsing location data:', e);
              }

              // Find if the selected location has a specific price in the config
              if (Array.isArray(locationIds) && Array.isArray(locationPrices)) {
                const index = locationIds.findIndex((id: string) => id === selectedLocation.id);
                if (index !== -1 && locationPrices[index] !== undefined) {
                  // Use the specific price for this location
                  basePrice += parseFloat(locationPrices[index]);
                  console.log(`Using location-specific price for ${selectedLocation.name}: ${locationPrices[index]}`);
                  locationPriceApplied = true;
                }
              }
            }

            // Only apply legacy pricing if specific price wasn't found and applied
            if (!locationPriceApplied) {
              // Fall back to legacy location price multiplier if specific prices not found
              if (selectedConfig && selectedConfig.locationPriceMultiplier) {
                // Use the multiplier from the server configuration
                const multiplier = selectedConfig.locationPriceMultiplier;
                const locationPrice = parseFloat((selectedLocation.price * multiplier).toFixed(2));
                basePrice += locationPrice;
              } else {
                // Fallback to base location price if no multiplier defined
                basePrice += selectedLocation.price;
              }
            }
          } catch (e) {
            console.error('Error calculating location price:', e);
            // Fallback to base price
            basePrice += selectedLocation.price;
          }
        }
        break;

      case 'dedicated':
        if (!selectedDedicatedConfig) {
          return {
            baseMonthlyPrice: 0,
            discountedMonthlyPrice: 0,
            totalBillingCyclePrice: 0
          };
        }

        basePrice = selectedDedicatedConfig.price;

        // Add dedicated server location price
        if (selectedDedicatedLocation) {
          try {
            let locationPriceApplied = false;

            // First check if there are locations stored as JSON arrays in the server config
            if (selectedDedicatedConfig && 'locationId' in selectedDedicatedConfig && selectedDedicatedConfig.locationId &&
              'locationPrice' in selectedDedicatedConfig && selectedDedicatedConfig.locationPrice) {
              let locationIds = [];
              let locationPrices = [];

              // Parse location IDs and prices from JSON strings if needed
              try {
                locationIds = typeof selectedDedicatedConfig.locationId === 'string'
                  ? JSON.parse(selectedDedicatedConfig.locationId)
                  : selectedDedicatedConfig.locationId;

                locationPrices = typeof selectedDedicatedConfig.locationPrice === 'string'
                  ? JSON.parse(selectedDedicatedConfig.locationPrice)
                  : selectedDedicatedConfig.locationPrice;
              } catch (e) {
                console.error('Error parsing dedicated location data:', e);
              }

              // Find if the selected location has a specific price in the config
              if (Array.isArray(locationIds) && Array.isArray(locationPrices)) {
                const index = locationIds.findIndex((id: string) => id === selectedDedicatedLocation.id);
                if (index !== -1 && locationPrices[index] !== undefined) {
                  // Use the specific price for this location
                  basePrice += parseFloat(locationPrices[index]);
                  console.log(`Using dedicated location-specific price for ${selectedDedicatedLocation.name}: ${locationPrices[index]}`);
                  locationPriceApplied = true;
                }
              }
            }

            // Only apply legacy pricing if specific price wasn't found and applied
            if (!locationPriceApplied) {
              // Apply location price multiplier if available in the server config
              if (selectedDedicatedConfig && selectedDedicatedConfig.locationPriceMultiplier) {
                // Use the multiplier from the server configuration
                const multiplier = selectedDedicatedConfig.locationPriceMultiplier;
                basePrice += selectedDedicatedLocation.price * multiplier;
              } else {
                // Fallback to base location price if no multiplier defined
                basePrice += selectedDedicatedLocation.price;
              }
            }
          } catch (e) {
            console.error('Error calculating dedicated server location price:', e);
            // Fallback to base price
            basePrice += selectedDedicatedLocation.price;
          }
        }

        // Calculate prices for multiple selected storage options for dedicated servers
        if (selectedDedicatedConfig.selectedStorageOptions && selectedDedicatedConfig.selectedStorageOptions.length > 0) {
          // Add price for each additional selected storage option
          selectedDedicatedConfig.selectedStorageOptions.forEach(option => {
            basePrice += option.price;
          });
        }

        break;

      case 'bare-metal':
        if (!selectedBareMetalConfig) {
          return {
            baseMonthlyPrice: 0,
            discountedMonthlyPrice: 0,
            totalBillingCyclePrice: 0
          };
        }

        basePrice = selectedBareMetalConfig.price;

        // Add bare metal server location price
        if (selectedBareMetalLocation) {
          try {
            let locationPriceApplied = false;

            // First check if there are locations stored as JSON arrays in the server config
            if (selectedBareMetalConfig && 'locationId' in selectedBareMetalConfig && selectedBareMetalConfig.locationId &&
              'locationPrice' in selectedBareMetalConfig && selectedBareMetalConfig.locationPrice) {
              let locationIds = [];
              let locationPrices = [];

              // Parse location IDs and prices from JSON strings if needed
              try {
                locationIds = typeof selectedBareMetalConfig.locationId === 'string'
                  ? JSON.parse(selectedBareMetalConfig.locationId)
                  : selectedBareMetalConfig.locationId;

                locationPrices = typeof selectedBareMetalConfig.locationPrice === 'string'
                  ? JSON.parse(selectedBareMetalConfig.locationPrice)
                  : selectedBareMetalConfig.locationPrice;
              } catch (e) {
                console.error('Error parsing bare metal location data:', e);
              }

              // Find if the selected location has a specific price in the config
              if (Array.isArray(locationIds) && Array.isArray(locationPrices)) {
                const index = locationIds.findIndex((id: string) => id === selectedBareMetalLocation.id);
                if (index !== -1 && locationPrices[index] !== undefined) {
                  // Use the specific price for this location
                  basePrice += parseFloat(locationPrices[index]);
                  console.log(`Using bare metal location-specific price for ${selectedBareMetalLocation.name}: ${locationPrices[index]}`);
                  locationPriceApplied = true;
                }
              }
            }

            // Only apply legacy pricing if specific price wasn't found and applied
            if (!locationPriceApplied) {
              // Apply location price multiplier if available in the server config
              if (selectedBareMetalConfig && selectedBareMetalConfig.locationPriceMultiplier) {
                // Use the multiplier from the server configuration
                const multiplier = selectedBareMetalConfig.locationPriceMultiplier;
                basePrice += selectedBareMetalLocation.price * multiplier;
              } else {
                // Fallback to base location price if no multiplier defined
                basePrice += selectedBareMetalLocation.price;
              }
            }
          } catch (e) {
            console.error('Error calculating bare metal location price:', e);
            // Fallback to base price
            basePrice += selectedBareMetalLocation.price;
          }
        }

        // Add GPU price if selected
        if (selectedBareMetalConfig?.gpu && selectedBareMetalConfig.gpu !== 'None') {
          // First try to find the price in the config's GPU configurations
          let gpuPrice = 0;

          // Check both possible field names
          const gpuConfigs = selectedBareMetalConfig.gpuConfigs || selectedBareMetalConfig.GpuConfig || [];
          const selectedGpuConfig = gpuConfigs.find((gpu: any) => gpu.name === selectedBareMetalConfig.gpu);

          if (selectedGpuConfig && typeof selectedGpuConfig.price === 'number') {
            gpuPrice = selectedGpuConfig.price;
          } else {
            // Fallback to the fixed pricing options with safety check
            const gpuOption = selectedBareMetalConfig.gpu as GPUOption;
            if (gpuPricingOptions[gpuOption] !== undefined) {
              gpuPrice = gpuPricingOptions[gpuOption];
            } else {
              console.warn(`GPU pricing not found for ${gpuOption}, using 0`);
              // Default price if not found
              gpuPrice = 0;
            }
          }

          basePrice += gpuPrice;
        }

        // Calculate RAM upgrade price if applicable for Bare Metal server
        if (selectedBareMetalConfig?.selectedRam && selectedBareMetalConfig.baseRam &&
          selectedBareMetalConfig.selectedRam > selectedBareMetalConfig.baseRam) {
          // Try to get price from RAM configs
          let pricePerGB = 0;
          if (selectedBareMetalConfig.ramConfigs) {
            const selectedRamConfig = selectedBareMetalConfig.ramConfigs.find(
              (ram: any) => ram.size === selectedBareMetalConfig.selectedRam
            );
            if (selectedRamConfig) {
              basePrice += selectedRamConfig.price;
            }
          } else if (selectedBareMetalConfig.RamConfig) {
            // Try alternate field name
            const selectedRamConfig = selectedBareMetalConfig.RamConfig.find(
              (ram: any) => ram.size === selectedBareMetalConfig.selectedRam
            );
            if (selectedRamConfig) {
              basePrice += selectedRamConfig.price;
            }
          }
        }

        // Calculate Storage upgrade price if applicable for Bare Metal server
        if (selectedBareMetalConfig?.selectedStorage && selectedBareMetalConfig.baseStorage &&
          selectedBareMetalConfig.selectedStorage > selectedBareMetalConfig.baseStorage) {
          // Try to get price from Storage configs
          if (selectedBareMetalConfig.storageConfigs) {
            const selectedStorageConfig = selectedBareMetalConfig.storageConfigs.find(
              (storage: any) => storage.size === selectedBareMetalConfig.selectedStorage
            );
            if (selectedStorageConfig) {
              basePrice += selectedStorageConfig.price;
            }
          } else if (selectedBareMetalConfig.StorageConfig) {
            // Try alternate field name
            const selectedStorageConfig = selectedBareMetalConfig.StorageConfig.find(
              (storage: any) => storage.size === selectedBareMetalConfig.selectedStorage
            );
            if (selectedStorageConfig) {
              basePrice += selectedStorageConfig.price;
            }
          }
        }

        // Calculate prices for multiple selected storage options
        // First check for selectedStorageOptions in the config object
        if (selectedBareMetalConfig.selectedStorageOptions && selectedBareMetalConfig.selectedStorageOptions.length > 0) {
          // Use the options from the config object
          selectedBareMetalConfig.selectedStorageOptions.forEach((option: StorageOption) => {
            const quantity = storageOptionQuantities[option.id || ''] || 1;
            basePrice += option.price * quantity;
          });
        }
        // Fallback to separate state variable
        else if (selectedStorageOptions.length > 0) {
          // Use the options from the state variable
          selectedStorageOptions.forEach(option => {
            const quantity = storageOptionQuantities[option.id || ''] || 1;
            basePrice += option.price * quantity;
          });
        }
        break;

      case 'storage':
        if (!selectedStorageConfig) {
          return {
            baseMonthlyPrice: 0,
            discountedMonthlyPrice: 0,
            totalBillingCyclePrice: 0
          };
        }

        basePrice = selectedStorageConfig.price;

        // Add storage server location price
        if (selectedStorageLocation) {
          try {
            let locationPriceApplied = false;

            // First check if there are locations stored as JSON arrays in the server config
            if (selectedStorageConfig && 'locationId' in selectedStorageConfig && selectedStorageConfig.locationId &&
              'locationPrice' in selectedStorageConfig && selectedStorageConfig.locationPrice) {
              let locationIds = [];
              let locationPrices = [];

              // Parse location IDs and prices from JSON strings if needed
              try {
                locationIds = typeof selectedStorageConfig.locationId === 'string'
                  ? JSON.parse(selectedStorageConfig.locationId)
                  : selectedStorageConfig.locationId;

                locationPrices = typeof selectedStorageConfig.locationPrice === 'string'
                  ? JSON.parse(selectedStorageConfig.locationPrice)
                  : selectedStorageConfig.locationPrice;
              } catch (e) {
                console.error('Error parsing storage server location data:', e);
              }

              // Find if the selected location has a specific price in the config
              if (Array.isArray(locationIds) && Array.isArray(locationPrices)) {
                const index = locationIds.findIndex((id: string) => id === selectedStorageLocation.id);
                if (index !== -1 && locationPrices[index] !== undefined) {
                  // Use the specific price for this location
                  basePrice += parseFloat(locationPrices[index]);
                  console.log(`Using storage location-specific price for ${selectedStorageLocation.name}: ${locationPrices[index]}`);
                  locationPriceApplied = true;
                }
              }
            }

            // Only apply legacy pricing if specific price wasn't found and applied
            if (!locationPriceApplied) {
              // Apply location price multiplier if available in the server config
              if (selectedStorageConfig && selectedStorageConfig.locationPriceMultiplier) {
                // Use the multiplier from the server configuration
                const multiplier = selectedStorageConfig.locationPriceMultiplier;
                basePrice += selectedStorageLocation.price * multiplier;
              } else {
                // Fallback to base location price if no multiplier defined
                basePrice += selectedStorageLocation.price;
              }
            }
          } catch (e) {
            console.error('Error calculating storage server location price:', e);
            // Fallback to base price
            basePrice += selectedStorageLocation.price;
          }
        }
        break;

      case 'object-storage':
        if (customStorageEnabled && customStorageSize > 0) {
          // Use custom storage size and price
          basePrice = customStoragePrice;
          // Add region price if applicable
          if (selectedObjectStorageRegion) {
            basePrice += selectedObjectStorageRegion.price;
          }
        } else if (selectedObjectStorageConfig) {
          // Use selected object storage config
          basePrice = selectedObjectStorageConfig.price;
          // Add region price if applicable
          if (selectedObjectStorageRegion) {
            basePrice += selectedObjectStorageRegion.price;
          }
        } else {
          return {
            baseMonthlyPrice: 0,
            discountedMonthlyPrice: 0,
            totalBillingCyclePrice: 0
          };
        }
        break;

      default:
        return {
          baseMonthlyPrice: 0,
          discountedMonthlyPrice: 0,
          totalBillingCyclePrice: 0
        };
    }

    // Add software & addons prices for all server types except object-storage
    if (serverTypeTab !== 'object-storage') {
      // Add OS price
      if (selectedOS) {
        if (selectedOSVersion && selectedOS.versions && selectedOS.versions.length > 0) {
          const selectedVersion = selectedOS.versions.find(v => v.id === selectedOSVersion);
          if (selectedVersion) {
            // Use version-specific price if available, otherwise fall back to OS price
            basePrice += selectedVersion.price !== undefined ? selectedVersion.price : selectedOS.price;
          } else {
            basePrice += selectedOS.price;
          }
        } else {
          basePrice += selectedOS.price;
        }
      }

      // Add control panel price
      if (selectedControlPanel) {
        console.log('Selected control panel:', selectedControlPanel.name, 'Base price:', selectedControlPanel.price);
        if (selectedCPVersion && selectedControlPanel.versions && selectedControlPanel.versions.length > 0) {
          const selectedVersion = selectedControlPanel.versions.find(v => v.id === selectedCPVersion);
          if (selectedVersion) {
            // Make sure we're using the version price from database
            console.log('Selected version:', selectedVersion.version, 'Version price:', selectedVersion.price);
            basePrice += selectedVersion.price !== undefined ? selectedVersion.price : selectedControlPanel.price;
          } else {
            console.log('Version not found, using base price');
            basePrice += selectedControlPanel.price;
          }
        } else {
          console.log('No version selected, using base price');
          basePrice += selectedControlPanel.price;
        }
      }

      // Add prices for all selected applications
      selectedApplications.forEach(app => {
        basePrice += app.price;
      });
    }

    // Add additional storage price if enabled
    if (additionalStorageEnabled && selectedAdditionalStorage) {
      basePrice += selectedAdditionalStorage.price;
    }

    // Add additional IPv4 addresses price if enabled
    if (additionalIPv4Enabled && selectedAdditionalIPv4) {
      basePrice += selectedAdditionalIPv4.price;
    }

    // Add additional bandwidth price if enabled
    if (additionalBandwidthEnabled && selectedAdditionalBandwidth && serverTypeTab !== 'virtual' && serverTypeTab !== 'storage') {
      basePrice += selectedAdditionalBandwidth.price;
    }

    // Add backup space price if enabled
    if (backupSpaceEnabled && selectedBackupSpace) {
      basePrice += selectedBackupSpace.price;
    }

    // Add KVM price if enabled
    if (kvmEnabled && selectedKvm) {
      basePrice += selectedKvm.price;
    }

    // Add prices for all enabled additional services
    Object.values(enabledAdditionalServices).forEach(price => {
      basePrice += price;
    });

    // Apply billing cycle discount (fix precision errors with toFixed)
    const discountPercent = selectedBillingCycle.discount / 100;
    const discountAmount = parseFloat((basePrice * discountPercent).toFixed(2));
    const discountedPrice = parseFloat((basePrice - discountAmount).toFixed(2));

    // Apply multiplier for billing cycle (fix precision errors with toFixed)
    const totalBillingCyclePrice = parseFloat((discountedPrice * selectedBillingCycle.multiplier).toFixed(2));

    return {
      baseMonthlyPrice: parseFloat(basePrice.toFixed(2)),
      discountedMonthlyPrice: discountedPrice,
      totalBillingCyclePrice: totalBillingCyclePrice
    };
  };

  // Toggle application selection (limited to 1 at a time)
  const toggleApplication = (app: Application) => {
    setSelectedApplications(prev => {
      // Check if the app is already selected
      const isSelected = prev.some(a => a.id === app.id);

      if (isSelected) {
        // Remove the app if already selected
        return prev.filter(a => a.id !== app.id);
      } else {
        // When selecting an application, deselect control panel
        setSelectedControlPanel(null);
        setSelectedCPVersion('');

        // Replace any existing application with the new one (limit to 1)
        return [app];
      }
    });
  };

  // Function to handle tab navigation
  const navigateTab = (direction: 'next' | 'back') => {

    // Special case for object storage - skip software step
    if (serverTypeTab === 'object-storage') {
      if (direction === 'next') {
        if (activeStep === 'server') setActiveStep('pricing');
      } else {
        if (activeStep === 'pricing') setActiveStep('server');
      }
      return;
    }

    // Regular navigation for other server types
    if (direction === 'next') {
      if (activeStep === 'server') setActiveStep('software');
      else if (activeStep === 'software') setActiveStep('pricing');
    } else {
      if (activeStep === 'pricing') setActiveStep('software');
      else if (activeStep === 'software') setActiveStep('server');
    }
  };

  // Add this right after the other state variables
  const calculateProgress = () => {
    // For object storage, only two steps (server and pricing)
    if (serverTypeTab === 'object-storage') {
      if (activeStep === 'server') return 50;
      return 100;
    }

    // For other server types, three steps
    if (activeStep === 'server') return 33;
    if (activeStep === 'software') return 66;
    return 100;
  };

  // Set initial email when dialog opens - remove pre-filling
  // Email validation functions and hooks removed

  // Free tier request functions removed

  // Replace the handleGenerateInvoice function with this updated version
  const handleGenerateInvoice = () => {
    // Get the current date for the invoice
    const currentDate = new Date();
    const invoiceDate = currentDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // Generate an invoice number starting with NSP (without year)
    const invoiceNumber = `NSP-${Math.floor(Math.random() * 100000)}`;

    // Get the pricing totals with proper currency conversion
    const pricingTotals = calculateTotalPrice();

    // Get the selected server configuration
    let selectedServerName = '';
    let selectedServerSpecs = {};

    switch (serverTypeTab) {
      case 'virtual':
        selectedServerName = selectedConfig?.name || 'Virtual Server';
        selectedServerSpecs = {
          cpu: `${selectedConfig?.cpu || 0} vCPU Cores`,
          ram: `${selectedConfig?.ram || 0} GB RAM`,
          storage: selectedStorageType === 'NVMe'
            ? `${selectedCustomStorageOption?.size || selectedConfig?.primaryStorageSize || selectedConfig?.storage || 0} GB NVMe`
            : `${selectedCustomStorageOption?.size || selectedConfig?.storageOptions?.find(option => option.type === 'SSD')?.size || selectedConfig?.alternativeStorage || selectedConfig?.storage || 0} GB SSD`,
          bandwidth: `${selectedConfig?.bandwidth || 0}`
        };
        break;
      case 'dedicated':
        selectedServerName = selectedDedicatedConfig?.name || 'Dedicated Server';
        selectedServerSpecs = {
          cpu: `${selectedDedicatedConfig?.cpu || 0} Physical Core (${selectedDedicatedConfig?.cpuModel || ''})`,
          cpuModel: selectedDedicatedConfig?.cpuModel || '',
          ram: `${selectedDedicatedConfig?.ram || 0} GB ${selectedDedicatedConfig?.ramType || 'RAM'}`,
          storage: `${selectedDedicatedConfig?.storage || 0} GB NVMe`,
          bandwidth: `${selectedDedicatedConfig?.bandwidth || 0}`
        };
        break;
      case 'bare-metal':
        selectedServerName = selectedBareMetalConfig?.name || 'Bare Metal Server';
        selectedServerSpecs = {
          cpu: `${selectedBareMetalConfig?.cpu || 0} Physical Core (${selectedBareMetalConfig?.cpuModel || ''})`,
          ram: `${selectedBareMetalConfig?.selectedRam || selectedBareMetalConfig?.ram || 0} GB RAM`,
          storage: `${selectedBareMetalConfig?.storage || 0} GB NVMe`,
          additionalStorage: additionalStorageEnabled && selectedAdditionalStorage ?
            `${selectedAdditionalStorage.size >= 1000
              ? `${(selectedAdditionalStorage.size / 1000).toFixed(selectedAdditionalStorage.size % 1000 === 0 ? 0 : 1)} TB`
              : `${selectedAdditionalStorage.size} GB`} ${selectedAdditionalStorage.type}` :
            null,
          bandwidth: `${selectedBareMetalConfig?.bandwidth || 0}`
        };
        break;
      case 'storage':
        selectedServerName = selectedStorageConfig?.name || 'Storage Server';
        selectedServerSpecs = {
          cpu: `${selectedStorageConfig?.cpu || 0} vCPU Cores`,
          ram: `${selectedStorageConfig?.ram || 0} GB RAM`,
          storage: `${selectedStorageConfig?.storage || 0} GB Storage`,
          bandwidth: `${selectedStorageConfig?.bandwidth || 0}`
        };
        break;
      case 'object-storage':
        selectedServerName = customStorageEnabled
          ? `Custom Object Storage (${customStorageSize} GB)`
          : selectedObjectStorageConfig?.name || 'Object Storage';
        selectedServerSpecs = {
          storage: customStorageEnabled
            ? `${customStorageSize} GB Storage`
            : `${selectedObjectStorageConfig?.storage || 0} GB Storage`,
          region: selectedObjectStorageRegion.name
        };
        break;
    }

    // Create the invoice data object
    const invoice = {
      invoiceNumber,
      invoiceDate,
      dueDate: new Date(currentDate.setDate(currentDate.getDate() + 14)).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      client: {
        name: "Nodesail Client", // This would be replaced with actual client name in a real app
        email: "client@example.com", // This would be replaced with actual client email
        address: "" // This would be replaced with actual client address
      },
      serverType: serverTypeTab,
      serverName: selectedServerName,
      serverSpecs: selectedServerSpecs,
      location: serverTypeTab === 'virtual' ? selectedLocation.name :
        serverTypeTab === 'dedicated' ? selectedDedicatedLocation.name :
          serverTypeTab === 'bare-metal' ? selectedBareMetalLocation.name :
            serverTypeTab === 'storage' ? selectedStorageLocation.name :
              selectedObjectStorageRegion.name,
      operatingSystem: selectedOS ? `${selectedOS.name}${selectedOS.version ? ` ${selectedOS.version}` : ''}` : "None",
      controlPanel: selectedControlPanel ? `${selectedControlPanel.name}${selectedControlPanel.version ? ` ${selectedControlPanel.version}` : ''}` : "None",
      controlPanelDetails: selectedControlPanel ? {
        name: selectedControlPanel.name,
        version: selectedCPVersion ?
          selectedControlPanel.versions?.find(v => v.id === selectedCPVersion)?.name ||
          selectedControlPanel.versions?.find(v => v.id === selectedCPVersion)?.version :
          selectedControlPanel.version,
        price: selectedCPVersion ?
          selectedControlPanel.versions?.find(v => v.id === selectedCPVersion)?.price || selectedControlPanel.price :
          selectedControlPanel.price,
        currency: currency
      } : undefined,
      applications: selectedApplications.map(app => app.name).join(', ') || "None",
      applicationsDetails: selectedApplications.length > 0 ? selectedApplications.map(app => ({
        name: app.name,
        price: app.price,
        currency: currency
      })) : undefined,
      additionalServices: {
        storage: additionalStorageEnabled && selectedAdditionalStorage ?
          `${selectedAdditionalStorage.size >= 1000
            ? `${(selectedAdditionalStorage.size / 1000).toFixed(selectedAdditionalStorage.size % 1000 === 0 ? 0 : 1)} TB`
            : `${selectedAdditionalStorage.size} GB`} ${selectedAdditionalStorage.type}` :
          "None",
        ipv4: additionalIPv4Enabled && selectedAdditionalIPv4 ?
          `${selectedAdditionalIPv4.quantity} IPv4 Address${selectedAdditionalIPv4.quantity > 1 ? 'es' : ''}` :
          "None",
        bandwidth: additionalBandwidthEnabled && selectedAdditionalBandwidth && serverTypeTab !== 'virtual' && serverTypeTab !== 'storage' ?
          `${selectedAdditionalBandwidth.amount} TB Additional Bandwidth` :
          "None",
        backups: Object.keys(enabledAdditionalServices).length > 0 ? "Configured Backups" : "None"
      },
      upgrades: {
        ram: (() => {
          if (serverTypeTab === 'bare-metal' && selectedBareMetalConfig?.selectedRam && selectedBareMetalConfig?.baseRam && selectedBareMetalConfig.selectedRam > selectedBareMetalConfig.baseRam) {
            return `${selectedBareMetalConfig.baseRam} GB -> ${selectedBareMetalConfig.selectedRam} GB RAM Upgrade`;
          }
          return "None";
        })(),
        ramDetails: (() => {
          if (serverTypeTab === 'bare-metal' && selectedBareMetalConfig?.selectedRam && selectedBareMetalConfig?.baseRam && selectedBareMetalConfig.selectedRam > selectedBareMetalConfig.baseRam) {
            const ramUpgradePrice = (selectedBareMetalConfig.selectedRam - selectedBareMetalConfig.baseRam) * ramPricing.pricePerGB;
            return {
              name: `RAM Upgrade (${selectedBareMetalConfig.baseRam} GB -> ${selectedBareMetalConfig.selectedRam} GB)`,
              price: ramUpgradePrice,
              currency: currency
            };
          }
          return undefined;
        })(),
        gpu: (() => {
          if (serverTypeTab === 'bare-metal' && selectedBareMetalConfig?.gpu && selectedBareMetalConfig.gpu !== 'None') {
            return selectedBareMetalConfig.gpu;
          }
          return "None";
        })(),
        gpuDetails: (() => {
          if (serverTypeTab === 'bare-metal' && selectedBareMetalConfig?.gpu && selectedBareMetalConfig.gpu !== 'None') {
            let gpuPrice = 0;
            // Try to find the price in the GPU configurations
            const gpuConfigs = selectedBareMetalConfig.gpuConfigs || selectedBareMetalConfig.GpuConfig || [];
            const selectedGpuConfig = gpuConfigs.find((gpu: any) => gpu.name === selectedBareMetalConfig.gpu);

            if (selectedGpuConfig && typeof selectedGpuConfig.price === 'number') {
              gpuPrice = selectedGpuConfig.price;
            } else if (gpuPricingOptions[selectedBareMetalConfig.gpu as GPUOption]) {
              gpuPrice = gpuPricingOptions[selectedBareMetalConfig.gpu as GPUOption];
            }

            return {
              name: selectedBareMetalConfig.gpu,
              price: gpuPrice,
              currency: currency
            };
          }
          return undefined;
        })(),
        storage: selectedCustomStorageOption ?
          `${selectedCustomStorageOption.size >= 1000
            ? `${(selectedCustomStorageOption.size / 1000).toFixed(selectedCustomStorageOption.size % 1000 === 0 ? 0 : 1)} TB`
            : `${selectedCustomStorageOption.size} GB`} ${selectedCustomStorageOption.type}` :
          "None",
        storageDetails: selectedCustomStorageOption ? {
          name: `${selectedCustomStorageOption.size >= 1000
            ? `${(selectedCustomStorageOption.size / 1000).toFixed(selectedCustomStorageOption.size % 1000 === 0 ? 0 : 1)} TB`
            : `${selectedCustomStorageOption.size} GB`} ${selectedCustomStorageOption.type} Storage Upgrade`,
          price: selectedCustomStorageOption.price,
          currency: currency
        } : undefined,

      },
      billingCycle: selectedBillingCycle.name,
      pricing: {
        baseMonthly: pricingTotals?.baseMonthlyPrice || 0,
        discount: selectedBillingCycle.discount > 0 ?
          (pricingTotals?.baseMonthlyPrice || 0) * (selectedBillingCycle.discount / 100) :
          0,
        discountPercentage: selectedBillingCycle.discount,
        total: pricingTotals?.totalBillingCyclePrice || 0,
        allBillingCycles: {
          monthly: {
            price: pricingTotals?.baseMonthlyPrice || 0,
            discount: 0,
            discountPercentage: 0
          },
          quarterly: {
            price: ((pricingTotals?.baseMonthlyPrice || 0) * 3) * (1 - 10 / 100),
            discount: ((pricingTotals?.baseMonthlyPrice || 0) * 3) * (10 / 100),
            discountPercentage: 10
          },
          halfYearly: {
            price: ((pricingTotals?.baseMonthlyPrice || 0) * 6) * (1 - 15 / 100),
            discount: ((pricingTotals?.baseMonthlyPrice || 0) * 6) * (15 / 100),
            discountPercentage: 15
          },
          yearly: {
            price: ((pricingTotals?.baseMonthlyPrice || 0) * 12) * (1 - 20 / 100),
            discount: ((pricingTotals?.baseMonthlyPrice || 0) * 12) * (20 / 100),
            discountPercentage: 20
          }
        }
      },
      selectedCurrency: currency, // Store the selected currency
    };

    // Set the invoice data in state
    setInvoiceData(invoice);

    // Show the invoice modal
    setShowInvoiceModal(true);

    // In a real app, this could generate a PDF or show a modal with invoice details
    toast({
      title: "Invoice Generated",
      description: "Your invoice has been generated successfully.",
      variant: "default"
    });
  };

  // Handle checkout button click - show inline confirmation
  const handleCheckoutClick = () => {
    // Check if user is logged in first
    if (!session || !session.user) {
      toast({
        title: "Authentication Required",
        description: "Please login to checkout",
        variant: "default"
      });

      // Redirect to login page
      const currentUrl = window.location.href;
      router.push(`/auth/login?from=${encodeURIComponent(currentUrl)}`);
      return;
    }

    // Show inline confirmation
    setShowInlineConfirmation(true);
  };

  // Handle cancel confirmation
  const handleCancelConfirmation = () => {
    setShowInlineConfirmation(false);
    setTermsAccepted(false);
  };

  // Handle actual checkout process after confirmation
  const handleProceedToCheckout = async () => {
    // Check if terms are accepted
    if (!termsAccepted) {
      toast({
        title: "Terms Required",
        description: "Please accept the terms and conditions to proceed",
        variant: "destructive"
      });
      return;
    }

    // Close the inline confirmation
    setShowInlineConfirmation(false);

    try {
      // Get server type prefix for ID
      const serverTypePrefix = serverTypeTab === 'virtual' ? 'VIRTUAL' :
        serverTypeTab === 'dedicated' ? 'DEDICATED' :
          serverTypeTab === 'bare-metal' ? 'BAREMETAL' :
            serverTypeTab === 'storage' ? 'STORAGE' : 'OBJECT';

      // Generate a configuration ID with server type prefix (8-digit random number)
      const configId = `${serverTypePrefix}${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`;

      // Get the current date
      const currentDate = new Date();
      const configDate = currentDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      // Get the pricing totals
      const pricingTotals = calculateTotalPrice();

      // Get OS name for display
      let osName = 'Not Selected';
      if (selectedOS) {
        const selectedVersion = selectedOS.versions?.find(v => v.id === selectedOSVersion);
        osName = selectedVersion ? `${selectedOS.name} ${selectedVersion.version}` : selectedOS.name;
      }

      // Get server type display name
      const serverTypeDisplay = serverTypeTab === 'virtual' ? 'Virtual Server' :
        serverTypeTab === 'dedicated' ? 'Dedicated Server' :
          serverTypeTab === 'bare-metal' ? 'Bare Metal Server' :
            serverTypeTab === 'storage' ? 'Storage Server' : 'Object Storage';

      // Build complete configuration data for PDF
      let serverSpecs = {};

      // Validate that a server configuration is selected
      if (serverTypeTab === 'virtual' && !selectedConfig) {
        toast({
          title: "Configuration Required",
          description: "Please select a virtual server configuration",
          variant: "destructive"
        });
        return;
      }
      if (serverTypeTab === 'dedicated' && !selectedDedicatedConfig) {
        toast({
          title: "Configuration Required",
          description: "Please select a dedicated server configuration",
          variant: "destructive"
        });
        return;
      }
      if (serverTypeTab === 'bare-metal' && !selectedBareMetalConfig) {
        toast({
          title: "Configuration Required",
          description: "Please select a bare metal server configuration",
          variant: "destructive"
        });
        return;
      }
      if (serverTypeTab === 'storage' && !selectedStorageConfig) {
        toast({
          title: "Configuration Required",
          description: "Please select a storage server configuration",
          variant: "destructive"
        });
        return;
      }
      if (serverTypeTab === 'object-storage' && !customStorageEnabled && !selectedObjectStorageConfig) {
        toast({
          title: "Configuration Required",
          description: "Please select an object storage configuration",
          variant: "destructive"
        });
        return;
      }

      switch (serverTypeTab) {
        case 'virtual':
          serverSpecs = {
            cpu: `${selectedConfig?.cpu || 0} vCPU Cores`,
            ram: `${selectedConfig?.ram || 0} GB RAM`,
            storage: `${selectedConfig?.storage || 0} GB Storage`,
            bandwidth: `${selectedConfig?.bandwidth || 0}`
          };
          break;
        case 'dedicated':
          serverSpecs = {
            cpu: `${selectedDedicatedConfig?.cpu || 0} Physical Cores`,
            ram: `${selectedDedicatedConfig?.ram || 0} GB RAM`,
            storage: `${selectedDedicatedConfig?.storage || 0} GB Storage`,
            bandwidth: `${selectedDedicatedConfig?.bandwidth || 0}`
          };
          break;
        case 'bare-metal':
          serverSpecs = {
            cpu: `${selectedBareMetalConfig?.cpu || 0} Physical Cores`,
            ram: `${selectedBareMetalConfig?.ram || 0} GB RAM`,
            storage: `${selectedBareMetalConfig?.storage || 0} GB Storage`,
            bandwidth: `${selectedBareMetalConfig?.bandwidth || 0}`
          };
          break;
        case 'storage':
          serverSpecs = {
            cpu: `${selectedStorageConfig?.cpu || 0} vCPU Cores`,
            ram: `${selectedStorageConfig?.ram || 0} GB RAM`,
            storage: `${selectedStorageConfig?.storage || 0} GB Storage`,
            bandwidth: `${selectedStorageConfig?.bandwidth || 0}`
          };
          break;
        case 'object-storage':
          serverSpecs = {
            storage: customStorageEnabled ? `${customStorageSize} GB Storage` : `${selectedObjectStorageConfig?.storageGB || 0} GB Storage`,
            region: selectedObjectStorageRegion.name
          };
          break;
      }

      const configData = {
        configId,
        configDate,
        serverType: serverTypeTab,
        serverName: serverTypeTab === 'virtual' ? selectedConfig?.name || 'Virtual Server' :
          serverTypeTab === 'dedicated' ? selectedDedicatedConfig?.name || 'Dedicated Server' :
            serverTypeTab === 'bare-metal' ? selectedBareMetalConfig?.name || 'Bare Metal Server' :
              serverTypeTab === 'storage' ? selectedStorageConfig?.name || 'Storage Server' :
                customStorageEnabled ? `Custom Object Storage (${customStorageSize} GB)` :
                  selectedObjectStorageConfig?.name || 'Object Storage',
        serverSpecs,
        location: serverTypeTab === 'virtual' ? selectedLocation.name :
          serverTypeTab === 'dedicated' ? selectedDedicatedLocation.name :
            serverTypeTab === 'bare-metal' ? selectedBareMetalLocation.name :
              serverTypeTab === 'storage' ? selectedStorageLocation.name :
                selectedObjectStorageRegion.name,
        operatingSystem: selectedOS?.name || "None",
        controlPanel: selectedControlPanel?.name || "None",
        applications: selectedApplications.map(app => app.name).join(', ') || "None",
        billingCycle: selectedBillingCycle.name,
        pricing: {
          baseMonthly: pricingTotals?.baseMonthlyPrice || 0,
          discount: selectedBillingCycle.discount > 0 ?
            (pricingTotals?.baseMonthlyPrice || 0) * (selectedBillingCycle.discount / 100) :
            0,
          discountPercentage: selectedBillingCycle.discount,
          total: pricingTotals?.totalBillingCyclePrice || 0,
          allBillingCycles: {
            monthly: {
              price: pricingTotals?.baseMonthlyPrice || 0,
              discount: 0,
              discountPercentage: 0
            },
            quarterly: {
              price: ((pricingTotals?.baseMonthlyPrice || 0) * 3) * (1 - 10 / 100),
              discount: ((pricingTotals?.baseMonthlyPrice || 0) * 3) * (10 / 100),
              discountPercentage: 10
            },
            halfYearly: {
              price: ((pricingTotals?.baseMonthlyPrice || 0) * 6) * (1 - 15 / 100),
              discount: ((pricingTotals?.baseMonthlyPrice || 0) * 6) * (15 / 100),
              discountPercentage: 15
            },
            yearly: {
              price: ((pricingTotals?.baseMonthlyPrice || 0) * 12) * (1 - 20 / 100),
              discount: ((pricingTotals?.baseMonthlyPrice || 0) * 12) * (20 / 100),
              discountPercentage: 20
            }
          }
        },
        selectedCurrency: currency
      };

      // Save configuration to database first
      let configResponse;
      try {
        configResponse = await fetch('/api/configurations', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            configurationId: configId,
            serverType: serverTypeTab,
            serverConfigurationId: serverTypeTab === 'virtual' ? selectedConfig?.id : null,
            dedicatedServerId: serverTypeTab === 'dedicated' ? selectedDedicatedConfig?.id : null,
            bareMetalServerId: serverTypeTab === 'bare-metal' ? selectedBareMetalConfig?.id : null,
            storageServerId: serverTypeTab === 'storage' ? selectedStorageConfig?.id : null,
            objectStoragePlanId: serverTypeTab === 'object-storage' ? selectedObjectStorageConfig?.id : null,
            operatingSystemId: selectedOS?.id || null,
            osVersionId: selectedOSVersion || null,
            controlPanelId: selectedControlPanel?.id || null,
            controlPanelVersionId: selectedCPVersion || null,
            billingCycleId: selectedBillingCycle.id,
            serverLocationId: serverTypeTab === 'virtual' ? selectedLocation.id :
              serverTypeTab === 'dedicated' ? selectedDedicatedLocation.id :
                serverTypeTab === 'bare-metal' ? selectedBareMetalLocation.id :
                  serverTypeTab === 'storage' ? selectedStorageLocation.id :
                    selectedObjectStorageRegion.id,
            additionalBandwidthId: additionalBandwidthEnabled && selectedAdditionalBandwidth ? selectedAdditionalBandwidth.id : null,
            additionalIpv4Id: additionalIPv4Enabled && selectedAdditionalIPv4 ? selectedAdditionalIPv4.id : null,
            additionalStorageId: additionalStorageEnabled && selectedAdditionalStorage ? selectedAdditionalStorage.id : null,
            totalPrice: pricingTotals?.totalBillingCyclePrice || 0,
            currency: currency,
            configurationData: configData
          })
        });
      } catch (fetchError) {
        console.error('Network error saving configuration:', fetchError);
        throw new Error('Network error: Unable to save configuration. Please check your connection and try again.');
      }

      if (!configResponse.ok) {
        let errorData;
        try {
          errorData = await configResponse.json();
        } catch (e) {
          errorData = { error: 'Unknown error occurred' };
        }
        throw new Error(errorData.error || 'Failed to save configuration');
      }

      // Add user details to configData for PDF generation
      const configDataWithUser = {
        ...configData,
        userDetails: {
          id: session.user.id,
          name: session.user.name || 'N/A',
          email: session.user.email || 'N/A'
        }
      };

      // Generate and download PDF
      await downloadConfigurationPDF(configDataWithUser);

      // Calculate validity period and expiration date based on billing cycle
      let validityDays = 30; // Default monthly
      let validityPeriod = '30 days';

      switch (selectedBillingCycle.name.toLowerCase()) {
        case 'monthly':
          validityDays = 30;
          validityPeriod = '30 days';
          break;
        case 'quarterly':
          validityDays = 90;
          validityPeriod = '90 days';
          break;
        case 'half-yearly':
        case 'half yearly':
          validityDays = 180;
          validityPeriod = '180 days';
          break;
        case 'yearly':
          validityDays = 365;
          validityPeriod = '365 days';
          break;
        default:
          validityDays = 30;
          validityPeriod = '30 days';
      }

      // Calculate expiration date
      const expiresAt = new Date(Date.now() + validityDays * 24 * 60 * 60 * 1000);

      // Verify session exists
      if (!session?.user?.id) {
        console.error('Session or user ID is missing:', session);
        toast({
          title: "Authentication Error",
          description: "User session is invalid. Please login again.",
          variant: "destructive"
        });
        return;
      }

      // Prepare service data
      const serviceData = {
        name: configId,
        userId: session.user.id,
        status: 'pending',
        plan: 'custom',
        serviceTypeId: 'custom',
        typeDisplay: `${serverTypeDisplay} - ${osName}`,
        expiresAt: expiresAt.toISOString(),
        resource: {
          configurationId: configId,
          serverType: serverTypeTab,
          serverTypeDisplay: serverTypeDisplay,
          osName: osName,
          typeDisplay: `${serverTypeDisplay} - ${osName}`,
          totalPrice: pricingTotals?.totalBillingCyclePrice || 0,
          currency: currency,
          billingCycle: selectedBillingCycle.name,
          validityPeriod: validityPeriod
        }
      };

      // Create service via API using checkout endpoint
      console.log('=== STARTING SERVICE CREATION ===');
      console.log('Creating service with data:', JSON.stringify(serviceData, null, 2));
      console.log('Session user:', session?.user);
      console.log('API endpoint:', '/api/services/checkout');

      let response;
      try {
        console.log('Sending POST request...');
        response = await fetch('/api/services/checkout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(serviceData),
        });
      } catch (fetchError) {
        console.error('Network error during service creation:', fetchError);
        throw new Error('Network error: Unable to connect to the server. Please check your connection and try again.');
      }

      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (e) {
          errorData = { error: 'Unknown error occurred' };
        }
        console.error('Service creation failed with status:', response.status);
        console.error('Error data:', errorData);
        throw new Error(errorData.error || `Failed to create service (Status: ${response.status})`);
      }

      const newService = await response.json();
      console.log('Service created successfully:', newService);

      toast({
        title: "Success!",
        description: `Configuration saved and service added to your dashboard. Configuration ID: ${configId}`,
        variant: "default"
      });

      console.log('=== SERVICE CREATION COMPLETE ===');
      console.log('Service ID:', newService.id);
      console.log('Waiting before redirect...');

      // Small delay before redirect to ensure service is created
      await new Promise(resolve => setTimeout(resolve, 1000));

      console.log('Redirecting to dashboard...');
      // Redirect to dashboard with a timestamp to force refresh
      router.push(`/dashboard?tab=services&t=${Date.now()}`);

    } catch (error) {
      console.error('Error during checkout:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to complete checkout",
        variant: "destructive"
      });
    }
  };

  // Function to save the current server configuration as PDF
  const handleSaveConfiguration = async () => {
    // Check if currency is USD
    if (currency !== 'USD') {
      setShowCurrencyWarning(true);
      return;
    }

    // Check if user is logged in
    if (!session || !session.user) {
      // Store current URL for redirect after login
      const currentUrl = window.location.href;

      toast({
        title: "Authentication Required",
        description: "Redirecting to login page...",
        variant: "default"
      });

      // Redirect to login page with 'from' parameter for redirect back
      router.push(`/auth/login?from=${encodeURIComponent(currentUrl)}`);
      return;
    }

    // Get the current date
    const currentDate = new Date();
    const configDate = currentDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // For Save Configuration: Use temporary ID for PDF (not saved to database)
    const configId = 'TEMPORARY'; // Temporary ID for save configuration PDF

    // Get the pricing totals with proper currency conversion
    const pricingTotals = calculateTotalPrice();

    // Get the selected server configuration based on server type
    let selectedServerName = '';
    let selectedServerSpecs = {};

    switch (serverTypeTab) {
      case 'virtual':
        selectedServerName = selectedConfig?.name || 'Virtual Server';
        selectedServerSpecs = {
          cpu: `${selectedConfig?.cpu || 0} vCPU Cores`,
          ram: `${selectedConfig?.ram || 0} GB RAM`,
          storage: selectedStorageType === 'NVMe'
            ? `${selectedCustomStorageOption?.size || selectedConfig?.primaryStorageSize || selectedConfig?.storage || 0} GB NVMe`
            : `${selectedCustomStorageOption?.size || selectedConfig?.storageOptions?.find(option => option.type === 'SSD')?.size || selectedConfig?.alternativeStorage || selectedConfig?.storage || 0} GB SSD`,
          bandwidth: `${selectedConfig?.bandwidth || 0}`
        };
        break;
      case 'dedicated':
        selectedServerName = selectedDedicatedConfig?.name || 'Dedicated Server';
        selectedServerSpecs = {
          cpu: `${selectedDedicatedConfig?.cpu || 0} Physical Core (${selectedDedicatedConfig?.cpuModel || ''})`,
          cpuModel: selectedDedicatedConfig?.cpuModel || '',
          ram: `${selectedDedicatedConfig?.ram || 0} GB ${selectedDedicatedConfig?.ramType || 'RAM'}`,
          storage: `${selectedDedicatedConfig?.storage || 0} GB NVMe`,
          bandwidth: `${selectedDedicatedConfig?.bandwidth || 0}`
        };
        break;
      case 'bare-metal':
        selectedServerName = selectedBareMetalConfig?.name || 'Bare Metal Server';
        selectedServerSpecs = {
          cpu: `${selectedBareMetalConfig?.cpu || 0} Physical Core (${selectedBareMetalConfig?.cpuModel || ''})`,
          ram: `${selectedBareMetalConfig?.selectedRam || selectedBareMetalConfig?.ram || 0} GB RAM`,
          storage: `${selectedBareMetalConfig?.storage || 0} GB NVMe`,
          additionalStorage: additionalStorageEnabled && selectedAdditionalStorage ?
            `${selectedAdditionalStorage.size >= 1000
              ? `${(selectedAdditionalStorage.size / 1000).toFixed(selectedAdditionalStorage.size % 1000 === 0 ? 0 : 1)} TB`
              : `${selectedAdditionalStorage.size} GB`} ${selectedAdditionalStorage.type}` :
            null,
          bandwidth: `${selectedBareMetalConfig?.bandwidth || 0}`
        };
        break;
      case 'storage':
        selectedServerName = selectedStorageConfig?.name || 'Storage Server';
        selectedServerSpecs = {
          cpu: `${selectedStorageConfig?.cpu || 0} vCPU Cores`,
          ram: `${selectedStorageConfig?.ram || 0} GB RAM`,
          storage: `${selectedStorageConfig?.storage || 0} GB Storage`,
          bandwidth: `${selectedStorageConfig?.bandwidth || 0}`
        };
        break;
      case 'object-storage':
        selectedServerName = customStorageEnabled
          ? `Custom Object Storage (${customStorageSize} GB)`
          : selectedObjectStorageConfig?.name || 'Object Storage';
        selectedServerSpecs = {
          storage: customStorageEnabled
            ? `${customStorageSize} GB Storage`
            : `${selectedObjectStorageConfig?.storage || 0} GB Storage`,
          region: selectedObjectStorageRegion.name
        };
        break;
    }

    // Get base server pricing details
    let baseServerDetails = undefined;
    let baseServerPrice = 0;

    switch (serverTypeTab) {
      case 'virtual':
        if (selectedConfig) {
          baseServerPrice = selectedConfig.price;
          baseServerDetails = {
            name: `${selectedConfig.name} (Virtual Server)`,
            price: baseServerPrice,
            currency: currency
          };
        }
        break;
      case 'dedicated':
        if (selectedDedicatedConfig) {
          baseServerPrice = selectedDedicatedConfig.price;
          baseServerDetails = {
            name: `${selectedDedicatedConfig.name} (Dedicated Server)`,
            price: baseServerPrice,
            currency: currency
          };
        }
        break;
      case 'bare-metal':
        if (selectedBareMetalConfig) {
          baseServerPrice = selectedBareMetalConfig.price;
          baseServerDetails = {
            name: `${selectedBareMetalConfig.name} (Bare Metal Server)`,
            price: baseServerPrice,
            currency: currency
          };
        }
        break;
      case 'storage':
        if (selectedStorageConfig) {
          baseServerPrice = selectedStorageConfig.price;
          baseServerDetails = {
            name: `${selectedStorageConfig.name} (Storage Server)`,
            price: baseServerPrice,
            currency: currency
          };
        }
        break;
      case 'object-storage':
        if (customStorageEnabled) {
          baseServerPrice = customStoragePrice;
          baseServerDetails = {
            name: `Custom Object Storage (${customStorageSize} GB)`,
            price: baseServerPrice,
            currency: currency
          };
        } else if (selectedObjectStorageConfig) {
          baseServerPrice = selectedObjectStorageConfig.price;
          baseServerDetails = {
            name: `${selectedObjectStorageConfig.name} (Object Storage)`,
            price: baseServerPrice,
            currency: currency
          };
        }
        break;
    }

    // Get location pricing details
    let locationDetails = undefined;
    let currentLocation = '';

    switch (serverTypeTab) {
      case 'virtual':
        currentLocation = selectedLocation.name;
        if (selectedLocation.price > 0) {
          locationDetails = {
            name: selectedLocation.name,
            city: selectedLocation.city,
            price: selectedLocation.price,
            currency: currency
          };
        }
        break;
      case 'dedicated':
        currentLocation = selectedDedicatedLocation.name;
        if (selectedDedicatedLocation.price > 0) {
          locationDetails = {
            name: selectedDedicatedLocation.name,
            city: selectedDedicatedLocation.city,
            price: selectedDedicatedLocation.price,
            currency: currency
          };
        }
        break;
      case 'bare-metal':
        currentLocation = selectedBareMetalLocation.name;
        if (selectedBareMetalLocation.price > 0) {
          locationDetails = {
            name: selectedBareMetalLocation.name,
            city: selectedBareMetalLocation.city,
            price: selectedBareMetalLocation.price,
            currency: currency
          };
        }
        break;
      case 'storage':
        currentLocation = selectedStorageLocation.name;
        if (selectedStorageLocation.price > 0) {
          locationDetails = {
            name: selectedStorageLocation.name,
            city: selectedStorageLocation.city,
            price: selectedStorageLocation.price,
            currency: currency
          };
        }
        break;
      case 'object-storage':
        currentLocation = selectedObjectStorageRegion.name;
        if (selectedObjectStorageRegion.price > 0) {
          locationDetails = {
            name: selectedObjectStorageRegion.name,
            city: selectedObjectStorageRegion.city,
            price: selectedObjectStorageRegion.price,
            currency: currency
          };
        }
        break;
    }

    // Get operating system pricing details
    let operatingSystemDetails = undefined;
    let osPrice = 0;

    if (selectedOS) {
      if (selectedOSVersion) {
        const version = selectedOS.versions?.find(v => v.id === selectedOSVersion);
        osPrice = version?.price !== undefined ? version.price : selectedOS.price;
      } else {
        osPrice = selectedOS.price;
      }

      if (osPrice >= 0) {
        const selectedVersion = selectedOSVersion ? selectedOS.versions?.find(v => v.id === selectedOSVersion) : null;
        operatingSystemDetails = {
          name: selectedOS.name,
          version: selectedVersion?.name || selectedVersion?.version,
          price: osPrice,
          currency: currency
        };
      }
    }

    // Create the config data object
    const configData = {
      configId,
      configDate,
      serverType: serverTypeTab,
      serverName: selectedServerName,
      serverSpecs: selectedServerSpecs,
      baseServerDetails,
      location: currentLocation,
      locationDetails,
      operatingSystem: selectedOS?.name || "None",
      operatingSystemDetails,
      controlPanel: selectedControlPanel?.name || "None",
      controlPanelDetails: selectedControlPanel ? {
        name: selectedControlPanel.name,
        version: selectedCPVersion ?
          selectedControlPanel.versions?.find(v => v.id === selectedCPVersion)?.name ||
          selectedControlPanel.versions?.find(v => v.id === selectedCPVersion)?.version :
          selectedControlPanel.version,
        price: selectedCPVersion ?
          selectedControlPanel.versions?.find(v => v.id === selectedCPVersion)?.price || selectedControlPanel.price :
          selectedControlPanel.price,
        currency: currency
      } : undefined,
      applications: selectedApplications.map(app => app.name).join(', ') || "None",
      applicationsDetails: selectedApplications.length > 0 ? selectedApplications.map(app => ({
        name: app.name,
        price: app.price,
        currency: currency
      })) : undefined,
      additionalServices: {
        storage: additionalStorageEnabled && selectedAdditionalStorage ?
          `${selectedAdditionalStorage.size >= 1000
            ? `${(selectedAdditionalStorage.size / 1000).toFixed(selectedAdditionalStorage.size % 1000 === 0 ? 0 : 1)} TB`
            : `${selectedAdditionalStorage.size} GB`} ${selectedAdditionalStorage.type}` :
          "None",
        storageDetails: additionalStorageEnabled && selectedAdditionalStorage ? {
          name: `${selectedAdditionalStorage.size >= 1000
            ? `${(selectedAdditionalStorage.size / 1000).toFixed(selectedAdditionalStorage.size % 1000 === 0 ? 0 : 1)} TB`
            : `${selectedAdditionalStorage.size} GB`} ${selectedAdditionalStorage.type}`,
          price: selectedAdditionalStorage.price,
          currency: currency
        } : undefined,
        ipv4: additionalIPv4Enabled && selectedAdditionalIPv4 ?
          `${selectedAdditionalIPv4.quantity} IPv4 Address${selectedAdditionalIPv4.quantity > 1 ? 'es' : ''}` :
          "None",
        ipv4Details: additionalIPv4Enabled && selectedAdditionalIPv4 ? {
          name: `${selectedAdditionalIPv4.quantity} IPv4 Address${selectedAdditionalIPv4.quantity > 1 ? 'es' : ''}`,
          price: selectedAdditionalIPv4.price,
          currency: currency
        } : undefined,
        bandwidth: additionalBandwidthEnabled && selectedAdditionalBandwidth && serverTypeTab !== 'virtual' && serverTypeTab !== 'storage' ?
          `${selectedAdditionalBandwidth.amount} TB Additional Bandwidth` :
          "None",
        bandwidthDetails: additionalBandwidthEnabled && selectedAdditionalBandwidth && serverTypeTab !== 'virtual' && serverTypeTab !== 'storage' ? {
          name: `${selectedAdditionalBandwidth.amount} TB Additional Bandwidth`,
          price: selectedAdditionalBandwidth.price,
          currency: currency
        } : undefined,
        backups: backupSpaceEnabled && selectedBackupSpace ?
          `${selectedBackupSpace.size >= 1000
            ? `${(selectedBackupSpace.size / 1000).toFixed(selectedBackupSpace.size % 1000 === 0 ? 0 : 1)} TB`
            : `${selectedBackupSpace.size} GB`} Backup Space` :
          "None",
        backupsDetails: backupSpaceEnabled && selectedBackupSpace ? {
          name: `${selectedBackupSpace.size >= 1000
            ? `${(selectedBackupSpace.size / 1000).toFixed(selectedBackupSpace.size % 1000 === 0 ? 0 : 1)} TB`
            : `${selectedBackupSpace.size} GB`} Backup Space`,
          price: selectedBackupSpace.price,
          currency: currency
        } : undefined,
        kvm: kvmEnabled && selectedKvm ? "Yes" : "No",
        kvmDetails: kvmEnabled && selectedKvm ? {
          name: selectedKvm.name,
          price: selectedKvm.price,
          currency: currency
        } : undefined,
        managedSupport: Object.keys(enabledAdditionalServices).includes('managed-support') ? "Yes" : "No",
        managedSupportDetails: Object.keys(enabledAdditionalServices).includes('managed-support') ? {
          name: 'Managed Support',
          price: enabledAdditionalServices['managed-support'] || 0,
          currency: currency,
          variant: additionalServiceVariants['managed-support']
        } : undefined,
        ssl: Object.keys(enabledAdditionalServices).includes('ssl-certificate') ? "Yes" : "No",
        sslDetails: Object.keys(enabledAdditionalServices).includes('ssl-certificate') ? {
          name: 'SSL Certificate',
          price: enabledAdditionalServices['ssl-certificate'] || 0,
          currency: currency,
          variant: additionalServiceVariants['ssl-certificate']
        } : undefined
      },
      upgrades: {
        ram: serverTypeTab === 'bare-metal' && selectedBareMetalConfig?.selectedRam && selectedBareMetalConfig?.baseRam && selectedBareMetalConfig.selectedRam > selectedBareMetalConfig.baseRam ?
          `${selectedBareMetalConfig.baseRam} GB -> ${selectedBareMetalConfig.selectedRam} GB RAM Upgrade` :
          "None",
        ramDetails: serverTypeTab === 'bare-metal' && selectedBareMetalConfig?.selectedRam && selectedBareMetalConfig?.baseRam && selectedBareMetalConfig.selectedRam > selectedBareMetalConfig.baseRam ? {
          name: `RAM Upgrade (${selectedBareMetalConfig.baseRam} GB > ${selectedBareMetalConfig.selectedRam} GB)`,
          price: (selectedBareMetalConfig.selectedRam - selectedBareMetalConfig.baseRam) * ramPricing.pricePerGB,
          currency: currency
        } : undefined,
        gpu: serverTypeTab === 'bare-metal' && selectedBareMetalConfig?.gpu && selectedBareMetalConfig.gpu !== 'None' ?
          selectedBareMetalConfig.gpu :
          "None",
        gpuDetails: serverTypeTab === 'bare-metal' && selectedBareMetalConfig?.gpu && selectedBareMetalConfig.gpu !== 'None' ? (() => {
          const gpuConfigs = selectedBareMetalConfig.gpuConfigs || selectedBareMetalConfig.GpuConfig || [];
          const selectedGpuConfig = gpuConfigs.find((gpu: any) => gpu.name === selectedBareMetalConfig.gpu);
          let gpuPrice = 0;
          if (selectedGpuConfig?.price) {
            gpuPrice = selectedGpuConfig.price;
          } else if (gpuPricingOptions[selectedBareMetalConfig.gpu as GPUOption]) {
            gpuPrice = gpuPricingOptions[selectedBareMetalConfig.gpu as GPUOption];
          }
          return {
            name: selectedBareMetalConfig.gpu,
            price: gpuPrice,
            currency: currency
          };
        })() : undefined,
        storage: selectedCustomStorageOption ?
          `${selectedCustomStorageOption.size >= 1000
            ? `${(selectedCustomStorageOption.size / 1000).toFixed(selectedCustomStorageOption.size % 1000 === 0 ? 0 : 1)} TB`
            : `${selectedCustomStorageOption.size} GB`} ${selectedCustomStorageOption.type}` :
          "None",
        storageDetails: selectedCustomStorageOption ? {
          name: `${selectedCustomStorageOption.size >= 1000
            ? `${(selectedCustomStorageOption.size / 1000).toFixed(selectedCustomStorageOption.size % 1000 === 0 ? 0 : 1)} TB`
            : `${selectedCustomStorageOption.size} GB`} ${selectedCustomStorageOption.type} Storage Upgrade`,
          price: selectedCustomStorageOption.price,
          currency: currency
        } : undefined,
        extendedStorage: (() => {
          console.log('PDF Generation - Server Type:', serverTypeTab);
          console.log('PDF Generation - Selected Dedicated Config:', selectedDedicatedConfig);
          console.log('PDF Generation - Selected Storage Options:', selectedDedicatedConfig?.selectedStorageOptions);

          if (serverTypeTab === 'dedicated' && selectedDedicatedConfig?.selectedStorageOptions && selectedDedicatedConfig.selectedStorageOptions.length > 0) {
            const result = selectedDedicatedConfig.selectedStorageOptions.map(option => {
              const quantity = storageOptionQuantities[option.id || ''] || 1;
              const sizeDisplay = option.size >= 1000
                ? `${(option.size / 1000).toFixed(option.size % 1000 === 0 ? 0 : 1)} TB`
                : `${option.size} GB`;
              const quantityDisplay = quantity > 1 ? `${quantity} × ` : '';
              return `${quantityDisplay}${sizeDisplay} ${option.type} (+${getCurrencySymbol(currency)}${(option.price * quantity).toFixed(2)}/mo)`;
            }).join(', ');
            console.log('PDF Generation - Extended Storage Result:', result);
            return result;
          }

          if (serverTypeTab === 'bare-metal' && selectedBareMetalConfig?.selectedStorageOptions && selectedBareMetalConfig.selectedStorageOptions.length > 0) {
            const result = selectedBareMetalConfig.selectedStorageOptions.map(option => {
              const quantity = storageOptionQuantities[option.id || ''] || 1;
              const sizeDisplay = option.size >= 1000
                ? `${(option.size / 1000).toFixed(option.size % 1000 === 0 ? 0 : 1)} TB`
                : `${option.size} GB`;
              const quantityDisplay = quantity > 1 ? `${quantity} × ` : '';
              return `${quantityDisplay}${sizeDisplay} ${option.type} (+${getCurrencySymbol(currency)}${(option.price * quantity).toFixed(2)}/mo)`;
            }).join(', ');
            console.log('PDF Generation - Extended Storage Result (Bare Metal):', result);
            return result;
          }

          console.log('PDF Generation - No extended storage found, returning None');
          return "None";
        })(),
        extendedStorageDetails: (() => {
          if (serverTypeTab === 'dedicated' && selectedDedicatedConfig?.selectedStorageOptions && selectedDedicatedConfig.selectedStorageOptions.length > 0) {
            const details = {
              name: selectedDedicatedConfig.selectedStorageOptions.map(option => {
                const quantity = storageOptionQuantities[option.id || ''] || 1;
                const sizeDisplay = option.size >= 1000
                  ? `${(option.size / 1000).toFixed(option.size % 1000 === 0 ? 0 : 1)} TB`
                  : `${option.size} GB`;
                const quantityDisplay = quantity > 1 ? `${quantity} × ` : '';
                return `${quantityDisplay}${sizeDisplay} ${option.type}`;
              }).join(', '),
              price: selectedDedicatedConfig.selectedStorageOptions.reduce((total, option) => {
                const quantity = storageOptionQuantities[option.id || ''] || 1;
                return total + (option.price * quantity);
              }, 0),
              currency: currency
            };
            console.log('PDF Generation - Extended Storage Details (Dedicated):', details);
            return details;
          }

          if (serverTypeTab === 'bare-metal' && selectedBareMetalConfig?.selectedStorageOptions && selectedBareMetalConfig.selectedStorageOptions.length > 0) {
            const details = {
              name: selectedBareMetalConfig.selectedStorageOptions.map(option => {
                const quantity = storageOptionQuantities[option.id || ''] || 1;
                const sizeDisplay = option.size >= 1000
                  ? `${(option.size / 1000).toFixed(option.size % 1000 === 0 ? 0 : 1)} TB`
                  : `${option.size} GB`;
                const quantityDisplay = quantity > 1 ? `${quantity} × ` : '';
                return `${quantityDisplay}${sizeDisplay} ${option.type}`;
              }).join(', '),
              price: selectedBareMetalConfig.selectedStorageOptions.reduce((total, option) => {
                const quantity = storageOptionQuantities[option.id || ''] || 1;
                return total + (option.price * quantity);
              }, 0),
              currency: currency
            };
            console.log('PDF Generation - Extended Storage Details (Bare Metal):', details);
            return details;
          }

          console.log('PDF Generation - No extended storage details found, returning undefined');
          return undefined;
        })()
      },
      billingCycle: selectedBillingCycle.name,
      pricing: {
        baseMonthly: pricingTotals?.baseMonthlyPrice || 0,
        discount: selectedBillingCycle.discount > 0 ?
          (pricingTotals?.baseMonthlyPrice || 0) * (selectedBillingCycle.discount / 100) :
          0,
        discountPercentage: selectedBillingCycle.discount,
        total: pricingTotals?.totalBillingCyclePrice || 0,
        allBillingCycles: {
          monthly: {
            price: pricingTotals?.baseMonthlyPrice || 0,
            discount: 0,
            discountPercentage: 0
          },
          quarterly: {
            price: ((pricingTotals?.baseMonthlyPrice || 0) * 3) * (1 - 10 / 100),
            discount: ((pricingTotals?.baseMonthlyPrice || 0) * 3) * (10 / 100),
            discountPercentage: 10
          },
          halfYearly: {
            price: ((pricingTotals?.baseMonthlyPrice || 0) * 6) * (1 - 15 / 100),
            discount: ((pricingTotals?.baseMonthlyPrice || 0) * 6) * (15 / 100),
            discountPercentage: 15
          },
          yearly: {
            price: ((pricingTotals?.baseMonthlyPrice || 0) * 12) * (1 - 20 / 100),
            discount: ((pricingTotals?.baseMonthlyPrice || 0) * 12) * (20 / 100),
            discountPercentage: 20
          }
        }
      },
      selectedCurrency: currency,
    };

    try {
      // For Save Configuration: Skip database save and ID generation
      // Only download PDF for client

      // Create config data with user details for PDF
      const configDataForPDF = {
        ...configData,
        userDetails: {
          id: session.user.id,
          name: session.user.name || 'N/A',
          email: session.user.email || 'N/A'
        }
      };

      // Generate and download PDF only (no database save)
      await downloadConfigurationPDF(configDataForPDF);

      toast({
        title: "Configuration Downloaded",
        description: `Your server configuration has been downloaded successfully.`,
        variant: "default"
      });
    } catch (error) {
      console.error('Error downloading configuration:', error);
      toast({
        title: "Error Downloading Configuration",
        description: error instanceof Error ? error.message : "Failed to download configuration. Please try again.",
        variant: "destructive"
      });
    }
  };

  // Handle invoice PDF download
  const handleDownloadInvoicePDF = async () => {
    if (!invoiceData) {
      toast({
        title: "No Invoice Data",
        description: "Please generate an invoice first before downloading the PDF.",
        variant: "destructive"
      });
      return;
    }

    try {
      // Convert invoiceData to the format expected by downloadInvoicePDF
      const invoiceForPDF = {
        invoiceNumber: invoiceData.invoiceNumber,
        invoiceDate: invoiceData.invoiceDate,
        dueDate: invoiceData.dueDate,
        customerInfo: {
          name: session?.user?.name || 'Customer',
          email: session?.user?.email || 'customer@example.com'
        },
        companyInfo: {
          name: 'Nodesail',
          address: 'Old Satkhira Road, Khulna, KH 9253, Bangladesh',
          email: 'support@nodesail.com'
        },
        items: [
          {
            description: `${invoiceData.serverType.charAt(0).toUpperCase() + invoiceData.serverType.slice(1).replace('-', ' ')} Server - ${invoiceData.serverName}`,
            quantity: 1,
            unitPrice: invoiceData.pricing.baseMonthly,
            total: invoiceData.pricing.baseMonthly,
            category: 'Server Configuration'
          },
          // Add additional services as separate line items
          ...Object.entries(invoiceData.additionalServices)
            .filter(([key, value]: [string, any]) => value && value !== 'None')
            .map(([key, value]: [string, any]) => ({
              description: `${key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}: ${value}`,
              quantity: 1,
              unitPrice: 0, // These are typically included in base price
              total: 0,
              category: 'Additional Services'
            }))
        ],
        subtotal: invoiceData.pricing.baseMonthly,
        tax: 0,
        total: invoiceData.pricing.total,
        currency: currency,
        notes: `Billing Cycle: ${invoiceData.billingCycle}${invoiceData.pricing.discount > 0 ? `\nDiscount Applied: ${invoiceData.pricing.discountPercentage}% (${formatPrice(invoiceData.pricing.discount)})` : ''}`
      };

      await downloadInvoicePDF(invoiceForPDF, currency, formatPrice);
    } catch (error) {
      console.error('Error downloading invoice PDF:', error);
      toast({
        title: "Download Failed",
        description: "Failed to download invoice PDF. Please try again.",
        variant: "destructive"
      });
    }
  };

  // Helper function to filter out fallback IDs before sending to database
  const getValidConfigurationId = (config: any): string | null => {
    if (!config || !config.id) return null;
    const fallbackIds = ['fallback-1', 'fallback-2', '1', '2', '3', '4'];
    if (fallbackIds.includes(config.id)) {
      return null;
    }
    return config.id;
  };

  // Remove loading screen - always show UI immediately
  // if (isLoading) {
  //   return (
  //     <div className="flex items-center justify-center h-64">
  //       <Loader2 className="w-10 h-10 animate-spin text-primary" />
  //       <span className="ml-4 text-lg">Loading pricing data...</span>
  //       </div>
  //   );
  // }

  // Add a function to handle server type changes
  const handleServerTypeChange = (type: string) => {
    // Only proceed if changing to a different type
    if (type === serverTypeTab) return;

    // Set the new server type
    setServerTypeTab(type);

    // Reset GPU if we're not selecting bare metal
    if (type !== 'bare-metal' && selectedBareMetalConfig && selectedBareMetalConfig.gpu) {
      // Create a new copy of the configuration without the GPU
      setSelectedBareMetalConfig({
        ...selectedBareMetalConfig,
        gpu: 'None'
      });
    }

    // Reset additional configurations if no options are available for the selected server type
    if (additionalStorageEnabled && additionalStorageOptions.filter(option => !option.serverType || option.serverType === type).length === 0) {
      setAdditionalStorageEnabled(false);
      setSelectedAdditionalStorage(null);
    }

    if (additionalIPv4Enabled && additionalIPv4Options.filter(option => !option.serverType || option.serverType === type).length === 0) {
      setAdditionalIPv4Enabled(false);
      setSelectedAdditionalIPv4(null);
    }

    if (additionalBandwidthEnabled && additionalBandwidthOptions.filter(option => !option.serverType || option.serverType === type).length === 0) {
      setAdditionalBandwidthEnabled(false);
      setSelectedAdditionalBandwidth(null);
    }

    if (backupSpaceEnabled && backupSpaceOptions.filter(option => !option.serverType || option.serverType === type).length === 0) {
      setBackupSpaceEnabled(false);
      setSelectedBackupSpace(null);
    }

    if (kvmEnabled && kvmOptions.filter(option => !option.serverType || option.serverType === type).length === 0) {
      setKvmEnabled(false);
      setSelectedKvm(null);
    }

    // Handle different server types
    switch (type) {
      case 'virtual':
        // Ensure there's a selected configuration for virtual servers
        if (!selectedConfig && serverConfigurations.length > 0) {
          // Find first non-free tier configuration
          const regularConfigs = serverConfigurations.filter(config => !config.isFree);
          if (regularConfigs.length > 0) {
            setSelectedConfig(regularConfigs[0]);
          } else if (serverConfigurations.length > 0) {
            // Fallback to any config if no regular ones exist
            setSelectedConfig(serverConfigurations[0]);
          } else {
            // Don't use fallback - keep empty to show skeleton loading
            console.log('No configurations available, showing skeleton loading');
          }
        }
        break;
      case 'dedicated':
        setDedicatedServerEnabled(true);
        if (dedicatedServerConfigs.length > 0) {
          setSelectedDedicatedConfig(dedicatedServerConfigs[0]);
        }
        break;
      case 'bare-metal':
        setBareMetalServerEnabled(true);
        if (bareMetalConfigs.length > 0) {
          setSelectedBareMetalConfig(bareMetalConfigs[0]);

          // Set default bare metal location with emphasis on European location (free)
          const europeLocation = dedicatedServerLocations.find(loc =>
            loc.name.toLowerCase().includes('europe') ||
            loc.region?.toLowerCase().includes('europe')
          );

          // If Europe location is found, select it; otherwise use first location
          if (europeLocation) {
            setSelectedBareMetalLocation(europeLocation);
          } else if (dedicatedServerLocations.length > 0) {
            setSelectedBareMetalLocation(dedicatedServerLocations[0]);
          }
        }
        break;
      case 'storage':
        setStorageServerEnabled(true);
        if (storageServerConfigs.length > 0 && !selectedStorageConfig) {
          setSelectedStorageConfig(storageServerConfigs[0]);
        }
        break;
      case 'object-storage':
        setObjectStorageEnabled(true);
        if (objectStorageConfigs.length > 0 && !selectedObjectStorageConfig) {
          setSelectedObjectStorageConfig(objectStorageConfigs[0]);
        }
        break;
    }

    // Fetch additional configurations for the newly selected server type
    const fetchAdditionalOptions = async () => {
      console.log(`Fetching additional options for server type: ${type}`);

      // Reset selections when server type changes
      setSelectedAdditionalIPv4(null);
      setSelectedAdditionalStorage(null);
      setSelectedAdditionalBandwidth(null);
      setSelectedBackupSpace(null);
      setSelectedKvm(null);

      try {
        // Fetch additional IPv4 options for the new server type
        const ipv4Response = await fetch(`/api/pricing/additional-ipv4?public=true&serverType=${type}`);
        if (ipv4Response.ok) {
          const ipv4Data = await ipv4Response.json();
          console.log(`Loaded IPv4 options for ${type}:`, ipv4Data);
          setAdditionalIPv4Options(ipv4Data);
        }

        // Fetch additional storage options for the new server type
        const storageResponse = await fetch(`/api/pricing/additional-storage?public=true&serverType=${type}`);
        if (storageResponse.ok) {
          const storageData = await storageResponse.json();
          console.log(`Loaded storage options for ${type}:`, storageData);
          setAdditionalStorageOptions(storageData);
        }

        // Fetch additional bandwidth options for the new server type
        const bandwidthResponse = await fetch(`/api/pricing/additional-bandwidth?public=true&serverType=${type}`);
        if (bandwidthResponse.ok) {
          const bandwidthData = await bandwidthResponse.json();
          console.log(`Loaded bandwidth options for ${type}:`, bandwidthData);

          // Check if we're dealing with dedicated servers
          console.log(`[DEBUG] Loaded bandwidth options for ${type}:`, bandwidthData);
          console.log(`[DEBUG] Number of bandwidth options:`, bandwidthData.length);
          // Show all bandwidth options for the server type without filtering
          setAdditionalBandwidthOptions(bandwidthData);
        }

        // Fetch backup space options for the new server type
        const backupResponse = await fetch(`/api/pricing/backup-space?public=true&serverType=${type}`);
        console.log(`[DEBUG] Fetching backup space for ${type}, response status:`, backupResponse.status);
        if (backupResponse.ok) {
          const backupData = await backupResponse.json();
          console.log(`[DEBUG] Loaded backup options for ${type}:`, backupData);
          console.log(`[DEBUG] Number of backup options:`, backupData.length);
          setBackupSpaceOptions(backupData);
        } else {
          console.error(`[DEBUG] Failed to fetch backup space options for ${type}`);
        }

        // Fetch KVM options for the new server type
        const kvmResponse = await fetch(`/api/pricing/kvm?public=true&serverType=${type}`);
        if (kvmResponse.ok) {
          const kvmData = await kvmResponse.json();
          console.log(`Loaded KVM options for ${type}:`, kvmData);
          setKvmOptions(kvmData);
        }
      } catch (error) {
        console.error('Error fetching additional options:', error);
      }
    };

    // Call the function to fetch additional options
    fetchAdditionalOptions();
  };

  // Add a handleGpuChange function within the PricingCalculator component
  const handleGpuChange = (value: string) => {
    if (selectedBareMetalConfig) {
      // Create a copy of the selected config with the GPU properly updated
      const updatedConfig = {
        ...selectedBareMetalConfig,
        gpu: value as GPUOption
      };

      // Update the state with the new configuration
      setSelectedBareMetalConfig(updatedConfig);
    }
  };

  // Add a RAM selection handler
  const handleRamChange = (value: string) => {
    if (selectedBareMetalConfig) {
      // Parse the RAM size from the string value
      const ramSize = parseInt(value);

      // Create a copy of the selected config with the RAM properly updated
      const updatedConfig = {
        ...selectedBareMetalConfig,
        selectedRam: ramSize
      };

      // Update the state with the new configuration
      setSelectedBareMetalConfig(updatedConfig);
    }
  };

  // Add a handleStorageChange function after the handleRamChange function
  const handleStorageChange = (value: string, serverConfig: any) => {
    if (serverTypeTab === 'bare-metal' && selectedBareMetalConfig) {
      // Parse the storage size and type from the value (format: "size type")
      const [size, type] = value.split(' ');
      const storageSize = parseInt(size);

      // Create a copy of the selected config with the storage properly updated
      const updatedConfig = {
        ...selectedBareMetalConfig,
        selectedStorage: storageSize,
        selectedStorageType: type
      };

      // Update the state with the new configuration
      setSelectedBareMetalConfig(updatedConfig);

      console.log(`Storage changed to ${storageSize} ${type} for server ${selectedBareMetalConfig.name}`);
    }
  };

  return (
    <div className="pricing-calculator-container bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden text-slate-800 dark:text-slate-200">
      {/* Global styles for better mobile responsiveness and skeleton animations */}
      <style jsx global>{`
        @media (max-width: 640px) {
          .storage-checkbox-wrapper {
            padding: 8px 4px;
          }
          
          /* Ensure the popover displays correctly on small screens */
          [data-radix-popper-content-wrapper] {
            z-index: 999 !important;
            max-width: 90vw !important;
          }
        }
        
        /* Enhanced Skeleton Animations */
        @keyframes tableShimmer {
          0% { 
            transform: translateX(-100%);
            opacity: 0;
          }
          50% {
            opacity: 0.6;
          }
          100% { 
            transform: translateX(200%);
            opacity: 0;
          }
        }
        
        @keyframes tablePulse {
          0%, 100% { 
            opacity: 0.5;
          }
          50% { 
            opacity: 0.8;
          }
        }
        
        .table-skeleton {
          position: relative;
          overflow: hidden;
          background: linear-gradient(
            90deg,
            rgba(var(--primary), 0.08) 0%,
            rgba(var(--primary), 0.12) 50%,
            rgba(var(--primary), 0.08) 100%
          );
          animation: tablePulse 2s ease-in-out infinite;
        }
        
        .table-skeleton::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(255, 255, 255, 0.3) 50%,
            transparent 100%
          );
          animation: tableShimmer 2s infinite;
        }
        
        .dark .table-skeleton::after {
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(255, 255, 255, 0.15) 50%,
            transparent 100%
          );
        }
        
        @keyframes locationShimmer {
          0% { 
            transform: translateX(-100%);
            opacity: 0;
          }
          50% {
            opacity: 0.7;
          }
          100% { 
            transform: translateX(200%);
            opacity: 0;
          }
        }
        
        @keyframes locationPulse {
          0%, 100% { 
            opacity: 0.6;
          }
          50% { 
            opacity: 0.9;
          }
        }
        
        .location-skeleton {
          position: relative;
          overflow: hidden;
          background: linear-gradient(
            90deg,
            rgba(var(--primary), 0.1) 0%,
            rgba(var(--primary), 0.15) 50%,
            rgba(var(--primary), 0.1) 100%
          );
          animation: locationPulse 2s ease-in-out infinite;
        }
        
        .location-skeleton::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(255, 255, 255, 0.4) 50%,
            transparent 100%
          );
          animation: locationShimmer 2s infinite;
        }
        
        .dark .location-skeleton::after {
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(255, 255, 255, 0.2) 50%,
            transparent 100%
          );
        }
      `}</style>

      {/* Progress bar with improved edge fitting */}
      <div className="w-full h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300 ease-in-out"
          style={{
            width: `${Math.max(0, Math.min(calculateProgress() - 1, 99))}%`,
            marginLeft: '0.5%',
            background: 'linear-gradient(to right, rgba(37, 99, 235, 0) 0%, rgba(37, 99, 235, 0.7) 5%, rgba(37, 99, 235, 1) 15%, rgba(37, 99, 235, 1) 85%, rgba(37, 99, 235, 0.7) 95%, rgba(37, 99, 235, 0) 100%)',
            boxShadow: '0 0 3px rgba(37, 99, 235, 0.4)'
          }}
        ></div>
      </div>



      <Tabs
        value={activeStep}
        onValueChange={setActiveStep}
        className="w-full tabs-container"
        style={{
          position: 'relative',
          zIndex: 1
        }}
      >
        <TabsList
          className="grid w-full grid-cols-3 rounded-none bg-white dark:bg-slate-900 p-0 h-auto border-b border-slate-200 dark:border-slate-700"
          style={{
            position: 'relative',
            zIndex: 10,
            pointerEvents: 'auto'
          }}
        >
          <TabsTrigger
            value="server"
            className="w-full data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900/30 data-[state=active]:text-blue-700 dark:data-[state=active]:text-blue-300 data-[state=active]:border data-[state=active]:border-blue-300 dark:data-[state=active]:border-blue-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 py-4 px-6 flex items-center justify-center gap-2 text-sm font-medium cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition-all duration-200 rounded-none border border-slate-300 dark:border-slate-600"
            style={{
              pointerEvents: 'auto',
              userSelect: 'none'
            }}
          >
            <Server className="h-4 w-4" />
            <span className="hidden sm:inline">Server Configuration</span>
            <span className="sm:hidden">Server</span>
          </TabsTrigger>
          <TabsTrigger
            value="software"
            className="w-full data-[state=active]:bg-green-100 dark:data-[state=active]:bg-green-900/30 data-[state=active]:text-green-700 dark:data-[state=active]:text-green-300 data-[state=active]:border data-[state=active]:border-green-300 dark:data-[state=active]:border-green-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 py-4 px-6 flex items-center justify-center gap-2 text-sm font-medium cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition-all duration-200 rounded-none border border-slate-300 dark:border-slate-600"
            style={{
              pointerEvents: 'auto',
              userSelect: 'none'
            }}
          >
            <Settings2 className="h-4 w-4" />
            <span className="hidden sm:inline">Software & Add-ons</span>
            <span className="sm:hidden">Software</span>
          </TabsTrigger>
          <TabsTrigger
            value="pricing"
            className="w-full data-[state=active]:bg-purple-100 dark:data-[state=active]:bg-purple-900/30 data-[state=active]:text-purple-700 dark:data-[state=active]:text-purple-300 data-[state=active]:border data-[state=active]:border-purple-300 dark:data-[state=active]:border-purple-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 py-4 px-6 flex items-center justify-center gap-2 text-sm font-medium cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition-all duration-200 rounded-none border border-slate-300 dark:border-slate-600"
            style={{
              pointerEvents: 'auto',
              userSelect: 'none'
            }}
          >
            <Calculator className="h-4 w-4" />
            <span className="hidden sm:inline">Pricing Summary</span>
            <span className="sm:hidden">Pricing</span>
          </TabsTrigger>
        </TabsList>

        {/* Remove the current plan display from header */}

        <div className="p-1 pt-0 bg-white dark:bg-slate-900">
          <TabsContent value="server">

            {/* Free Tier Banner removed */}

            {/* Server Type Tabs */}
            <div className="mb-2">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                <div
                  className={`px-2 pt-1 pb-0 rounded-lg cursor-pointer transition-all border 
                      ${serverTypeTab === 'virtual'
                      ? 'bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-600/50'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-700'
                    }`}
                  onClick={() => handleServerTypeChange('virtual')}
                >
                  <div className="flex flex-col items-center text-center">
                    <p className="font-semibold text-base text-slate-800 dark:text-slate-200">Virtual Server</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Shared resources</p>
                  </div>
                </div>

                <div
                  className={`px-2 pt-1 pb-0 rounded-lg cursor-pointer transition-all border 
                      ${serverTypeTab === 'dedicated'
                      ? 'bg-purple-50 dark:bg-purple-900/10 border-purple-200 dark:border-purple-600/50'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-purple-400 dark:hover:border-purple-700'
                    }`}
                  onClick={() => handleServerTypeChange('dedicated')}
                >
                  <div className="flex flex-col items-center text-center">
                    <p className="font-semibold text-base text-slate-800 dark:text-slate-200">Dedicated Server</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Full server access</p>
                  </div>
                </div>

                <div
                  className={`px-2 pt-1 pb-0 rounded-lg cursor-pointer transition-all border 
                      ${serverTypeTab === 'bare-metal'
                      ? 'bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-600/50'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-amber-400 dark:hover:border-amber-700'
                    }`}
                  onClick={() => handleServerTypeChange('bare-metal')}
                >
                  <div className="flex flex-col items-center text-center">
                    <p className="font-semibold text-base text-slate-800 dark:text-slate-200">Bare Metal</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Dedicated hardware</p>
                  </div>
                </div>

                <div
                  className={`px-2 pt-1 pb-0 rounded-lg cursor-pointer transition-all border 
                      ${serverTypeTab === 'storage'
                      ? 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-600/50'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-green-400 dark:hover:border-green-700'
                    }`}
                  onClick={() => handleServerTypeChange('storage')}
                >
                  <div className="flex flex-col items-center text-center">
                    <p className="font-semibold text-base text-slate-800 dark:text-slate-200">Storage Server</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">For large data storage</p>
                  </div>
                </div>

                <div
                  className={`px-2 pt-1 pb-0 rounded-lg cursor-pointer transition-all border 
                      ${serverTypeTab === 'object-storage'
                      ? 'bg-indigo-50 dark:bg-indigo-900/10 border-indigo-200 dark:border-indigo-600/50'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-700'
                    }`}
                  onClick={() => handleServerTypeChange('object-storage')}
                >
                  <div className="flex flex-col items-center text-center">
                    <p className="font-semibold text-base text-slate-800 dark:text-slate-200">Object Storage</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Scalable cloud storage</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Dynamic Server Configuration Based on Tab */}
            {serverTypeTab === 'virtual' && (
              <div className="mb-6 overflow-hidden">
                <div className="relative overflow-x-auto sm:rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      <tr>
                        <th scope="col" className="px-3 sm:px-6 py-3">Model</th>
                        <th scope="col" className="px-3 sm:px-6 py-3">CPU</th>
                        <th scope="col" className="px-3 sm:px-6 py-3">RAM</th>
                        <th scope="col" className="px-3 sm:px-6 py-3 min-w-[160px] w-[180px] max-w-[220px]">Storage</th>
                        <th scope="col" className="px-3 sm:px-6 py-3">Bandwidth</th>
                        <th scope="col" className="px-3 sm:px-6 py-3">Port</th>
                        <th scope="col" className="px-3 sm:px-6 py-3">Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {virtualServerLoading ?
                        // Enhanced Skeleton loading rows while loading
                        Array.from({ length: 4 }).map((_, index) => (
                          <tr key={`skeleton-virtual-${index}`} className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                            <td className="px-3 sm:px-6 py-4">
                              <div className="space-y-2">
                                <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100}ms` }}></div>
                                <div className="h-3 table-skeleton rounded w-3/4 bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 50}ms` }}></div>
                              </div>
                            </td>
                            <td className="px-3 sm:px-6 py-4">
                              <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 100}ms` }}></div>
                            </td>
                            <td className="px-4 sm:px-6 py-4">
                              <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 150}ms` }}></div>
                            </td>
                            <td className="px-4 sm:px-6 py-4">
                              <div className="h-9 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 200}ms` }}></div>
                            </td>
                            <td className="px-4 sm:px-6 py-4">
                              <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 250}ms` }}></div>
                            </td>
                            <td className="px-4 sm:px-6 py-4">
                              <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 300}ms` }}></div>
                            </td>
                            <td className="px-3 sm:px-6 py-4">
                              <div className="h-6 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 350}ms` }}></div>
                            </td>
                          </tr>
                        ))
                        :
                        serverConfigurations.map((config, index) => (
                          <tr
                            key={config.id}
                            className={`border-t border-slate-200 dark:border-slate-700 ${selectedConfig && selectedConfig.id === config.id
                              ? 'bg-blue-100 dark:bg-blue-800/30 border-l-4 border-l-blue-500 dark:border-l-blue-400'
                              : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700'
                              } cursor-pointer transition-all`}
                            onClick={(e) => {
                              // Don't trigger selection if clicking on a dropdown or button
                              if (e.target && (
                                (e.target as HTMLElement).closest('button') ||
                                (e.target as HTMLElement).closest('[role="combobox"]') ||
                                (e.target as HTMLElement).closest('.popover-trigger') ||
                                (e.target as HTMLElement).closest('select')
                              )) {
                                return;
                              }

                              // Always set the config, never unselect
                              setSelectedConfig(config);
                              // Sync the selected storage type with the server-specific selection
                              const serverStorage = serverStorageSelections[config.id];
                              if (serverStorage) {
                                setSelectedStorageType(serverStorage.type as 'NVMe' | 'SSD');
                                setSelectedCustomStorageOption(serverStorage.customOption);
                              } else {
                                // If no storage selection exists for this server, create one with default type NVMe or server's default
                                const defaultType = config.storageType || 'NVMe';
                                setSelectedStorageType(defaultType as 'NVMe' | 'SSD');
                                setServerStorageSelections(prev => ({
                                  ...prev,
                                  [config.id]: { type: defaultType, customOption: null }
                                }));
                              }
                            }}
                          >
                            <td className="px-3 sm:px-6 py-4">
                              <div className="space-y-2">
                                <div className="font-medium dark:text-white flex items-center">
                                  {config.name}
                                </div>
                                <div className="flex flex-col gap-1">
                                  {config.tags && config.tags.map((tag, i) => (
                                    <span
                                      key={i}
                                      className={`inline-block text-xs px-2 py-0.5 rounded ${tag === 'Serious Power Small Price'
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-green-100 text-green-800'
                                        }`}
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </td>
                            <td className="px-3 sm:px-6 py-4 text-slate-700 dark:text-slate-300">
                              {config.cpu} vCPU Cores
                            </td>
                            <td className="px-4 sm:px-6 py-4 text-slate-700 dark:text-slate-300">
                              <div className="flex flex-col">
                                <span className="font-medium">{config.ram} GB RAM</span>
                              </div>
                            </td>
                            <td className="px-4 sm:px-6 py-4 text-slate-700 dark:text-slate-300">
                              <div className="flex flex-col">
                                <Popover onOpenChange={(open) => {
                                  // We don't need to do anything special when opening/closing
                                }}>
                                  <PopoverTrigger asChild>
                                    <Button variant="outline" className="h-auto min-h-9 py-1 px-2 bg-white dark:bg-slate-700 justify-between w-full overflow-hidden text-ellipsis">
                                      <span className="truncate mr-1">
                                        {(() => {
                                          const serverStorage = serverStorageSelections[config.id];

                                          // If custom storage option is selected
                                          if (serverStorage?.customOption) {
                                            const size = serverStorage.customOption.size;
                                            const displaySize = size >= 1000
                                              ? `${(size / 1000).toFixed(size % 1000 === 0 ? 0 : 1)} TB`
                                              : `${size} GB`;
                                            return `${displaySize} ${serverStorage.customOption.type}`;
                                          }

                                          // If SSD is selected (alternative storage)
                                          if (serverStorage?.type === 'SSD') {
                                            const size = config.alternativeStorage ?? config.defaultStorageSize ?? config.storage ?? 20;
                                            const displaySize = size >= 1000
                                              ? `${(size / 1000).toFixed(size % 1000 === 0 ? 0 : 1)} TB`
                                              : `${size} GB`;
                                            return `${displaySize} SSD`;
                                          }

                                          // Default to NVMe (primary storage)
                                          const size = config.storage ?? config.primaryStorageSize ?? config.defaultStorageSize ?? 20;
                                          const displaySize = size >= 1000
                                            ? `${(size / 1000).toFixed(size % 1000 === 0 ? 0 : 1)} TB`
                                            : `${size} GB`;
                                          return `${displaySize} NVMe`;
                                        })()}
                                      </span>
                                      <ChevronDown className="ml-1 h-4 w-4 shrink-0 opacity-50 flex-shrink-0" />
                                    </Button>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-full max-w-[300px] sm:w-[300px] p-4 max-h-[350px] overflow-y-auto z-[999] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl">
                                    <div className="space-y-2">
                                      <div className="text-sm font-medium pb-2 border-b border-slate-200 dark:border-slate-700">
                                        Storage Options
                                      </div>

                                      {/* Base Storage Options */}
                                      <div
                                        className={`flex items-center gap-2 p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer ${serverStorageSelections[config.id]?.type === 'NVMe' && !serverStorageSelections[config.id]?.customOption ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                                          }`}
                                        onClick={() => {
                                          const newSelection = {
                                            type: 'NVMe',
                                            customOption: null
                                          };

                                          setServerStorageSelections(prev => ({
                                            ...prev,
                                            [config.id]: newSelection
                                          }));

                                          // Always update the current selection if this is the selected config
                                          if (selectedConfig && selectedConfig.id === config.id) {
                                            setSelectedCustomStorageOption(null);
                                            setSelectedStorageType('NVMe');
                                          }

                                          // Force re-render by updating a timestamp
                                          setServerStorageSelections(prev => ({ ...prev }));
                                        }}
                                      >
                                        <input
                                          type="radio"
                                          className="h-4 w-4 flex-shrink-0"
                                          checked={serverStorageSelections[config.id]?.type === 'NVMe' && !serverStorageSelections[config.id]?.customOption}
                                          onChange={() => { }} // React requires an onChange handler
                                        />
                                        <span className="text-sm flex-grow flex items-center justify-between w-full">
                                          <span>{config.storage >= 1000
                                            ? `${(config.storage / 1000).toFixed(config.storage % 1000 === 0 ? 0 : 1)} TB`
                                            : `${config.storage || config.primaryStorageSize || config.defaultStorageSize || 20} GB`} NVMe</span>
                                          <span className="text-xs text-green-600 dark:text-green-400 ml-2">Base</span>
                                        </span>
                                      </div>

                                      <div
                                        className={`flex items-center gap-2 p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer ${serverStorageSelections[config.id]?.type === 'SSD' && !serverStorageSelections[config.id]?.customOption ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                                          }`}
                                        onClick={() => {
                                          const newSelection = {
                                            type: 'SSD',
                                            customOption: null
                                          };

                                          setServerStorageSelections(prev => ({
                                            ...prev,
                                            [config.id]: newSelection
                                          }));

                                          // Always update the current selection if this is the selected config
                                          if (selectedConfig && selectedConfig.id === config.id) {
                                            setSelectedCustomStorageOption(null);
                                            setSelectedStorageType('SSD');
                                          }

                                          // Force re-render by updating a timestamp
                                          setServerStorageSelections(prev => ({ ...prev }));
                                        }}
                                      >
                                        <input
                                          type="radio"
                                          className="h-4 w-4 flex-shrink-0"
                                          checked={serverStorageSelections[config.id]?.type === 'SSD' && !serverStorageSelections[config.id]?.customOption}
                                          onChange={() => { }} // React requires an onChange handler
                                        />
                                        <span className="text-sm flex-grow flex items-center justify-between w-full">
                                          <span>{(config.alternativeStorage ?? 0) >= 1000
                                            ? `${((config.alternativeStorage ?? 0) / 1000).toFixed((config.alternativeStorage ?? 0) % 1000 === 0 ? 0 : 1)} TB`
                                            : `${config.alternativeStorage ?? config.defaultStorageSize ?? config.storage ?? 20} GB`} SSD</span>
                                          <span className="text-xs text-green-600 dark:text-green-400 ml-2">Alternative</span>
                                        </span>
                                      </div>

                                      {/* Custom Storage Options with pricing */}
                                      {config.storageOptions && config.storageOptions.length > 0 && (
                                        <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-700">
                                          <div className="text-sm font-medium pb-2">
                                            Upgrade Options
                                          </div>
                                          {config.storageOptions.map((option: any, index: number) => (
                                            <div
                                              key={`storage-${config.id}-${option.type}-${option.size}`}
                                              className={`flex items-center gap-2 p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer ${serverStorageSelections[config.id]?.customOption?.size === option.size &&
                                                serverStorageSelections[config.id]?.customOption?.type === option.type
                                                ? 'bg-blue-50 dark:bg-blue-900/20'
                                                : ''
                                                }`}
                                              onClick={() => {
                                                const newSelection = {
                                                  type: option.type as 'NVMe' | 'SSD',
                                                  customOption: option
                                                };

                                                setServerStorageSelections(prev => ({
                                                  ...prev,
                                                  [config.id]: newSelection
                                                }));

                                                // Always update the current selection if this is the selected config
                                                if (selectedConfig && selectedConfig.id === config.id) {
                                                  setSelectedCustomStorageOption(option);
                                                  setSelectedStorageType(option.type as 'NVMe' | 'SSD');
                                                }

                                                // Force re-render by updating a timestamp
                                                setServerStorageSelections(prev => ({ ...prev }));
                                              }}
                                            >
                                              <input
                                                type="radio"
                                                className="h-4 w-4 flex-shrink-0"
                                                checked={
                                                  serverStorageSelections[config.id]?.customOption?.size === option.size &&
                                                  serverStorageSelections[config.id]?.customOption?.type === option.type
                                                }
                                                onChange={() => { }} // React requires an onChange handler
                                              />
                                              <span className="text-sm flex-grow flex items-center justify-between w-full">
                                                <span>{option.size >= 1000
                                                  ? `${(option.size / 1000).toFixed(option.size % 1000 === 0 ? 0 : 1)} TB`
                                                  : `${option.size} GB`} {option.type}</span>
                                                <span className="text-xs text-blue-600 dark:text-blue-400 ml-2">{`+${formatPrice(option.price)}/mo`}</span>
                                              </span>
                                            </div>
                                          ))}
                                        </div>
                                      )}

                                      <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-700">
                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                          Select a storage configuration for this server
                                        </div>
                                      </div>
                                    </div>
                                  </PopoverContent>
                                </Popover>
                              </div>
                            </td>
                            <td className="px-4 sm:px-6 py-4 text-slate-700 dark:text-slate-300">
                              <div className="flex flex-col">
                                <span className="font-medium">
                                  {config.bandwidth}
                                </span>
                                {config.bandwidthDescription ? (
                                  <span className="text-xs text-blue-600 dark:text-blue-400">{config.bandwidthDescription}</span>
                                ) : config.dataTransferNote ? (
                                  <span className="text-xs text-blue-600 dark:text-blue-400">{config.dataTransferNote}</span>
                                ) : null}
                              </div>
                            </td>
                            <td className="px-4 sm:px-6 py-4 text-slate-700 dark:text-slate-300">
                              {config.port || '1 Gbps'}
                            </td>
                            <td className="px-3 sm:px-6 py-4">
                              <div className="flex flex-col">
                                <span className="font-semibold text-lg text-slate-800 dark:text-white flex items-center flex-wrap">
                                  {formatPrice(config.price)} <span className="text-sm text-slate-500 dark:text-slate-400 ml-1 whitespace-nowrap">/ month</span>
                                </span>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Dedicated Server Configuration */}
            {serverTypeTab === 'dedicated' && (
              <div className="mb-6 overflow-hidden">
                <div className="relative overflow-x-auto rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      <tr>
                        <th scope="col" className="px-6 py-4">Model</th>
                        <th scope="col" className="px-6 py-4">CPU</th>
                        <th scope="col" className="px-6 py-4">RAM</th>
                        <th scope="col" className="px-6 py-4 min-w-[160px] w-[180px] max-w-[220px]">Storage</th>
                        <th scope="col" className="px-6 py-4">Bandwidth</th>
                        <th scope="col" className="px-6 py-4">Port</th>
                        <th scope="col" className="px-6 py-4">Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dedicatedServerLoading ?
                        Array.from({ length: 3 }).map((_, index) => (
                          <tr key={`skeleton-dedicated-${index}`} className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                            <td className="px-6 py-4">
                              <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100}ms` }}></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="space-y-2">
                                <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 50}ms` }}></div>
                                <div className="h-3 table-skeleton rounded w-3/4 bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 100}ms` }}></div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 150}ms` }}></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-9 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 200}ms` }}></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 250}ms` }}></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 300}ms` }}></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-6 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 350}ms` }}></div>
                            </td>
                          </tr>
                        ))
                        : dedicatedServerConfigs.map((config) => (
                          <tr
                            key={config.id}
                            className={`border-t border-slate-200 dark:border-slate-700 ${selectedDedicatedConfig && selectedDedicatedConfig.id === config.id
                              ? 'bg-purple-100 dark:bg-purple-800/30 border-l-4 border-l-purple-500 dark:border-l-purple-400'
                              : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700'
                              } cursor-pointer transition-all`}
                            onClick={(e) => {
                              // Don't trigger selection if clicking on a dropdown or button
                              if (e.target && (
                                (e.target as HTMLElement).closest('button') ||
                                (e.target as HTMLElement).closest('[role="combobox"]') ||
                                (e.target as HTMLElement).closest('.popover-trigger')
                              )) {
                                return;
                              }
                              // Always set the config, never unselect
                              console.log("Dedicated server selected, updating bandwidth options");
                              setSelectedDedicatedConfig(config);

                              // Clear any existing bandwidth selection
                              setSelectedAdditionalBandwidth(null);

                              // For backwards compatibility, we might need to ensure bandwidthOptions exists
                              if (config && !config.bandwidthOptions) {
                                console.log("No bandwidth options found in server config");
                              }
                            }}
                          >
                            <td className="px-6 py-4">
                              <div className="space-y-2">
                                <div className="font-medium dark:text-white flex items-center">
                                  {config.name}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                              {config.cpuModel ? (
                                <div className="flex flex-col">
                                  <span>{config.cpu} Physical Core{config.cpu > 1 ? 's' : ''}</span>
                                  <span className="text-xs text-blue-600 dark:text-blue-400">{config.cpuModel}</span>
                                </div>
                              ) : (
                                <span>{config.cpu} Physical Cores</span>
                              )}
                            </td>
                            <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                              <div className="flex flex-col">
                                <span className="font-medium">{config.ram} GB</span>
                                {/* Removing RAM type display */}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                              <div className="flex flex-col">
                                <Popover onOpenChange={(open) => {
                                  // We don't need to do anything special when opening/closing
                                  // Just ensure we don't lose state by not doing any cleanup
                                }}>
                                  <PopoverTrigger asChild>
                                    <Button variant="outline" className="h-auto min-h-9 py-1 px-2 bg-white dark:bg-slate-700 justify-between w-full overflow-hidden text-ellipsis">
                                      <span className="truncate mr-1">
                                        {selectedDedicatedConfig && selectedDedicatedConfig.id === config.id && selectedDedicatedConfig.selectedStorageOptions && selectedDedicatedConfig.selectedStorageOptions.length > 0
                                          ? selectedDedicatedConfig.selectedStorageOptions.length > 1
                                            ? "Multiple Selected"
                                            : selectedDedicatedConfig.selectedStorageOptions.map(option =>
                                              `${option.size >= 1000 ? `${(option.size / 1000).toFixed(option.size % 1000 === 0 ? 0 : 1)} TB` : `${option.size} GB`} ${option.type}`
                                            ).join(', ')
                                          : `${config.storage >= 1000 ? `${(config.storage / 1000).toFixed(config.storage % 1000 === 0 ? 0 : 1)} TB` : `${config.storage} GB`} NVMe`
                                        }
                                      </span>
                                      <ChevronDown className="ml-1 h-4 w-4 shrink-0 opacity-50 flex-shrink-0" />
                                    </Button>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-full max-w-[300px] sm:w-[300px] p-4 max-h-[350px] overflow-y-auto z-[999] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl">
                                    <div className="space-y-2">
                                      <div className="text-sm font-medium pb-2 border-b border-slate-200 dark:border-slate-700">
                                        Storage Options
                                      </div>

                                      {/* Base storage option always shown first */}
                                      <div className="flex items-center gap-2 p-2 rounded storage-checkbox-wrapper">
                                        <div className="flex-shrink-0 w-4 h-4"></div>
                                        <span className="text-sm flex-grow flex items-center justify-between w-full">
                                          <span className="font-medium">{`${config.storage >= 1000 ? `${(config.storage / 1000).toFixed(config.storage % 1000 === 0 ? 0 : 1)} TB` : `${config.storage} GB`} NVMe`}</span>
                                          <span className="text-xs text-green-600 dark:text-green-400">Included</span>
                                        </span>
                                      </div>

                                      {/* Additional storage options */}
                                      {(config.storageConfigs && Array.isArray(config.storageConfigs) && config.storageConfigs.length > 0
                                        ? config.storageConfigs
                                        : [
                                          { id: `storage-${config.id}-1`, size: config.storage * 2, type: 'NVMe' as 'NVMe', price: 49.99 },
                                          { id: `storage-${config.id}-2`, size: config.storage * 3, type: 'NVMe' as 'NVMe', price: 89.99 },
                                          { id: `storage-${config.id}-3`, size: config.storage * 4, type: 'NVMe' as 'NVMe', price: 169.99 }
                                        ]
                                      ).map((storageOption: StorageOption) => {
                                        const displaySize = storageOption.size >= 1000
                                          ? `${(storageOption.size / 1000).toFixed(storageOption.size % 1000 === 0 ? 0 : 1)} TB`
                                          : `${storageOption.size} GB`;

                                        // Add debugging info to help troubleshoot
                                        console.log(`Rendering storage option: ${displaySize} ${storageOption.type} ($${storageOption.price}) ID: ${storageOption.id}`);

                                        return (
                                          <label
                                            key={storageOption.id}
                                            className={`flex items-center gap-2 p-2 rounded ${selectedDedicatedConfig &&
                                              selectedDedicatedConfig.id === config.id &&
                                              (selectedDedicatedConfig.selectedStorageOptions?.length || 0) >= 2 &&
                                              !(selectedDedicatedConfig.selectedStorageOptions || []).some(
                                                option => option.id === storageOption.id
                                              )
                                              ? 'opacity-50 cursor-not-allowed'
                                              : 'hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer'
                                              } storage-checkbox-wrapper`}
                                            htmlFor={`storage-option-dedicated-${storageOption.id}`}
                                          >
                                            <input
                                              id={`storage-option-dedicated-${storageOption.id}`}
                                              type="checkbox"
                                              className="h-4 w-4 flex-shrink-0"
                                              onChange={(e) => {
                                                console.log('Storage option checkbox clicked:', storageOption, 'checked:', e.target.checked);
                                                if (selectedDedicatedConfig && selectedDedicatedConfig.id === config.id) {
                                                  if (e.target.checked) {
                                                    // Add to selected storage options
                                                    const currentOptions = selectedDedicatedConfig.selectedStorageOptions || [];
                                                    const updatedConfig = {
                                                      ...selectedDedicatedConfig,
                                                      selectedStorageOptions: [...currentOptions, storageOption]
                                                    };
                                                    console.log('Adding storage option. Updated config:', updatedConfig);
                                                    setSelectedDedicatedConfig(updatedConfig);
                                                  } else {
                                                    // Remove from selected storage options
                                                    const updatedConfig = {
                                                      ...selectedDedicatedConfig,
                                                      selectedStorageOptions: (selectedDedicatedConfig.selectedStorageOptions || [])
                                                        .filter(option => option.id !== storageOption.id)
                                                    };
                                                    console.log('Removing storage option. Updated config:', updatedConfig);
                                                    setSelectedDedicatedConfig(updatedConfig);
                                                  }
                                                }
                                              }}
                                              checked={(selectedDedicatedConfig &&
                                                selectedDedicatedConfig.id === config.id &&
                                                selectedDedicatedConfig.selectedStorageOptions?.some(
                                                  option => option.id === storageOption.id
                                                )) || false}
                                              disabled={!!(selectedDedicatedConfig &&
                                                selectedDedicatedConfig.id === config.id &&
                                                (selectedDedicatedConfig.selectedStorageOptions?.length || 0) >= 2 &&
                                                !(selectedDedicatedConfig.selectedStorageOptions || []).some(
                                                  option => option.id === storageOption.id
                                                ))}
                                            />
                                            <span className="text-sm flex-grow flex items-center justify-between w-full">
                                              <span>{`${displaySize} ${storageOption.type}`}</span>
                                              <span className="text-xs text-blue-600 dark:text-blue-400 ml-2">{`+${formatPrice(storageOption.price)}/mo`}</span>
                                            </span>
                                          </label>
                                        );
                                      })}

                                      <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-700">
                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                          Choose up to 2 storage expansions for this server
                                        </div>
                                        {selectedDedicatedConfig &&
                                          selectedDedicatedConfig.id === config.id &&
                                          (selectedDedicatedConfig.selectedStorageOptions?.length || 0) >= 2 && (
                                            <div className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                                              You've reached the maximum storage expansion limit (2)
                                            </div>
                                          )}
                                      </div>
                                    </div>
                                  </PopoverContent>
                                </Popover>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                              <div className="flex flex-col">
                                <span className="font-medium">{config.bandwidth}</span>
                                {config.bandwidthDescription ? (
                                  <span className="text-xs text-blue-600 dark:text-blue-400">{config.bandwidthDescription}</span>
                                ) : config.dataTransferNote ? (
                                  <span className="text-xs text-blue-600 dark:text-blue-400">{config.dataTransferNote}</span>
                                ) : null}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                              {config.port}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col">
                                <span className="font-semibold text-lg text-slate-800 dark:text-white flex items-center flex-wrap">
                                  {formatPrice(config.price)} <span className="text-sm text-slate-500 dark:text-slate-400 ml-1 whitespace-nowrap">/ month</span>
                                </span>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Bare Metal Server Configuration */}
            {serverTypeTab === 'bare-metal' && (
              <div className="mb-6 overflow-hidden">
                <div className="relative overflow-x-auto rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      <tr>
                        <th scope="col" className="px-6 py-4">Model</th>
                        <th scope="col" className="px-6 py-4">CPU</th>
                        <th scope="col" className="px-6 py-4">RAM</th>
                        <th scope="col" className="px-6 py-4 min-w-[160px] w-[180px] max-w-[220px]">Storage</th>
                        <th scope="col" className="px-6 py-4">Bandwidth</th>
                        <th scope="col" className="px-6 py-4">GPU</th>
                        <th scope="col" className="px-6 py-4">Port</th>
                        <th scope="col" className="px-6 py-4">Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bareMetalLoading ?
                        Array.from({ length: 2 }).map((_, index) => (
                          <tr key={`skeleton-bare-metal-${index}`} className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                            <td className="px-6 py-4">
                              <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100}ms` }}></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="space-y-2">
                                <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 50}ms` }}></div>
                                <div className="h-3 table-skeleton rounded w-3/4 bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 100}ms` }}></div>
                                <div className="h-3 table-skeleton rounded w-1/2 bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 150}ms` }}></div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-9 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 200}ms` }}></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-9 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 250}ms` }}></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 300}ms` }}></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-9 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 350}ms` }}></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 400}ms` }}></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-6 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 450}ms` }}></div>
                            </td>
                          </tr>
                        ))
                        : bareMetalConfigs.map((config) => (
                          <tr
                            key={config.id}
                            className={`border-t border-slate-200 dark:border-slate-700 ${selectedBareMetalConfig && selectedBareMetalConfig.id === config.id
                              ? 'bg-amber-100 dark:bg-amber-800/30 border-l-4 border-l-amber-500 dark:border-l-amber-400'
                              : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700'
                              } cursor-pointer transition-all`}
                            onClick={(e) => {
                              // Don't trigger selection if clicking on a dropdown or button
                              if (e.target && (
                                (e.target as HTMLElement).closest('button') ||
                                (e.target as HTMLElement).closest('[role="combobox"]') ||
                                (e.target as HTMLElement).closest('.popover-trigger')
                              )) {
                                return;
                              }
                              // Always set the config, never unselect
                              setSelectedBareMetalConfig(config);
                            }}
                          >
                            <td className="px-6 py-4">
                              <div className="space-y-2">
                                <div className="font-medium dark:text-white flex items-center">
                                  {config.name}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                              {config.cpuModel ? (
                                <div className="flex flex-col">
                                  <span>{config.cpu} Physical Core{config.cpu > 1 ? 's' : ''}</span>
                                  <span className="text-xs text-blue-600 dark:text-blue-400">{config.cpuModel}</span>
                                  {config.description && (
                                    <span className="text-xs text-slate-500 dark:text-slate-400">{config.description}</span>
                                  )}
                                </div>
                              ) : (
                                <span>{config.cpu} Physical Cores</span>
                              )}
                            </td>
                            <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                              {(config.supportedRAM && Array.isArray(config.supportedRAM)) ? (
                                <div className="flex flex-col">
                                  <Select
                                    value={`${config.selectedRam || config.ram}`}
                                    onValueChange={(value) => {
                                      const ramOption = parseInt(value);
                                      // Update the selected RAM
                                      const updatedConfig = {
                                        ...config,
                                        selectedRam: ramOption
                                      };
                                      // Update the server in the configs array
                                      const updatedConfigs = bareMetalConfigs.map((c: any) =>
                                        c.id === config.id ? updatedConfig : c
                                      );
                                      // Update state
                                      setBareMetalConfigs(updatedConfigs);

                                      // If this is the selected config, update it too
                                      if (selectedBareMetalConfig && selectedBareMetalConfig.id === config.id) {
                                        setSelectedBareMetalConfig(updatedConfig);
                                      }
                                    }}
                                  >
                                    <SelectTrigger className="h-auto min-h-9 py-1.5 px-3 bg-white dark:bg-slate-700 justify-between w-full overflow-hidden text-ellipsis border-slate-200 dark:border-slate-600 hover:border-blue-400 dark:hover:border-blue-500 transition-colors">
                                      <SelectValue placeholder={`${config.ram}GB`}>
                                        <span className="font-medium">{config.selectedRam || config.ram}GB</span>
                                      </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-lg">
                                      <div className="px-2 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                                        RAM Options
                                      </div>

                                      {/* Base RAM option always shown first */}
                                      <SelectItem value={`${config.ram}`} className="hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer">
                                        <div className="flex items-center justify-between w-full">
                                          <div className="flex flex-col">
                                            <div className="flex items-center">
                                              <span className="font-medium">{`${config.ram}GB`}</span>
                                              <span className="ml-2 text-xs py-0.5 px-1.5 bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-400 rounded-full">Base</span>
                                            </div>
                                            {config.ramType && (
                                              <span className="text-xs text-slate-500 dark:text-slate-400">{config.ramType}</span>
                                            )}
                                          </div>
                                        </div>
                                      </SelectItem>

                                      {/* Additional RAM upgrade options */}
                                      {config.supportedRAM
                                        .filter((ramOption: number) => ramOption !== config.ram && ramOption !== config.baseRam)
                                        .map((ramOption: number) => {
                                          // Find price for this RAM option
                                          let ramPrice = ramPriceCalculation(ramOption, config.ram, config);

                                          // Check if this RAM option is selected
                                          const isSelected = config.selectedRam === ramOption;

                                          return (
                                            <SelectItem
                                              key={`ram-${config.id}-${ramOption}`}
                                              value={`${ramOption}`}
                                              className={`hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer ${isSelected ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
                                            >
                                              <div className="flex items-center justify-between w-full">
                                                <div className="flex flex-col">
                                                  <span className="font-medium">{`${ramOption}GB`}</span>
                                                  {config.ramType && (
                                                    <span className="text-xs text-slate-500 dark:text-slate-400">{config.ramType}</span>
                                                  )}
                                                </div>
                                                <span className="text-xs text-blue-600 dark:text-blue-400 ml-2">{`+$${ramPrice?.toFixed(2)}/mo`}</span>
                                              </div>
                                            </SelectItem>
                                          );
                                        })
                                      }

                                      <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-700 px-2 py-1.5">
                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                          Select a RAM configuration for this server
                                        </div>
                                      </div>
                                    </SelectContent>
                                  </Select>
                                </div>
                              ) : (
                                <div className="flex flex-col">
                                  <span className="font-medium">{config.ram} GB</span>
                                  {config.ramType && (
                                    <span className="text-xs">Up to {config.maxRam} GB</span>
                                  )}
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                              <div className="flex flex-col">
                                {true ? ( // Always show storage dropdown for bare metal servers
                                  <Popover onOpenChange={(open) => {
                                    // We don't need to do anything special when opening/closing
                                    // Just ensure we don't lose state by not doing any cleanup
                                  }}>
                                    <PopoverTrigger asChild>
                                      <Button variant="outline" className="h-auto min-h-9 py-1 px-2 bg-white dark:bg-slate-700 justify-between w-full overflow-hidden text-ellipsis">
                                        <span className="truncate mr-1">
                                          {selectedBareMetalConfig && selectedBareMetalConfig.id === config.id &&
                                            (selectedBareMetalConfig.selectedStorageOptions?.length > 0 || selectedStorageOptions.length > 0)
                                            ? (selectedBareMetalConfig.selectedStorageOptions?.length > 1 || selectedStorageOptions.length > 1)
                                              ? "Multiple Selected"
                                              : (selectedBareMetalConfig.selectedStorageOptions || selectedStorageOptions).map((option: StorageOption) =>
                                                `${option.size >= 1000 ? `${(option.size / 1000).toFixed(option.size % 1000 === 0 ? 0 : 1)} TB` : `${option.size} GB`} ${option.type}`
                                              ).join(', ')
                                            : `${config.storage >= 1000 ? `${(config.storage / 1000).toFixed(config.storage % 1000 === 0 ? 0 : 1)} TB` : `${config.storage} GB`} ${defaultStorageType}`
                                          }
                                        </span>
                                        <ChevronDown className="ml-1 h-4 w-4 shrink-0 opacity-50 flex-shrink-0" />
                                      </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-full max-w-[300px] sm:w-[300px] p-4 max-h-[350px] overflow-y-auto z-[999] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl">
                                      <div className="space-y-2">
                                        <div className="text-sm font-medium pb-2 border-b border-slate-200 dark:border-slate-700">
                                          Storage Configuration
                                        </div>

                                        {/* Base storage option always shown first */}
                                        <div
                                          className="flex items-center gap-2 p-2 rounded storage-checkbox-wrapper"
                                        >
                                          <div className="flex-shrink-0 w-4 h-4"></div>
                                          <span className="text-sm flex-grow flex items-center justify-between w-full">
                                            <span className="font-medium">{`${config.storage >= 1000 ? `${(config.storage / 1000).toFixed(config.storage % 1000 === 0 ? 0 : 1)} TB` : `${config.storage} GB`} ${defaultStorageType}`}</span>
                                            <span className="text-xs text-green-600 dark:text-green-400">Included</span>
                                          </span>
                                        </div>

                                        {/* Divider between base and additional options */}
                                        <div className="border-t border-slate-200 dark:border-slate-700 my-2"></div>

                                        {/* Additional storage options */}
                                        {console.log('Storage options before filter:', config.StorageConfig || config.storageConfigs)}
                                        {((config.StorageConfig || config.storageConfigs) ?
                                          (config.StorageConfig || config.storageConfigs).filter((option: StorageOption) => {
                                            console.log(`Filtering option: ${option.size}GB ${option.type}, base: ${config.storage}GB ${defaultStorageType}`);
                                            return true;
                                          })
                                          :
                                          [
                                            { id: `storage-${config.id}-1`, size: config.storage * 2, type: 'NVMe', price: config.storage * 0.05 },
                                            { id: `storage-${config.id}-2`, size: config.storage * 3, type: 'NVMe', price: config.storage * 0.08 },
                                            { id: `storage-${config.id}-3`, size: config.storage * 4, type: 'NVMe', price: config.storage * 0.12 },
                                            { id: `storage-${config.id}-4`, size: config.storage * 2, type: 'SSD', price: config.storage * 0.04 },
                                            { id: `storage-${config.id}-5`, size: config.storage * 3, type: 'SSD', price: config.storage * 0.07 },
                                            { id: `storage-${config.id}-6`, size: config.storage * 4, type: 'SSD', price: config.storage * 0.10 }
                                          ]
                                        ).map((storageOption: StorageOption) => {
                                          const displaySize = storageOption.size >= 1000
                                            ? `${(storageOption.size / 1000).toFixed(storageOption.size % 1000 === 0 ? 0 : 1)} TB`
                                            : `${storageOption.size} GB`;

                                          // Check if this option is already selected
                                          const isSelected = selectedBareMetalConfig &&
                                            selectedBareMetalConfig.id === config.id &&
                                            selectedStorageOptions.some(option =>
                                              option.id === storageOption.id ||
                                              (option.size === storageOption.size && option.type === storageOption.type)
                                            );

                                          return (
                                            <label
                                              key={storageOption.id}
                                              className="flex items-center gap-2 p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer storage-checkbox-wrapper"
                                              htmlFor={`storage-option-${storageOption.id}`}
                                            >
                                              <input
                                                id={`storage-option-${storageOption.id}`}
                                                type="checkbox"
                                                checked={isSelected || false}
                                                onChange={(e) => {
                                                  if (selectedBareMetalConfig && selectedBareMetalConfig.id === config.id) {
                                                    // Toggle selection
                                                    if (isSelected) {
                                                      // Remove from selected storage options
                                                      const updatedStorageOptions = selectedStorageOptions.filter(option =>
                                                        option.id !== storageOption.id &&
                                                        !(option.size === storageOption.size && option.type === storageOption.type)
                                                      );

                                                      // Update both state variables
                                                      setSelectedStorageOptions(updatedStorageOptions);

                                                      // Also update the config object
                                                      const updatedConfig = {
                                                        ...selectedBareMetalConfig,
                                                        selectedStorageOptions: updatedStorageOptions
                                                      };

                                                      // Update the state
                                                      setSelectedBareMetalConfig(updatedConfig);

                                                      // Also update in the configs array
                                                      const updatedConfigs = bareMetalConfigs.map(c =>
                                                        c.id === config.id ? updatedConfig : c
                                                      );
                                                      setBareMetalConfigs(updatedConfigs);
                                                    } else {
                                                      // Add to selected storage options without any limit
                                                      const updatedStorageOptions = [...selectedStorageOptions, storageOption];

                                                      // Update both state variables
                                                      setSelectedStorageOptions(updatedStorageOptions);

                                                      // Also update the config object
                                                      const updatedConfig = {
                                                        ...selectedBareMetalConfig,
                                                        selectedStorageOptions: updatedStorageOptions
                                                      };

                                                      // Update the state
                                                      setSelectedBareMetalConfig(updatedConfig);

                                                      // Also update in the configs array
                                                      const updatedConfigs = bareMetalConfigs.map(c =>
                                                        c.id === config.id ? updatedConfig : c
                                                      );
                                                      setBareMetalConfigs(updatedConfigs);
                                                    }
                                                  }
                                                }}
                                                className="h-4 w-4 flex-shrink-0"
                                              />
                                              <span className="text-sm flex-grow flex items-center justify-between w-full">
                                                <span>{`${displaySize} ${storageOption.type}`}</span>
                                                <div className="flex items-center gap-2">
                                                  {isSelected && (
                                                    <div className="flex items-center border rounded-md bg-white dark:bg-slate-700">
                                                      <button
                                                        type="button"
                                                        className="px-1 text-sm hover:bg-slate-100 dark:hover:bg-slate-600"
                                                        onClick={(e) => {
                                                          e.stopPropagation();
                                                          e.preventDefault();
                                                          const currentQty = storageOptionQuantities[storageOption.id || ''] || 1;
                                                          if (currentQty > 1) {
                                                            setStorageOptionQuantities({
                                                              ...storageOptionQuantities,
                                                              [storageOption.id || '']: currentQty - 1
                                                            });
                                                          }
                                                        }}
                                                      >
                                                        -
                                                      </button>
                                                      <span className="px-2 text-xs">
                                                        {storageOptionQuantities[storageOption.id || ''] || 1}
                                                      </span>
                                                      <button
                                                        type="button"
                                                        className="px-1 text-sm hover:bg-slate-100 dark:hover:bg-slate-600"
                                                        onClick={(e) => {
                                                          e.stopPropagation();
                                                          e.preventDefault();
                                                          const currentQty = storageOptionQuantities[storageOption.id || ''] || 1;
                                                          if (currentQty < 8) {
                                                            setStorageOptionQuantities({
                                                              ...storageOptionQuantities,
                                                              [storageOption.id || '']: currentQty + 1
                                                            });
                                                          }
                                                        }}
                                                      >
                                                        +
                                                      </button>
                                                    </div>
                                                  )}
                                                  <span className="text-xs text-blue-600 dark:text-blue-400 ml-2">{`+${formatPrice(storageOption.price * (isSelected ? (storageOptionQuantities[storageOption.id || ''] || 1) : 1))}/mo`}</span>
                                                </div>
                                              </span>
                                            </label>
                                          );
                                        })}

                                        <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-700">
                                          <div className="text-xs text-slate-500 dark:text-slate-400">
                                            Select multiple storage options as needed
                                          </div>
                                        </div>
                                      </div>
                                    </PopoverContent>
                                  </Popover>
                                ) : (
                                  <div className="flex flex-col">
                                    <span className="font-medium">
                                      {config.storage >= 1000
                                        ? `${(config.storage / 1000).toFixed(config.storage % 1000 === 0 ? 0 : 1)} TB`
                                        : `${config.storage} GB`}
                                    </span>
                                    <span className="text-xs text-blue-600 dark:text-blue-400">
                                      {defaultStorageType}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                              <div className="flex flex-col">
                                <span className="font-medium">{config.bandwidth}</span>
                                {config.bandwidthDescription ? (
                                  <span className="text-xs text-blue-600 dark:text-blue-400">{config.bandwidthDescription}</span>
                                ) : config.dataTransferNote ? (
                                  <span className="text-xs text-blue-600 dark:text-blue-400">{config.dataTransferNote}</span>
                                ) : null}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                              {(config.supportedGPUs && Array.isArray(config.supportedGPUs) && config.supportedGPUs.length > 1) ? (
                                <div className="flex flex-col">
                                  <Select
                                    value={config.gpu || 'None'}
                                    onValueChange={(value) => {
                                      // Update the selected GPU
                                      const updatedConfig = {
                                        ...config,
                                        gpu: value
                                      };
                                      // Update the server in the configs array
                                      const updatedConfigs = bareMetalConfigs.map((c: any) =>
                                        c.id === config.id ? updatedConfig : c
                                      );
                                      // Update state
                                      setBareMetalConfigs(updatedConfigs);

                                      // If this is the selected config, update it too
                                      if (selectedBareMetalConfig && selectedBareMetalConfig.id === config.id) {
                                        setSelectedBareMetalConfig(updatedConfig);
                                      }
                                    }}
                                  >
                                    <SelectTrigger className="h-auto min-h-9 py-1.5 px-3 bg-white dark:bg-slate-700 justify-between w-full overflow-hidden text-ellipsis border-slate-200 dark:border-slate-600 hover:border-blue-400 dark:hover:border-blue-500 transition-colors">
                                      <SelectValue placeholder="None">
                                        <span className="font-medium">
                                          {config.gpu && config.gpu !== 'None'
                                            ? config.gpu.split(' ')[0] // Show only first word
                                            : 'None'
                                          }
                                        </span>
                                      </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-lg">
                                      <div className="px-2 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                                        GPU Options
                                      </div>

                                      {config.supportedGPUs.map((gpuOption: string) => {
                                        // Find price for this GPU option
                                        let gpuPrice = 0;
                                        if (gpuOption !== 'None') {
                                          // Check if there's a specific config for this GPU
                                          const gpuConfigs = config.gpuConfigs || config.GpuConfig || [];
                                          const gpuConfig = gpuConfigs.find((gpu: any) => gpu.name === gpuOption);

                                          if (gpuConfig && typeof gpuConfig.price === 'number') {
                                            gpuPrice = gpuConfig.price;
                                          } else if (gpuPricingOptions[gpuOption as GPUOption]) {
                                            gpuPrice = gpuPricingOptions[gpuOption as GPUOption];
                                          }
                                        }

                                        // Check if this GPU option is selected
                                        const isSelected = config.gpu === gpuOption;

                                        return (
                                          <SelectItem
                                            key={`gpu-${config.id}-${gpuOption}`}
                                            value={gpuOption}
                                            className={`hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer ${isSelected ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
                                          >
                                            <div className="flex items-center justify-between w-full">
                                              <div className="flex items-center">
                                                <span className="font-medium">{gpuOption}</span> {/* Show full name in dropdown */}
                                                {gpuOption === 'None' && (
                                                  <span className="ml-2 text-xs py-0.5 px-1.5 bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-400 rounded-full">Default</span>
                                                )}
                                              </div>
                                              {gpuOption !== 'None' && gpuPrice > 0 && (
                                                <span className="text-xs text-blue-600 dark:text-blue-400 ml-2">{`+$${gpuPrice.toFixed(2)}/mo`}</span>
                                              )}
                                            </div>
                                          </SelectItem>
                                        );
                                      })}

                                      <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-700 px-2 py-1.5">
                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                          Select a GPU configuration for this server
                                        </div>
                                      </div>
                                    </SelectContent>
                                  </Select>
                                </div>
                              ) : (
                                <div className="flex flex-col">
                                  <span className="font-medium">{config.gpu || 'None'}</span>
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                              {config.port || '1 Gbps'}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col">
                                <span className="font-semibold text-lg text-slate-800 dark:text-white flex items-center flex-wrap">
                                  {formatPrice(config.price)} <span className="text-sm text-slate-500 dark:text-slate-400 ml-1 whitespace-nowrap">/ month</span>
                                </span>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Storage Server Configuration */}
            {serverTypeTab === 'storage' && (
              <div className="mb-6 overflow-hidden">
                <div className="relative overflow-x-auto rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      <tr>
                        <th scope="col" className="px-6 py-4">Model</th>
                        <th scope="col" className="px-6 py-4">CPU</th>
                        <th scope="col" className="px-6 py-4">RAM</th>
                        <th scope="col" className="px-6 py-4">Storage</th>
                        <th scope="col" className="px-6 py-4">Bandwidth</th>
                        <th scope="col" className="px-6 py-4">Port</th>
                        <th scope="col" className="px-6 py-4">Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {storageServerLoading ?
                        Array.from({ length: 3 }).map((_, index) => (
                          <tr key={`skeleton-storage-${index}`} className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                            <td className="px-6 py-4">
                              <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100}ms` }}></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 50}ms` }}></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 100}ms` }}></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 150}ms` }}></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 200}ms` }}></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 250}ms` }}></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-6 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 300}ms` }}></div>
                            </td>
                          </tr>
                        ))
                        : storageServerConfigs.map((config) => (
                          <tr
                            key={config.id}
                            className={`border-t border-slate-200 dark:border-slate-700 ${selectedStorageConfig && selectedStorageConfig.id === config.id
                              ? 'bg-green-50 dark:bg-green-900/20 border-l-4 border-l-green-500 dark:border-l-green-400'
                              : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700'
                              } cursor-pointer transition-all`}
                            onClick={() => setSelectedStorageConfig(config)}
                          >
                            <td className="px-6 py-4">
                              <div className="space-y-2">
                                <div className="font-medium dark:text-white flex items-center">
                                  {config.name}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                              {config.cpu ? `${config.cpu} Cores` : 'N/A'}
                            </td>
                            <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                              {config.ram} GB
                            </td>
                            <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                              <div className="flex flex-col">
                                <span className="font-medium">
                                  {config.storage >= 1000
                                    ? `${(config.storage / 1000).toFixed(config.storage % 1000 === 0 ? 0 : 1)} TB`
                                    : `${config.storage} GB`}
                                </span>
                                {config.storageType && (
                                  <span className="jsx-7e5bf9e1ca623fc4 text-xs text-blue-600 dark:text-blue-400">
                                    {config.storageType}
                                  </span>
                                )}
                                {config.storageDescription && (
                                  <span className="text-xs text-slate-500 dark:text-slate-400">{config.storageDescription}</span>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                              <div className="flex flex-col">
                                <span className="font-medium">
                                  {config.bandwidth ? config.bandwidth : 'N/A'}
                                </span>
                                {config.bandwidthDescription ? (
                                  <span className="text-xs text-blue-600 dark:text-blue-400">{config.bandwidthDescription}</span>
                                ) : config.dataTransferNote ? (
                                  <span className="text-xs text-blue-600 dark:text-blue-400">{config.dataTransferNote}</span>
                                ) : null}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                              {config.port || '1 Gbps'}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col">
                                <span className="font-semibold text-lg text-slate-800 dark:text-white flex items-center flex-wrap">
                                  {formatPrice(config.price)} <span className="text-sm text-slate-500 dark:text-slate-400 ml-1 whitespace-nowrap">/ month</span>
                                </span>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Object Storage Configuration */}
            {serverTypeTab === 'object-storage' && (
              <div className="mb-6">
                <div className="relative overflow-x-auto rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 mb-4">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      <tr>
                        <th scope="col" className="px-6 py-4">Storage Size</th>
                        <th scope="col" className="px-6 py-4">Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {objectStorageLoading ?
                        Array.from({ length: 3 }).map((_, index) => (
                          <tr key={`skeleton-object-storage-${index}`} className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                            <td className="px-6 py-4">
                              <div className="h-4 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100}ms` }}></div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="h-6 table-skeleton rounded bg-slate-200 dark:bg-slate-700" style={{ animationDelay: `${index * 100 + 50}ms` }}></div>
                            </td>
                          </tr>
                        ))
                        : objectStorageConfigs.map((config) => (
                          <tr
                            key={config.id}
                            className={`border-t border-slate-200 dark:border-slate-700 ${selectedObjectStorageConfig && selectedObjectStorageConfig.id === config.id
                              ? 'bg-indigo-50 dark:bg-indigo-900/20'
                              : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700'
                              } cursor-pointer transition-all`}
                            onClick={() => {
                              // Always set the config, never unselect
                              setSelectedObjectStorageConfig(config);
                              setCustomStorageEnabled(false);
                            }}
                          >
                            <td className="px-6 py-4 text-slate-700 dark:text-slate-300 flex items-center">
                              {config.storage >= 1000 ?
                                `${(config.storage / 1000).toFixed(0)} TB` :
                                `${config.storage} GB`}
                              {selectedObjectStorageConfig && selectedObjectStorageConfig.id === config.id && (
                                <Check className="h-4 w-4 ml-2 text-indigo-500" />
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col">
                                <span className="font-semibold text-lg text-slate-800 dark:text-white flex items-center flex-wrap">
                                  {formatPrice(config.price)} <span className="text-sm text-slate-500 dark:text-slate-400 ml-1 whitespace-nowrap">/ month</span>
                                </span>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>

                {/* Custom Object Storage Size */}
                <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-lg border border-indigo-200 dark:border-indigo-800">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-base font-medium text-slate-800 dark:text-white flex items-center">
                      <HardDrive className="h-4 w-4 mr-1.5 text-indigo-600" />
                      Custom Storage Size
                    </h4>
                    <div
                      className={`px-4 py-1.5 rounded-full flex items-center gap-2 ${!customSizeChangeHandlerRef.current
                        ? 'opacity-50 cursor-not-allowed'
                        : 'cursor-pointer'
                        } ${customStorageEnabled
                          ? 'bg-indigo-100 dark:bg-indigo-900 border border-indigo-200 dark:border-indigo-800'
                          : 'bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                        }`}
                      onClick={() => {
                        // Only allow toggle if database data is available
                        if (customSizeChangeHandlerRef.current) {
                          const newValue = !customStorageEnabled;
                          setCustomStorageEnabled(newValue);
                          if (newValue) {
                            setSelectedObjectStorageConfig(null);
                          }
                        } else {
                          console.log('Custom storage unavailable - database data not loaded');
                        }
                      }}
                    >
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${customStorageEnabled
                          ? 'bg-indigo-600 dark:bg-indigo-500'
                          : 'bg-slate-300 dark:bg-slate-600'
                          }`}
                      >
                        {customStorageEnabled && (
                          <div className="w-2 h-2 rounded-full bg-white dark:bg-white" />
                        )}
                      </div>
                      <span className={`text-sm font-medium ${customStorageEnabled
                        ? 'text-indigo-800 dark:text-indigo-200'
                        : 'text-slate-600 dark:text-slate-400'
                        }`}>
                        {customStorageEnabled ? 'Enabled' : 'Disabled'}
                      </span>
                    </div>
                  </div>

                  {customStorageEnabled && (
                    <div className="space-y-4">
                      <div>
                        <div className="mb-2">
                          <Label htmlFor="custom-storage-size" className="text-sm">Storage Size (GB)</Label>
                        </div>
                        <Slider
                          id="custom-storage-size"
                          min={customStorageSize > 0 ? 250 : 1000} // Dynamic min based on availability
                          max={25000}
                          step={250}
                          value={[customStorageSize > 0 ? customStorageSize : 1000]} // Use 1000 as fallback only for slider
                          onValueChange={(value) => {
                            const size = value[0];
                            if (customSizeChangeHandlerRef.current) {
                              // Use the handler that was set up with database pricing
                              customSizeChangeHandlerRef.current(size);
                            } else {
                              // No database data available - prevent using hardcoded calculations
                              // Keep slider visual but don't update states to prevent hardcoded data display
                              console.log('Database pricing data not available - custom storage disabled');
                            }
                          }}
                          disabled={!customSizeChangeHandlerRef.current} // Disable slider when no database data
                          className="mt-2"
                        />
                        <div className="flex justify-between mt-1 text-xs text-slate-500">
                          <span>{customStorageSize > 0 ? '250 GB' : 'Loading...'}</span>
                          <span>25 TB</span>
                        </div>
                      </div>

                      <div className="bg-white dark:bg-slate-800 p-3 rounded-md border border-slate-200 dark:border-slate-700">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-medium text-slate-800 dark:text-white">
                              Custom Object Storage
                            </p>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                              {customStorageSize > 0 ? `${customStorageSize} GB` : (
                                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse w-16"></div>
                              )}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-slate-500 dark:text-slate-400">Monthly cost:</p>
                            <p className="font-bold text-lg text-indigo-600 dark:text-indigo-400">
                              {customStoragePrice > 0 ? formatPrice(customStoragePrice) : (
                                <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded animate-pulse w-12"></div>
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}


            {/* Additional Configuration Section for all other server types */}
            {serverTypeTab !== 'object-storage' && (
              <div className="mt-6 mb-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {/* Additional Storage - Only show if there are options available */}
                {additionalStorageOptions.filter(option => !option.serverType || option.serverType === serverTypeTab).length > 0 && (
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-base font-medium flex items-center">
                        <HardDrive className="h-4 w-4 mr-1.5 text-blue-600" />
                        Object Storage
                      </h4>
                      <CustomToggle
                        enabled={additionalStorageEnabled}
                        onToggle={(enabled) => {
                          setAdditionalStorageEnabled(enabled);
                          if (enabled && additionalStorageOptions.length > 0) {
                            // Auto-select first item when enabled
                            const firstOption = additionalStorageOptions.find(opt => !opt.serverType || opt.serverType === serverTypeTab);
                            if (firstOption) {
                              setSelectedAdditionalStorage(firstOption);
                            }
                          } else if (!enabled) {
                            // Clear selection when disabled
                            setSelectedAdditionalStorage(null);
                          }
                        }}
                        disabled={false}
                      />
                    </div>

                    {additionalStorageEnabled && (
                      <div className="space-y-4">
                        <Select
                          value={selectedAdditionalStorage?.id || ""}
                          onValueChange={(value) => {
                            const option = additionalStorageOptions.find(opt => opt.id === value);
                            setSelectedAdditionalStorage(option || null);
                          }}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Choose object storage plan" />
                          </SelectTrigger>
                          <SelectContent className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                            <div className="px-2 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                              Select Storage Option
                            </div>
                            {additionalStorageOptions.map((option) => (
                              <SelectItem key={option.id} value={option.id} className="hover:bg-slate-100 dark:hover:bg-slate-700">
                                <div className="flex justify-between w-full items-center">
                                  <div className="flex items-center">
                                    <HardDrive className="h-3.5 w-3.5 mr-2 text-blue-500" />
                                    <span className="font-medium">
                                      {option.size >= 1000
                                        ? `${(option.size / 1000).toFixed(option.size % 1000 === 0 ? 0 : 1)} TB`
                                        : `${option.size} GB`}
                                    </span>
                                  </div>
                                  <span className="text-xs font-semibold bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded">{formatPrice(option.price)}/mo</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        {selectedAdditionalStorage && (
                          <div className="mt-2">
                            {/* Quantity controls removed */}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Additional IPv4 Addresses - Only show if there are options available */}
                {additionalIPv4Options.filter(option => !option.serverType || option.serverType === serverTypeTab).length > 0 && (
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-base font-medium flex items-center">
                        <Network className="h-4 w-4 mr-1.5 text-blue-600" />
                        IPv4 Addresses
                      </h4>
                      <CustomToggle
                        enabled={additionalIPv4Enabled}
                        onToggle={(enabled) => {
                          setAdditionalIPv4Enabled(enabled);
                          if (enabled && additionalIPv4Options.length > 0) {
                            // Auto-select first item when enabled
                            const firstOption = additionalIPv4Options.find(opt => !opt.serverType || opt.serverType === serverTypeTab);
                            if (firstOption) {
                              setSelectedAdditionalIPv4(firstOption);
                            }
                          } else if (!enabled) {
                            // Clear selection when disabled
                            setSelectedAdditionalIPv4(null);
                          }
                        }}
                        disabled={false}
                      />
                    </div>

                    {additionalIPv4Enabled && (
                      <div className="space-y-4">
                        <Select
                          value={selectedAdditionalIPv4?.id || ""}
                          onValueChange={(value) => {
                            const option = additionalIPv4Options.find(opt => opt.id === value);
                            setSelectedAdditionalIPv4(option || null);
                          }}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Choose IPv4 address package" />
                          </SelectTrigger>
                          <SelectContent className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                            <div className="px-2 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                              Select IPv4 Addresses
                            </div>
                            {additionalIPv4Options
                              .filter(option => !option.serverType || option.serverType === serverTypeTab)
                              .map((option) => (
                                <SelectItem key={option.id} value={option.id} className="hover:bg-slate-100 dark:hover:bg-slate-700">
                                  <div className="flex justify-between w-full items-center">
                                    <div className="flex items-center">
                                      <Network className="h-3.5 w-3.5 mr-2 text-green-500" />
                                      <span className="font-medium">{option.quantity} {option.quantity === 1 ? 'Address' : 'Addresses'}</span>
                                    </div>
                                    <span className="text-xs font-semibold bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 px-2 py-0.5 rounded">{formatPrice(option.price)}/mo</span>
                                  </div>
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                )}

                {/* Additional Bandwidth - Only show if there are options available */}
                {(() => {
                  const filteredBandwidth = additionalBandwidthOptions.filter(option => !option.serverType || option.serverType === serverTypeTab);
                  console.log(`[DEBUG RENDER] Bandwidth - serverTypeTab: ${serverTypeTab}, total options: ${additionalBandwidthOptions.length}, filtered: ${filteredBandwidth.length}`);
                  return filteredBandwidth.length > 0;
                })() && (
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-base font-medium flex items-center">
                        <Wifi className="h-4 w-4 mr-1.5 text-blue-600" />
                        Bandwidth
                      </h4>
                      <CustomToggle
                        enabled={additionalBandwidthEnabled}
                        onToggle={(enabled) => {
                          setAdditionalBandwidthEnabled(enabled);
                          if (enabled && additionalBandwidthOptions.length > 0) {
                            // Auto-select first item when enabled
                            const firstOption = additionalBandwidthOptions.find(opt => !opt.serverType || opt.serverType === serverTypeTab);
                            if (firstOption) {
                              setSelectedAdditionalBandwidth(firstOption);
                            }
                          } else if (!enabled) {
                            // Clear selection when disabled
                            setSelectedAdditionalBandwidth(null);
                          }
                        }}
                        disabled={false}
                      />
                    </div>

                    {additionalBandwidthEnabled && (
                      <div className="space-y-4">
                        <Select
                          value={selectedAdditionalBandwidth?.id || ""}
                          onValueChange={(value) => {
                            const option = additionalBandwidthOptions.find(opt => opt.id === value);
                            setSelectedAdditionalBandwidth(option || null);
                          }}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Choose bandwidth package" />
                          </SelectTrigger>
                          <SelectContent className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                            <div className="px-2 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                              Select Bandwidth Package
                            </div>
                            {additionalBandwidthOptions
                              .filter(option => !option.serverType || option.serverType === serverTypeTab)
                              .map((option) => (
                                <SelectItem key={option.id} value={option.id} className="hover:bg-slate-100 dark:hover:bg-slate-700">
                                  <div className="flex justify-between w-full items-center">
                                    <div className="flex items-center">
                                      <Wifi className="h-3.5 w-3.5 mr-2 text-purple-500" />
                                      <span className="font-medium">{option.amount} TB Bandwidth</span>
                                    </div>
                                    <span className="text-xs font-semibold bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 px-2 py-0.5 rounded">{formatPrice(option.price)}/mo</span>
                                  </div>
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                )}

                {/* Backup Space - Only show if there are options available */}
                {(() => {
                  const filteredBackup = backupSpaceOptions.filter(option => !option.serverType || option.serverType === serverTypeTab);
                  console.log(`[DEBUG RENDER] Backup Space - serverTypeTab: ${serverTypeTab}, total options: ${backupSpaceOptions.length}, filtered: ${filteredBackup.length}`);
                  return filteredBackup.length > 0;
                })() && (
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-base font-medium flex items-center">
                        <CircuitBoard className="h-4 w-4 mr-1.5 text-blue-600" />
                        Backup Space
                      </h4>
                      <CustomToggle
                        enabled={backupSpaceEnabled}
                        onToggle={(enabled) => {
                          setBackupSpaceEnabled(enabled);
                          if (enabled && backupSpaceOptions.length > 0) {
                            // Auto-select first item when enabled
                            const firstOption = backupSpaceOptions.find(opt => !opt.serverType || opt.serverType === serverTypeTab);
                            if (firstOption) {
                              setSelectedBackupSpace(firstOption);
                            }
                          } else if (!enabled) {
                            // Clear selection when disabled
                            setSelectedBackupSpace(null);
                          }
                        }}
                        disabled={false}
                      />
                    </div>

                    {backupSpaceEnabled && (
                      <div className="space-y-4">
                        <Select
                          value={selectedBackupSpace?.id || ""}
                          onValueChange={(value) => {
                            const option = backupSpaceOptions.find(opt => opt.id === value);
                            setSelectedBackupSpace(option || null);
                          }}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Choose backup space plan" />
                          </SelectTrigger>
                          <SelectContent className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                            <div className="px-2 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                              Select Backup Space
                            </div>
                            {backupSpaceOptions
                              .filter(option => !option.serverType || option.serverType === serverTypeTab)
                              .map((option) => (
                                <SelectItem key={option.id} value={option.id} className="hover:bg-slate-100 dark:hover:bg-slate-700">
                                  <div className="flex justify-between w-full items-center">
                                    <div className="flex items-center">
                                      <CircuitBoard className="h-3.5 w-3.5 mr-2 text-amber-500" />
                                      <span className="font-medium">
                                        {option.size >= 1000
                                          ? `${(option.size / 1000).toFixed(option.size % 1000 === 0 ? 0 : 1)} TB`
                                          : `${option.size} GB`} Backup
                                      </span>
                                    </div>
                                    <span className="text-xs font-semibold bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded">{formatPrice(option.price)}/mo</span>
                                  </div>
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                )}

                {/* KVM Access - Only show if there are options available */}
                {kvmOptions.filter(option => !option.serverType || option.serverType === serverTypeTab).length > 0 && (
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-base font-medium flex items-center">
                        <Monitor className="h-4 w-4 mr-1.5 text-blue-600" />
                        KVM Access
                      </h4>
                      <CustomToggle
                        enabled={kvmEnabled}
                        onToggle={(enabled) => {
                          setKvmEnabled(enabled);
                          if (enabled && kvmOptions.length > 0) {
                            // Auto-select first item when enabled
                            const firstOption = kvmOptions.find(opt => !opt.serverType || opt.serverType === serverTypeTab);
                            if (firstOption) {
                              setSelectedKvm(firstOption);
                            }
                          } else if (!enabled) {
                            // Clear selection when disabled
                            setSelectedKvm(null);
                          }
                        }}
                        disabled={false}
                      />
                    </div>

                    {kvmEnabled && (
                      <div className="space-y-4">
                        <Select
                          value={selectedKvm?.id || ""}
                          onValueChange={(value) => {
                            const option = kvmOptions.find(opt => opt.id === value);
                            setSelectedKvm(option || null);
                          }}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Choose KVM access plan" />
                          </SelectTrigger>
                          <SelectContent className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                            <div className="px-2 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                              Select KVM Access Option
                            </div>
                            {kvmOptions
                              .filter(option => !option.serverType || option.serverType === serverTypeTab)
                              .map((option) => (
                                <SelectItem key={option.id} value={option.id} className="hover:bg-slate-100 dark:hover:bg-slate-700">
                                  <div className="flex justify-between w-full items-center">
                                    <div className="flex items-center">
                                      <Monitor className="h-3.5 w-3.5 mr-2 text-cyan-500" />
                                      <span className="font-medium">{option.name}</span>
                                    </div>
                                    <span className="text-xs font-semibold bg-cyan-50 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 px-2 py-0.5 rounded">{formatPrice(option.price)}/mo</span>
                                  </div>
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>

                        {selectedKvm?.description && (
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            {selectedKvm.description}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Only show location section when we have server configurations and not loading */}
            {((serverTypeTab === 'virtual' && !virtualServerLoading && serverConfigurations.length > 0) ||
              (serverTypeTab === 'dedicated' && !dedicatedServerLoading && dedicatedServerConfigs.length > 0) ||
              (serverTypeTab === 'bare-metal' && !bareMetalLoading && bareMetalConfigs.length > 0) ||
              (serverTypeTab === 'storage' && !storageServerLoading && storageServerConfigs.length > 0) ||
              (serverTypeTab === 'object-storage' && !objectStorageLoading && objectStorageConfigs.length > 0)) && (
                <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-900/30 rounded-lg border border-slate-200 dark:border-slate-800">
                  <h3 className="text-base font-medium mb-3 flex items-center">
                    <MapPin className="h-4 w-4 mr-1.5 text-blue-600" />
                    {serverTypeTab === 'virtual' && "Server Location"}
                    {serverTypeTab === 'dedicated' && "Dedicated Server Location"}
                    {serverTypeTab === 'bare-metal' && "Bare Metal Server Location"}
                    {serverTypeTab === 'storage' && "Storage Server Location"}
                    {serverTypeTab === 'object-storage' && "Object Storage Region"}
                  </h3>

                  {/* Virtual Server Locations */}
                  {serverTypeTab === 'virtual' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-1.5">
                      {locationLoadingStates.virtual ? (
                        // Enhanced Skeleton loading for server locations
                        Array.from({ length: 8 }).map((_, index) => (
                          <div key={`skeleton-location-${index}`} className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 m-0.5 shadow-sm">
                            <div className="flex justify-between items-center gap-2">
                              <div className="flex flex-col space-y-2 min-w-0 flex-1">
                                <div className="h-4 location-skeleton rounded" style={{ animationDelay: `${index * 80}ms` }}></div>
                                <div className="h-3 location-skeleton rounded w-3/4" style={{ animationDelay: `${index * 80 + 40}ms` }}></div>
                              </div>
                              <div className="h-3 location-skeleton rounded w-10 flex-shrink-0" style={{ animationDelay: `${index * 80 + 80}ms` }}></div>
                            </div>
                          </div>
                        ))
                      ) : (
                        serverLocations
                          .filter(location => location.id !== 'default') // Hide default location
                          .map((location) => (
                            <div
                              key={location.id}
                              className={`p-2 rounded-lg cursor-pointer transition-all duration-200 m-0.5
                          ${selectedLocation.id === location.id
                                  ? 'bg-white dark:bg-gray-800 border-2 border-blue-400 dark:border-blue-500 shadow-md ring-1 ring-blue-200 dark:ring-blue-900'
                                  : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-blue-200 dark:hover:border-blue-800 hover:shadow-sm'
                                }`}
                              onClick={() => setSelectedLocation(location)}
                            >
                              <div className="flex justify-between items-center gap-1">
                                <div className="flex flex-col space-y-0 min-w-0">
                                  <p className="text-sm font-medium leading-tight truncate">{location.name}</p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight truncate">
                                    {location.city || location.description || location.region || ''}
                                  </p>
                                </div>
                                {location.pricingType === 'free' ? (
                                  <span className="text-[10px] text-green-600 dark:text-green-400 flex-shrink-0">
                                    Free
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-blue-600 dark:text-blue-400 flex-shrink-0">
                                    {location.pricingPeriod === 'monthly' ? (
                                      <>+{formatPrice(getDisplayLocationPrice(location, selectedConfig))}/mo</>
                                    ) : (
                                      <>+{formatPrice(getDisplayLocationPrice(location, selectedConfig))}</>
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  )}

                  {/* Dedicated Server Locations */}
                  {serverTypeTab === 'dedicated' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-1.5">
                      {locationLoadingStates.dedicated ? (
                        // Enhanced Skeleton loading for dedicated server locations
                        Array.from({ length: 8 }).map((_, index) => (
                          <div key={`skeleton-dedicated-location-${index}`} className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 m-0.5 shadow-sm">
                            <div className="flex justify-between items-center gap-2">
                              <div className="flex flex-col space-y-2 min-w-0 flex-1">
                                <div className="h-4 location-skeleton rounded" style={{ animationDelay: `${index * 80}ms` }}></div>
                                <div className="h-3 location-skeleton rounded w-3/4" style={{ animationDelay: `${index * 80 + 40}ms` }}></div>
                              </div>
                              <div className="h-3 location-skeleton rounded w-10 flex-shrink-0" style={{ animationDelay: `${index * 80 + 80}ms` }}></div>
                            </div>
                          </div>
                        ))
                      ) : (
                        dedicatedServerLocations
                          .filter(location => location.id !== 'default') // Hide default location
                          .map((location) => (
                            <div
                              key={location.id}
                              className={`p-2 rounded-lg cursor-pointer transition-all duration-200 m-0.5
                          ${selectedDedicatedLocation.id === location.id
                                  ? 'bg-white dark:bg-gray-800 border-2 border-purple-400 dark:border-purple-500 shadow-md ring-1 ring-purple-200 dark:ring-purple-900'
                                  : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-purple-200 dark:hover:border-purple-800 hover:shadow-sm'
                                }`}
                              onClick={() => setSelectedDedicatedLocation(location)}
                            >
                              <div className="flex justify-between items-center gap-1">
                                <div className="flex flex-col space-y-0 min-w-0">
                                  <p className="text-sm font-medium leading-tight truncate">{location.name}</p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight truncate">
                                    {location.city || location.description || location.region || ''}
                                  </p>
                                </div>
                                {location.pricingType === 'free' ? (
                                  <span className="text-[10px] text-green-600 dark:text-green-400 flex-shrink-0">
                                    Free
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-blue-600 dark:text-blue-400 flex-shrink-0">
                                    {location.pricingPeriod === 'monthly' ? (
                                      <>+{formatPrice(getDisplayLocationPrice(location, selectedDedicatedConfig))}/mo</>
                                    ) : (
                                      <>+{formatPrice(getDisplayLocationPrice(location, selectedDedicatedConfig))}</>
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  )}

                  {/* Bare Metal Server Locations */}
                  {serverTypeTab === 'bare-metal' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-1.5">
                      {locationLoadingStates['bare-metal'] ? (
                        // Enhanced Skeleton loading for bare metal server locations
                        Array.from({ length: 8 }).map((_, index) => (
                          <div key={`skeleton-bare-metal-location-${index}`} className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 m-0.5 shadow-sm">
                            <div className="flex justify-between items-center gap-2">
                              <div className="flex flex-col space-y-2 min-w-0 flex-1">
                                <div className="h-4 location-skeleton rounded" style={{ animationDelay: `${index * 80}ms` }}></div>
                                <div className="h-3 location-skeleton rounded w-3/4" style={{ animationDelay: `${index * 80 + 40}ms` }}></div>
                              </div>
                              <div className="h-3 location-skeleton rounded w-10 flex-shrink-0" style={{ animationDelay: `${index * 80 + 80}ms` }}></div>
                            </div>
                          </div>
                        ))
                      ) : (
                        (() => {
                          // Filter locations based on the selected server configuration
                          let locationsToShow = bareMetalServerLocations;

                          if (selectedBareMetalConfig && selectedBareMetalConfig.locationId) {
                            try {
                              let locationIds = [];

                              // Parse locationId if it's a string or use the array directly
                              if (typeof selectedBareMetalConfig.locationId === 'string') {
                                try {
                                  locationIds = JSON.parse(selectedBareMetalConfig.locationId);
                                } catch (e) {
                                  locationIds = [selectedBareMetalConfig.locationId];
                                }
                              } else if (Array.isArray(selectedBareMetalConfig.locationId)) {
                                locationIds = selectedBareMetalConfig.locationId;
                              } else {
                                locationIds = [selectedBareMetalConfig.locationId];
                              }

                              // Filter locations to only show those specified in the server config
                              if (locationIds && locationIds.length > 0) {
                                locationsToShow = dedicatedServerLocations.filter(location =>
                                  locationIds.includes(location.id)
                                );
                                console.log('Showing only selected locations:', locationsToShow.map(l => l.name));
                              }
                            } catch (error) {
                              console.error('Error filtering locations:', error);
                            }
                          }

                          return locationsToShow
                            .filter(location => location.id !== 'default') // Hide default location
                            .map((location) => (
                              <div
                                key={location.id}
                                className={`p-2 rounded-lg cursor-pointer transition-all duration-200 m-0.5
                            ${selectedBareMetalLocation.id === location.id
                                    ? 'bg-white dark:bg-gray-800 border-2 border-amber-400 dark:border-amber-500 shadow-md ring-1 ring-amber-200 dark:ring-amber-900'
                                    : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-amber-200 dark:hover:border-amber-800 hover:shadow-sm'
                                  }`}
                                onClick={() => setSelectedBareMetalLocation(location)}
                              >
                                <div className="flex justify-between items-center gap-1">
                                  <div className="flex flex-col space-y-0 min-w-0">
                                    <p className="text-sm font-medium leading-tight truncate">{location.name}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight truncate">
                                      {location.city || location.description || location.region || ''}
                                    </p>
                                  </div>
                                  {location.pricingType === 'free' ? (
                                    <span className="text-[10px] text-green-600 dark:text-green-400 flex-shrink-0">
                                      Free
                                    </span>
                                  ) : (
                                    <span className="text-[10px] text-blue-600 dark:text-blue-400 flex-shrink-0">
                                      {location.pricingPeriod === 'monthly' ? (
                                        <>+{formatPrice(getDisplayLocationPrice(location, selectedBareMetalConfig))}/mo</>
                                      ) : (
                                        <>+{formatPrice(getDisplayLocationPrice(location, selectedBareMetalConfig))}</>
                                      )}
                                    </span>
                                  )}
                                </div>
                              </div>
                            ));
                        })()
                      )}
                    </div>
                  )}              {/* Storage Server Locations */}
                  {serverTypeTab === 'storage' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-1.5">
                      {locationLoadingStates.storage ? (
                        // Enhanced Skeleton loading for storage server locations
                        Array.from({ length: 8 }).map((_, index) => (
                          <div key={`skeleton-storage-location-${index}`} className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 m-0.5 shadow-sm">
                            <div className="flex justify-between items-center gap-2">
                              <div className="flex flex-col space-y-2 min-w-0 flex-1">
                                <div className="h-4 location-skeleton rounded" style={{ animationDelay: `${index * 80}ms` }}></div>
                                <div className="h-3 location-skeleton rounded w-3/4" style={{ animationDelay: `${index * 80 + 40}ms` }}></div>
                              </div>
                              <div className="h-3 location-skeleton rounded w-10 flex-shrink-0" style={{ animationDelay: `${index * 80 + 80}ms` }}></div>
                            </div>
                          </div>
                        ))
                      ) : (
                        storageServerLocations
                          .filter(location => location.id !== 'default') // Hide default location
                          .map((location) => (
                            <div
                              key={location.id}
                              className={`p-2 rounded-lg cursor-pointer transition-all duration-200 m-0.5
                          ${selectedStorageLocation.id === location.id
                                  ? 'bg-white dark:bg-gray-800 border-2 border-green-400 dark:border-green-500 shadow-md ring-1 ring-green-200 dark:ring-green-900'
                                  : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-green-200 dark:hover:border-green-800 hover:shadow-sm'
                                }`}
                              onClick={() => setSelectedStorageLocation(location)}
                            >
                              <div className="flex justify-between items-center gap-1">
                                <div className="flex flex-col space-y-0 min-w-0">
                                  <p className="text-sm font-medium leading-tight truncate">{location.name}</p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight truncate">
                                    {location.city || location.description || location.region || ''}
                                  </p>
                                </div>
                                {location.pricingType === 'free' ? (
                                  <span className="text-[10px] text-green-600 dark:text-green-400 flex-shrink-0">
                                    Free
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-blue-600 dark:text-blue-400 flex-shrink-0">
                                    {location.pricingPeriod === 'monthly' ? (
                                      <>+{formatPrice(getDisplayLocationPrice(location, selectedStorageConfig))}/mo</>
                                    ) : (
                                      <>+{formatPrice(getDisplayLocationPrice(location, selectedStorageConfig))}</>
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  )}

                  {/* Object Storage Regions */}
                  {serverTypeTab === 'object-storage' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-1.5">
                      {locationLoadingStates['object-storage'] ? (
                        // Enhanced Skeleton loading for object storage regions
                        Array.from({ length: 8 }).map((_, index) => (
                          <div key={`skeleton-object-storage-region-${index}`} className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 m-0.5 shadow-sm">
                            <div className="flex justify-between items-center gap-2">
                              <div className="flex flex-col space-y-2 min-w-0 flex-1">
                                <div className="h-4 location-skeleton rounded" style={{ animationDelay: `${index * 80}ms` }}></div>
                                <div className="h-3 location-skeleton rounded w-3/4" style={{ animationDelay: `${index * 80 + 40}ms` }}></div>
                              </div>
                              <div className="h-3 location-skeleton rounded w-10 flex-shrink-0" style={{ animationDelay: `${index * 80 + 80}ms` }}></div>
                            </div>
                          </div>
                        ))
                      ) : (
                        objectStorageRegions
                          .filter(region => region.id !== 'default') // Hide default location
                          .map((region) => (
                            <div
                              key={region.id}
                              className={`p-2 rounded-lg cursor-pointer transition-all duration-200 m-0.5
                          ${selectedObjectStorageRegion.id === region.id
                                  ? 'bg-white dark:bg-gray-800 border-2 border-indigo-400 dark:border-indigo-500 shadow-md ring-1 ring-indigo-200 dark:ring-indigo-900'
                                  : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-indigo-200 dark:hover:border-indigo-800 hover:shadow-sm'
                                }`}
                              onClick={() => setSelectedObjectStorageRegion(region)}
                            >
                              <div className="flex justify-between items-center gap-1">
                                <div className="flex flex-col space-y-0 min-w-0">
                                  <p className="text-sm font-medium leading-tight truncate">{region.name}</p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight truncate">
                                    {region.city || region.description || region.region || ''}
                                  </p>
                                </div>
                                {region.pricingType === 'free' ? (
                                  <span className="text-[10px] text-green-600 dark:text-green-400 flex-shrink-0">
                                    Free
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-blue-600 dark:text-blue-400 flex-shrink-0">
                                    {region.pricingPeriod === 'monthly' ? (
                                      <>+{formatPrice(getDisplayLocationPrice(region, selectedObjectStorageConfig))}/mo</>
                                    ) : (
                                      <>+{formatPrice(getDisplayLocationPrice(region, selectedObjectStorageConfig))}</>
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  )}
                </div>
              )}

            {/* Navigation button for server tab */}
            <div className="mt-8 flex justify-end">
              <Button
                variant="outline"
                className="flex items-center gap-2 border-2"
                style={{ borderColor: 'rgba(var(--primary), 0.5)', color: 'rgb(var(--primary))' }}
                onClick={() => navigateTab('next')}
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="software">
            {/* Operating System Selection - Only show if not free tier and not object storage */}
            {!selectedConfig?.isFree && serverTypeTab !== 'object-storage' && (
              <div className="mb-5">
                <h3 className="text-sm font-medium mb-2 flex items-center">
                  <Monitor className="h-3.5 w-3.5 mr-1.5 text-blue-600" />
                  Operating System
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
                  {osLoading ? (
                    // Skeleton loading for Operating Systems
                    Array.from({ length: 6 }).map((_, index) => (
                      <div key={`os-skeleton-${index}`} className="border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 p-3 animate-pulse">
                        <div className="flex items-center mb-2">
                          <div className="h-6 w-6 bg-slate-200 dark:bg-slate-700 rounded mr-2"></div>
                          <div className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded"></div>
                        </div>
                        <div className="h-3 w-16 bg-slate-200 dark:bg-slate-700 rounded"></div>
                      </div>
                    ))
                  ) : operatingSystems.length === 0 ? (
                    <div className="col-span-full text-center py-8 text-slate-500 dark:text-slate-400">
                      <Monitor className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No operating systems available</p>
                    </div>
                  ) : (
                    operatingSystems.map((os) => (
                      <Card
                        key={os.id}
                        className={`cursor-pointer hover:shadow-sm transition-all hover:scale-[1.02] ${selectedOS?.id === os.id ? 'border-2 border-blue-400 dark:border-blue-500' : 'border border-slate-200 hover:border-blue-400/50 dark:border-slate-700 dark:hover:border-blue-500/50'
                          }`}
                        onClick={() => {
                          setSelectedOS(os);
                          if (os.versions && os.versions.length > 0) {
                            setSelectedOSVersion(os.versions[0].id);
                          }
                        }}
                      >
                        <CardHeader className="p-2 flex flex-row items-center space-y-0">
                          {os.logo && (
                            <div className="mr-1.5 p-1 bg-gray-100 dark:bg-gray-800 rounded-md">
                              <Image
                                src={os.logo}
                                alt={os.name}
                                width={24}
                                height={24}
                                className="h-6 w-6"
                              />
                            </div>
                          )}
                          <div>
                            <CardTitle className="text-xs font-medium">{os.name}</CardTitle>
                            {os.price > 0 && (
                              <CardDescription className="text-[10px]">+{formatPrice(os.price)}/mo</CardDescription>
                            )}
                          </div>
                        </CardHeader>

                        {/* Show version dropdown inside the selected OS card */}
                        {os.versions && os.versions.length > 0 && (
                          <CardContent className="pt-0 px-2 pb-2">
                            <div className="border-t border-gray-100 dark:border-gray-800 pt-1.5 mt-1">
                              <Select
                                value={selectedOS?.id === os.id ? selectedOSVersion : (os.versions[0]?.id || '')}
                                onValueChange={(value) => {
                                  setSelectedOS(os);
                                  setSelectedOSVersion(value);
                                }}
                              >
                                <SelectTrigger className="mt-0.5 h-7 min-h-[28px] text-[11px] bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/30 border-blue-200 dark:border-blue-700/50 text-slate-800 dark:text-white hover:border-blue-300 dark:hover:border-blue-600 transition-colors">
                                  {selectedOS?.id === os.id && selectedOSVersion ?
                                    (os.versions?.find(v => v.id === selectedOSVersion)?.price === 0 || !os.versions?.find(v => v.id === selectedOSVersion)?.price ?
                                      <span>{os.versions?.find(v => v.id === selectedOSVersion)?.version} - <span className="text-green-600 dark:text-green-400 font-medium">Free</span></span> :
                                      <span>{os.versions?.find(v => v.id === selectedOSVersion)?.version} - <span className="text-blue-600 dark:text-blue-400 font-medium">{formatPrice(os.versions?.find(v => v.id === selectedOSVersion)?.price || 0)}/mo</span></span>) :
                                    (os.versions && os.versions.length > 0 ?
                                      (os.versions[0].price === 0 || !os.versions[0].price ?
                                        <span>{os.versions[0].version} - <span className="text-green-600 dark:text-green-400 font-medium">Free</span></span> :
                                        <span>{os.versions[0].version} - <span className="text-blue-600 dark:text-blue-400 font-medium">{formatPrice(os.versions[0].price || 0)}/mo</span></span>) :
                                      "No versions")
                                  }
                                </SelectTrigger>
                                <SelectContent className="bg-white dark:bg-slate-800/90 backdrop-blur-sm border-blue-200 dark:border-blue-800/50 text-slate-800 dark:text-white shadow-md shadow-blue-900/5 dark:shadow-blue-900/20">
                                  {os.versions.map((version) => (
                                    <SelectItem key={version.id} value={version.id} className="text-xs flex justify-between hover:bg-blue-50 dark:hover:bg-blue-900/20 focus:bg-blue-50 dark:focus:bg-blue-900/20">
                                      {version.version}
                                      <span className={`ml-2 ${version.price === 0 || !version.price ? 'text-green-600 dark:text-green-400 font-medium' : 'text-blue-600 dark:text-blue-400 font-medium'}`}>
                                        {version.price === 0 || !version.price ? 'Free' : `+${formatPrice(version.price)}/mo`}
                                      </span>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </CardContent>
                        )}
                      </Card>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Control Panel Selection - Only show if not free tier and not object storage */}
            {!selectedConfig?.isFree && serverTypeTab !== 'object-storage' && (
              <div className="mb-5">
                <h3 className="text-sm font-medium mb-2 flex items-center">
                  <LayoutPanelLeft className="h-3.5 w-3.5 mr-1.5 text-blue-600" />
                  Control Panel
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
                  {cpLoading ? (
                    // Skeleton loading for Control Panels
                    Array.from({ length: 4 }).map((_, index) => (
                      <div key={`cp-skeleton-${index}`} className="border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 p-3 animate-pulse">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center">
                            <div className="h-6 w-6 bg-slate-200 dark:bg-slate-700 rounded mr-2"></div>
                            <div className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded"></div>
                          </div>
                          <div className="h-4 w-12 bg-slate-200 dark:bg-slate-700 rounded-full"></div>
                        </div>
                        <div className="h-3 w-24 bg-slate-200 dark:bg-slate-700 rounded"></div>
                      </div>
                    ))
                  ) : controlPanels.length === 0 ? (
                    <div className="col-span-full text-center py-8 text-slate-500 dark:text-slate-400">
                      <LayoutPanelLeft className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No control panels available</p>
                    </div>
                  ) : (
                    controlPanels.map((cp) => (
                      <Card
                        key={cp.id}
                        className={`relative cursor-pointer hover:shadow-sm transition-all hover:scale-[1.02] ${selectedControlPanel?.id === cp.id ? 'border-2 border-blue-400 dark:border-blue-500' : 'border border-slate-200 hover:border-blue-400/50 dark:border-slate-700 dark:hover:border-blue-500/50'
                          }`}
                        onClick={() => {
                          // Toggle selection - if clicking the already selected control panel, deselect it
                          if (selectedControlPanel?.id === cp.id) {
                            setSelectedControlPanel(null);
                            setSelectedCPVersion('');
                          } else {
                            // When selecting a control panel, deselect all applications
                            setSelectedApplications([]);

                            setSelectedControlPanel(cp);
                            // Initialize the version selection if available
                            if (cp.versions && cp.versions.length > 0) {
                              setSelectedCPVersion(cp.versions[0].id);
                            } else {
                              setSelectedCPVersion('');
                            }
                          }
                        }}
                      >


                        <CardHeader className="p-2 flex flex-row items-center space-y-0">
                          {cp.logo && (
                            <div className="mr-1.5 p-1 bg-gray-100 dark:bg-gray-800 rounded-md">
                              <Image
                                src={cp.logo}
                                alt={cp.name}
                                width={24}
                                height={24}
                                className="h-6 w-6"
                              />
                            </div>
                          )}
                          <div className="flex-1">
                            <div className="flex justify-between items-start">
                              <CardTitle className="text-xs font-medium">{cp.name}</CardTitle>
                              {!cp.versions || cp.versions.length === 0 ? (
                                <div className={`text-[10px] px-1.5 py-0.5 rounded-full ml-1 ${cp.price === 0 ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400' : 'bg-blue-50 dark:bg-blue-900/20 text-blue-500 dark:text-blue-400'}`}>
                                  {cp.price === 0 ? 'Free' : formatPrice(cp.price)}
                                </div>
                              ) : null}
                            </div>
                            {cp.description && (
                              <CardDescription className="text-[10px]">{cp.description}</CardDescription>
                            )}
                          </div>
                        </CardHeader>

                        {cp.versions && cp.versions.length > 0 && (
                          <CardContent className="pt-0 px-2 pb-2">
                            <div className="border-t border-gray-100 dark:border-gray-800 pt-1.5 mt-1">
                              <Select
                                value={selectedCPVersion}
                                onValueChange={(value) => {
                                  setSelectedCPVersion(value);
                                  // When selecting a control panel version, deselect all applications
                                  setSelectedApplications([]);
                                  // Also select this control panel when a version is selected
                                  setSelectedControlPanel(cp);
                                }}
                              >
                                <SelectTrigger className="mt-0.5 h-7 min-h-[28px] text-[11px] bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/30 border-blue-200 dark:border-blue-700/50 text-slate-800 dark:text-white hover:border-blue-300 dark:hover:border-blue-600 transition-colors">
                                  {selectedControlPanel?.id === cp.id && selectedCPVersion ?
                                    (cp.versions?.find(v => v.id === selectedCPVersion)?.price === 0 ?
                                      <span>{cp.versions?.find(v => v.id === selectedCPVersion)?.version} - <span className="text-green-600 dark:text-green-400 font-medium">Free</span></span> :
                                      <span>{cp.versions?.find(v => v.id === selectedCPVersion)?.version} - <span className="text-blue-600 dark:text-blue-400 font-medium">{formatPrice(cp.versions?.find(v => v.id === selectedCPVersion)?.price || 0)}/mo</span></span>) :
                                    (cp.versions && cp.versions.length > 0 ?
                                      (cp.versions[0].price === 0 ?
                                        <span>{cp.versions[0].version} - <span className="text-green-600 dark:text-green-400 font-medium">Free</span></span> :
                                        <span>{cp.versions[0].version} - <span className="text-blue-600 dark:text-blue-400 font-medium">{formatPrice(cp.versions[0].price || 0)}/mo</span></span>) :
                                      "No versions")
                                  }
                                </SelectTrigger>
                                <SelectContent className="bg-white dark:bg-slate-800/90 backdrop-blur-sm border-blue-200 dark:border-blue-800/50 text-slate-800 dark:text-white shadow-md shadow-blue-900/5 dark:shadow-blue-900/20 z-50">
                                  <div className="px-2 py-1 text-[10px] font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700 mb-1">
                                    Select Version
                                  </div>
                                  {cp.versions.map((version) => (
                                    <SelectItem key={version.id} value={version.id} className="text-xs flex justify-between hover:bg-blue-50 dark:hover:bg-blue-900/20 focus:bg-blue-50 dark:focus:bg-blue-900/20">
                                      <div className="flex items-center">
                                        {version.version}
                                        {selectedControlPanel?.id === cp.id && selectedCPVersion === version.id && (
                                          <Check className="h-3 w-3 ml-1 text-green-600" />
                                        )}
                                      </div>
                                      <span className={`ml-2 ${version.price === 0 || !version.price ? 'text-green-600 dark:text-green-400 font-medium' : 'text-blue-600 dark:text-blue-400 font-medium'}`}>
                                        {version.price === 0 || !version.price ? 'Free' : `+${formatPrice(version.price)}/mo`}
                                      </span>
                                    </SelectItem>
                                  ))}

                                  {/* Add a clear option */}
                                  <div className="px-2 py-1 mt-1 border-t border-slate-200 dark:border-slate-700">
                                    <button
                                      className="w-full text-xs text-left px-2 py-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-sm flex items-center"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setSelectedControlPanel(null);
                                        setSelectedCPVersion('');
                                      }}
                                    >
                                      <X className="h-3 w-3 mr-1" />
                                      Clear selection
                                    </button>
                                  </div>
                                </SelectContent>
                              </Select>
                            </div>
                          </CardContent>
                        )}
                      </Card>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Applications Selection - Only show if not object storage */}
            {serverTypeTab !== 'object-storage' && (
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-sm font-medium flex items-center">
                    <AppWindow className="h-3.5 w-3.5 mr-1.5 text-blue-600" />
                    Preinstalled Applications
                  </h3>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                  {appsLoading ? (
                    // Skeleton loading for Applications
                    Array.from({ length: 6 }).map((_, index) => (
                      <div key={`app-skeleton-${index}`} className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 animate-pulse">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center">
                            <div className="h-6 w-6 bg-slate-200 dark:bg-slate-700 rounded mr-2"></div>
                            <div className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded"></div>
                          </div>
                          <div className="h-3 w-12 bg-slate-200 dark:bg-slate-700 rounded"></div>
                        </div>
                        <div className="h-3 w-16 bg-slate-200 dark:bg-slate-700 rounded"></div>
                      </div>
                    ))
                  ) : applications.length === 0 ? (
                    <div className="col-span-full text-center py-8 text-slate-500 dark:text-slate-400">
                      <AppWindow className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No applications available</p>
                    </div>
                  ) : (
                    applications.map((app) => (
                      <div
                        key={app.id}
                        className={`p-2 rounded-lg border transition-all ${selectedApplications.some(a => a.id === app.id)
                          ? 'border-2 border-blue-400 dark:border-blue-500 bg-white dark:bg-gray-800 hover:scale-[1.02] hover:shadow-md cursor-pointer'
                          : 'border border-slate-200 hover:border-blue-400/50 dark:border-slate-700 dark:hover:border-blue-500/50 bg-white dark:bg-gray-800 hover:scale-[1.02] hover:shadow-md cursor-pointer'
                          }
                        `}
                        onClick={() => {
                          toggleApplication(app);
                        }}
                      >
                        <div className="flex flex-col h-full">
                          <div className="flex justify-between items-start mb-1">
                            <div className="flex items-center">
                              {app.logo && (
                                <div className="mr-1.5">
                                  <Image
                                    src={app.logo}
                                    alt={app.name || 'Application'}
                                    width={24}
                                    height={24}
                                    className="h-6 w-6"
                                  />
                                </div>
                              )}
                              <h4 className="font-medium text-xs sm:text-sm">{app.name}</h4>
                            </div>
                            {app.price > 0 ? (
                              <span className="text-[10px] text-blue-600 dark:text-blue-400 ml-1">
                                +{formatPrice(app.price)}/mo
                              </span>
                            ) : (
                              <span className="text-[10px] text-green-600 dark:text-green-400 ml-1">
                                Free
                              </span>
                            )}
                          </div>
                          <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400">{app.category}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Additional software options section */}
            {!selectedConfig?.isFree && (
              <div className="mb-5 bg-slate-50 dark:bg-slate-900/30 rounded-lg p-4 border border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-medium mb-3 flex items-center">
                  <Settings2 className="h-3.5 w-3.5 mr-1.5 text-blue-600" />
                  Additional Services
                </h3>

                <AdditionalServicesSection
                  onServiceToggle={handleAdditionalServiceToggle}
                  initialEnabledServices={enabledAdditionalServices}
                />
              </div>
            )}

            {/* Navigation buttons */}
            <div className="mt-8 flex justify-between">
              {!selectedConfig?.isFree && (
                <Button
                  variant="outline"
                  className="flex items-center gap-2"
                  onClick={() => navigateTab('back')}
                >
                  <ChevronLeft className="h-4 w-4" /> <span className="hidden sm:inline">Back to Server Configuration</span><span className="sm:hidden">Back</span>
                </Button>
              )}
              <Button
                variant="outline"
                className={`flex items-center gap-2 border-2 ${!selectedConfig?.isFree ? '' : 'ml-auto'}`}
                style={{ borderColor: 'rgba(var(--primary), 0.5)', color: 'rgb(var(--primary))' }}
                onClick={() => navigateTab('next')}
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="pricing">
            {/* Check all possible server configurations based on the server type */}
            {((serverTypeTab === 'virtual' && selectedConfig) ||
              (serverTypeTab === 'dedicated' && selectedDedicatedConfig) ||
              (serverTypeTab === 'bare-metal' && selectedBareMetalConfig) ||
              (serverTypeTab === 'storage' && selectedStorageConfig) ||
              (serverTypeTab === 'object-storage' && (selectedObjectStorageConfig || (customStorageEnabled && customStorageSize > 0)))) && (
                <>
                  {/* Special Free Tier Display - Only for virtual servers */}
                  {serverTypeTab === 'virtual' && selectedConfig && selectedConfig.isFree ? (
                    <div className="bg-[#131B2E] text-white rounded-lg border border-green-700 overflow-hidden mb-6 shadow-md">
                      <div className="p-4 border-b border-green-700 bg-gradient-to-r from-green-900/40 to-emerald-900/30">
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-semibold flex items-center text-green-400">
                            <Gift className="h-5 w-5 mr-2" />
                            Free Tier Package
                          </h3>
                          <div className="px-3 py-1 bg-green-900/40 text-green-400 rounded-md border border-green-700">
                            No Payment Required
                          </div>
                        </div>
                        <p className="text-sm text-green-300 mt-2">
                          Experience Nodesail with our limited-time free access plan.
                        </p>
                      </div>

                      <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-4">
                            {/* Free Tier Resource Information Message */}
                            <div className="border border-blue-800 rounded-lg bg-[#131B2E] p-4 mb-4">
                              <h4 className="text-blue-400 text-sm font-medium mb-2">Free Tier Resources</h4>
                              <p className="text-gray-300 text-sm">
                                Our free tier service includes limited computing resources designed for lightweight applications and testing purposes. While we don't enforce rigid pre-defined limits, typical allocations include:
                              </p>
                              <ul className="mt-2 space-y-1 text-gray-300 text-sm pl-6 list-disc">
                                <li>Sufficient CPU and memory for minimal workloads</li>
                                <li>Basic storage allocation for application data</li>
                                <li>Reasonable network bandwidth for testing</li>
                              </ul>
                            </div>

                            <div className="border-l-4 border-purple-600 pl-4 py-1">
                              <h4 className="text-md font-medium text-purple-400">Preinstalled Applications</h4>
                              <div className="mt-2 space-y-2 text-gray-300">
                                {selectedApplications.length > 0 ? (
                                  <div className="space-y-1">
                                    {selectedApplications.map(app => (
                                      <div key={app.id} className="flex items-center">
                                        <AppWindow className="h-4 w-4 mr-2 text-purple-500" />
                                        <span className="text-sm">{app.name}</span>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <div className="flex items-center">
                                    <AppWindow className="h-4 w-4 mr-2 text-gray-500" />
                                    <span className="text-sm text-gray-500">No applications selected</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="bg-gradient-to-br from-green-900/20 to-emerald-900/20 rounded-lg p-6 flex flex-col items-center justify-center border border-green-800">
                            <div className="mb-4">
                              <Gift className="h-14 w-14 text-green-500 mx-auto" />
                            </div>
                            <h3 className="text-xl font-bold text-green-400 mb-2 text-center">Free Tier</h3>
                            <p className="text-center text-sm text-gray-300 mb-4">
                              Experience Nodesail with no commitment
                            </p>
                            <div className="bg-[#182338] rounded-md px-6 py-3 mb-4 border border-green-700 shadow-sm w-full text-center">
                              <span className="text-2xl font-bold text-green-400">$0.00</span>
                            </div>
                            <Button
                              className="w-full bg-green-700 hover:bg-green-800 text-white"
                              onClick={() => {
                                toast({
                                  title: "Free tier request",
                                  description: "Your free tier request has been received. Our team will contact you shortly.",
                                  variant: "default",
                                });
                              }}
                            >
                              <Send className="h-4 w-4 mr-2" />
                              Send Free Tier Request
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Regular paid plan display with improved UI */}
                      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                        {/* Configuration details on the left - 3 columns */}
                        <div className="md:col-span-3 space-y-6">
                          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden shadow-md">
                            <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
                              <h3 className="text-md font-medium flex items-center text-blue-700 dark:text-blue-400">
                                <Server className="h-4 w-4 mr-2" />
                                {serverTypeTab === 'virtual' ? 'Virtual Server' :
                                  serverTypeTab === 'dedicated' ? 'Dedicated Server' :
                                    serverTypeTab === 'bare-metal' ? 'Bare Metal Server' :
                                      serverTypeTab === 'storage' ? 'Storage Server' : 'Object Storage'} Configuration
                              </h3>
                            </div>

                            <div className="p-5">
                              <div className="flex items-center mb-4">
                                <div className="flex-shrink-0 h-12 w-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mr-4">
                                  {serverTypeTab === 'virtual' || serverTypeTab === 'dedicated' ? (
                                    <Server className="h-6 w-6 text-blue-500" />
                                  ) : serverTypeTab === 'bare-metal' ? (
                                    <Cpu className="h-6 w-6 text-amber-500" />
                                  ) : (
                                    <HardDrive className="h-6 w-6 text-green-500" />
                                  )}
                                </div>
                                <div>
                                  <h4 className="text-lg font-semibold">
                                    {serverTypeTab === 'virtual' && selectedConfig ? selectedConfig.name :
                                      serverTypeTab === 'dedicated' && selectedDedicatedConfig ? selectedDedicatedConfig.name :
                                        serverTypeTab === 'bare-metal' && selectedBareMetalConfig ? selectedBareMetalConfig.name :
                                          serverTypeTab === 'storage' && selectedStorageConfig ? selectedStorageConfig.name :
                                            serverTypeTab === 'object-storage' && customStorageEnabled && customStorageSize > 0 ? `Custom Storage (${customStorageSize} GB)` :
                                              serverTypeTab === 'object-storage' && selectedObjectStorageConfig ? selectedObjectStorageConfig.name : ''}
                                  </h4>
                                  {/* Only show description if it's different from the name */}
                                  {serverTypeTab === 'virtual' && selectedConfig && selectedConfig.description && selectedConfig.description !== selectedConfig.name && (
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                      {selectedConfig.description}
                                    </p>
                                  )}
                                  {/* Description removed as per user request */}
                                  {/* Description removed as per user request */}
                                  {serverTypeTab === 'storage' && selectedStorageConfig && selectedStorageConfig.description && selectedStorageConfig.description !== selectedStorageConfig.name && (
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                      {selectedStorageConfig.description}
                                    </p>
                                  )}
                                </div>
                                <div className="ml-auto">
                                  <Badge className="bg-blue-100 text-blue-800 border-blue-200 px-3 py-1">
                                    {serverTypeTab === 'virtual' && selectedConfig ? formatPrice(selectedConfig.price) :
                                      serverTypeTab === 'dedicated' && selectedDedicatedConfig ? formatPrice(selectedDedicatedConfig.price) :
                                        serverTypeTab === 'bare-metal' && selectedBareMetalConfig ? formatPrice(selectedBareMetalConfig.price || 0) :
                                          serverTypeTab === 'storage' && selectedStorageConfig ? formatPrice(selectedStorageConfig.price) :
                                            serverTypeTab === 'object-storage' && customStorageEnabled && customStoragePrice > 0 ? formatPrice(customStoragePrice) :
                                              serverTypeTab === 'object-storage' && selectedObjectStorageConfig ? formatPrice(selectedObjectStorageConfig.price) :
                                                formatPrice(0)}/mo
                                  </Badge>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-4 mt-4">
                                {/* Show different specs based on server type */}
                                {serverTypeTab === 'virtual' && selectedConfig && (
                                  <>
                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                      <Cpu className="h-5 w-5 mr-3 text-blue-500" />
                                      <div>
                                        <span className="text-xs text-gray-500 block">CPU</span>
                                        <span className="font-medium">{selectedConfig.cpu} vCPUs</span>
                                      </div>
                                    </div>
                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                      <MemoryStick className="h-5 w-5 mr-3 text-blue-500" />
                                      <div>
                                        <span className="text-xs text-gray-500 block">Memory</span>
                                        <span className="font-medium">{selectedConfig.ram} GB RAM</span>
                                      </div>
                                    </div>
                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                      <HardDrive className="h-5 w-5 mr-3 text-blue-500" />
                                      <div>
                                        <span className="text-xs text-gray-500 block">Storage</span>
                                        <span className="font-medium">
                                          {(() => {
                                            if (!selectedConfig) return '0 GB';

                                            // Determine the storage type to use
                                            let storageType = selectedConfig.storageType || 'NVMe';
                                            let customOption = null;

                                            // If there's a storage selection for this server, use that
                                            if (selectedConfig.id && serverStorageSelections[selectedConfig.id]) {
                                              storageType = serverStorageSelections[selectedConfig.id].type;
                                              customOption = serverStorageSelections[selectedConfig.id].customOption;
                                            }

                                            // If there's a custom storage option selected, return that
                                            if (customOption) {
                                              return `${customOption.size >= 1000
                                                ? `${(customOption.size / 1000).toFixed(customOption.size % 1000 === 0 ? 0 : 1)} TB`
                                                : `${customOption.size} GB`} ${customOption.type}`;
                                            }

                                            // Return the appropriate storage size based on the type
                                            return storageType === 'NVMe'
                                              ? `${(selectedConfig.primaryStorageSize ?? selectedConfig.storage ?? 0) >= 1000
                                                ? `${((selectedConfig.primaryStorageSize ?? selectedConfig.storage ?? 0) / 1000).toFixed((selectedConfig.primaryStorageSize ?? selectedConfig.storage ?? 0) % 1000 === 0 ? 0 : 1)} TB`
                                                : `${selectedConfig.primaryStorageSize ?? selectedConfig.storage ?? '0'} GB`} NVMe`
                                              : `${(selectedConfig.alternativeStorage ?? selectedConfig.storage ?? 0) >= 1000
                                                ? `${((selectedConfig.alternativeStorage ?? selectedConfig.storage ?? 0) / 1000).toFixed((selectedConfig.alternativeStorage ?? selectedConfig.storage ?? 0) % 1000 === 0 ? 0 : 1)} TB`
                                                : `${selectedConfig.alternativeStorage ?? selectedConfig.storage ?? '0'} GB`} SSD`;
                                          })()}
                                        </span>
                                      </div>
                                    </div>
                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                      <Wifi className="h-5 w-5 mr-3 text-blue-500" />
                                      <div>
                                        <span className="text-xs text-gray-500 block">Bandwidth</span>
                                        <span className="font-medium">{selectedConfig.bandwidth}</span>
                                        {selectedConfig.bandwidthDescription ? (
                                          <span className="text-xs text-blue-600 dark:text-blue-400 block">
                                            {selectedConfig.bandwidthDescription}
                                          </span>
                                        ) : selectedConfig.dataTransferNote ? (
                                          <span className="text-xs text-blue-600 dark:text-blue-400 block">
                                            {selectedConfig.dataTransferNote}
                                          </span>
                                        ) : null}
                                      </div>
                                    </div>
                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                      <MapPin className="h-5 w-5 mr-3 text-blue-500" />
                                      <div className="flex items-center">
                                        <div className="mr-2">
                                          <span className="text-xs text-gray-500 block">Location</span>
                                          <span className="font-medium flex items-center">
                                            <span className="mr-2">{safeDisplayFlag(selectedLocation)}</span>
                                            {selectedLocation.name} {selectedLocation.city && `(${selectedLocation.city})`}
                                          </span>
                                          {selectedLocation.description && selectedLocation.description !== selectedLocation.name && (
                                            <span className="text-xs text-gray-500 dark:text-gray-400 block">{selectedLocation.description}</span>
                                          )}
                                        </div>
                                        <div className="ml-auto">
                                          {selectedLocation.price > 0 ? (
                                            <span className="text-xs text-blue-600 dark:text-blue-400">+{formatPrice(selectedLocation.price)}</span>
                                          ) : (
                                            <span className="text-xs text-green-600 dark:text-green-400">Free</span>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </>
                                )}

                                {/* Dedicated Server Specs */}
                                {serverTypeTab === 'dedicated' && selectedDedicatedConfig && (
                                  <>
                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                      <Cpu className="h-5 w-5 mr-3 text-purple-500" />
                                      <div>
                                        <span className="text-xs text-gray-500 block">CPU</span>
                                        <span className="font-medium">{selectedDedicatedConfig.cpu} Physical Core ({selectedDedicatedConfig?.cpuModel ? <span className="text-xs text-blue-600 dark:text-blue-400">{selectedDedicatedConfig.cpuModel}</span> : ''})</span>
                                      </div>
                                    </div>
                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                      <MemoryStick className="h-5 w-5 mr-3 text-purple-500" />
                                      <div>
                                        <span className="text-xs text-gray-500 block">Memory</span>
                                        <span className="font-medium">{selectedDedicatedConfig.ram} GB {selectedDedicatedConfig.ramType || 'RAM'}</span>
                                      </div>
                                    </div>
                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                      <HardDrive className="h-5 w-5 mr-3 text-purple-500" />
                                      <div>
                                        <span className="text-xs text-gray-500 block">Storage</span>
                                        <span className="font-medium">{selectedDedicatedConfig.storage} GB NVMe</span>
                                        {/* Show selected storage options if any */}
                                        {selectedDedicatedConfig.selectedStorageOptions && selectedDedicatedConfig.selectedStorageOptions.length > 0 && (
                                          <div className="mt-1">
                                            <span className="text-xs text-blue-600 dark:text-blue-400 block">
                                              Additional Storage:
                                            </span>
                                            {selectedDedicatedConfig.selectedStorageOptions.map((option, idx) => (
                                              <span key={idx} className="text-xs text-blue-600 dark:text-blue-400 block">
                                                {option.size} GB {option.type} (+${option.price.toFixed(2)}/mo)
                                              </span>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                      <Network className="h-5 w-5 mr-3 text-purple-500" />
                                      <div>
                                        <span className="text-xs text-gray-500 block">Bandwidth</span>
                                        <span className="font-medium">{selectedDedicatedConfig.bandwidth}</span>
                                        {selectedDedicatedConfig.bandwidthDescription ? (
                                          <span className="text-xs text-blue-600 dark:text-blue-400 block">
                                            {selectedDedicatedConfig.bandwidthDescription}
                                          </span>
                                        ) : selectedDedicatedConfig.dataTransferNote ? (
                                          <span className="text-xs text-blue-600 dark:text-blue-400 block">
                                            {selectedDedicatedConfig.dataTransferNote}
                                          </span>
                                        ) : null}
                                      </div>
                                    </div>

                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                      <MapPin className="h-5 w-5 mr-3 text-purple-500" />
                                      <div className="flex items-center">
                                        <div className="mr-2">
                                          <span className="text-xs text-gray-500 block">Location</span>
                                          <span className="font-medium flex items-center">
                                            <span className="mr-2">{safeDisplayFlag(selectedDedicatedLocation)}</span>
                                            {selectedDedicatedLocation.name} {selectedDedicatedLocation.city && `(${selectedDedicatedLocation.city})`}
                                          </span>
                                          {selectedDedicatedLocation.description && selectedDedicatedLocation.description !== selectedDedicatedLocation.name && (
                                            <span className="text-xs text-gray-500 dark:text-gray-400 block">{selectedDedicatedLocation.description}</span>
                                          )}
                                        </div>
                                        <div className="ml-auto">
                                          {selectedDedicatedLocation.price > 0 ? (
                                            <span className="text-xs text-blue-600 dark:text-blue-400">+{formatPrice(selectedDedicatedLocation.price)}</span>
                                          ) : (
                                            <span className="text-xs text-green-600 dark:text-green-400">Free</span>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    {/* GPU Specification Card */}
                                    {selectedBareMetalConfig?.gpu && selectedBareMetalConfig.gpu !== 'None' && (
                                      <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                        <CircuitBoard className="h-5 w-5 mr-3 text-amber-500" />
                                        <div>
                                          <span className="text-xs text-gray-500 block">GPU</span>
                                          <span className="font-medium">
                                            {selectedBareMetalConfig.gpu.split(' ')[0]}
                                          </span>
                                          <span className="text-xs text-blue-600 dark:text-blue-400 block">
                                            {(() => {
                                              // Try to find the price in the GPU configurations
                                              if (selectedBareMetalConfig.gpuConfigs) {
                                                const gpuConfig = selectedBareMetalConfig.gpuConfigs.find(
                                                  (gpu: any) => gpu.name === selectedBareMetalConfig.gpu
                                                );
                                                if (gpuConfig && typeof gpuConfig.price === 'number') {
                                                  return `+${formatPrice(gpuConfig.price)}/mo`;
                                                }
                                              }
                                              // Fallback to predefined prices
                                              if (gpuPricingOptions[selectedBareMetalConfig.gpu as GPUOption]) {
                                                return `+${formatPrice(gpuPricingOptions[selectedBareMetalConfig.gpu as GPUOption])}/mo`;
                                              }
                                              return '';
                                            })()}
                                          </span>
                                        </div>
                                      </div>
                                    )}
                                  </>
                                )}

                                {/* Bare Metal Server Specs */}
                                {serverTypeTab === 'bare-metal' && selectedBareMetalConfig && (
                                  <>
                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                      <Cpu className="h-5 w-5 mr-3 text-amber-500" />
                                      <div>
                                        <span className="text-xs text-gray-500 block">CPU Model</span>
                                        <span className="font-medium">{selectedBareMetalConfig.cpu} Physical Core{selectedBareMetalConfig.cpu > 1 ? 's' : ''}</span>
                                        <span className="text-xs text-blue-600 dark:text-blue-400 block">{selectedBareMetalConfig.cpuModel}</span>
                                        <span className="text-xs text-slate-500 dark:text-slate-400 block">
                                          {selectedBareMetalConfig.description}
                                        </span>
                                      </div>
                                    </div>

                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                      <MemoryStick className="h-5 w-5 mr-3 text-amber-500" />
                                      <div>
                                        <span className="text-xs text-gray-500 block">Memory</span>
                                        <span className="font-medium">{selectedBareMetalConfig.selectedRam || selectedBareMetalConfig.ram} GB {selectedBareMetalConfig.ramType || "RAM"}</span>
                                        {selectedBareMetalConfig.baseRam && selectedBareMetalConfig.selectedRam && selectedBareMetalConfig.selectedRam > selectedBareMetalConfig.baseRam && (
                                          <span className="text-xs text-blue-600 dark:text-blue-400 block">
                                            Upgraded from {selectedBareMetalConfig.baseRam} GB (+{formatPrice((selectedBareMetalConfig.selectedRam - selectedBareMetalConfig.baseRam) * ramPricing.pricePerGB)}/mo)
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                      <HardDrive className="h-5 w-5 mr-3 text-amber-500" />
                                      <div>
                                        <span className="text-xs text-gray-500 block">Storage</span>
                                        <span className="font-medium">{selectedBareMetalConfig.storage} GB NVMe</span>
                                        {/* Show selected storage options if any */}
                                        {((selectedBareMetalConfig.selectedStorageOptions && selectedBareMetalConfig.selectedStorageOptions.length > 0) ||
                                          (selectedStorageOptions && selectedStorageOptions.length > 0)) && (
                                            <div className="mt-1">
                                              <span className="text-xs text-blue-600 dark:text-blue-400 block">
                                                Additional Storage:
                                              </span>
                                              {(selectedBareMetalConfig.selectedStorageOptions || selectedStorageOptions).map((option: StorageOption, idx: number) => {
                                                const quantity = storageOptionQuantities[option.id || ''] || 1;
                                                return (
                                                  <span key={idx} className="text-xs text-blue-600 dark:text-blue-400 block">
                                                    {quantity > 1 ? `${quantity} × ` : ''}{option.size} GB {option.type} (+{formatPrice(option.price * quantity)}/mo)
                                                  </span>
                                                );
                                              })}
                                            </div>
                                          )}
                                      </div>
                                    </div>

                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                      <Wifi className="h-5 w-5 mr-3 text-amber-500" />
                                      <div>
                                        <span className="text-xs text-gray-500 block">Network</span>
                                        <span className="font-medium">{selectedBareMetalConfig.bandwidth} / {selectedBareMetalConfig.port || '1 Gbps'} Port</span>
                                        {selectedBareMetalConfig.dataTransferNote && (
                                          <span className="text-xs text-blue-600 dark:text-blue-400 block">
                                            {selectedBareMetalConfig.dataTransferNote}
                                          </span>
                                        )}
                                        {additionalBandwidthEnabled && selectedAdditionalBandwidth && (
                                          <span className="text-xs text-blue-600 dark:text-blue-400 block">
                                            +{selectedAdditionalBandwidth.amount} TB Additional (+{formatPrice(selectedAdditionalBandwidth.price)}/mo)
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    {/* Location Card for Bare Metal Server */}
                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                      <MapPin className="h-5 w-5 mr-3 text-amber-500" />
                                      <div className="flex items-center">
                                        <div className="mr-2">
                                          <span className="text-xs text-gray-500 block">Location</span>
                                          <span className="font-medium flex items-center">
                                            <span className="mr-2">{safeDisplayFlag(selectedBareMetalLocation)}</span>
                                            {selectedBareMetalLocation.name} {selectedBareMetalLocation.city && `(${selectedBareMetalLocation.city})`}
                                          </span>
                                          {selectedBareMetalLocation.description && selectedBareMetalLocation.description !== selectedBareMetalLocation.name && (
                                            <span className="text-xs text-gray-500 dark:text-gray-400 block">{selectedBareMetalLocation.description}</span>
                                          )}
                                        </div>
                                        <div className="ml-auto">
                                          {selectedBareMetalLocation.price > 0 ? (
                                            <span className="text-xs text-blue-600 dark:text-blue-400">+{formatPrice(selectedBareMetalLocation.price)}</span>
                                          ) : (
                                            <span className="text-xs text-green-600 dark:text-green-400">Free</span>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    {/* GPU Specification Card */}
                                    {selectedBareMetalConfig?.gpu && selectedBareMetalConfig.gpu !== 'None' && (
                                      <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                        <CircuitBoard className="h-5 w-5 mr-3 text-amber-500" />
                                        <div>
                                          <span className="text-xs text-gray-500 block">GPU</span>
                                          <span className="font-medium">
                                            {selectedBareMetalConfig.gpu.split(' ')[0]}
                                          </span>
                                          <span className="text-xs text-blue-600 dark:text-blue-400 block">
                                            {(() => {
                                              // Try to find the price in the GPU configurations
                                              if (selectedBareMetalConfig.gpuConfigs) {
                                                const gpuConfig = selectedBareMetalConfig.gpuConfigs.find(
                                                  (gpu: any) => gpu.name === selectedBareMetalConfig.gpu
                                                );
                                                if (gpuConfig && typeof gpuConfig.price === 'number') {
                                                  return `+${formatPrice(gpuConfig.price)}/mo`;
                                                }
                                              }
                                              // Fallback to predefined prices
                                              if (gpuPricingOptions[selectedBareMetalConfig.gpu as GPUOption]) {
                                                return `+${formatPrice(gpuPricingOptions[selectedBareMetalConfig.gpu as GPUOption])}/mo`;
                                              }
                                              return '';
                                            })()}
                                          </span>
                                        </div>
                                      </div>
                                    )}
                                  </>
                                )}

                                {/* Storage Server Specs */}
                                {serverTypeTab === 'storage' && selectedStorageConfig && (
                                  <>
                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                      <Cpu className="h-5 w-5 mr-3 text-green-500" />
                                      <div>
                                        <span className="text-xs text-gray-500 block">CPU</span>
                                        <span className="font-medium">{selectedStorageConfig.cpu} Core{selectedStorageConfig.cpu > 1 ? 's' : ''}</span>
                                      </div>
                                    </div>

                                    {/* Storage Card for Storage Server */}
                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                      <HardDrive className="h-5 w-5 mr-3 text-green-500" />
                                      <div>
                                        <span className="text-xs text-gray-500 block">Storage</span>
                                        <span className="font-medium">
                                          {selectedStorageConfig.storage >= 1000
                                            ? `${(selectedStorageConfig.storage / 1000).toFixed(selectedStorageConfig.storage % 1000 === 0 ? 0 : 1)} TB`
                                            : `${selectedStorageConfig.storage} GB`}
                                          {selectedStorageConfig.storageType && ` ${selectedStorageConfig.storageType}`}
                                        </span>
                                        {selectedStorageConfig.storageDescription && (
                                          <span className="text-xs text-blue-600 dark:text-blue-400 block">
                                            {selectedStorageConfig.storageDescription}
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    {/* Network/Bandwidth Card for Storage Server */}
                                    {selectedStorageConfig.bandwidth && (
                                      <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                        <Wifi className="h-5 w-5 mr-3 text-green-500" />
                                        <div>
                                          <span className="text-xs text-gray-500 block">Network</span>
                                          <span className="font-medium">{selectedStorageConfig.bandwidth}{selectedStorageConfig.port ? ` / ${selectedStorageConfig.port} Port` : ''}</span>
                                          {selectedStorageConfig.dataTransferNote && (
                                            <span className="text-xs text-blue-600 dark:text-blue-400 block">
                                              {selectedStorageConfig.dataTransferNote}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    )}

                                    {/* Location Card for Storage Server */}
                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                      <MapPin className="h-5 w-5 mr-3 text-green-500" />
                                      <div className="flex items-center">
                                        <div className="mr-2">
                                          <span className="text-xs text-gray-500 block">Location</span>
                                          <span className="font-medium flex items-center">
                                            <span className="mr-2">{safeDisplayFlag(selectedStorageLocation)}</span>
                                            {selectedStorageLocation.name}
                                          </span>
                                          {selectedStorageLocation.description && selectedStorageLocation.description !== selectedStorageLocation.name && (
                                            <span className="text-xs text-gray-500 dark:text-gray-400 block">{selectedStorageLocation.description}</span>
                                          )}
                                        </div>
                                        <div className="ml-auto">
                                          {selectedStorageLocation.price > 0 ? (
                                            <span className="text-xs text-blue-600 dark:text-blue-400">+{formatPrice(selectedStorageLocation.price)}</span>
                                          ) : (
                                            <span className="text-xs text-green-600 dark:text-green-400">Free</span>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </>
                                )}




                                {/* Object Storage Specs */}
                                {serverTypeTab === 'object-storage' && (
                                  <>
                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center col-span-2">
                                      <HardDrive className="h-5 w-5 mr-3 text-indigo-500" />
                                      <div>
                                        <span className="text-xs text-gray-500 block">Storage Size</span>
                                        <span className="font-medium">
                                          {customStorageEnabled && customStorageSize > 0
                                            ? `${customStorageSize >= 1000
                                              ? `${(customStorageSize / 1000).toFixed(customStorageSize % 1000 === 0 ? 0 : 1)} TB`
                                              : `${customStorageSize} GB`}`
                                            : customStorageEnabled && customStorageSize === 0
                                              ? (
                                                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse w-16"></div>
                                              )
                                              : selectedObjectStorageConfig
                                                ? (selectedObjectStorageConfig.storage >= 1000
                                                  ? `${(selectedObjectStorageConfig.storage / 1000).toFixed(0)} TB`
                                                  : `${selectedObjectStorageConfig.storage} GB`)
                                                : '0 GB'}
                                        </span>
                                      </div>
                                    </div>

                                    <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center col-span-2">
                                      <MapPin className="h-5 w-5 mr-3 text-indigo-500" />
                                      <div className="flex items-center">
                                        <div className="mr-2">
                                          <span className="text-xs text-gray-500 block">Storage Region</span>
                                          <span className="font-medium flex items-center">
                                            <span className="mr-2">{safeDisplayFlag(selectedObjectStorageRegion)}</span>
                                            {selectedObjectStorageRegion.name}
                                          </span>
                                          {selectedObjectStorageRegion.description && selectedObjectStorageRegion.description !== selectedObjectStorageRegion.name && (
                                            <span className="text-xs text-gray-500 dark:text-gray-400 block">{selectedObjectStorageRegion.description}</span>
                                          )}
                                        </div>
                                        <div className="ml-auto">
                                          {selectedObjectStorageRegion.price > 0 ? (
                                            <span className="text-xs text-blue-600 dark:text-blue-400">+{formatPrice(selectedObjectStorageRegion.price)}</span>
                                          ) : (
                                            <span className="text-xs text-green-600 dark:text-green-400">Free</span>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    {/* GPU Specification Card - only show when in bare-metal mode */}
                                    {serverTypeTab === 'bare-metal' && selectedBareMetalConfig.gpu && selectedBareMetalConfig.gpu !== 'None' && (
                                      <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-md border border-slate-200 dark:border-slate-800 flex items-center">
                                        <CircuitBoard className="h-5 w-5 mr-3 text-amber-500" />
                                        <div>
                                          <span className="text-xs text-gray-500 block">GPU</span>
                                          <span className="font-medium">
                                            {selectedBareMetalConfig.gpu.split(' ')[0]}
                                          </span>
                                          <span className="text-xs text-blue-600 dark:text-blue-400 block">
                                            {(() => {
                                              // Try to find the price in the GPU configurations
                                              if (selectedBareMetalConfig.gpuConfigs) {
                                                const gpuConfig = selectedBareMetalConfig.gpuConfigs.find(
                                                  (gpu: any) => gpu.name === selectedBareMetalConfig.gpu
                                                );
                                                if (gpuConfig && typeof gpuConfig.price === 'number') {
                                                  return `+${formatPrice(gpuConfig.price)}/mo`;
                                                }
                                              }
                                              // Fallback to predefined prices
                                              if (gpuPricingOptions[selectedBareMetalConfig.gpu as GPUOption]) {
                                                return `+${formatPrice(gpuPricingOptions[selectedBareMetalConfig.gpu as GPUOption])}/mo`;
                                              }
                                              return '';
                                            })()}
                                          </span>
                                        </div>
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">



                            {/* Software Card - Shown for Virtual, Dedicated, Bare Metal, and Storage Servers */}
                            {(serverTypeTab === 'virtual' || serverTypeTab === 'dedicated' || serverTypeTab === 'bare-metal' || serverTypeTab === 'storage') && (
                              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden shadow-md">
                                <div className="p-3 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
                                  <h3 className="text-sm font-medium flex items-center text-blue-700 dark:text-blue-400">
                                    <Settings2 className="h-4 w-4 mr-1.5" />
                                    {serverTypeTab === 'virtual' && selectedConfig?.isFree ? 'Preinstalled Applications' : 'Software & Add-ons'}
                                  </h3>
                                </div>

                                <div className="p-4">
                                  <div className="space-y-3">
                                    {/* OS */}
                                    {selectedOS && (
                                      <div className="flex justify-between items-center text-slate-700 dark:text-gray-300 pb-2 border-b border-gray-100 dark:border-gray-800">
                                        <div className="flex items-center">
                                          <Monitor className="h-4 w-4 mr-2 text-blue-500" />
                                          <div>
                                            <span className="text-sm font-medium">{selectedOS.name}</span>
                                            {selectedOSVersion && selectedOS.versions && selectedOS.versions.length > 0 && (
                                              <span className="text-xs text-gray-500 dark:text-gray-400 block">
                                                {selectedOS.versions.find(v => v.id === selectedOSVersion)?.version || ''}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                        {(() => {
                                          const osPrice = (selectedOSVersion && selectedOS.versions && selectedOS.versions.length > 0) ?
                                            selectedOS.versions.find(v => v.id === selectedOSVersion)?.price || selectedOS.price :
                                            selectedOS.price;
                                          return osPrice > 0 ? (
                                            <span className="text-xs text-blue-600 dark:text-blue-400">
                                              +{formatPrice(osPrice)}/mo
                                            </span>
                                          ) : (
                                            <span className="text-xs text-green-600 dark:text-green-400">Free</span>
                                          );
                                        })()}
                                      </div>
                                    )}

                                    {/* Control Panel */}
                                    {selectedControlPanel && (
                                      <div className="flex justify-between items-center text-slate-700 dark:text-gray-300 pb-2 border-b border-gray-100 dark:border-gray-800">
                                        <div className="flex items-center">
                                          <Settings2 className="h-4 w-4 mr-2 text-blue-500" />
                                          <div>
                                            <span className="text-sm font-medium">{selectedControlPanel.name}</span>
                                            {selectedCPVersion && selectedControlPanel.versions && selectedControlPanel.versions.length > 0 && (
                                              <span className="text-xs text-gray-500 dark:text-gray-400 block">
                                                {selectedControlPanel.versions.find(v => v.id === selectedCPVersion)?.version || ''}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                        {(() => {
                                          const cpPrice = (selectedCPVersion && selectedControlPanel.versions && selectedControlPanel.versions.length > 0) ?
                                            selectedControlPanel.versions.find(v => v.id === selectedCPVersion)?.price || selectedControlPanel.price :
                                            selectedControlPanel.price;
                                          return cpPrice > 0 ? (
                                            <span className="text-xs text-blue-600 dark:text-blue-400">
                                              +{formatPrice(cpPrice)}/mo
                                            </span>
                                          ) : (
                                            <span className="text-xs text-green-600 dark:text-green-400">Free</span>
                                          );
                                        })()}
                                      </div>
                                    )}

                                    {/* Application */}
                                    {selectedApplications.length > 0 && (
                                      <>
                                        {selectedApplications.map(app => (
                                          <div key={app.id} className="flex justify-between items-center text-slate-700 dark:text-gray-300 pb-2 border-b border-gray-100 dark:border-gray-800">
                                            <div className="flex items-center">
                                              <AppWindow className="h-4 w-4 mr-2 text-blue-500" />
                                              <span className="text-sm font-medium">{app.name}</span>
                                            </div>
                                            {app.price > 0 ? (
                                              <span className="text-xs text-blue-600 dark:text-blue-400">
                                                +{formatPrice(app.price)}/mo
                                              </span>
                                            ) : (
                                              <span className="text-xs text-green-600 dark:text-green-400">Free</span>
                                            )}
                                          </div>
                                        ))}
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Add-ons Card for all server types */}
                            {(additionalStorageEnabled || additionalIPv4Enabled || additionalBandwidthEnabled || (kvmEnabled && selectedKvm) || (backupSpaceEnabled && selectedBackupSpace)) && (
                              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden shadow-md">
                                <div className="p-3 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
                                  <h3 className="text-sm font-medium flex items-center text-blue-700 dark:text-blue-400">
                                    <Settings2 className="h-4 w-4 mr-1.5" />
                                    Additional Configurations
                                  </h3>
                                </div>

                                <div className="p-4">
                                  <div className="space-y-3">
                                    {additionalStorageEnabled && selectedAdditionalStorage && (
                                      <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-gray-800">
                                        <div className="flex items-center">
                                          <HardDrive className="h-4 w-4 mr-2 text-blue-500" />
                                          <span className="text-sm font-medium">
                                            {selectedAdditionalStorage.size >= 1000
                                              ? `${(selectedAdditionalStorage.size / 1000).toFixed(selectedAdditionalStorage.size % 1000 === 0 ? 0 : 1)} TB`
                                              : `${selectedAdditionalStorage.size} GB`} {selectedAdditionalStorage.type}
                                          </span>
                                        </div>
                                        <span className="text-xs text-blue-600 dark:text-blue-400">+{formatPrice(selectedAdditionalStorage.price)}/mo</span>
                                      </div>
                                    )}

                                    {additionalIPv4Enabled && selectedAdditionalIPv4 && (
                                      <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-gray-800">
                                        <div className="flex items-center">
                                          <Network className="h-4 w-4 mr-2 text-blue-500" />
                                          <span className="text-sm font-medium">
                                            {selectedAdditionalIPv4.quantity} IPv4 {selectedAdditionalIPv4.quantity === 1 ? 'Address' : 'Addresses'}
                                          </span>
                                        </div>
                                        <span className="text-xs text-blue-600 dark:text-blue-400">+{formatPrice(selectedAdditionalIPv4.price)}/mo</span>
                                      </div>
                                    )}

                                    {/* KVM Access Card */}
                                    {kvmEnabled && selectedKvm && (
                                      <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-gray-800">
                                        <div className="flex items-center">
                                          <Monitor className="h-4 w-4 mr-2 text-blue-500" />
                                          <span className="text-sm font-medium">
                                            KVM Access ({selectedKvm.name})
                                          </span>
                                        </div>
                                        <span className="text-xs text-blue-600 dark:text-blue-400">+{formatPrice(selectedKvm.price)}/mo</span>
                                      </div>
                                    )}

                                    {/* Backup Space Card */}
                                    {backupSpaceEnabled && selectedBackupSpace && (
                                      <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-gray-800">
                                        <div className="flex items-center">
                                          <Save className="h-4 w-4 mr-2 text-blue-500" />
                                          <span className="text-sm font-medium">
                                            Backup Space ({selectedBackupSpace.size} GB)
                                          </span>
                                        </div>
                                        <span className="text-xs text-blue-600 dark:text-blue-400">+{formatPrice(selectedBackupSpace.price)}/mo</span>
                                      </div>
                                    )}

                                    {additionalBandwidthEnabled && selectedAdditionalBandwidth && (serverTypeTab === 'dedicated' || serverTypeTab === 'bare-metal' || serverTypeTab === 'object-storage') && (
                                      <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-gray-800">
                                        <div className="flex items-center">
                                          <Wifi className="h-4 w-4 mr-2 text-blue-500" />
                                          <span className="text-sm font-medium">
                                            Add Bandwidth ({selectedAdditionalBandwidth.amount}TB)
                                          </span>
                                        </div>
                                        <span className="text-xs text-blue-600 dark:text-blue-400">+{formatPrice(selectedAdditionalBandwidth.price)}/mo</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Additional Services Card */}
                            {Object.keys(enabledAdditionalServices).length > 0 && (
                              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden shadow-md">
                                <div className="p-3 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
                                  <h3 className="text-sm font-medium flex items-center text-green-700 dark:text-green-400">
                                    <Shield className="h-4 w-4 mr-1.5" />
                                    Additional Services
                                  </h3>
                                </div>

                                <div className="p-4">
                                  <div className="space-y-3">
                                    {Object.entries(enabledAdditionalServices).map(([id, price]) => {
                                      // Find service name by ID
                                      const service = additionalServices.find(service => service.id === id);
                                      const serviceName = service ? service.name : 'Additional Service';

                                      // Get appropriate icon based on service type
                                      const getServiceIcon = (serviceId: string) => {
                                        switch (serviceId) {
                                          case 'ssl':
                                          case 'ssl-certificate':
                                            return <Shield className="h-4 w-4 mr-2 text-green-500" />;
                                          case 'managed-support':
                                            return <Headphones className="h-4 w-4 mr-2 text-blue-500" />;
                                          case 'ddos-protection':
                                            return <Shield className="h-4 w-4 mr-2 text-red-500" />;
                                          case 'backup':
                                          case 'backup-service':
                                            return <Save className="h-4 w-4 mr-2 text-purple-500" />;
                                          default:
                                            return <Settings2 className="h-4 w-4 mr-2 text-gray-500" />;
                                        }
                                      };

                                      return (
                                        <div key={id} className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-gray-800 last:border-b-0 last:pb-0">
                                          <div className="flex items-center">
                                            {getServiceIcon(id)}
                                            <span className="text-sm font-medium">
                                              {serviceName}
                                            </span>
                                          </div>
                                          <span className="text-xs text-blue-600 dark:text-blue-400">+{formatPrice(price)}/mo</span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Pricing summary on the right - 2 columns */}
                        <div className="md:col-span-2">
                          <div className="bg-white dark:bg-[#131B2E] text-slate-800 dark:text-white rounded-lg border border-slate-200 dark:border-gray-700 overflow-hidden shadow-md">
                            <div className="p-4 border-b border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-blue-900/20">
                              <h3 className="text-md font-medium flex items-center text-blue-700 dark:text-blue-300">
                                <Calculator className="h-4 w-4 mr-2" />
                                Billing Summary
                              </h3>
                            </div>

                            {/* Billing Cycle Selector */}
                            <div className="p-4 border-b border-slate-200 dark:border-gray-700">
                              <p className="text-sm mb-3">Billing Cycle</p>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {billingCycles.map((cycle) => (
                                  <div
                                    key={cycle.id}
                                    className={`p-2 sm:p-3 rounded-md cursor-pointer transition-all text-center h-full flex flex-col justify-between ${selectedBillingCycle.id === cycle.id
                                      ? 'bg-blue-50 dark:bg-[#1D2B48] border border-blue-300 dark:border-blue-600'
                                      : 'bg-slate-50 dark:bg-[#182338] border border-slate-200 dark:border-[#242F45] hover:border-blue-300 dark:hover:border-blue-600/50'
                                      }`}
                                    onClick={() => setSelectedBillingCycle(cycle)}
                                  >
                                    <p className="text-sm font-medium mb-1">{cycle.name}</p>
                                    {cycle.discount > 0 && (
                                      <div className="mt-1 px-1.5 py-0.5 rounded-sm text-xs bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 inline-block mx-auto">
                                        Save {cycle.discount}%
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Price Breakdown */}
                            <div className="p-4 border-b border-slate-200 dark:border-gray-700">
                              <p className="text-sm mb-3">Price Breakdown</p>
                              <div className="space-y-2 text-sm">
                                {/* Base Price */}
                                <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                  <span>Base {serverTypeTab === 'virtual' ? 'Virtual' :
                                    serverTypeTab === 'dedicated' ? 'Dedicated' :
                                      serverTypeTab === 'bare-metal' ? 'Bare Metal' :
                                        serverTypeTab === 'storage' ? 'Storage' : 'Object Storage'} Server</span>
                                  <span>{(() => {
                                    switch (serverTypeTab) {
                                      case 'virtual':
                                        return selectedConfig ? formatPrice(selectedConfig.price) : formatPrice(0);
                                      case 'dedicated':
                                        return selectedDedicatedConfig ? formatPrice(selectedDedicatedConfig.price) : formatPrice(0);
                                      case 'bare-metal':
                                        return selectedBareMetalConfig ? formatPrice(selectedBareMetalConfig.price || 0) : formatPrice(0);
                                      case 'storage':
                                        return selectedStorageConfig ? formatPrice(selectedStorageConfig.price) : formatPrice(0);
                                      case 'object-storage':
                                        return customStorageEnabled ? formatPrice(customStoragePrice) :
                                          selectedObjectStorageConfig ? formatPrice(selectedObjectStorageConfig.price) : formatPrice(0);
                                      default:
                                        return formatPrice(0);
                                    }
                                  })()}</span>
                                </div>

                                {/* Location */}
                                {(() => {
                                  // Handle single location selection (legacy)
                                  const location =
                                    serverTypeTab === 'virtual' ? selectedLocation :
                                      serverTypeTab === 'dedicated' ? selectedDedicatedLocation :
                                        serverTypeTab === 'bare-metal' ? selectedBareMetalLocation :
                                          serverTypeTab === 'storage' ? selectedStorageLocation :
                                            selectedObjectStorageRegion;

                                  // Check if we have a server with multiple locations
                                  if (serverTypeTab === 'virtual' && selectedConfig &&
                                    selectedConfig.locationId && selectedConfig.locationPrice) {

                                    // Only show the selected location, not all available locations
                                    if (selectedLocation) {
                                      let locationIds: string[] = [];
                                      let locationPrices: number[] = [];

                                      try {
                                        // Parse location data from JSON strings
                                        locationIds = typeof selectedConfig.locationId === 'string'
                                          ? JSON.parse(selectedConfig.locationId)
                                          : (selectedConfig.locationId as string[] || []);

                                        locationPrices = typeof selectedConfig.locationPrice === 'string'
                                          ? JSON.parse(selectedConfig.locationPrice)
                                          : (selectedConfig.locationPrice as number[] || []);

                                        // Find the selected location's price
                                        if (Array.isArray(locationIds) && Array.isArray(locationPrices)) {
                                          const index = locationIds.findIndex(id => id === selectedLocation.id);

                                          if (index !== -1 && index < locationPrices.length) {
                                            const price = typeof locationPrices[index] === 'string' ?
                                              parseFloat(locationPrices[index] as unknown as string) :
                                              locationPrices[index];

                                            // Show the location regardless of price
                                            return (
                                              <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                                <span>Server Location ({selectedLocation.name}) {selectedLocation.city && `(${selectedLocation.city})`}</span>
                                                {price > 0 ? (
                                                  <span>+{formatPrice(price)}</span>
                                                ) : (
                                                  <span className="text-xs text-green-600 dark:text-green-400">Free</span>
                                                )}
                                              </div>
                                            );
                                          }
                                        }
                                      } catch (e) {
                                        console.error('Error parsing location data:', e);
                                      }
                                    }
                                  }

                                  // Fallback to single location display - show all locations including free
                                  return (
                                    <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                      <span>Location ({location.name}) {location.city && `(${location.city})`}</span>
                                      {location.price > 0 ? (
                                        <span>+{formatPrice(location.price)}</span>
                                      ) : (
                                        <span className="text-xs text-green-600 dark:text-green-400">Free</span>
                                      )}
                                    </div>
                                  );
                                })()}

                                {/* Virtual server specific software */}
                                {/* Software & Add-ons for server types with OS */}
                                {(serverTypeTab === 'virtual' || serverTypeTab === 'dedicated' || serverTypeTab === 'bare-metal' || serverTypeTab === 'storage') && (
                                  <>
                                    {/* Storage Type (only for virtual) */}
                                    {serverTypeTab === 'virtual' &&
                                      (selectedConfig?.id &&
                                        serverStorageSelections[selectedConfig.id]?.customOption?.price > 0) && (
                                        <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                          <span>
                                            {(() => {
                                              if (!selectedConfig) return 'Storage Type';

                                              // Only show storage that costs extra money
                                              let storageType = selectedConfig.storageType || 'NVMe';
                                              let customOption = null;
                                              let sizeText = '';

                                              // If there's a storage selection for this server, use that
                                              if (selectedConfig.id && serverStorageSelections[selectedConfig.id]) {
                                                storageType = serverStorageSelections[selectedConfig.id].type;
                                                customOption = serverStorageSelections[selectedConfig.id].customOption;
                                              }

                                              // Only show if we have a custom option with price
                                              if (!customOption || customOption.price <= 0) {
                                                return null;
                                              }

                                              // Calculate the size display
                                              sizeText = customOption.size >= 1000
                                                ? `${(customOption.size / 1000).toFixed(customOption.size % 1000 === 0 ? 0 : 1)} TB`
                                                : `${customOption.size} GB`;

                                              return `Additional Storage (${sizeText} ${customOption.type})`;
                                            })()}
                                          </span>
                                          <span>+{formatPrice(serverStorageSelections[selectedConfig.id]?.customOption?.price || 0)}/mo</span>
                                        </div>
                                      )}

                                    {/* Storage Type (for dedicated servers) */}
                                    {serverTypeTab === 'dedicated' &&
                                      selectedDedicatedConfig?.selectedStorageOptions?.some(opt => opt.price > 0) && (
                                        <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                          <span>
                                            {(() => {
                                              if (!selectedDedicatedConfig) return 'Storage';

                                              // Only show if there are paid storage options
                                              if (!selectedDedicatedConfig.selectedStorageOptions ||
                                                !selectedDedicatedConfig.selectedStorageOptions.some(opt => opt.price > 0)) {
                                                return null;
                                              }

                                              // Just count how many paid options we have
                                              const paidOptions = selectedDedicatedConfig.selectedStorageOptions
                                                .filter(opt => opt.price > 0);

                                              if (paidOptions.length === 1) {
                                                const option = paidOptions[0];
                                                const sizeText = option.size >= 1000
                                                  ? `${(option.size / 1000).toFixed(option.size % 1000 === 0 ? 0 : 1)} TB`
                                                  : `${option.size} GB`;
                                                return `Additional Storage (${sizeText} ${option.type})`;
                                              } else {
                                                return `Additional Storage (${paidOptions.length} options)`;
                                              }
                                            })()}
                                          </span>
                                          <span>+{formatPrice(
                                            (selectedDedicatedConfig?.selectedStorageOptions || [])
                                              .filter(opt => opt.price > 0)
                                              .reduce((sum, opt) => sum + opt.price, 0)
                                          )}/mo</span>
                                        </div>
                                      )}

                                    {/* Storage Type (for bare metal servers) */}
                                    {serverTypeTab === 'bare-metal' &&
                                      selectedBareMetalConfig?.selectedStorageOptions &&
                                      selectedBareMetalConfig.selectedStorageOptions.some((option: StorageOption) => option.price > 0) && (
                                        <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                          <span>
                                            {(() => {
                                              if (!selectedBareMetalConfig) return 'Storage';

                                              // Only show if there are paid storage options
                                              if (!selectedBareMetalConfig.selectedStorageOptions ||
                                                !selectedBareMetalConfig.selectedStorageOptions.some((option: StorageOption) => option.price > 0)) {
                                                return null;
                                              }

                                              // Just count how many paid options we have
                                              const paidOptions = selectedBareMetalConfig.selectedStorageOptions
                                                .filter((option: StorageOption) => option.price > 0);

                                              if (paidOptions.length === 1) {
                                                const option = paidOptions[0];
                                                const quantity = storageOptionQuantities[option.id || ''] || 1;
                                                const sizeText = option.size >= 1000
                                                  ? `${(option.size / 1000).toFixed(option.size % 1000 === 0 ? 0 : 1)} TB`
                                                  : `${option.size} GB`;
                                                return `Additional Storage (${quantity} × ${sizeText} ${option.type})`;
                                              } else {
                                                return `Additional Storage (${paidOptions.length} options)`;
                                              }
                                            })()}
                                          </span>
                                          <span>+{formatPrice(
                                            (selectedBareMetalConfig.selectedStorageOptions || [])
                                              .filter((option: StorageOption) => option.price > 0)
                                              .reduce((total: number, option: StorageOption) => {
                                                const quantity = storageOptionQuantities[option.id || ''] || 1;
                                                return total + (option.price * quantity);
                                              }, 0)
                                          )}/mo</span>
                                        </div>
                                      )}

                                    {/* OS */}
                                    {selectedOS && (
                                      <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                        <span>OS ({selectedOS.name}
                                          {selectedOSVersion && selectedOS.versions && selectedOS.versions.length > 0 &&
                                            ` - ${selectedOS.versions.find(v => v.id === selectedOSVersion)?.version || ''}`})</span>
                                        <span>
                                          {(() => {
                                            const osPrice = (selectedOSVersion && selectedOS.versions && selectedOS.versions.length > 0) ?
                                              selectedOS.versions.find(v => v.id === selectedOSVersion)?.price || selectedOS.price :
                                              selectedOS.price;
                                            return osPrice > 0 ? `+${formatPrice(osPrice)}/mo` :
                                              <span className="text-xs text-green-600 dark:text-green-400">Free</span>;
                                          })()}
                                        </span>
                                      </div>
                                    )}

                                    {/* Control Panel */}
                                    {selectedControlPanel && (
                                      <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                        <span>Control Panel ({selectedControlPanel.name}
                                          {selectedCPVersion && selectedControlPanel.versions && selectedControlPanel.versions.length > 0 &&
                                            ` - ${selectedControlPanel.versions.find(v => v.id === selectedCPVersion)?.version || ''}`})</span>
                                        <span>
                                          {(() => {
                                            const cpPrice = (selectedCPVersion && selectedControlPanel.versions && selectedControlPanel.versions.length > 0) ?
                                              selectedControlPanel.versions.find(v => v.id === selectedCPVersion)?.price || selectedControlPanel.price :
                                              selectedControlPanel.price;
                                            return cpPrice > 0 ? `+${formatPrice(cpPrice)}/mo` :
                                              <span className="text-xs text-green-600 dark:text-green-400">Free</span>;
                                          })()}
                                        </span>
                                      </div>
                                    )}

                                    {/* Application */}
                                    {selectedApplications.length > 0 && (
                                      <>
                                        {selectedApplications.map(app => (
                                          <div key={app.id} className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                            <span>Application ({app.name})</span>
                                            <span>{app.price > 0 ? `+${formatPrice(app.price)}/mo` :
                                              <span className="text-xs text-green-600 dark:text-green-400">Free</span>}</span>
                                          </div>
                                        ))}
                                      </>
                                    )}
                                  </>
                                )}

                                {/* Additional services for all server types */}
                                {additionalStorageEnabled && selectedAdditionalStorage && (
                                  <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                    <span>Object Storage ({selectedAdditionalStorage.size >= 1000
                                      ? `${(selectedAdditionalStorage.size / 1000).toFixed(selectedAdditionalStorage.size % 1000 === 0 ? 0 : 1)} TB`
                                      : `${selectedAdditionalStorage.size} GB`})</span>
                                    <span>+{formatPrice(selectedAdditionalStorage.price)}/mo</span>
                                  </div>
                                )}

                                {/* GPU for bare metal servers - only display if we're in bare metal mode */}
                                {serverTypeTab === 'bare-metal' && selectedBareMetalConfig && selectedBareMetalConfig.gpu && selectedBareMetalConfig.gpu !== 'None' && (
                                  <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                    <span>GPU ({selectedBareMetalConfig.gpu.split(' ')[0]})</span>
                                    <span>+{(() => {
                                      const gpuOption = selectedBareMetalConfig.gpu as GPUOption;
                                      return gpuPricingOptions[gpuOption] !== undefined
                                        ? formatPrice(gpuPricingOptions[gpuOption])
                                        : formatPrice(0);
                                    })()}/mo</span>
                                  </div>
                                )}

                                {/* RAM Upgrade for bare metal servers */}
                                {serverTypeTab === 'bare-metal' &&
                                  selectedBareMetalConfig &&
                                  selectedBareMetalConfig.selectedRam &&
                                  selectedBareMetalConfig.baseRam &&
                                  selectedBareMetalConfig.selectedRam > selectedBareMetalConfig.baseRam && (
                                    <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                      <span>RAM Upgrade ({selectedBareMetalConfig.baseRam} GB → {selectedBareMetalConfig.selectedRam} GB)</span>
                                      <span>+{formatPrice(
                                        (selectedBareMetalConfig.selectedRam - selectedBareMetalConfig.baseRam) * ramPricing.pricePerGB
                                      )}/mo</span>
                                    </div>
                                  )}

                                {additionalIPv4Enabled && selectedAdditionalIPv4 && (
                                  <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                    <span>Add IPv4 ({selectedAdditionalIPv4?.quantity || 0} {selectedAdditionalIPv4?.quantity === 1 ? 'address' : 'addresses'})</span>
                                    <span>+{formatPrice(selectedAdditionalIPv4?.price || 0)}/mo</span>
                                  </div>
                                )}

                                {additionalBandwidthEnabled && selectedAdditionalBandwidth && (serverTypeTab === 'dedicated' || serverTypeTab === 'bare-metal' || serverTypeTab === 'object-storage') && (
                                  <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                    <span>Add Bandwidth ({selectedAdditionalBandwidth.amount}TB)</span>
                                    <span>+{formatPrice(selectedAdditionalBandwidth.price)}/mo</span>
                                  </div>
                                )}

                                {/* KVM Access */}
                                {kvmEnabled && selectedKvm && (
                                  <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                    <span>KVM Access ({selectedKvm.name})</span>
                                    <span>+{formatPrice(selectedKvm.price)}/mo</span>
                                  </div>
                                )}

                                {/* Backup Space */}
                                {backupSpaceEnabled && selectedBackupSpace && (
                                  <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                    <span>Backup Space ({selectedBackupSpace.size} GB)</span>
                                    <span>+{formatPrice(selectedBackupSpace.price)}/mo</span>
                                  </div>
                                )}

                                {/* Show enabled additional services */}
                                {Object.keys(enabledAdditionalServices).length > 0 && (
                                  <>
                                    {Object.entries(enabledAdditionalServices).map(([id, price]) => {
                                      // Find service name by ID
                                      const service = additionalServices.find(service => service.id === id);
                                      const serviceName = service ? service.name : 'Additional Service';

                                      return (
                                        <div key={id} className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                          <span>{serviceName}</span>
                                          <span>+{formatPrice(price)}/mo</span>
                                        </div>
                                      );
                                    })}
                                  </>
                                )}

                                {/* Monthly Subtotal */}
                                <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-gray-700">
                                  <span className="font-medium">Monthly Subtotal</span>
                                  <span className="font-medium">{formatPrice(calculateTotalPrice()?.baseMonthlyPrice || 0)}</span>
                                </div>

                                {/* Show billing cycle multiplier - always show this */}
                                {selectedBillingCycle.multiplier > 1 && (
                                  <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                    <span>{selectedBillingCycle.name} Period ({selectedBillingCycle.multiplier} {selectedBillingCycle.multiplier === 1 ? 'month' : 'months'})</span>
                                    <span>{formatPrice(calculateTotalPrice()?.baseMonthlyPrice || 0)} × {selectedBillingCycle.multiplier}</span>
                                  </div>
                                )}

                                {/* Subtotal before discount */}
                                {selectedBillingCycle.multiplier > 1 && (
                                  <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                                    <span>Subtotal</span>
                                    <span>{formatPrice((calculateTotalPrice()?.baseMonthlyPrice || 0) * selectedBillingCycle.multiplier)}</span>
                                  </div>
                                )}

                                {/* Discount - only show if there is a discount */}
                                {selectedBillingCycle.discount > 0 && (
                                  <div className="flex justify-between text-green-600 dark:text-green-400">
                                    <span>{selectedBillingCycle.name} Discount ({selectedBillingCycle.discount}%)</span>
                                    <span>-{formatPrice(parseFloat((((calculateTotalPrice()?.baseMonthlyPrice || 0) * selectedBillingCycle.multiplier * selectedBillingCycle.discount) / 100).toFixed(2)))}</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Total Price */}
                            <div className="p-4 border-b border-slate-200 dark:border-gray-700">
                              <div className="flex justify-between items-center">
                                <div>
                                  <p className="text-sm font-medium">Total {selectedBillingCycle.name} Price</p>
                                  <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                                    Billed {selectedBillingCycle.id === 'monthly' ? 'monthly' :
                                      selectedBillingCycle.id === 'quarterly' ? 'every 3 months' :
                                        selectedBillingCycle.id === 'half-yearly' ? 'every 6 months' : 'annually'}
                                  </p>
                                </div>
                                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{formatPrice(calculateTotalPrice()?.totalBillingCyclePrice || 0)}</p>
                              </div>
                            </div>

                            {/* Action Buttons or Inline Confirmation */}
                            <div className="p-4">
                              {!showInlineConfirmation ? (
                                // Normal buttons
                                <div className="flex gap-2 mb-3">
                                  <Button
                                    className="flex-[2.5] h-9 text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-400 border border-gray-200 dark:border-gray-700 transition-colors"
                                    onClick={handleSaveConfiguration}
                                  >
                                    <FileCog className="h-3.5 w-3.5 mr-1" />
                                    <span className="hidden sm:inline">Save Configuration</span>
                                    <span className="sm:hidden">Save</span>
                                  </Button>
                                  <Button
                                    className="flex-[3.5] h-9 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700 transition-all shadow-sm hover:shadow-md"
                                    onClick={handleCheckoutClick}
                                  >
                                    <ShoppingCart className="h-4 w-4 mr-1.5" />
                                    Checkout
                                  </Button>
                                </div>
                              ) : (
                                // Inline confirmation
                                <div className="space-y-3 mb-3">
                                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                                    <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-3">
                                      Confirm Checkout
                                    </p>

                                    <div className="flex items-start gap-2 mb-3">
                                      <Checkbox
                                        id="inline-terms"
                                        checked={termsAccepted}
                                        onCheckedChange={(checked) => setTermsAccepted(checked as boolean)}
                                        className="mt-0.5"
                                      />
                                      <label
                                        htmlFor="inline-terms"
                                        className="text-xs text-slate-700 dark:text-slate-300 cursor-pointer leading-tight"
                                      >
                                        I have read and agree to the{' '}
                                        <a
                                          href="https://nodesail.com/terms"
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 underline"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          Terms of Service
                                        </a>
                                        {' '}and{' '}
                                        <a
                                          href="https://nodesail.com/privacy"
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 underline"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          Privacy Policy
                                        </a>
                                      </label>
                                    </div>

                                    <div className="flex gap-2">
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleCancelConfirmation}
                                        className="flex-1 h-8 text-xs"
                                      >
                                        Cancel
                                      </Button>
                                      <Button
                                        onClick={handleProceedToCheckout}
                                        disabled={!termsAccepted}
                                        size="sm"
                                        className="flex-1 h-9 text-xs font-semibold bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md"
                                      >
                                        <ShoppingCart className="h-3.5 w-3.5 mr-1.5" />
                                        Confirm Checkout
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* USD Currency Requirement Notification */}
                              {showCurrencyWarning && currency !== 'USD' && (
                                <div className="mb-3 px-1">
                                  <p className="text-xs text-orange-600 dark:text-orange-400">
                                    Switch currency to (USD) before save configuration or checkout
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}

            {/* Navigation buttons */}
            <div className="mt-8 flex justify-between">
              <Button
                variant="outline"
                className="flex items-center gap-2"
                onClick={() => navigateTab('back')}
              >
                <ChevronLeft className="h-4 w-4" />
                Back to {serverTypeTab === 'virtual' && selectedConfig?.isFree ? 'Application Selection' : 'Software & Add-ons'}
              </Button>
            </div>
          </TabsContent>
        </div>
      </Tabs>

      {/* Draggable Floating Current Plan Display */}
      {showCurrentPlan && (
        <DraggablePlanDisplay
          serverTypeTab={serverTypeTab}
          selectedConfig={selectedConfig}
          selectedDedicatedConfig={selectedDedicatedConfig}
          selectedBareMetalConfig={selectedBareMetalConfig}
          selectedStorageConfig={selectedStorageConfig}
          selectedObjectStorageConfig={selectedObjectStorageConfig}
          customStorageEnabled={customStorageEnabled}
          customStorageSize={customStorageSize}
          selectedBillingCycle={selectedBillingCycle}
          formatPrice={formatPrice}
          calculateTotalPrice={calculateTotalPrice}
          onClose={() => setShowCurrentPlan(false)}
        />
      )}

      {/* Free tier email confirmation dialog removed */}

      {/* Add Invoice Modal - after other dialogs in the component */}
      <Dialog open={showInvoiceModal} onOpenChange={setShowInvoiceModal}>
        <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-500" />
              Invoice
            </DialogTitle>
            <DialogDescription>
              Invoice details for your selected configuration
            </DialogDescription>
          </DialogHeader>

          {invoiceData && (
            <div className="py-4 space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Nodesail</h3>
                  <p className="text-sm text-slate-500">Cloud Hosting Services</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">Invoice #: {invoiceData.invoiceNumber}</p>
                  <p className="text-sm text-slate-500">Date: {invoiceData.invoiceDate}</p>
                  <p className="text-sm text-slate-500">Due Date: {invoiceData.dueDate}</p>
                </div>
              </div>

              <div className="border-t border-b border-slate-200 dark:border-slate-700 py-4">
                <h4 className="font-medium mb-2">Server Configuration</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">Server Type:</span>
                    <span className="text-sm font-medium">{invoiceData.serverType.charAt(0).toUpperCase() + invoiceData.serverType.slice(1).replace('-', ' ')} Server</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">Server Model:</span>
                    <span className="text-sm font-medium">{invoiceData.serverName}</span>
                  </div>
                  {Object.entries(invoiceData.serverSpecs).map(([key, value]: [string, any]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-sm text-slate-500">{key.charAt(0).toUpperCase() + key.slice(1)}:</span>
                      <span className="text-sm">{value}</span>
                    </div>
                  ))}
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">Location:</span>
                    <span className="text-sm">{invoiceData.location}</span>
                  </div>
                </div>
              </div>

              <div className="border-b border-slate-200 dark:border-slate-700 py-4">
                <h4 className="font-medium mb-2">Software & Add-ons</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">Operating System:</span>
                    <span className="text-sm">{invoiceData.operatingSystem}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">Control Panel:</span>
                    <span className="text-sm">{invoiceData.controlPanel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">Application:</span>
                    <span className="text-sm">{invoiceData.applications}</span>
                  </div>
                </div>
              </div>

              <div className="border-b border-slate-200 dark:border-slate-700 py-4">
                <h4 className="font-medium mb-2">Additional Configurations</h4>
                <div className="space-y-2">
                  {Object.entries(invoiceData.additionalServices).map(([key, value]: [string, any]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-sm text-slate-500">{key.charAt(0).toUpperCase() + key.slice(1)}:</span>
                      <span className="text-sm">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="py-4">
                <h4 className="font-medium mb-2">Billing Summary</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">Billing Cycle:</span>
                    <span className="text-sm">{invoiceData.billingCycle}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">Monthly Base Price:</span>
                    <span className="text-sm">{formatPrice(invoiceData.pricing.baseMonthly)}</span>
                  </div>
                  {invoiceData.pricing.discount > 0 && (
                    <div className="flex justify-between text-green-600 dark:text-green-400">
                      <span className="text-sm">{invoiceData.billingCycle} Discount ({invoiceData.pricing.discountPercentage}%):</span>
                      <span className="text-sm">-{formatPrice(invoiceData.pricing.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold border-t border-slate-200 dark:border-slate-700 pt-2 mt-4">
                    <span>Total {invoiceData.billingCycle} Price:</span>
                    <span>{formatPrice(invoiceData.pricing.total)}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setShowInvoiceModal(false)}>
                  Close
                </Button>
                <Button
                  onClick={handleDownloadInvoicePDF}
                  disabled={!invoiceData}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Download Invoice PDF
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PricingCalculator;




