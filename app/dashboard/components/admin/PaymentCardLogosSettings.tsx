"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';
import { PlusCircle, Trash, Loader2, Save, RefreshCw, ImageIcon, GripVertical } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

// Define payment card logo type
export type PaymentCardLogo = {
  id: string;
  name: string;
  imageUrl: string;
};

// Default payment card logos
const defaultPaymentCardLogos: PaymentCardLogo[] = [
  {
    id: "visa",
    name: "Visa",
    imageUrl: "/payment-cards/visa.svg"
  },
  {
    id: "mastercard",
    name: "Mastercard",
    imageUrl: "/payment-cards/mastercard.svg"
  },
  {
    id: "amex",
    name: "American Express",
    imageUrl: "/payment-cards/amex.svg"
  },
  {
    id: "paypal",
    name: "PayPal",
    imageUrl: "/payment-cards/paypal.svg"
  }
];

const PaymentCardLogosSettings = () => {
  const [paymentCardLogos, setPaymentCardLogos] = useState<PaymentCardLogo[]>(defaultPaymentCardLogos);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [dragOverItem, setDragOverItem] = useState<number | null>(null);

  // Fetch payment card logos settings from API
  const fetchSettings = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/site-settings?category=payment-card-logos');
      if (!response.ok) {
        throw new Error('Failed to fetch payment card logos settings');
      }
      
      const data = await response.json();
      console.log('Fetched payment card logos:', data);
      
      if (data.settings && data.settings.length > 0 && data.settings[0].value) {
        setPaymentCardLogos(data.settings[0].value);
      } else {
        // Fallback to default if structure is not as expected
        console.warn('Payment card logos settings not found, using defaults');
        setPaymentCardLogos(defaultPaymentCardLogos);
      }
    } catch (error) {
      console.error('Error fetching payment card logos settings:', error);
      toast({
        title: "Error loading settings",
        description: "Failed to load payment card logos settings",
        variant: "destructive"
      });
      // Fallback to default settings in case of error
      setPaymentCardLogos(defaultPaymentCardLogos);
    } finally {
      setIsLoading(false);
    }
  };

  // Load settings on component mount
  useEffect(() => {
    fetchSettings();
  }, []);

  // Add CSS for drag-and-drop styling
  useEffect(() => {
    const styleTag = document.createElement('style');
    styleTag.innerHTML = `
      .card-logo-drag-item {
        transition: transform 0.1s, box-shadow 0.1s;
      }
      .card-logo-drag-item:hover {
        z-index: 10;
      }
      .card-logo-drag-item.dragging {
        opacity: 0.5;
        background-color: rgba(var(--primary), 0.05);
        border: 1px dashed rgba(var(--primary), 0.3) !important;
      }
      .card-logo-drag-item.drag-over {
        border: 1px dashed rgba(var(--primary), 0.5) !important;
        background-color: rgba(var(--primary), 0.02);
      }
    `;
    document.head.appendChild(styleTag);

    return () => {
      document.head.removeChild(styleTag);
    };
  }, []);

  // Add a new empty payment card logo
  const addPaymentCardLogo = () => {
    setPaymentCardLogos([
      ...paymentCardLogos,
      {
        id: uuidv4(),
        name: "New Card",
        imageUrl: "/payment-cards/card-placeholder.svg"
      }
    ]);
  };

  // Remove a payment card logo by index
  const removePaymentCardLogo = (index: number) => {
    setPaymentCardLogos(paymentCardLogos.filter((_, i) => i !== index));
  };

  // Update a specific field in a payment card logo
  const updatePaymentCardLogo = (index: number, field: keyof PaymentCardLogo, value: string) => {
    const updatedLogos = [...paymentCardLogos];
    updatedLogos[index] = { ...updatedLogos[index], [field]: value };
    setPaymentCardLogos(updatedLogos);
  };

  // Move logo from one position to another
  const moveLogo = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    
    const updatedLogos = [...paymentCardLogos];
    const [movedItem] = updatedLogos.splice(fromIndex, 1);
    updatedLogos.splice(toIndex, 0, movedItem);
    
    setPaymentCardLogos(updatedLogos);
    
    toast({
      description: "Logo order updated",
    });
  };

  // Handle drag start
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.dataTransfer.setData('text/plain', index.toString());
    e.dataTransfer.effectAllowed = 'move';
    
    // Add visual styling
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.classList.add('dragging');
    }
  };
  
  // Handle drag over
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    // Add visual indicator for drop target
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.classList.add('drag-over');
      setDragOverItem(index);
    }
  };
  
  // Handle drag leave
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    // Remove visual indicator when leaving drop target
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.classList.remove('drag-over');
      setDragOverItem(null);
    }
  };
  
  // Handle drag end
  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    // Clean up styling
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.classList.remove('dragging');
    }
    
    // Remove all drag-over styling
    document.querySelectorAll('.drag-over').forEach(el => {
      el.classList.remove('drag-over');
    });
    
    setDragOverItem(null);
  };
  
  // Handle drop
  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetIndex: number) => {
    e.preventDefault();
    
    try {
      const sourceIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
      if (!isNaN(sourceIndex)) {
        moveLogo(sourceIndex, targetIndex);
      }
    } catch (error) {
      console.error('Error handling drop:', error);
    }
  };

  // Save all payment card logos settings
  const saveSettings = async () => {
    setIsSaving(true);
    
    try {
      const response = await fetch('/api/site-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          key: 'payment-card-logos',
          category: 'payment-card-logos',
          value: paymentCardLogos
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to save payment card logos settings');
      }
      
      // Get the response data to check the source
      const data = await response.json();
      console.log('Save response:', data);
      
      toast({
        title: "Settings saved",
        description: "Payment card logos settings have been updated",
      });
      
      // Refresh the data after saving to ensure we're showing the latest
      setTimeout(() => {
        fetchSettings();
      }, 1000);
    } catch (error) {
      console.error('Error saving payment card logos settings:', error);
      toast({
        title: "Error saving settings",
        description: "Failed to save payment card logos settings",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to default settings
  const resetToDefaults = () => {
    setPaymentCardLogos(defaultPaymentCardLogos);
    toast({
      description: "Payment card logos reset to defaults",
    });
  };

  // If loading, show loading indicator
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end items-center mb-6">
        <Button 
          onClick={saveSettings}
          disabled={isSaving}
          className="bg-[rgba(var(--primary),0.9)] hover:bg-[rgba(var(--primary),1)]"
        >
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </>
          )}
        </Button>
      </div>
      
      <Card className="border-[rgba(var(--primary),0.15)] bg-transparent">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg text-[rgba(var(--text-color),0.9)]">
            Payment Method Logos
          </CardTitle>
          <CardDescription>
            These logos will be displayed in the footer next to the copyright information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {paymentCardLogos.map((logo, index) => (
              <div 
                key={logo.id} 
                className={`card-logo-drag-item p-4 border rounded-md ${dragOverItem === index ? 'drag-over' : ''}`}
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragLeave={handleDragLeave}
                onDragEnd={handleDragEnd}
                onDrop={(e) => handleDrop(e, index)}
              >
                <div className="flex gap-3 items-center">
                  <div className="flex items-center justify-center cursor-move">
                    <GripVertical className="h-5 w-5 text-gray-400" />
                  </div>
                  
                  <div className="border rounded p-2 flex items-center justify-center w-16 h-16 bg-white dark:bg-gray-800">
                    {logo.imageUrl ? (
                      <img 
                        src={logo.imageUrl}
                        alt={logo.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <ImageIcon className="h-10 w-10 text-gray-300" />
                    )}
                  </div>
                  
                  <div className="flex-1 space-y-4">
                    <div>
                      <Label htmlFor={`logo-name-${index}`} className="text-xs mb-1 block">Name</Label>
                      <Input
                        id={`logo-name-${index}`}
                        value={logo.name}
                        onChange={(e) => updatePaymentCardLogo(index, 'name', e.target.value)}
                        className="h-9"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor={`logo-image-${index}`} className="text-xs mb-1 block">Image URL</Label>
                      <Input
                        id={`logo-image-${index}`}
                        value={logo.imageUrl}
                        onChange={(e) => updatePaymentCardLogo(index, 'imageUrl', e.target.value)}
                        className="h-9"
                        placeholder="/payment-cards/visa.svg"
                      />
                    </div>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                    onClick={() => removePaymentCardLogo(index)}
                  >
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            
            <Button
              variant="outline"
              className="w-full flex items-center justify-center gap-1 mt-4"
              onClick={addPaymentCardLogo}
            >
              <PlusCircle className="h-4 w-4" />
              Add Payment Card Logo
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentCardLogosSettings; 