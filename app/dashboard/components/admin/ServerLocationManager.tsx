"use client"

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, Trash2, Map, Server, Loader2, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";

// Define types for server location options
type ServerLocation = {
  id: string;
  name: string;
  city?: string;
  region?: string;
  code?: string;
  pricingType: 'free' | 'paid';
  pricingPeriod?: 'one-time' | 'monthly';
  price?: number;
  isActive: boolean;
  isDefault?: boolean;
  serverType?: string;
};

type ServerType = 'virtual' | 'dedicated' | 'bare-metal' | 'storage' | 'object-storage';

export default function ServerLocationManager() {
  const { toast } = useToast();
  
  // Active server type
  const [activeServerType, setActiveServerType] = useState<ServerType>('virtual');
  
  // Loading and error states
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Server locations data per server type
  const [serverLocations, setServerLocations] = useState<Record<ServerType, ServerLocation[]>>({
    virtual: [],
    dedicated: [],
    'bare-metal': [],
    storage: [],
    'object-storage': []
  });

  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<'add' | 'edit'>('add');
  const [currentItemId, setCurrentItemId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Form state
  const [formState, setFormState] = useState({
    name: '',
    city: '',
    region: '',
    code: '',
    pricingType: 'free',
    pricingPeriod: 'one-time',
    price: 0,
    isActive: true,
    isDefault: false
  });

  // Fetch data on component mount and when server type changes
  useEffect(() => {
    fetchServerLocations();
  }, [activeServerType]);
  
  // Function to fetch server locations for the current server type
  const fetchServerLocations = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await axios.get<ServerLocation[]>(`/api/locations/server-locations?serverType=${activeServerType}`);
      setServerLocations(prev => ({ 
        ...prev,
        [activeServerType]: response.data 
      }));
    } catch (err) {
      console.error('Error fetching server locations:', err);
      let errorMessage = 'Failed to load server locations';
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      toast({
        title: "Error",
        description: `Failed to load server locations: ${errorMessage}`,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handler functions
  const handleAddLocation = () => {
    setDialogMode('add');
    resetForm();
    setIsDialogOpen(true);
  };

  const handleEditLocation = (id: string) => {
    setDialogMode('edit');
    setCurrentItemId(id);
    
    // Load current values into form
    const location = serverLocations[activeServerType].find(loc => loc.id === id);
    if (location) {
      setFormState({
        name: location.name,
        city: location.city || '',
        region: location.region || '',
        code: location.code || '',
        pricingType: location.pricingType || 'free',
        pricingPeriod: location.pricingPeriod || 'one-time',
        price: location.price || 0,
        isActive: location.isActive,
        isDefault: location.isDefault || false
      });
    }
    
    setIsDialogOpen(true);
  };

  const handleDeleteLocation = async (id: string) => {
    try {
      await axios.delete(`/api/locations/server-locations?id=${id}`);
      setServerLocations(prev => ({
        ...prev,
        [activeServerType]: prev[activeServerType].filter(location => location.id !== id)
      }));
      
      toast({
        title: "Success",
        description: "Location deleted successfully.",
        variant: "default"
      });
    } catch (err) {
      console.error('Error deleting server location:', err);
      
      let errorMessage = 'Failed to delete server location';
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      toast({
        title: "Error",
        description: `${errorMessage}. Please try again.`,
        variant: "destructive"
      });
    }
  };

  const resetForm = () => {
    setFormState({
      name: '',
      city: '',
      region: '',
      code: '',
      pricingType: 'free',
      pricingPeriod: 'one-time',
      price: 0,
      isActive: true,
      isDefault: false
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // Handle numeric input for price
    if (name === 'price') {
      setFormState(prev => ({
        ...prev,
        [name]: value === '' ? 0 : parseFloat(value)
      }));
    } else {
      setFormState(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormState(prev => ({
      ...prev,
      [name]: checked
    }));
  };

  const handleSaveLocation = async () => {
    setIsSaving(true);
    
    try {
      const locationData = {
        ...formState,
        serverType: activeServerType
      };
      
      let response: { data: ServerLocation };
      
      if (dialogMode === 'add') {
        response = await axios.post<ServerLocation>('/api/locations/server-locations', locationData);
        setServerLocations(prev => ({
          ...prev,
          [activeServerType]: [...prev[activeServerType], response.data]
        }));
      } else {
        response = await axios.put<ServerLocation>('/api/locations/server-locations', {
          id: currentItemId,
          ...locationData
        });
        setServerLocations(prev => ({
          ...prev,
          [activeServerType]: prev[activeServerType].map(loc => 
            loc.id === currentItemId ? response.data : loc
          )
        }));
      }
      
      toast({
        title: "Success",
        description: `Location ${dialogMode === 'add' ? 'added' : 'updated'} successfully.`,
        variant: "default"
      });
      
      setIsDialogOpen(false);
    } catch (err) {
      console.error(`Error ${dialogMode === 'add' ? 'adding' : 'updating'} server location:`, err);
      
      let errorMessage = `Failed to ${dialogMode === 'add' ? 'add' : 'update'} location`;
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      toast({
        title: "Error",
        description: `${errorMessage}. Please try again.`,
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  const renderLoading = () => {
    return (
      <div className="flex justify-center items-center h-32">
        <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
        <span className="ml-2 text-sm text-slate-400">Loading locations...</span>
      </div>
    );
  };

  const renderError = (errorMessage: string) => {
    return (
      <div className="flex flex-col items-center justify-center h-32 gap-2">
        <div className="bg-red-900/20 p-2 rounded-full">
          <X className="h-5 w-5 text-red-500" />
        </div>
        <p className="text-sm text-slate-400 text-center max-w-md">
          {errorMessage}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchServerLocations}
          className="mt-2 border-slate-700 hover:bg-slate-800"
        >
          Try Again
        </Button>
      </div>
    );
  };

  const renderEmptyState = () => {
    return (
      <div className="flex flex-col items-center justify-center h-32 gap-2">
        <div className="bg-slate-800 p-2 rounded-full">
          <Map className="h-5 w-5 text-slate-500" />
        </div>
        <p className="text-sm text-slate-400 text-center">
          No locations configured for {activeServerType.replace('-', ' ')} servers.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={handleAddLocation}
          className="mt-2 border-slate-700 hover:bg-slate-800"
        >
          <Plus className="h-4 w-4 mr-1" /> Add Location
        </Button>
      </div>
    );
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Server Locations</h2>
        <Button 
          onClick={handleAddLocation}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus className="h-4 w-4 mr-1" /> Add Location
        </Button>
      </div>
      
      {/* Server Type Tabs */}
      <Tabs
        value={activeServerType}
        onValueChange={(value) => setActiveServerType(value as ServerType)}
        className="mb-6"
      >
        <TabsList className="grid grid-cols-5 w-full bg-slate-800">
          <TabsTrigger value="virtual" className="data-[state=active]:bg-indigo-600">
            <Server className="h-4 w-4 mr-2" /> Virtual Servers
          </TabsTrigger>
          <TabsTrigger value="dedicated" className="data-[state=active]:bg-indigo-600">
            <Server className="h-4 w-4 mr-2" /> Dedicated Servers
          </TabsTrigger>
          <TabsTrigger value="bare-metal" className="data-[state=active]:bg-indigo-600">
            <Server className="h-4 w-4 mr-2" /> Bare Metal Servers
          </TabsTrigger>
          <TabsTrigger value="storage" className="data-[state=active]:bg-indigo-600">
            <Server className="h-4 w-4 mr-2" /> Storage Servers
          </TabsTrigger>
          <TabsTrigger value="object-storage" className="data-[state=active]:bg-indigo-600">
            <Server className="h-4 w-4 mr-2" /> Object Storage
          </TabsTrigger>
        </TabsList>

        {/* Content for each server type */}
        {(['virtual', 'dedicated', 'bare-metal', 'storage', 'object-storage'] as const).map((serverType) => (
          <TabsContent key={serverType} value={serverType} className="mt-4">
            <div className="bg-slate-900/50 rounded-lg border border-slate-800 overflow-hidden">
              <div className="border-b border-slate-800 px-4 py-3 flex justify-between items-center">
                <h4 className="font-medium text-white flex items-center">
                  <Map className="h-4 w-4 mr-2 text-blue-400" />
                  {serverType === 'object-storage'
                    ? 'Object Storage Locations'
                    : serverType.charAt(0).toUpperCase() + serverType.slice(1).replace('-', ' ') + ' Server Locations'}
                </h4>
              </div>
              <div className="p-4">
                {isLoading ? (
                  renderLoading()
                ) : error ? (
                  renderError(error)
                ) : (
                  <div className="space-y-3">
                    {serverLocations[serverType].length === 0 ? (
                      renderEmptyState()
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {serverLocations[serverType].map((location) => (
                          <div key={location.id} className="flex justify-between items-center p-3 bg-slate-800 rounded-lg border border-slate-700">
                            <div className="flex items-center">
                              <div className="flex flex-col">
                                <div className="flex items-center space-x-2">
                                  <span className="text-white font-medium">{location.name}</span>
                                  {location.isDefault && <span className="text-xs bg-blue-900/40 text-blue-400 px-1.5 py-0.5 rounded">Default</span>}
                                </div>
                                <span className="text-xs text-slate-400">
                                  {location.city ? `${location.city}${location.region ? `, ${location.region}` : ''}` : location.region || ''}
                                </span>
                                <span className="text-xs text-slate-500">
                                  {location.pricingType === 'paid' 
                                    ? `${location.pricingPeriod === 'monthly' ? 'Monthly' : 'One-time'}${
                                        activeServerType === 'object-storage' && location.price !== undefined 
                                          ? ` - $${location.price.toFixed(2)}` 
                                          : ''
                                      }`
                                    : 'Free'}
                                </span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="h-8 w-8 p-0 rounded-lg border-slate-600"
                                onClick={() => handleEditLocation(location.id)}
                              >
                                <Pencil className="h-3 w-3 text-blue-400" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="h-8 w-8 p-0 rounded-lg border-slate-600"
                                onClick={() => handleDeleteLocation(location.id)}
                              >
                                <Trash2 className="h-3 w-3 text-red-400" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === 'add' ? 'Add' : 'Edit'} Server Location for {activeServerType.charAt(0).toUpperCase() + activeServerType.slice(1).replace('-', ' ')} Servers
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              {dialogMode === 'add' ? 'Configure and add a new' : 'Modify the existing'} server location.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                name="name"
                value={formState.name}
                onChange={handleInputChange}
                className="col-span-3 bg-slate-800 border-slate-700"
                placeholder="e.g. US East"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="region" className="text-right">
                Region
              </Label>
              <Input
                id="region"
                name="region"
                value={formState.region}
                onChange={handleInputChange}
                className="col-span-3 bg-slate-800 border-slate-700"
                placeholder="e.g. United States"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="code" className="text-right">
                Country Code
              </Label>
              <Input
                id="code"
                name="code"
                value={formState.code}
                onChange={handleInputChange}
                className="col-span-3 bg-slate-800 border-slate-700"
                placeholder="e.g. US or EU (for flag emoji)"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="city" className="text-right">
                City
                <span className="text-xs text-slate-500 ml-1">(Optional)</span>
              </Label>
              <Input
                id="city"
                name="city"
                value={formState.city}
                onChange={handleInputChange}
                className="col-span-3 bg-slate-800 border-slate-700"
                placeholder="e.g. New York"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="pricingType" className="text-right">
                Pricing
              </Label>
              <div className="col-span-3">
                <Select
                  value={formState.pricingType}
                  onValueChange={(value) => setFormState(prev => ({ ...prev, pricingType: value as 'free' | 'paid' }))}
                >
                  <SelectTrigger className="bg-slate-800 border-slate-700 w-full">
                    <SelectValue placeholder="Select pricing type" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="free">Free</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {formState.pricingType === 'paid' && (
              <>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="pricingPeriod" className="text-right">
                    Period
                  </Label>
                  <div className="col-span-3">
                    <Select
                      value={formState.pricingPeriod}
                      onValueChange={(value) => setFormState(prev => ({ ...prev, pricingPeriod: value as 'one-time' | 'monthly' }))}
                    >
                      <SelectTrigger className="bg-slate-800 border-slate-700 w-full">
                        <SelectValue placeholder="Select pricing period" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-700">
                        <SelectItem value="one-time">One-time</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </>
            )}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="isActive" className="text-right">
                Active
              </Label>
              <div className="col-span-3 flex items-center">
                <input
                  type="checkbox"
                  id="isActive"
                  name="isActive"
                  checked={formState.isActive}
                  onChange={handleCheckboxChange}
                  className="h-4 w-4 bg-slate-800 border-slate-700 rounded"
                />
                <label htmlFor="isActive" className="ml-2 text-sm text-slate-400">
                  This location is available for selection
                </label>
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="isDefault" className="text-right">
                Default
              </Label>
              <div className="col-span-3 flex items-center">
                <input
                  type="checkbox"
                  id="isDefault"
                  name="isDefault"
                  checked={formState.isDefault}
                  onChange={handleCheckboxChange}
                  className="h-4 w-4 bg-slate-800 border-slate-700 rounded"
                />
                <label htmlFor="isDefault" className="ml-2 text-sm text-slate-400">
                  Set as default location for this server type
                </label>
              </div>
            </div>
            {/* Add price field for all server types when pricing is paid */}
            {formState.pricingType === 'paid' && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="price" className="text-right">
                  Price ($)
                </Label>
                <div className="col-span-3">
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formState.price}
                    onChange={handleInputChange}
                    className="bg-slate-800 border-slate-700"
                    placeholder={activeServerType === 'object-storage' ? 'e.g. 1.99 (per GB/month)' : 'e.g. 5.00'}
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    {activeServerType === 'object-storage' 
                      ? 'Price per GB per month for storage in this region'
                      : formState.pricingPeriod === 'monthly'
                        ? 'Additional monthly cost for this location'
                        : 'One-time setup fee for this location'}
                  </p>
                </div>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsDialogOpen(false)}
              className="border-slate-600 hover:bg-slate-800 text-white"
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSaveLocation}
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                dialogMode === 'add' ? 'Add Location' : 'Save Changes'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
} 