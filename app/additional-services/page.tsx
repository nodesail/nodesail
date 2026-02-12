"use client";

import { useState } from 'react';
import { AdditionalServicesSection } from '@/components/pricing/AdditionalServicesSection';

export default function AdditionalServicesPage() {
  const [enabledServices, setEnabledServices] = useState<Record<string, number>>({});
  
  const handleServiceToggle = (serviceId: string, enabled: boolean, price: number) => {
    if (enabled) {
      setEnabledServices(prev => ({
        ...prev,
        [serviceId]: price
      }));
    } else {
      setEnabledServices(prev => {
        const newState = { ...prev };
        delete newState[serviceId];
        return newState;
      });
    }
  };
  
  // Calculate total price of enabled services
  const totalPrice = Object.values(enabledServices).reduce((sum, price) => sum + price, 0);
  
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">Additional Services</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <AdditionalServicesSection onServiceToggle={handleServiceToggle} />
        </div>
        
        <div>
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 shadow-md">
            <h2 className="text-xl font-semibold mb-4">Selected Services</h2>
            
            {Object.keys(enabledServices).length === 0 ? (
              <p className="text-muted-foreground">No services selected</p>
            ) : (
              <div className="space-y-2">
                <ul className="space-y-2">
                  {Object.entries(enabledServices).map(([id, price]) => (
                    <li key={id} className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-700">
                      <span>Service ID: {id}</span>
                      <span>${price.toFixed(2)}/mo</span>
                    </li>
                  ))}
                </ul>
                
                <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-700 flex justify-between font-semibold">
                  <span>Total:</span>
                  <span>${totalPrice.toFixed(2)}/mo</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 