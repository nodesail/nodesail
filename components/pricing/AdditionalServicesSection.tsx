"use client";

import { useState, useEffect, useMemo } from 'react';
import { Loader2, Settings2, Database, HardDrive, Shield, Headphones, ChevronDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { CustomToggle } from '@/components/ui/custom-toggle';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCurrency } from '@/lib/contexts/CurrencyContext';

// Import React icons for additional services
import { FaDocker, FaAws, FaGithub, FaGitlab, FaJenkins, FaDigitalOcean, FaWordpress, FaExpeditedssl, FaLock } from "react-icons/fa";
import { SiKubernetes, SiTerraform, SiGooglecloud, SiCircleci, SiPrometheus, SiGrafana, SiAnsible, SiJira } from "react-icons/si";
import { HiCube } from "react-icons/hi";
import { VscCode } from "react-icons/vsc";
import { GrLocation, GrSupport } from "react-icons/gr";
import { LiaExpeditedssl } from "react-icons/lia";

export type AdditionalService = {
  id: string;
  name: string;
  description: string;
  price: number;
  icon: string;
  isActive: boolean;
  serviceType: 'regular' | 'dropdown';
  priceOptions: {
    id: string;
    name: string;
    price: number;
    isDefault: boolean;
  }[];
};

type AdditionalServicesSectionProps = {
  onServiceToggle: (serviceId: string, enabled: boolean, price: number, variant?: string) => void;
  className?: string;
  initialEnabledServices?: Record<string, number>;
};

export function AdditionalServicesSection({ onServiceToggle, className = '', initialEnabledServices = {} }: AdditionalServicesSectionProps) {
  const { formatPrice } = useCurrency();
  const [additionalServices, setAdditionalServices] = useState<AdditionalService[]>([]);
  const [loadingAdditionalServices, setLoadingAdditionalServices] = useState(false);
  const [serviceToggles, setServiceToggles] = useState<Record<string, boolean>>({});
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});

  // Fetch additional services from the API - only run once on mount
  useEffect(() => {
    const fetchAdditionalServices = async () => {
      try {
        setLoadingAdditionalServices(true);
        const response = await fetch('/api/pricing/additional-services?public=true');
        if (response.ok) {
          const data = await response.json();
          console.log('Loaded additional services from API:', data);
          setAdditionalServices(data);
        } else {
          console.error('Failed to fetch additional services');
        }
      } catch (error) {
        console.error('Error fetching additional services:', error);
      } finally {
        setLoadingAdditionalServices(false);
      }
    };

    fetchAdditionalServices();
  }, []);

  // Handle initializing toggle states and selected options when services or initialEnabledServices change
  useEffect(() => {
    if (additionalServices.length === 0) return; // Skip if services haven't been loaded yet
    
    // Initialize toggle state for each service
    const initialToggles: Record<string, boolean> = {};
    const initialOptions: Record<string, string> = {};
    
    additionalServices.forEach((service: AdditionalService) => {
      // Check if this service is in initialEnabledServices
      const isEnabled = !!initialEnabledServices[service.id];
      initialToggles[service.id] = isEnabled;
      
      // For dropdown services, select the appropriate option
      if (service.serviceType === 'dropdown' && service.priceOptions.length > 0) {
        // If the service is enabled in the initialEnabledServices, find the option with matching price
        if (isEnabled) {
          const price = initialEnabledServices[service.id];
          const matchingOption = service.priceOptions.find(opt => Math.abs(opt.price - price) < 0.01);
          
          if (matchingOption) {
            initialOptions[service.id] = matchingOption.id;
          } else {
            // Fallback to default option if no price match
            const defaultOption = service.priceOptions.find(opt => opt.isDefault);
            initialOptions[service.id] = defaultOption?.id || service.priceOptions[0].id;
          }
        } else {
          // Service not enabled, use default option
          const defaultOption = service.priceOptions.find(opt => opt.isDefault);
          initialOptions[service.id] = defaultOption?.id || service.priceOptions[0].id;
        }
      }
    });
    
    setServiceToggles(initialToggles);
    setSelectedOptions(initialOptions);
  }, [additionalServices, initialEnabledServices]);

  const handleToggleService = (serviceId: string, enabled: boolean) => {
    // Update toggle state immediately for better UI responsiveness
    setServiceToggles(prev => ({
      ...prev,
      [serviceId]: enabled
    }));
    
    // Find the service
    const service = additionalServices.find(s => s.id === serviceId);
    if (!service) return; // Exit early if service not found
    
    let price = service.price;
    let variant: string | undefined;
    
    // For dropdown services, use the price of the selected option
    if (service.serviceType === 'dropdown' && service.priceOptions.length > 0) {
      const selectedOptionId = selectedOptions[service.id];
      const selectedOption = service.priceOptions.find(opt => opt.id === selectedOptionId);
      if (selectedOption) {
        price = selectedOption.price;
        variant = selectedOption.name;
      }
    }
    
    // Call the parent component's handler
    onServiceToggle(serviceId, enabled, price, variant);
  };

  const handleOptionChange = (serviceId: string, optionId: string) => {
    setSelectedOptions(prev => ({
      ...prev,
      [serviceId]: optionId
    }));
    
    // Update the price if the service is enabled
    if (serviceToggles[serviceId]) {
      const service = additionalServices.find(s => s.id === serviceId);
      if (service && service.serviceType === 'dropdown') {
        const selectedOption = service.priceOptions.find(opt => opt.id === optionId);
        if (selectedOption) {
          onServiceToggle(serviceId, true, selectedOption.price, selectedOption.name);
        }
      }
    }
  };

  // Determine which icon to display for a service
  const getServiceIcon = (iconName: string) => {
    switch (iconName) {
      // Lucide icons
      case 'hardDrive':
        return <HardDrive className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'shield':
        return <Shield className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'headphones':
        return <Headphones className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'database':
        return <Database className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      
      // React icons - Font Awesome
      case 'docker':
        return <FaDocker className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'aws':
        return <FaAws className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'github':
        return <FaGithub className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'gitlab':
        return <FaGitlab className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'jenkins':
        return <FaJenkins className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'digitalocean':
        return <FaDigitalOcean className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'wordpress':
        return <FaWordpress className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'lock':
        return <FaLock className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'ssl':
        return <LiaExpeditedssl className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      
      // React icons - Simple Icons
      case 'kubernetes':
        return <SiKubernetes className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'terraform':
        return <SiTerraform className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'gcp':
        return <SiGooglecloud className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'circleci':
        return <SiCircleci className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'prometheus':
        return <SiPrometheus className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'grafana':
        return <SiGrafana className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'ansible':
        return <SiAnsible className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'jira':
        return <SiJira className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      
      // React icons - Other libraries
      case 'vscode':
        return <VscCode className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'container':
        return <HiCube className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'location':
        return <GrLocation className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'support':
        return <GrSupport className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      
      // Default icon
      default:
        console.log(`Icon '${iconName}' not found, using default Database icon`);
        return <Database className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
    }
  };

  // Memoize the rendered service items to prevent unnecessary recalculations
  const serviceItems = useMemo(() => {
    return additionalServices.map(service => {
      const isEnabled = serviceToggles[service.id] || false;
      const isDropdown = service.serviceType === 'dropdown';
      const selectedOptionId = selectedOptions[service.id];
      
      // Find the selected option and its price for dropdown services
      let selectedOption = null;
      let displayPrice = service.price;
      
      if (isDropdown && service.priceOptions.length > 0) {
        selectedOption = service.priceOptions.find(opt => opt.id === selectedOptionId);
        if (selectedOption) {
          displayPrice = selectedOption.price;
        }
      }
      
      return (
        <div key={service.id} className="flex flex-col rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-200 dark:hover:border-blue-700 transition-all">
          {/* Service header with toggle */}
          <div className="p-3 flex flex-col space-y-3">
            {/* Service name and icon */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="mr-2 flex-shrink-0 flex items-center justify-center w-6 h-6 bg-blue-50 dark:bg-blue-900/20 rounded-md">
                  {getServiceIcon(service.icon)}
                </div>
                <div className="text-sm font-medium">{service.name}</div>
              </div>
              <CustomToggle 
                enabled={isEnabled}
                onToggle={(enabled) => handleToggleService(service.id, enabled)}
              />
            </div>
            
            {/* Description */}
            <p className="text-xs text-gray-500 dark:text-gray-400">{service.description}</p>
            
            {/* Price and option display */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Price badge */}
              <Badge variant={isEnabled ? "default" : "outline"} 
                className={isEnabled 
                  ? "bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-300" 
                  : "text-gray-600 dark:text-gray-400"}>
                +{formatPrice(displayPrice)}/mo
              </Badge>
              
              {/* Selected option badge for dropdown */}
              {isDropdown && isEnabled && selectedOption && (
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800">
                  {selectedOption.name}
                </Badge>
              )}
            </div>
          </div>
          
          {/* Dropdown options section */}
          {isDropdown && isEnabled && service.priceOptions.length > 1 && (
            <div className="px-3 pb-3 pt-0 border-t border-gray-100 dark:border-gray-800">
              <div className="mt-3 rounded-md">
                <Select 
                  value={selectedOptionId || ''} 
                  onValueChange={(value) => handleOptionChange(service.id, value)}
                >
                  <SelectTrigger className="h-9 w-full bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 rounded-md text-sm">
                    <SelectValue placeholder="Select a plan" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                    {service.priceOptions.map(option => (
                      <SelectItem 
                        key={option.id} 
                        value={option.id}
                        className="text-sm py-1.5 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 focus:bg-gray-50 dark:focus:bg-gray-700"
                      >
                        <div className="flex justify-between items-center w-full">
                          <span className="font-medium">{option.name}</span>
                          <span className="text-blue-600 dark:text-blue-400 font-medium ml-6">{formatPrice(option.price)}/mo</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>
      );
    });
  }, [additionalServices, serviceToggles, selectedOptions, handleToggleService, handleOptionChange, formatPrice]);

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm ${className}`}>
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 dark:from-blue-900/10 dark:to-indigo-900/10">
        <h3 className="text-sm font-medium flex items-center text-gray-700 dark:text-gray-200">
          <Settings2 className="h-4 w-4 mr-2 text-blue-500 dark:text-blue-400" />
          Additional Configurations
        </h3>
      </div>
      
      <div className="p-4">
        {loadingAdditionalServices ? (
          // Enhanced skeleton loading for additional services
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={`service-skeleton-${index}`} className="flex flex-col rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 animate-pulse">
                <div className="p-3 flex flex-col space-y-3">
                  {/* Service header skeleton */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="h-6 w-6 mr-2 rounded-md bg-slate-200 dark:bg-slate-700"></div>
                      <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-700"></div>
                    </div>
                    <div className="h-5 w-12 rounded-full bg-slate-200 dark:bg-slate-700"></div>
                  </div>
                  
                  {/* Description skeleton */}
                  <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-700"></div>
                  <div className="h-3 w-3/4 rounded bg-slate-200 dark:bg-slate-700"></div>
                  
                  {/* Price badge skeleton */}
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-20 rounded-full bg-slate-200 dark:bg-slate-700"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : additionalServices.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            No additional configurations available
          </div>
        ) : (
          <div className="space-y-4">
            {serviceItems}
          </div>
        )}
      </div>
    </div>
  );
}