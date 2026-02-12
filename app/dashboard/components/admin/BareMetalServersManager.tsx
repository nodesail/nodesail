"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Plus, Trash, Edit, Cpu, MemoryStick, HardDrive, Wifi, Server, X, MapPin } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';
import { Badge } from '@/components/ui/badge';

// Sample GPU options (will be replaced with API data)
const gpuOptions = [
  { id: 'none', name: 'None', price: 0 },
  { id: 'rtx4060', name: 'NVIDIA RTX 4060', price: 24.99 },
  { id: 'rtx4070', name: 'NVIDIA RTX 4070', price: 39.99 },
  { id: 'rtx4080', name: 'NVIDIA RTX 4080', price: 69.99 },
  { id: 'rtx4090', name: 'NVIDIA RTX 4090', price: 119.99 },
  { id: 'rx6800xt', name: 'AMD Radeon RX 6800 XT', price: 34.99 },
  { id: 'rx7900xtx', name: 'AMD Radeon RX 7900 XTX', price: 89.99 }
];

// Sample RAM options (will be replaced with API data)
const ramOptions = [
  { id: 'ram-32', size: 32, price: 0 },
  { id: 'ram-64', size: 64, price: 15 },
  { id: 'ram-128', size: 128, price: 45 },
  { id: 'ram-256', size: 256, price: 100 },
  { id: 'ram-512', size: 512, price: 210 },
  { id: 'ram-768', size: 768, price: 330 }
];

// Sample Storage options (will be replaced with API data)
const storageOptions = [
  { id: 'storage-500', size: 500, type: 'SSD', price: 0 },
  { id: 'storage-1000', size: 1000, type: 'SSD', price: 49.99 },
  { id: 'storage-2000', size: 2000, type: 'SSD', price: 89.99 },
  { id: 'storage-4000', size: 4000, type: 'SSD', price: 169.99 },
  { id: 'storage-8000', size: 8000, type: 'SSD', price: 329.99 }
];

const BareMetalServersManager = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [servers, setServers] = useState<any[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEditItem, setCurrentEditItem] = useState<any>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [availableGPUs, setAvailableGPUs] = useState(gpuOptions);
  const [availableRAM, setAvailableRAM] = useState(ramOptions);
  const [availableStorage, setAvailableStorage] = useState(storageOptions);
  const [serverLocations, setServerLocations] = useState<any[]>([]);
  
  // GPU configurations list
  const [gpuConfigs, setGpuConfigs] = useState<{id?: string, name: string, price: number, isActive?: boolean}[]>([]);
  const [newGpuName, setNewGpuName] = useState('');
  const [newGpuPrice, setNewGpuPrice] = useState(0);
  
  // RAM configurations list
  const [ramConfigs, setRamConfigs] = useState<{id?: string, size: number, price: number, isActive?: boolean}[]>([]);
  const [newRamSize, setNewRamSize] = useState(0);
  const [newRamPrice, setNewRamPrice] = useState(0);
  
  // Storage configurations list
  const [storageConfigs, setStorageConfigs] = useState<{id?: string, size: number, type: string, price: number, isActive?: boolean}[]>([]);
  const [newStorageSize, setNewStorageSize] = useState(0);
  const [newStorageType, setNewStorageType] = useState('SSD');
  const [newStoragePrice, setNewStoragePrice] = useState(0);
  
  // New server state
  const [newServer, setNewServer] = useState({
    name: '',
    description: '',
    cpuModel: '',
    cpu: 8,
    ram: 32,
    ramType: 'DDR4',
    storage: 500,
    bandwidth: '32',
    bandwidthDescription: 'Unlimited Available',
    port: '1 Gbps',
    price: 99.99,
    gpu: '',
    isActive: true,
    selectedLocations: [] as { id: string, name: string, price: number }[]
  });
  
  useEffect(() => {
    const fetchData = async () => {
      // Fetch locations first and pass to fetchServers
      const locationResponse = await fetch('/api/locations/server-locations', {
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
      
      // Now fetch servers with the fresh location data
      await fetchServers(currentLocations);
    };
    
    fetchData();
  }, []);
  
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
      // Attempt to fetch from API
      const response = await fetch('/api/pricing/bare-metal-server');
      
      if (response.ok) {
        const data = await response.json();
        // Process data to harmonize field naming
        const processedData = data.map((server: any) => {
          const normalizedServer = { ...server };
          
          // Handle GPU config field name variations
          if (server.GpuConfig && !server.gpuConfigs) {
            normalizedServer.gpuConfigs = server.GpuConfig;
          } else if (server.gpuConfigs && !server.GpuConfig) {
            normalizedServer.GpuConfig = server.gpuConfigs;
          }
          
          // Handle RAM config field name variations
          if (server.RamConfig && !server.ramConfigs) {
            normalizedServer.ramConfigs = server.RamConfig;
          } else if (server.ramConfigs && !server.RamConfig) {
            normalizedServer.RamConfig = server.ramConfigs;
          }
          
          // Ensure ramConfigs always exists for consistent access
          if (!normalizedServer.ramConfigs) {
            normalizedServer.ramConfigs = [];
          }
          
          // Handle Storage config field name variations
          if (server.StorageConfig && !server.storageConfigs) {
            normalizedServer.storageConfigs = server.StorageConfig;
          } else if (server.storageConfigs && !server.StorageConfig) {
            normalizedServer.StorageConfig = server.storageConfigs;
          }
          
          // Ensure storageConfigs always exists for consistent access
          if (!normalizedServer.storageConfigs) {
            normalizedServer.storageConfigs = [];
          }
          
          // Process location information
          if (typeof normalizedServer.locationId === 'string' && normalizedServer.locationId) {
            try {
              const locationIds = JSON.parse(normalizedServer.locationId);
              const locationPrices = normalizedServer.locationPrice ? JSON.parse(normalizedServer.locationPrice) : [];
              
              // Match up location IDs with location info from currentLocations (passed as parameter)
              normalizedServer.selectedLocations = locationIds.map((id: string, index: number) => {
                const location = currentLocations.find((loc: any) => loc.id === id);
                return {
                  id,
                  name: location ? location.name : 'Unknown Location',
                  description: location ? location.description : '',
                  price: locationPrices[index] || 0
                };
              });
            } catch (e) {
              console.error('Failed to parse location data:', e);
              normalizedServer.selectedLocations = [];
            }
          } else {
            normalizedServer.selectedLocations = [];
          }
          
          return normalizedServer;
        });
        console.log('Processed servers data:', processedData);
        setServers(processedData);
      } else {
        console.log('Failed to fetch bare metal servers, using sample data');
        // Use sample data if API fails
        setServers([
          { 
            id: 'baremetal-1', 
            name: 'AMD Ryzen 12', 
            description: '12 × 3.70 GHz', 
            cpu: 12, 
            ram: 32, 
            storage: 512, 
            bandwidth: '32', 
            port: '1 Gbps',
            price: 134.00, 
            isActive: true,
            cpuModel: 'AMD Ryzen 9 7900',
            ramType: 'REG ECC',
            maxRam: 128,
            maxBandwidth: 324,
            gpu: 'none',
            supportedGPUs: ['none', 'rtx4060', 'rtx4070'],
            baseRam: 32,
            supportedRAM: [32, 64, 128]
          },
          { 
            id: 'baremetal-2', 
            name: 'AMD Genoa 24', 
            description: '24 × 2.50 GHz (3.70 max)', 
            cpu: 24, 
            ram: 128, 
            storage: 1024, 
            bandwidth: '32', 
            port: '10 Gbps',
            price: 239.00, 
            isActive: true,
            cpuModel: 'AMD EPYC 9224',
            ramType: 'REG ECC',
            maxRam: 768,
            maxBandwidth: 324,
            gpu: 'none',
            supportedGPUs: ['none', 'rtx4070', 'rtx4080', 'rtx4090'],
            baseRam: 128,
            supportedRAM: [128, 256, 512, 768]
          },
        ]);
      }
    } catch (error) {
      console.error('Error fetching bare metal servers:', error);
      toast({
        title: "Error",
        description: "Failed to load bare metal servers. Please try again.",
        variant: "destructive"
      });
      
      // Fallback sample data
      setServers([
        { 
          id: 'baremetal-1', 
          name: 'AMD Ryzen 12', 
          description: '12 × 3.70 GHz', 
          cpu: 12, 
          ram: 32, 
          storage: 512, 
          bandwidth: '32', 
          port: '1 Gbps',
          price: 134.00, 
          isActive: true,
          cpuModel: 'AMD Ryzen 9 7900',
          ramType: 'REG ECC',
          maxRam: 128,
          maxBandwidth: 324,
          gpu: 'none',
          supportedGPUs: ['none', 'rtx4060', 'rtx4070'],
          baseRam: 32,
          supportedRAM: [32, 64, 128]
        },
        { 
          id: 'baremetal-2', 
          name: 'AMD Genoa 24', 
          description: '24 × 2.50 GHz (3.70 max)', 
          cpu: 24, 
          ram: 128, 
          storage: 1024, 
          bandwidth: '32', 
          port: '10 Gbps',
          price: 239.00, 
          isActive: true,
          cpuModel: 'AMD EPYC 9224',
          ramType: 'REG ECC',
          maxRam: 768,
          maxBandwidth: 324,
          gpu: 'none',
          supportedGPUs: ['none', 'rtx4070', 'rtx4080', 'rtx4090'],
          baseRam: 128,
          supportedRAM: [128, 256, 512, 768]
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Re-process server data when locations are loaded
  useEffect(() => {
    if (serverLocations.length > 0 && servers.length > 0) {
      console.log('Re-processing server locations with fresh location data');
      // Update servers with proper location names
      const updatedServers = servers.map(server => {
        const normalizedServer = { ...server };
        
        if (typeof normalizedServer.locationId === 'string' && normalizedServer.locationId) {
          try {
            const locationIds = JSON.parse(normalizedServer.locationId);
            const locationPrices = normalizedServer.locationPrice ? JSON.parse(normalizedServer.locationPrice) : [];
            
            // Match up location IDs with location info from serverLocations
            normalizedServer.selectedLocations = locationIds.map((id: string, index: number) => {
              const location = serverLocations.find((loc: any) => loc.id === id);
              return {
                id,
                name: location ? location.name : 'Unknown Location',
                description: location ? location.description : '',
                price: locationPrices[index] || 0
              };
            });
          } catch (e) {
            console.error('Failed to re-parse location data:', e);
          }
        }
        
        return normalizedServer;
      });
      
      setServers(updatedServers);
    }
  }, [serverLocations]);
  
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
      
      // Format GPU configs properly with required fields
      const formattedGpuConfigs = gpuConfigs.map(config => ({
        name: config.name,
        price: Number(config.price),
        isActive: true,
        id: config.id || `gpu-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
      }));
      
      // Format RAM configs
      const formattedRamConfigs = ramConfigs.map(config => ({
        size: Number(config.size),
        price: Number(config.price),
        isActive: true,
        id: config.id || `ram-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
      }));
      
      // Format Storage configs
      const formattedStorageConfigs = storageConfigs.map(config => ({
        size: Number(config.size),
        type: config.type || 'SSD',
        price: Number(config.price),
        isActive: true,
        id: config.id || `storage-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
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
        console.log('No locations selected. Using null values.');
        // If no locations selected, use null values
        locationData = {
          locationId: null,
          locationPrice: null
        };
      }
      
      // Call the API to create a new bare metal server
      const response = await fetch('/api/pricing/bare-metal-server', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newServer.name,
          description: newServer.description,
          cpuModel: newServer.cpuModel,
          cpu: newServer.cpu,
          ram: newServer.ram,
          ramType: newServer.ramType,
          storage: newServer.storage,
          bandwidth: newServer.bandwidth,
          bandwidthDescription: newServer.bandwidthDescription,
          port: newServer.port,
          price: newServer.price,
          selectedGpu: newServer.gpu === '' ? null : newServer.gpu,
          isActive: newServer.isActive,
          gpuConfigs: formattedGpuConfigs,
          ramConfigs: formattedRamConfigs,
          storageConfigs: formattedStorageConfigs,
          baseRam: newServer.ram,
          baseStorage: newServer.storage,
          ...locationData
        }),
        credentials: 'include'
      });
      
      if (!response.ok) {
        // Handle API error
        let errorMessage = "Failed to create bare metal server";
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {}
        
        throw new Error(errorMessage);
      }
      
      let createdServer;
      try {
        createdServer = await response.json();
      } catch (e) {
        // If parsing fails, create a mock response
        createdServer = {
          ...newServer,
          id: `baremetal-${Date.now()}`,
          createdAt: new Date(),
          updatedAt: new Date()
        };
      }
      
      // Update the local state with the newly created server
      setServers([...servers, createdServer]);
      
      // Reset form and close dialog
      resetForm();
      setIsDialogOpen(false);
      
      toast({
        title: "Bare metal server added",
        description: "The new bare metal server has been saved successfully.",
      });
    } catch (error) {
      console.error('Error adding bare metal server:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add bare metal server",
        variant: "destructive"
      });
    }
  };
  
  const resetForm = () => {
    setNewServer({
      name: '',
      description: '',
      cpuModel: '',
      cpu: 8,
      ram: 32,
      ramType: 'DDR4',
      storage: 500,
      bandwidth: '32',
      bandwidthDescription: 'Unlimited Available',
      port: '1 Gbps',
      price: 99.99,
      gpu: '',
      isActive: true,
      selectedLocations: []
    });
    // Reset GPU configurations
    setGpuConfigs([]);
    setNewGpuName('');
    setNewGpuPrice(0);
    
    // Reset RAM configurations
    setRamConfigs([]);
    setNewRamSize(0);
    setNewRamPrice(0);
    
    // Reset Storage configurations
    setStorageConfigs([]);
    setNewStorageSize(0);
    setNewStorageType('SSD');
    setNewStoragePrice(0);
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
      }
    } catch (error) {
      console.error('Error fetching fresh location data:', error);
      // Continue with existing location data
    }
    
    // Extract selected locations from server data
    let selectedLocations: { id: string, name: string, price: number }[] = [];
    
    if (typeof server.locationId === 'string' && server.locationId) {
      try {
        const locationIds = JSON.parse(server.locationId);
        const locationPrices = server.locationPrice ? JSON.parse(server.locationPrice) : [];
        
        // Match up location IDs with location info from serverLocations
        selectedLocations = locationIds.map((id: string, index: number) => {
          const location = serverLocations.find((loc: any) => loc.id === id);
          return {
            id,
            name: location ? location.name : 'Unknown Location',
            description: location ? location.description : '',
            price: locationPrices[index] || 0
          };
        });
      } catch (e) {
        console.error('Failed to parse location data:', e);
        selectedLocations = [];
      }
    }

    setCurrentEditItem(server);
    
    // Extract GPU configs from either field name
    let configs: {id?: string, name: string, price: number, isActive?: boolean}[] = [];
    if (server.gpuConfigs && Array.isArray(server.gpuConfigs)) {
      configs = server.gpuConfigs.map((gpu: any) => ({
        id: gpu.id,
        name: gpu.name,
        price: gpu.price,
        isActive: gpu.isActive
      }));
    } else if (server.GpuConfig && Array.isArray(server.GpuConfig)) {
      configs = server.GpuConfig.map((gpu: any) => ({
        id: gpu.id,
        name: gpu.name,
        price: gpu.price,
        isActive: gpu.isActive
      }));
    }
    
    setGpuConfigs(configs);
    
    // Extract RAM configs
    let ramConfigsList: {id?: string, size: number, price: number, isActive?: boolean}[] = [];
    if (server.ramConfigs && Array.isArray(server.ramConfigs)) {
      ramConfigsList = server.ramConfigs.map((ram: any) => ({
        id: ram.id,
        size: ram.size,
        price: ram.price,
        isActive: ram.isActive
      }));
    } else if (server.RamConfig && Array.isArray(server.RamConfig)) {
      ramConfigsList = server.RamConfig.map((ram: any) => ({
        id: ram.id,
        size: ram.size,
        price: ram.price,
        isActive: ram.isActive
      }));
    }
    
    // Log the RAM configurations being loaded into the form
    console.log('Loading RAM configs into form:', ramConfigsList);
    
    setRamConfigs(ramConfigsList);
    
    // Extract Storage configs
    let storageConfigsList: {id?: string, size: number, type: string, price: number, isActive?: boolean}[] = [];
    if (server.storageConfigs && Array.isArray(server.storageConfigs)) {
      storageConfigsList = server.storageConfigs.map((storage: any) => ({
        id: storage.id,
        size: storage.size,
        type: storage.type || 'SSD',
        price: storage.price,
        isActive: storage.isActive
      }));
    } else if (server.StorageConfig && Array.isArray(server.StorageConfig)) {
      storageConfigsList = server.StorageConfig.map((storage: any) => ({
        id: storage.id,
        size: storage.size,
        type: storage.type || 'SSD',
        price: storage.price,
        isActive: storage.isActive
      }));
    }
    
    // Log the Storage configurations being loaded into the form
    console.log('Loading Storage configs into form:', storageConfigsList);
    
    setStorageConfigs(storageConfigsList);
    
    setNewServer({
      name: server.name || '',
      description: server.description || '',
      cpuModel: server.cpuModel || '',
      cpu: server.cpu || 8,
      ram: server.ram || 32,
      ramType: server.ramType || 'DDR4',
      storage: server.storage || 500,
      bandwidth: server.bandwidth || 32,
      bandwidthDescription: server.bandwidthDescription || '',
      port: server.port || '1 Gbps',
      price: server.price || 99.99,
      gpu: server.selectedGpu || server.gpu || '',
      isActive: server.isActive !== undefined ? server.isActive : true,
      selectedLocations: selectedLocations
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
      
      // Format GPU configs properly with required fields
      const formattedGpuConfigs = gpuConfigs.map(config => ({
        name: config.name,
        price: Number(config.price),
        isActive: true,
        id: config.id || `gpu-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
      }));
      
      // Format RAM configs
      const formattedRamConfigs = ramConfigs.map(config => ({
        size: Number(config.size),
        price: Number(config.price),
        isActive: true,
        id: config.id || `ram-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
      }));
      
      console.log('Sending RAM configs to API:', formattedRamConfigs);
      
      // Format Storage configs
      const formattedStorageConfigs = storageConfigs.map(config => ({
        size: Number(config.size),
        type: config.type || 'SSD',
        price: Number(config.price),
        isActive: true,
        id: config.id || `storage-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
      }));
      
      console.log('Sending Storage configs to API:', formattedStorageConfigs);
      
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
      
      // Call the API to update the bare metal server
      const response = await fetch('/api/pricing/bare-metal-server', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: currentEditItem.id,
          name: newServer.name,
          description: newServer.description,
          cpuModel: newServer.cpuModel,
          cpu: newServer.cpu,
          ram: newServer.ram,
          ramType: newServer.ramType,
          storage: newServer.storage,
          bandwidth: newServer.bandwidth,
          bandwidthDescription: newServer.bandwidthDescription,
          port: newServer.port,
          price: newServer.price,
          selectedGpu: newServer.gpu === '' ? null : newServer.gpu,
          isActive: newServer.isActive,
          gpuConfigs: formattedGpuConfigs,
          ramConfigs: formattedRamConfigs,
          storageConfigs: formattedStorageConfigs,
          baseRam: newServer.ram,
          baseStorage: newServer.storage,
          ...locationData
        }),
        credentials: 'include'
      });
      
      if (!response.ok) {
        // Handle API error
        let errorMessage = "Failed to update bare metal server";
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {}
        
        throw new Error(errorMessage);
      }
      
      let updatedServer;
      try {
        updatedServer = await response.json();
      } catch (e) {
        // If parsing fails, create a mock response
        updatedServer = {
          ...currentEditItem,
          ...newServer,
          updatedAt: new Date()
        };
      }
      
      // Update the local state
      setServers(servers.map(server => 
        server.id === currentEditItem.id ? updatedServer : server
      ));
      
      // Reset form and close dialog
      resetForm();
      setIsEditMode(false);
      setCurrentEditItem(null);
      setIsDialogOpen(false);
      
      toast({
        title: "Bare metal server updated",
        description: "The bare metal server has been updated successfully.",
      });
    } catch (error) {
      console.error('Error updating bare metal server:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update bare metal server",
        variant: "destructive"
      });
    }
  };
  
  const toggleActive = async (id: string, currentStatus: boolean) => {
    try {
      // Call the API to update the bare metal server
      const response = await fetch('/api/pricing/bare-metal-server', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id,
          isActive: !currentStatus
        }),
        credentials: 'include'
      });
      
      if (!response.ok) {
        // Handle API error
        let errorMessage = "Failed to update status";
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {}
        
        throw new Error(errorMessage);
      }
      
      let updatedServer;
      try {
        updatedServer = await response.json();
      } catch (e) {
        // If parsing fails, create a mock response
        const server = servers.find(s => s.id === id);
        updatedServer = {
          ...server,
          isActive: !currentStatus,
          updatedAt: new Date()
        };
      }
      
      // Update the local state
      setServers(servers.map(server => 
        server.id === id ? updatedServer : server
      ));
      
      toast({
        title: "Status changed",
        description: `Bare metal server is now ${updatedServer.isActive ? 'active' : 'inactive'}.`,
      });
    } catch (error) {
      console.error('Error toggling bare metal server status:', error);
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
      // Call the API to delete the bare metal server
      const response = await fetch(`/api/pricing/bare-metal-server?id=${itemToDelete}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      
      if (!response.ok) {
        // Handle API error
        let errorMessage = "Failed to delete bare metal server";
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {}
        
        throw new Error(errorMessage);
      }
      
      // Update the local state
      setServers(servers.filter(server => server.id !== itemToDelete));
      
      // Close dialog and reset state
      setIsDeleteDialogOpen(false);
      setItemToDelete(null);
      
      toast({
        title: "Bare metal server deleted",
        description: "The bare metal server has been removed successfully.",
      });
    } catch (error) {
      console.error('Error deleting bare metal server:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete bare metal server",
        variant: "destructive"
      });
    }
  };

  // Helper to render supported GPU options
  const renderGPUOptions = (supportedGPUs: string[]) => {
    if (!supportedGPUs || supportedGPUs.length === 0) return 'None';
    
    if (typeof supportedGPUs === 'string') {
      const gpu = gpuOptions.find(g => g.id === supportedGPUs);
      return gpu ? gpu.name : 'None';
    }
    
    return supportedGPUs
      .filter(gpu => gpu !== 'none')
      .map(gpuId => {
        const gpu = gpuOptions.find(g => g.id === gpuId);
        return gpu ? gpu.name : gpuId;
      })
      .join(', ') || 'None';
  };
  
  // Helper to render supported RAM options
  const renderRAMOptions = (supportedRAM: number[] | number) => {
    if (!supportedRAM) return '';
    
    if (typeof supportedRAM === 'number') {
      return `${supportedRAM} GB`;
    }
    
    if (!Array.isArray(supportedRAM) || supportedRAM.length === 0) return '';
    
    return supportedRAM
      .map(size => `${size} GB`)
      .join(', ');
  };
  
  // Add a GPU configuration to the list
  const addGpuConfig = () => {
    if (!newGpuName.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a GPU name",
        variant: "destructive"
      });
      return;
    }
    
    // Add the new GPU configuration to the list with a unique ID
    setGpuConfigs([...gpuConfigs, {
      id: `gpu-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      name: newGpuName.trim(),
      price: newGpuPrice,
      isActive: true
    }]);
    
    // Reset the input fields
    setNewGpuName('');
    setNewGpuPrice(0);
  };
  
  // Remove a GPU configuration from the list
  const removeGpuConfig = (index: number) => {
    setGpuConfigs(gpuConfigs.filter((_, i) => i !== index));
  };
  
  // Add RAM configuration to the list
  const addRamConfig = () => {
    if (newRamSize <= 0) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid RAM size",
        variant: "destructive"
      });
      return;
    }
    
    const newRamConfig = {
      id: `ram-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      size: newRamSize,
      price: newRamPrice,
      isActive: true
    };
    
    console.log('Adding new RAM config:', newRamConfig);
    console.log('Current RAM configs before adding:', ramConfigs);
    
    // Add the new RAM configuration to the list with a unique ID
    setRamConfigs([...ramConfigs, newRamConfig]);
    
    // Reset the input fields
    setNewRamSize(0);
    setNewRamPrice(0);
  };
  
  // Remove a RAM configuration from the list
  const removeRamConfig = (index: number) => {
    setRamConfigs(ramConfigs.filter((_, i) => i !== index));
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
    
    const newStorageConfig = {
      id: `storage-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      size: newStorageSize,
      type: newStorageType,
      price: newStoragePrice,
      isActive: true
    };
    
    console.log('Adding new Storage config:', newStorageConfig);
    console.log('Current Storage configs before adding:', storageConfigs);
    
    // Add the new Storage configuration to the list with a unique ID
    setStorageConfigs([...storageConfigs, newStorageConfig]);
    
    // Reset the input fields
    setNewStorageSize(0);
    setNewStorageType('SSD');
    setNewStoragePrice(0);
  };
  
  // Remove a Storage configuration from the list
  const removeStorageConfig = (index: number) => {
    setStorageConfigs(storageConfigs.filter((_, i) => i !== index));
  };
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Bare Metal Servers</h2>
        <Button onClick={() => {
          setIsEditMode(false);
          setCurrentEditItem(null);
          resetForm();
          setIsDialogOpen(true);
        }}>
          <Plus className="h-4 w-4 mr-2" />
          Add Bare Metal Server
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
                  <div>
                    <CardTitle>{server.name}</CardTitle>
                    <CardDescription>{server.description}</CardDescription>
                  </div>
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
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center">
                      <Cpu className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>{server.cpu} Cores</span>
                    </div>
                    <div className="flex items-center">
                      <MemoryStick className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>{server.ram} GB RAM</span>
                    </div>
                    <div className="flex items-center">
                      <HardDrive className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>{server.storage} GB Storage</span>
                    </div>
                    <div className="flex items-center">
                      <Wifi className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>
                        {server.bandwidth} TB Bandwidth
                        {server.bandwidthDescription && (
                          <span className="ml-1 text-xs text-blue-600">
                            ({server.bandwidthDescription})
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">CPU:</span>
                      <span className="font-medium">{server.cpuModel || `${server.cpu} Cores`}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">GPU:</span>
                      <span className="font-medium">{server.selectedGpu || 'None'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">RAM:</span>
                      <span className="font-medium">{server.ram} GB</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Network:</span>
                      <span className="font-medium">{server.port}</span>
                    </div>
                    
                    {/* Display locations */}
                    {server.selectedLocations && server.selectedLocations.length > 0 && (
                      <div className="flex items-start">
                        <MapPin className="h-4 w-4 mr-2 text-muted-foreground mt-0.5" />
                        <div className="flex flex-col">
                          <span className="text-muted-foreground mr-2">Locations:</span>
                          {server.selectedLocations.map((location: any, index: number) => (
                            <div key={index} className="flex items-center">
                              <span>{location.name || 'Unknown Location'}</span>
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
                  
                  <div className="flex justify-between items-center pt-2">
                    <Badge variant="secondary" className="capitalize">Bare Metal</Badge>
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
              No bare metal servers found. Click "Add Bare Metal Server" to create one.
            </div>
          )}
        </div>
      )}
      
      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-screen overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditMode ? "Edit Bare Metal Server" : "Add Bare Metal Server"}</DialogTitle>
            <DialogDescription>
              {isEditMode 
                ? "Update the bare metal server details below." 
                : "Create a new bare metal server configuration with the details below."}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-5 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., AMD Ryzen 12"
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
                  placeholder="e.g., 99.99"
                  value={newServer.price}
                  onChange={(e) => setNewServer({ ...newServer, price: Number(e.target.value) })}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="cpuModel">CPU Model</Label>
              <Input
                id="cpuModel"
                placeholder="e.g., AMD Ryzen 9 7900"
                value={newServer.cpuModel}
                onChange={(e) => setNewServer({ ...newServer, cpuModel: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Brief description of the server"
                value={newServer.description}
                onChange={(e) => setNewServer({ ...newServer, description: e.target.value })}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ram">Base RAM (GB)</Label>
                <Input
                  id="ram"
                  type="number"
                  min="1"
                  placeholder="e.g., 32"
                  value={newServer.ram}
                  onChange={(e) => setNewServer({ ...newServer, ram: Number(e.target.value) })}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="ramType">RAM Type</Label>
                <Input
                  id="ramType"
                  placeholder="e.g., DDR4"
                  value={newServer.ramType}
                  onChange={(e) => setNewServer({ ...newServer, ramType: e.target.value })}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="storage">Storage (GB)</Label>
                <Input
                  id="storage"
                  type="number"
                  min="1"
                  placeholder="e.g., 500"
                  value={newServer.storage}
                  onChange={(e) => setNewServer({ ...newServer, storage: Number(e.target.value) })}
                />
              </div>
              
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
              <Label htmlFor="bandwidth">Bandwidth (TB)</Label>
              <Input
                id="bandwidth"
                type="text"
                placeholder="e.g., 32 or Unlimited"
                value={newServer.bandwidth}
                onChange={(e) => setNewServer({ ...newServer, bandwidth: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="bandwidthDescription">Bandwidth Description</Label>
              <Input
                id="bandwidthDescription"
                type="text"
                placeholder="e.g., Unlimited Available"
                value={newServer.bandwidthDescription}
                onChange={(e) => setNewServer({ ...newServer, bandwidthDescription: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label>GPU Configuration</Label>
              <div className="border rounded-md p-3 space-y-4">
                <div className="grid grid-cols-4 gap-4">
                  <div className="col-span-3 space-y-2">
                    <Label htmlFor="gpuName">GPU Name</Label>
                    <Input
                      id="gpuName"
                      placeholder="e.g., NVIDIA RTX 4060"
                      value={newGpuName}
                      onChange={(e) => setNewGpuName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gpuPrice">Price ($/mo)</Label>
                    <Input
                      id="gpuPrice"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="e.g., 24.99"
                      value={newGpuPrice}
                      onChange={(e) => setNewGpuPrice(parseFloat(e.target.value) || 0)}
                    />
                  </div>
                </div>
                
                <Button
                  type="button"
                  onClick={addGpuConfig}
                  size="sm"
                  className="mt-2"
                >
                  <Plus className="h-4 w-4 mr-1" /> Add GPU Option
                </Button>
                
                {gpuConfigs.length > 0 && (
                  <div className="mt-4">
                    <Label>Added GPU Options</Label>
                    <div className="mt-2 space-y-2">
                      {gpuConfigs.map((config, index) => (
                        <div key={index} className="flex items-center justify-between bg-slate-100 dark:bg-slate-800 p-2 rounded-md">
                          <div className="flex items-center">
                            <span className="font-medium">{config.name}</span>
                            <span className="ml-2 text-sm text-slate-500">${config.price.toFixed(2)}/mo</span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeGpuConfig(index)}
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
                  These GPU configurations will appear as dropdown options in the frontend.
                </p>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>RAM Configuration</Label>
              <div className="border rounded-md p-3 space-y-4">
                <div className="grid grid-cols-4 gap-4">
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor="ramSize">RAM Size (GB)</Label>
                    <Input
                      id="ramSize"
                      type="number"
                      min="1"
                      placeholder="e.g., 64"
                      value={newRamSize || ''}
                      onChange={(e) => setNewRamSize(parseInt(e.target.value) || 0)}
                    />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor="ramPrice">Price ($/mo)</Label>
                    <Input
                      id="ramPrice"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="e.g., 15.00"
                      value={newRamPrice || ''}
                      onChange={(e) => setNewRamPrice(parseFloat(e.target.value) || 0)}
                    />
                  </div>
                </div>
                
                <Button
                  type="button"
                  onClick={addRamConfig}
                  size="sm"
                  className="mt-2"
                >
                  <Plus className="h-4 w-4 mr-1" /> Add RAM Option
                </Button>
                
                {ramConfigs.length > 0 && (
                  <div className="mt-4">
                    <Label>Added RAM Options</Label>
                    <div className="mt-2 space-y-2">
                      {ramConfigs.map((config, index) => (
                        <div key={index} className="flex items-center justify-between bg-slate-100 dark:bg-slate-800 p-2 rounded-md">
                          <div className="flex items-center">
                            <span className="font-medium">{config.size} GB</span>
                            <span className="ml-2 text-sm text-slate-500">${config.price.toFixed(2)}/mo</span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeRamConfig(index)}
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
                  These RAM configurations will appear as dropdown options in the frontend.
                </p>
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
              {isEditMode ? "Save Changes" : "Add Bare Metal Server"}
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
              Are you sure you want to delete this bare metal server? This action cannot be undone.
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

export default BareMetalServersManager; 