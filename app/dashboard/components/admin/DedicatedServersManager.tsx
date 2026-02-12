"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, Plus, Trash, Edit, Save, X, Cpu, MemoryStick, HardDrive, Wifi, Check, MapPin } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandInput, CommandEmpty, CommandGroup, CommandItem, CommandList } from 'cmdk';
import { cn } from '@/lib/utils';

// Sample Storage options
const storageOptions = [
  { id: 'storage-500', size: 500, type: 'SSD', price: 0 },
  { id: 'storage-1000', size: 1000, type: 'SSD', price: 49.99 },
  { id: 'storage-2000', size: 2000, type: 'SSD', price: 89.99 },
  { id: 'storage-4000', size: 4000, type: 'SSD', price: 169.99 },
  { id: 'storage-8000', size: 8000, type: 'SSD', price: 329.99 }
];

const DedicatedServersManager = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [servers, setServers] = useState<any[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEditItem, setCurrentEditItem] = useState<any>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [availableStorage, setAvailableStorage] = useState(storageOptions);
  const [serverLocations, setServerLocations] = useState<any[]>([]);

  // Storage configurations list
  const [storageConfigs, setStorageConfigs] = useState<{ id?: string, size: number, type: string, price: number, isActive?: boolean }[]>([]);
  const [newStorageSize, setNewStorageSize] = useState(0);
  const [newStorageType, setNewStorageType] = useState('SSD');
  const [newStoragePrice, setNewStoragePrice] = useState(0);
  const [selectedStorageOptions, setSelectedStorageOptions] = useState<any[]>([]);

  // Bandwidth configurations
  const [bandwidthOptions, setBandwidthOptions] = useState<{ id: string, amount: number, price: number }[]>([]);
  const [selectedBandwidthOptions, setSelectedBandwidthOptions] = useState<{ id: string, amount: number, price: number, customPrice?: number }[]>([]);
  const [selectedBandwidth, setSelectedBandwidth] = useState<string | null>(null);
  const [customBandwidthPrice, setCustomBandwidthPrice] = useState<number | undefined>(undefined);

  // New item state
  const [newServer, setNewServer] = useState({
    name: '',
    description: '',
    cpuModel: '',
    cpu: 1,
    ram: 8,
    storage: 500,
    bandwidth: '10',
    port: '1 Gbps',
    price: 49.99,
    dataTransferNote: '',
    isActive: true,
    selectedLocations: [] as { id: string, name: string, price: number }[],
    bandwidthOptions: [] as { id: string, amount: number, price: number, customPrice?: number }[]
  });

  useEffect(() => {
    // Fetch locations first, then use that data when fetching servers
    const fetchData = async () => {
      // Fetch locations first
      const locationResponse = await fetch('/api/pricing/server-location', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      let currentLocations: any[] = [];
      if (locationResponse.ok) {
        currentLocations = await locationResponse.json();
        console.log('Server locations fetched successfully:', currentLocations);
        setServerLocations(currentLocations);
      }

      // Now fetch servers and bandwidth with the fresh location data
      await Promise.all([
        fetchServers(currentLocations),
        fetchBandwidthOptions()
      ]);
    };

    fetchData();
  }, []);

  // Function to fetch bandwidth options
  const fetchBandwidthOptions = async () => {
    try {
      const response = await fetch('/api/pricing/additional-bandwidth?serverType=dedicated', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Failed to fetch bandwidth options');
      }

      const data = await response.json();
      console.log('Bandwidth options fetched successfully:', data);
      setBandwidthOptions(data);
    } catch (error) {
      console.error('Error fetching bandwidth options:', error);
      toast({
        title: "Error",
        description: "Failed to load bandwidth options. Please try again.",
        variant: "destructive"
      });
    }
  };

  // Function to fetch server locations
  const fetchLocations = async () => {
    try {
      const response = await fetch('/api/locations/server-locations', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Failed to fetch server locations');
      }

      const data = await response.json();
      console.log('Server locations fetched successfully:', data);
      setServerLocations(data);
    } catch (error) {
      console.error('Error fetching server locations:', error);
      toast({
        title: "Error",
        description: "Failed to load server locations. Please try again.",
        variant: "destructive"
      });
    }
  };

  const fetchServers = async (currentLocations: any[] = []) => {
    setIsLoading(true);
    try {
      // Explicitly request storage configurations to be included
      const response = await fetch('/api/pricing/dedicated-server?includeStorage=true');
      if (!response.ok) {
        throw new Error('Failed to fetch dedicated servers');
      }

      const data = await response.json();
      console.log('Fetched dedicated servers from API:', data);
      console.log('Number of servers:', data.length);

      // Process server data to parse location information
      const processedServers = data.map((server: any) => {
        // Handle location IDs and prices that are stored as JSON strings
        let selectedLocations = [];

        if (typeof server.locationId === 'string' && server.locationId) {
          try {
            const locationIds = JSON.parse(server.locationId);
            const locationPrices = server.locationPrice ? JSON.parse(server.locationPrice) : [];

            // Match up location IDs with location info from currentLocations (passed as parameter)
            selectedLocations = locationIds.map((id: string, index: number) => {
              const location = currentLocations.find((loc: any) => loc.id === id);
              return {
                id,
                name: location ? location.name : 'Unknown Location',
                description: location ? location.description : '',
                price: locationPrices[index] || 0
              };
            });

            server.selectedLocations = selectedLocations;
          } catch (e) {
            console.error('Failed to parse location data:', e);
            server.selectedLocations = [];
          }
        } else {
          server.selectedLocations = [];
        }

        // Make sure bandwidth options are properly populated
        if (server.bandwidthOptions) {
          // If bandwidthOptions is already an array, use it as is
          if (Array.isArray(server.bandwidthOptions)) {
            console.log('Bandwidth options already in array format:', server.bandwidthOptions);
          }
          // If bandwidthOptions is a string, parse it
          else if (typeof server.bandwidthOptions === 'string') {
            try {
              server.bandwidthOptions = JSON.parse(server.bandwidthOptions);
              console.log('Parsed bandwidth options:', server.bandwidthOptions);
            } catch (e) {
              console.error('Failed to parse bandwidth options:', e);
              server.bandwidthOptions = [];
            }
          }
        } else {
          server.bandwidthOptions = [];
        }

        // Make sure storage configurations are properly populated
        if (server.storageConfigs && Array.isArray(server.storageConfigs)) {
          console.log(`Server ${server.name} has ${server.storageConfigs.length} storage configurations`);
        } else if (server.StorageConfig && Array.isArray(server.StorageConfig)) {
          // Some APIs might return it as StorageConfig instead of storageConfigs
          server.storageConfigs = server.StorageConfig;
          console.log(`Server ${server.name} has ${server.storageConfigs.length} storage configurations (from StorageConfig)`);
        } else {
          console.log(`Server ${server.name} has no storage configurations`);
          server.storageConfigs = [];
        }

        return server;
      });

      setServers(processedServers);
    } catch (error) {
      console.error('Error fetching dedicated servers:', error);
      toast({
        title: "Error",
        description: "Failed to load dedicated servers. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Add Storage configuration to the list
  const addStorageConfig = () => {
    if (newStorageSize <= 0) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid storage size",
        variant: "destructive"
      });
      return;
    }

    if (newStoragePrice < 0) {
      toast({
        title: "Validation Error",
        description: "Price cannot be negative",
        variant: "destructive"
      });
      return;
    }

    // Check if the same size already exists
    const existingConfig = storageConfigs.find(
      config => config.size === newStorageSize && config.type === newStorageType
    );

    if (existingConfig) {
      toast({
        title: "Duplicate Storage",
        description: `A ${newStorageSize} GB ${newStorageType} option already exists`,
        variant: "destructive"
      });
      return;
    }

    const newStorageConfig = {
      id: `storage-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      size: newStorageSize,
      type: newStorageType,
      price: newStoragePrice,
      isActive: true
    };

    console.log('Adding new storage configuration:', newStorageConfig);

    // Add the new Storage configuration to the list with a unique ID
    setStorageConfigs([...storageConfigs, newStorageConfig]);

    toast({
      title: "Storage Option Added",
      description: `Added ${newStorageSize} GB ${newStorageType} storage option`,
    });

    // Reset the input fields
    setNewStorageSize(0);
    setNewStorageType('SSD');
    setNewStoragePrice(0);
  };

  // Remove a Storage configuration from the list
  const removeStorageConfig = (index: number) => {
    setStorageConfigs(storageConfigs.filter((_, i) => i !== index));
  };

  // Add bandwidth configuration to the list
  const addBandwidthConfig = () => {
    if (!selectedBandwidth) {
      toast({
        title: "Validation Error",
        description: "Please select a bandwidth option",
        variant: "destructive"
      });
      return;
    }

    // Find the selected bandwidth option
    const selectedOption = bandwidthOptions.find(opt => opt.id === selectedBandwidth);
    if (!selectedOption) return;

    // Check if the option is already selected
    const existingOption = selectedBandwidthOptions.find(opt => opt.id === selectedBandwidth);
    if (existingOption) {
      toast({
        title: "Duplicate Bandwidth",
        description: `A ${selectedOption.amount} TB bandwidth option already exists`,
        variant: "destructive"
      });
      return;
    }

    const newBandwidthConfig = {
      id: selectedOption.id,
      amount: selectedOption.amount,
      price: selectedOption.price,
      customPrice: customBandwidthPrice
    };

    console.log('Adding new bandwidth configuration:', newBandwidthConfig);

    // Add the new bandwidth configuration to the list
    setSelectedBandwidthOptions([...selectedBandwidthOptions, newBandwidthConfig]);
    setNewServer({
      ...newServer,
      bandwidthOptions: [...newServer.bandwidthOptions, newBandwidthConfig]
    });

    toast({
      title: "Bandwidth Option Added",
      description: `Added ${selectedOption.amount} TB bandwidth option`,
    });

    // Reset the input fields
    setSelectedBandwidth(null);
    setCustomBandwidthPrice(undefined);
  };

  // Remove a bandwidth configuration from the list
  const removeBandwidthConfig = (index: number) => {
    const newOptions = [...selectedBandwidthOptions];
    newOptions.splice(index, 1);
    setSelectedBandwidthOptions(newOptions);

    const newServerOptions = [...newServer.bandwidthOptions];
    newServerOptions.splice(index, 1);
    setNewServer({
      ...newServer,
      bandwidthOptions: newServerOptions
    });
  };

  const handleAdd = async () => {
    try {
      // Validate required fields
      if (!newServer.name || !newServer.cpu || !newServer.ram || !newServer.storage || !newServer.price) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields.",
          variant: "destructive"
        });
        return;
      }

      // Prepare location data for the API
      let locationData = {};

      if (newServer.selectedLocations && newServer.selectedLocations.length > 0) {
        const locationIds = newServer.selectedLocations.map(loc => loc.id);
        const locationPrices = newServer.selectedLocations.map(loc => loc.price);

        console.log('Location IDs:', locationIds);
        console.log('Location Prices:', locationPrices);

        // Convert arrays to JSON strings as expected by the API
        locationData = {
          locationId: JSON.stringify(locationIds),
          locationPrice: JSON.stringify(locationPrices)
        };
      } else {
        console.log('No locations selected. Using null values.');
        // If no locations selected, use null values
        locationData = {
          locationId: null,
          locationPrice: null
        };
      }

      // Process bandwidth options
      const formattedBandwidthConfigs = selectedBandwidthOptions.map(config => ({
        id: config.id,
        amount: config.amount,
        price: config.price,
        customPrice: config.customPrice
      }));

      console.log('Sending bandwidth options to API:', formattedBandwidthConfigs);

      // Set description to CPU model if not provided
      const serverData = {
        ...newServer,
        description: newServer.cpuModel,
        storageConfigs: storageConfigs.length > 0 ? storageConfigs : undefined,
        bandwidthOptions: formattedBandwidthConfigs,
        ...locationData,
        // Remove selectedLocations as it's not needed in API call
        selectedLocations: undefined
      };

      // Call the API to create a new dedicated server
      const response = await fetch('/api/pricing/dedicated-server', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(serverData),
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create dedicated server');
      }

      const createdServer = await response.json();

      // Update the local state with the newly created server
      setServers([...servers, {
        ...createdServer,
        selectedLocations: newServer.selectedLocations,
        bandwidthOptions: formattedBandwidthConfigs
      }]);

      // Reset form and close dialog
      setNewServer({
        name: '',
        description: '',
        cpuModel: '',
        cpu: 1,
        ram: 8,
        storage: 500,
        bandwidth: '10',
        port: '1 Gbps',
        price: 49.99,
        dataTransferNote: '',
        isActive: true,
        selectedLocations: [],
        bandwidthOptions: []
      });
      setStorageConfigs([]);
      setSelectedBandwidthOptions([]);
      setIsDialogOpen(false);

      toast({
        title: "Dedicated server added",
        description: "The new dedicated server has been saved successfully.",
      });
    } catch (error) {
      console.error('Error adding dedicated server:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add dedicated server",
        variant: "destructive"
      });
    }
  };

  const handleEdit = async (server: any) => {
    // Get the latest location data to ensure accurate location names
    try {
      const locationResponse = await fetch('/api/locations/server-locations', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      if (locationResponse.ok) {
        const locationData = await locationResponse.json();
        console.log('Retrieved fresh location data for editing:', locationData);
        setServerLocations(locationData);

        // Update server locations with fresh data
        if (server.selectedLocations && server.selectedLocations.length > 0) {
          const updatedLocations = server.selectedLocations.map((loc: any) => {
            const freshLocation = locationData.find((freshLoc: any) => freshLoc.id === loc.id);
            return {
              id: loc.id,
              name: freshLocation ? freshLocation.name : loc.name,
              price: loc.price
            };
          });
          server.selectedLocations = updatedLocations;
        }
      }
    } catch (error) {
      console.error('Error fetching fresh location data:', error);
      // Continue with existing location data
    }

    // Extract storage configurations if they exist
    let storageConfigsList: any[] = [];

    console.log('Loading storage configs for editing. Server data:', server);
    console.log('server.storageConfigs:', server.storageConfigs);
    console.log('server.StorageConfig:', server.StorageConfig);

    if (server.storageConfigs && Array.isArray(server.storageConfigs)) {
      storageConfigsList = server.storageConfigs.map((storage: any) => ({
        id: storage.id,
        size: storage.size,
        type: storage.type || 'SSD',
        price: storage.price,
        isActive: storage.isActive
      }));
      console.log('Loaded storage configs from storageConfigs:', storageConfigsList);
    } else if (server.StorageConfig && Array.isArray(server.StorageConfig)) {
      storageConfigsList = server.StorageConfig.map((storage: any) => ({
        id: storage.id,
        size: storage.size,
        type: storage.type || 'SSD',
        price: storage.price,
        isActive: storage.isActive
      }));
      console.log('Loaded storage configs from StorageConfig:', storageConfigsList);
    } else {
      console.warn('No storage configurations found for this server');
    }

    // Extract bandwidth options if they exist
    let bandwidthOptionsList: any[] = [];

    if (server.bandwidthOptions && Array.isArray(server.bandwidthOptions)) {
      bandwidthOptionsList = server.bandwidthOptions.map((bw: any) => ({
        id: bw.id,
        amount: bw.amount,
        price: bw.price,
        customPrice: bw.customPrice
      }));
      console.log('Loading bandwidth options for editing:', bandwidthOptionsList);
    }

    setStorageConfigs(storageConfigsList);
    setSelectedBandwidthOptions(bandwidthOptionsList);
    setCurrentEditItem(server);
    setNewServer({
      name: server.name,
      description: server.description || '',
      cpuModel: server.cpuModel || '',
      cpu: server.cpu,
      ram: server.ram,
      storage: server.storage,
      bandwidth: server.bandwidth,
      port: server.port || '1 Gbps',
      price: server.price,
      dataTransferNote: server.dataTransferNote || '',
      isActive: server.isActive,
      selectedLocations: server.selectedLocations ? server.selectedLocations.map((loc: any) => ({
        id: loc.id,
        name: loc.name,
        price: loc.price
      })) : [],
      bandwidthOptions: bandwidthOptionsList
    });
    setIsEditMode(true);
    setIsDialogOpen(true);
  };

  const handleEditSubmit = async () => {
    try {
      // Validate required fields
      if (!newServer.name || !newServer.cpu || !newServer.ram || !newServer.storage || !newServer.price) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields.",
          variant: "destructive"
        });
        return;
      }

      // Prepare the server data with properly formatted storage configurations
      const formattedStorageConfigs = storageConfigs.map(config => ({
        id: config.id,
        size: Number(config.size),
        type: config.type || 'SSD',
        price: Number(config.price),
        isActive: config.isActive !== false
      }));

      // Prepare the server data with properly formatted bandwidth configurations
      const formattedBandwidthConfigs = selectedBandwidthOptions.map(config => ({
        id: config.id,
        amount: config.amount,
        price: config.price,
        customPrice: config.customPrice
      }));

      // Prepare location data for the API
      let locationData = {};

      if (newServer.selectedLocations && newServer.selectedLocations.length > 0) {
        const locationIds = newServer.selectedLocations.map(loc => loc.id);
        const locationPrices = newServer.selectedLocations.map(loc => loc.price);

        console.log('Location IDs:', locationIds);
        console.log('Location Prices:', locationPrices);

        // Convert arrays to JSON strings as expected by the API
        locationData = {
          locationId: JSON.stringify(locationIds),
          locationPrice: JSON.stringify(locationPrices)
        };
      } else {
        // If no locations selected, use null values
        locationData = {
          locationId: null,
          locationPrice: null
        };
      }

      console.log('Sending storage configs to API:', formattedStorageConfigs);
      console.log('Sending bandwidth configs to API:', formattedBandwidthConfigs);

      // Set description to CPU model if not provided
      const serverData = {
        ...newServer,
        description: newServer.cpuModel,
        storageConfigs: formattedStorageConfigs,
        bandwidthOptions: formattedBandwidthConfigs,
        ...locationData,
        // Remove selectedLocations as it's not needed in API call
        selectedLocations: undefined
      };

      // Call the API to update the dedicated server
      const response = await fetch('/api/pricing/dedicated-server', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: currentEditItem.id,
          ...serverData
        }),
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update dedicated server');
      }

      const updatedServer = await response.json();
      console.log('Server updated successfully:', updatedServer);

      // Update the local state with the correct storage configuration data
      setServers(servers.map(server =>
        server.id === currentEditItem.id ? {
          ...updatedServer,
          storageConfigs: updatedServer.storageConfigs || [],
          bandwidthOptions: updatedServer.bandwidthOptions || [],
          selectedLocations: newServer.selectedLocations
        } : server
      ));

      // Reset form and close dialog
      setNewServer({
        name: '',
        description: '',
        cpuModel: '',
        cpu: 1,
        ram: 8,
        storage: 500,
        bandwidth: '10',
        port: '1 Gbps',
        price: 49.99,
        dataTransferNote: '',
        isActive: true,
        selectedLocations: [],
        bandwidthOptions: []
      });
      setStorageConfigs([]);
      setSelectedBandwidthOptions([]);
      setSelectedBandwidth(null);
      setCustomBandwidthPrice(undefined);
      setIsEditMode(false);
      setCurrentEditItem(null);
      setIsDialogOpen(false);

      toast({
        title: "Dedicated server updated",
        description: "The dedicated server has been updated successfully.",
      });
    } catch (error) {
      console.error('Error updating dedicated server:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update dedicated server",
        variant: "destructive"
      });
    }
  };

  const toggleActive = async (id: string, currentStatus: boolean) => {
    try {
      // Find the server to toggle
      const serverToUpdate = servers.find(server => server.id === id);
      if (!serverToUpdate) {
        toast({
          title: "Error",
          description: "Server not found",
          variant: "destructive"
        });
        return;
      }

      // Prepare location data for the API
      let locationData = {};

      if (serverToUpdate.selectedLocations && serverToUpdate.selectedLocations.length > 0) {
        const locationIds = serverToUpdate.selectedLocations.map((loc: any) => loc.id);
        const locationPrices = serverToUpdate.selectedLocations.map((loc: any) => loc.price);

        // Convert arrays to JSON strings as expected by the API
        locationData = {
          locationId: JSON.stringify(locationIds),
          locationPrice: JSON.stringify(locationPrices)
        };
      } else {
        // If no locations selected, use null values
        locationData = {
          locationId: null,
          locationPrice: null
        };
      }

      // Ensure bandwidth options are included
      const bandwidthOptions = serverToUpdate.bandwidthOptions || [];

      // Call the API to update the dedicated server, sending all required fields
      const response = await fetch('/api/pricing/dedicated-server', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id,
          name: serverToUpdate.name,
          description: serverToUpdate.description,
          cpu: serverToUpdate.cpu,
          cpuModel: serverToUpdate.cpuModel,
          ram: serverToUpdate.ram,
          storage: serverToUpdate.storage,
          bandwidth: serverToUpdate.bandwidth,
          port: serverToUpdate.port,
          price: serverToUpdate.price,
          dataTransferNote: serverToUpdate.dataTransferNote,
          ...locationData,
          bandwidthOptions: bandwidthOptions,
          isActive: !currentStatus
        }),
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update dedicated server');
      }

      const updatedServer = await response.json();

      // Update the local state
      setServers(servers.map(server =>
        server.id === id ? {
          ...updatedServer,
          selectedLocations: serverToUpdate.selectedLocations,
          bandwidthOptions: updatedServer.bandwidthOptions || serverToUpdate.bandwidthOptions || []
        } : server
      ));

      toast({
        title: "Status changed",
        description: `Dedicated server is now ${updatedServer.isActive ? 'active' : 'inactive'}.`,
      });
    } catch (error) {
      console.error('Error toggling dedicated server status:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update status",
        variant: "destructive"
      });
    }
  };

  const handleDelete = (id: string) => {
    setItemToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;

    try {
      // Call the API to delete the dedicated server
      const response = await fetch(`/api/pricing/dedicated-server?id=${itemToDelete}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete dedicated server');
      }

      // Update the local state
      setServers(servers.filter(server => server.id !== itemToDelete));

      // Close dialog and reset state
      setIsDeleteDialogOpen(false);
      setItemToDelete(null);

      toast({
        title: "Dedicated server deleted",
        description: "The dedicated server has been removed successfully.",
      });
    } catch (error) {
      console.error('Error deleting dedicated server:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete dedicated server",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Dedicated Servers</h2>
        <Button onClick={() => {
          setIsEditMode(false);
          setCurrentEditItem(null);
          setNewServer({
            name: '',
            description: '',
            cpuModel: '',
            cpu: 1,
            ram: 8,
            storage: 500,
            bandwidth: '10',
            port: '1 Gbps',
            price: 49.99,
            dataTransferNote: '',
            isActive: true,
            selectedLocations: [],
            bandwidthOptions: []
          });
          setIsDialogOpen(true);
        }}>
          <Plus className="h-4 w-4 mr-2" />
          Add Dedicated Server
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {servers.map((server) => (
            <Card key={server.id} className={`border ${!server.isActive ? 'opacity-60' : ''}`}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle>{server.name}</CardTitle>
                  <div className="flex flex-col items-center gap-1">
                    <Switch
                      checked={server.isActive}
                      onCheckedChange={() => toggleActive(server.id, server.isActive)}
                      className="data-[state=checked]:bg-green-600"
                    />
                    <span className={`text-[10px] font-medium ${server.isActive ? 'text-green-600' : 'text-muted-foreground'}`}>
                      {server.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
                <CardDescription>{server.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center">
                      <Cpu className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>{server.cpu} Physical CPU Cores</span>
                    </div>
                    <div className="flex items-center">
                      <MemoryStick className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>{server.ram} GB RAM</span>
                    </div>
                    <div className="flex items-center">
                      <HardDrive className="h-4 w-4 mr-2 text-muted-foreground" />
                      {server.storageConfigs && server.storageConfigs.length > 0 ? (
                        <div className="flex flex-col">
                          <span>{server.storage} GB {server.storageConfigs[0]?.type || "SSD"} (Base)</span>
                          <span className="text-xs text-slate-500">
                            {server.storageConfigs.length} storage option{server.storageConfigs.length !== 1 ? "s" : ""} available
                          </span>
                        </div>
                      ) : (
                        <span>{server.storage} GB Storage</span>
                      )}
                    </div>
                    <div className="flex items-center">
                      <Wifi className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>{server.bandwidth} TB Bandwidth</span>
                    </div>
                  </div>

                  <div className="flex flex-col space-y-2">
                    <div className="flex items-center">
                      <span className="text-muted-foreground mr-2">CPU Model:</span>
                      <span className="font-medium">{server.cpuModel}</span>
                    </div>

                    {/* Display locations */}
                    {server.selectedLocations && server.selectedLocations.length > 0 && (
                      <div className="flex items-start">
                        <MapPin className="h-4 w-4 mr-2 text-muted-foreground mt-0.5" />
                        <div className="flex flex-col">
                          <span className="text-muted-foreground mr-2">Locations:</span>
                          {server.selectedLocations.map((location: any, index: number) => (
                            <div key={index} className="flex items-center">
                              <span>{location.name}</span>
                              {location.price > 0 && (
                                <span className="ml-1 text-xs text-blue-600">
                                  +${parseFloat(location.price).toFixed(2)}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <Badge variant="secondary" className="mr-2">{server.port}</Badge>
                    </div>
                    <div className="text-lg font-bold">${server.price.toFixed(2)}/mo</div>
                  </div>

                  <div className="flex justify-end gap-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(server)}
                      className="h-8"
                    >
                      <Edit className="h-3.5 w-3.5 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(server.id)}
                      className="h-8"
                    >
                      <Trash className="h-3.5 w-3.5 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {servers.length === 0 && (
            <div className="col-span-full text-center py-8 text-muted-foreground">
              No dedicated servers found. Click "Add Dedicated Server" to create one.
            </div>
          )}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={(isOpen) => {
        if (!isOpen) {
          // Reset form when closing the dialog
          setNewServer({
            name: '',
            description: '',
            cpuModel: '',
            cpu: 1,
            ram: 8,
            storage: 500,
            bandwidth: '10',
            port: '1 Gbps',
            price: 49.99,
            dataTransferNote: '',
            isActive: true,
            selectedLocations: [],
            bandwidthOptions: []
          });
          setIsEditMode(false);
          setCurrentEditItem(null);
          setStorageConfigs([]);
          setSelectedStorageOptions([]);
          setNewStorageSize(0);
          setNewStorageType('SSD');
          setNewStoragePrice(0);
          setSelectedBandwidthOptions([]);
          setSelectedBandwidth(null);
          setCustomBandwidthPrice(undefined);
        }
        setIsDialogOpen(isOpen);
      }}>
        <DialogContent className="max-w-2xl max-h-screen overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditMode ? "Edit Dedicated Server" : "Add Dedicated Server"}</DialogTitle>
            <DialogDescription>
              {isEditMode
                ? "Update the dedicated server details below."
                : "Create a new dedicated server configuration with the details below."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Starter, Professional"
                  value={newServer.name}
                  onChange={(e) => setNewServer({ ...newServer, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Price ($/month)</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g., 49.99"
                  value={newServer.price}
                  onChange={(e) => setNewServer({ ...newServer, price: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cpuModel">CPU Model</Label>
              <Input
                id="cpuModel"
                placeholder="e.g., AMD EPYC 7282 2.8 GHz"
                value={newServer.cpuModel}
                onChange={(e) => setNewServer({ ...newServer, cpuModel: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cpu">Physical CPU Cores</Label>
                <Input
                  id="cpu"
                  type="number"
                  min="1"
                  placeholder="e.g., 12"
                  value={newServer.cpu}
                  onChange={(e) => setNewServer({ ...newServer, cpu: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ram">RAM (GB)</Label>
                <Input
                  id="ram"
                  type="number"
                  min="1"
                  placeholder="e.g., 16"
                  value={newServer.ram}
                  onChange={(e) => setNewServer({ ...newServer, ram: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Storage Configuration</Label>
              <div className="border rounded-md p-3 space-y-4">
                <div className="grid grid-cols-6 gap-4">
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor="storageSize">Storage Size (GB)</Label>
                    <Input
                      id="storageSize"
                      type="number"
                      min="1"
                      placeholder="e.g., 1000"
                      value={newStorageSize || ''}
                      onChange={(e) => setNewStorageSize(parseInt(e.target.value) || 0)}
                    />
                  </div>

                  <div className="col-span-2 space-y-2">
                    <Label htmlFor="storageType">Storage Type</Label>
                    <Select
                      value={newStorageType}
                      onValueChange={(value) => setNewStorageType(value)}
                    >
                      <SelectTrigger id="storageType">
                        <SelectValue placeholder="Select storage type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="SSD">SSD</SelectItem>
                        <SelectItem value="NVMe">NVMe</SelectItem>
                        <SelectItem value="HDD">HDD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="col-span-2 space-y-2">
                    <Label htmlFor="storagePrice">Price ($/mo)</Label>
                    <Input
                      id="storagePrice"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="e.g., 49.99"
                      value={newStoragePrice || ''}
                      onChange={(e) => setNewStoragePrice(parseFloat(e.target.value) || 0)}
                    />
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={addStorageConfig}
                  size="sm"
                  className="mt-2"
                >
                  <Plus className="h-4 w-4 mr-1" /> Add Storage Option
                </Button>

                {storageConfigs.length > 0 && (
                  <div className="mt-4">
                    <Label>Added Storage Options</Label>
                    <div className="mt-2 space-y-2">
                      {storageConfigs.map((config, index) => (
                        <div key={index} className="flex items-center justify-between bg-slate-100 dark:bg-slate-800 p-2 rounded-md">
                          <div className="flex items-center">
                            <span className="font-medium">{config.size} GB {config.type}</span>
                            <span className="ml-2 text-sm text-slate-500">${config.price.toFixed(2)}/mo</span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeStorageConfig(index)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-100 dark:hover:bg-red-900/20 h-7 w-7 p-0"
                          >
                            <Trash className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <p className="text-xs text-muted-foreground mt-2">
                  These storage configurations will appear as dropdown options in the frontend.
                </p>

                {/* Base storage information */}
                <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="storage">Base Storage (GB)</Label>
                      <Input
                        id="storage"
                        type="number"
                        min="1"
                        placeholder="e.g., 500"
                        value={newServer.storage}
                        onChange={(e) => setNewServer({ ...newServer, storage: Number(e.target.value) })}
                      />
                      <p className="text-xs text-muted-foreground">
                        This is the included storage that comes with the server.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="port">Network Port</Label>
                <Input
                  id="port"
                  placeholder="e.g., 1 Gbps"
                  value={newServer.port}
                  onChange={(e) => setNewServer({ ...newServer, port: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bandwidth">Base Bandwidth (TB)</Label>
              <Input
                id="bandwidth"
                type="text"
                placeholder="e.g., 10 or Unlimited"
                value={newServer.bandwidth}
                onChange={(e) => setNewServer({ ...newServer, bandwidth: e.target.value })}
              />
            </div>

            {/* Bandwidth Configuration Section */}
            <div className="space-y-2">
              <Label>Additional Bandwidth Configuration</Label>
              <div className="border rounded-md p-3 space-y-4">
                <div className="grid grid-cols-6 gap-4">
                  <div className="col-span-3 space-y-2">
                    <Label htmlFor="bandwidthOption">Bandwidth Option</Label>
                    <Select
                      value={selectedBandwidth || ''}
                      onValueChange={(value) => setSelectedBandwidth(value)}
                    >
                      <SelectTrigger id="bandwidthOption">
                        <SelectValue placeholder="Select bandwidth option" />
                      </SelectTrigger>
                      <SelectContent>
                        {bandwidthOptions.map((option) => (
                          <SelectItem key={option.id} value={option.id}>
                            {option.amount} TB (Default: ${option.price.toFixed(2)}/mo)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="col-span-3 space-y-2">
                    <Label htmlFor="customBandwidthPrice">Custom Price ($/mo)</Label>
                    <Input
                      id="customBandwidthPrice"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Override default price"
                      value={customBandwidthPrice !== undefined ? customBandwidthPrice : ''}
                      onChange={(e) => setCustomBandwidthPrice(e.target.value ? parseFloat(e.target.value) : undefined)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Leave empty to use default price
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={addBandwidthConfig}
                  size="sm"
                  className="mt-2"
                >
                  <Plus className="h-4 w-4 mr-1" /> Add Bandwidth Option
                </Button>

                {selectedBandwidthOptions.length > 0 && (
                  <div className="mt-4">
                    <Label>Added Bandwidth Options</Label>
                    <div className="mt-2 space-y-2">
                      {selectedBandwidthOptions.map((config, index) => (
                        <div key={index} className="flex items-center justify-between bg-slate-100 dark:bg-slate-800 p-2 rounded-md">
                          <div className="flex items-center">
                            <span className="font-medium">{config.amount} TB</span>
                            <span className="ml-2 text-sm text-slate-500">
                              ${config.customPrice !== undefined ? config.customPrice.toFixed(2) : config.price.toFixed(2)}/mo
                              {config.customPrice !== undefined && (
                                <span className="ml-1 text-xs">(Custom)</span>
                              )}
                            </span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeBandwidthConfig(index)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-100 dark:hover:bg-red-900/20 h-7 w-7 p-0"
                          >
                            <Trash className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <p className="text-xs text-muted-foreground mt-2">
                  These bandwidth configurations will appear as dropdown options in the frontend.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Server Locations</Label>
                <div className="text-xs text-muted-foreground">Select locations and set prices</div>
              </div>

              <div className="border rounded-md overflow-hidden">
                <div className="grid grid-cols-12 gap-2 items-center p-3 bg-slate-800 sticky top-0 z-10">
                  <div className="col-span-1 text-xs font-semibold">Select</div>
                  <div className="col-span-3 text-xs font-semibold">Location</div>
                  <div className="col-span-3 text-xs font-semibold">City</div>
                  <div className="col-span-4 text-xs font-semibold">Price ($)</div>
                  <div className="col-span-1"></div>
                </div>

                <div className="divide-y max-h-[600px] overflow-y-auto">
                  {serverLocations.filter(loc => loc.isActive).map((location) => {
                    // Check if this location is already selected
                    const isSelected = newServer.selectedLocations &&
                      newServer.selectedLocations.some(loc => loc.id === location.id);

                    // Get the price if it's already selected and ensure it's always a number
                    const locationPrice = isSelected && newServer.selectedLocations
                      ? newServer.selectedLocations.find(loc => loc.id === location.id)?.price || 0
                      : 0;

                    return (
                      <div key={location.id} className="grid grid-cols-12 gap-2 items-center p-3">
                        <div className="col-span-1">
                          <input
                            type="checkbox"
                            id={`location-${location.id}`}
                            checked={isSelected}
                            onChange={(e) => {
                              if (e.target.checked) {
                                // Add location to selected locations
                                setNewServer(prev => ({
                                  ...prev,
                                  selectedLocations: [
                                    ...(prev.selectedLocations || []),
                                    { id: location.id, name: location.name, price: 0 }
                                  ]
                                }));
                              } else {
                                // Remove location from selected locations
                                setNewServer(prev => ({
                                  ...prev,
                                  selectedLocations: (prev.selectedLocations || [])
                                    .filter(loc => loc.id !== location.id)
                                }));
                              }
                            }}
                            className="h-4 w-4"
                          />
                        </div>

                        <div className="col-span-3">
                          <label htmlFor={`location-${location.id}`} className="text-sm">
                            {location.name}
                            {location.isDefault && (
                              <span className="text-xs bg-blue-900/40 text-blue-400 px-1.5 py-0.5 rounded ml-1">
                                Default
                              </span>
                            )}
                          </label>
                        </div>

                        <div className="col-span-3">
                          <span className="text-sm text-slate-300">
                            {location.city || "-"}
                            {location.region && location.city && (
                              <span className="text-xs text-slate-400 ml-1">
                                ({location.region})
                              </span>
                            )}
                            {!location.city && location.region && (
                              <span className="text-sm text-slate-300">
                                {location.region}
                              </span>
                            )}
                          </span>
                        </div>

                        <div className="col-span-4">
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="0.00"
                            disabled={!isSelected}
                            value={String(locationPrice)}
                            onChange={(e) => {
                              // Update price for this location
                              setNewServer(prev => ({
                                ...prev,
                                selectedLocations: (prev.selectedLocations || []).map(loc =>
                                  loc.id === location.id
                                    ? { ...loc, price: parseFloat(e.target.value) || 0 }
                                    : loc
                                )
                              }));
                            }}
                            className="h-8 text-sm"
                          />
                        </div>

                        <div className="col-span-1">
                          {isSelected && (
                            <button
                              type="button"
                              onClick={() => {
                                // Remove location from selected locations
                                setNewServer(prev => ({
                                  ...prev,
                                  selectedLocations: (prev.selectedLocations || [])
                                    .filter(loc => loc.id !== location.id)
                                }));
                              }}
                              className="text-red-500 hover:text-red-400"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {serverLocations.filter(loc => loc.isActive).length === 0 && (
                    <div className="p-4 text-center text-sm text-muted-foreground">
                      No server locations available. Please add locations in the Server Locations manager.
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dataTransferNote">Bandwidth Note</Label>
              <Textarea
                id="dataTransferNote"
                value={newServer.dataTransferNote}
                onChange={(e) => setNewServer({ ...newServer, dataTransferNote: e.target.value })}
                placeholder="e.g., Outgoing bandwidth is metered"
                rows={2}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="isActive"
                checked={newServer.isActive}
                onCheckedChange={(value) => setNewServer({ ...newServer, isActive: value })}
              />
              <Label htmlFor="isActive">Active</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={isEditMode ? handleEditSubmit : handleAdd}>
              {isEditMode ? "Save Changes" : "Add Dedicated Server"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this dedicated server? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DedicatedServersManager; 