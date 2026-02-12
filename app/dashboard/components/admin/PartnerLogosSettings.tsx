"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';
import { PlusCircle, Trash, Loader2, Save, RefreshCw, ImageIcon, GripVertical } from 'lucide-react';
import { PartnerLogo } from '@/components/LogoCarousel';
import { v4 as uuidv4 } from 'uuid';

// Default partner logos
const defaultPartnerLogos: PartnerLogo[] = [];

const PartnerLogosSettings = () => {
  const [partnerLogos, setPartnerLogos] = useState<PartnerLogo[]>(defaultPartnerLogos);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [dragOverItem, setDragOverItem] = useState<number | null>(null);

  // Fetch partner logos settings from API
  const fetchSettings = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/site-settings?category=partner-logos');
      if (!response.ok) {
        throw new Error('Failed to fetch partner logos settings');
      }
      
      const data = await response.json();
      console.log('Fetched partner logos:', data);
      
      if (data.settings && data.settings.length > 0 && data.settings[0].value) {
        setPartnerLogos(data.settings[0].value);
      } else {
        // Fallback to default if structure is not as expected
        console.warn('Partner logos settings not found, using defaults');
        setPartnerLogos(defaultPartnerLogos);
      }
    } catch (error) {
      console.error('Error fetching partner logos settings:', error);
      toast({
        title: "Error loading settings",
        description: "Failed to load partner logos settings",
        variant: "destructive"
      });
      // Fallback to default settings in case of error
      setPartnerLogos(defaultPartnerLogos);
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
      .partner-drag-item {
        transition: transform 0.1s, box-shadow 0.1s;
      }
      .partner-drag-item:hover {
        z-index: 10;
      }
      .partner-drag-item.dragging {
        opacity: 0.5;
        background-color: rgba(var(--primary), 0.05);
        border: 1px dashed rgba(var(--primary), 0.3) !important;
      }
      .partner-drag-item.drag-over {
        border: 1px dashed rgba(var(--primary), 0.5) !important;
        background-color: rgba(var(--primary), 0.02);
      }
    `;
    document.head.appendChild(styleTag);

    return () => {
      document.head.removeChild(styleTag);
    };
  }, []);

  // Add a new empty partner logo
  const addPartnerLogo = () => {
    setPartnerLogos([
      ...partnerLogos,
      {
        id: uuidv4(),
        name: "New Partner",
        url: "https://example.com",
        imageUrl: "https://via.placeholder.com/150x50?text=New+Partner"
      }
    ]);
  };

  // Remove a partner logo by index
  const removePartnerLogo = (index: number) => {
    setPartnerLogos(partnerLogos.filter((_, i) => i !== index));
  };

  // Update a specific field in a partner logo
  const updatePartnerLogo = (index: number, field: keyof PartnerLogo, value: string) => {
    const updatedLogos = [...partnerLogos];
    updatedLogos[index] = { ...updatedLogos[index], [field]: value };
    setPartnerLogos(updatedLogos);
  };

  // Move logo from one position to another
  const moveLogo = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    
    const updatedLogos = [...partnerLogos];
    const [movedItem] = updatedLogos.splice(fromIndex, 1);
    updatedLogos.splice(toIndex, 0, movedItem);
    
    setPartnerLogos(updatedLogos);
    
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

  // Save all partner logos settings
  const saveSettings = async () => {
    setIsSaving(true);
    
    try {
      const response = await fetch('/api/site-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          key: 'partner-logos',
          category: 'partner-logos',
          value: partnerLogos
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to save partner logos settings');
      }
      
      // Get the response data to check the source
      const data = await response.json();
      console.log('Save response:', data);
      
      toast({
        title: "Settings saved",
        description: "Partner logos settings have been updated",
      });
      
      // Refresh the data after saving to ensure we're showing the latest
      setTimeout(() => {
        fetchSettings();
      }, 1000);
    } catch (error) {
      console.error('Error saving partner logos settings:', error);
      toast({
        title: "Error saving settings",
        description: "Failed to save partner logos settings",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to default settings
  const resetToDefaults = () => {
    setPartnerLogos(defaultPartnerLogos);
    toast({
      title: "Settings reset",
      description: "Partner logos settings have been reset to defaults",
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex justify-end items-center">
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
      </CardHeader>
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-muted-foreground">
              Add and manage partner logos that scroll horizontally on the homepage. 
              <span className="font-medium ml-1">Drag logos to reorder them.</span>
            </p>
            <Button onClick={addPartnerLogo} size="sm">
              <PlusCircle className="h-4 w-4 mr-2" />
              Add Logo
            </Button>
          </div>
          
          <div className="border rounded-md">
            {partnerLogos.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">
                No partner logos added yet. Click "Add Logo" to get started.
              </div>
            ) : (
              <div className="divide-y">
                {partnerLogos.map((logo, index) => (
                  <div 
                    key={logo.id} 
                    className="p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center partner-drag-item cursor-move border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
                    draggable={true}
                    data-index={index}
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDragEnd={handleDragEnd}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, index)}
                  >
                    <div className="col-span-1 md:col-span-1 flex items-center justify-center">
                      <GripVertical className="h-5 w-5 text-slate-400" />
                    </div>

                    <div className="col-span-1 md:col-span-2">
                      <div className="aspect-[3/1] flex items-center justify-center border rounded-md bg-gray-50 dark:bg-gray-900 overflow-hidden">
                        {logo.imageUrl ? (
                          <img 
                            src={logo.imageUrl} 
                            alt={logo.name}
                            className="max-h-full max-w-full object-contain"
                            onError={(e) => {
                              e.currentTarget.src = 'https://via.placeholder.com/150x50?text=Error';
                            }}
                          />
                        ) : (
                          <ImageIcon className="h-8 w-8 text-muted-foreground" />
                        )}
                      </div>
                    </div>
                    
                    <div className="col-span-1 md:col-span-3">
                      <Label htmlFor={`logo-name-${index}`} className="mb-2 block">
                        Company Name
                      </Label>
                      <Input
                        id={`logo-name-${index}`}
                        value={logo.name}
                        onChange={(e) => updatePartnerLogo(index, 'name', e.target.value)}
                        placeholder="Partner Company"
                      />
                    </div>
                    
                    <div className="col-span-1 md:col-span-3">
                      <Label htmlFor={`logo-url-${index}`} className="mb-2 block">
                        Company URL
                      </Label>
                      <Input
                        id={`logo-url-${index}`}
                        value={logo.url}
                        onChange={(e) => updatePartnerLogo(index, 'url', e.target.value)}
                        placeholder="https://example.com"
                      />
                    </div>
                    
                    <div className="col-span-1 md:col-span-2">
                      <Label htmlFor={`logo-image-${index}`} className="mb-2 block">
                        Logo Image URL
                      </Label>
                      <Input
                        id={`logo-image-${index}`}
                        value={logo.imageUrl}
                        onChange={(e) => updatePartnerLogo(index, 'imageUrl', e.target.value)}
                        placeholder="https://example.com/logo.png"
                      />
                    </div>
                    
                    <div className="col-span-1 md:col-span-1 flex justify-end">
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                        onClick={() => removePartnerLogo(index)}
                      >
                        <Trash className="h-4 w-4" />
                        <span className="sr-only">Remove</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="bg-muted/50 rounded-md p-4 mt-4">
            <h4 className="font-medium mb-2">Tips</h4>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc pl-5">
              <li>Use transparent PNG or SVG images for best results</li>
              <li>Recommended dimensions: 150px width, 50px height</li>
              <li>Images will be displayed in grayscale with a hover effect</li>
              <li>Clicking a logo will open the company URL in a new tab</li>
              <li>Drag logos up or down to change their display order</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PartnerLogosSettings; 