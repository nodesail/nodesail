"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, Plus, Trash, Edit, HardDrive, Wifi, Database, Server, Cpu, CircleEllipsis as Memory, X, MapPin } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogCancel, AlertDialogAction } from '@/components/ui/alert-dialog';



// Sample RAID configurations
const raidConfigurations = [
  { id: 'raid0', name: 'RAID 0', description: 'Striping - Maximum performance but no redundancy' },
  { id: 'raid1', name: 'RAID 1', description: 'Mirroring - Full redundancy but uses 50% of capacity' },
  { id: 'raid5', name: 'RAID 5', description: 'Striping with parity - Good balance of performance and redundancy' },
  { id: 'raid6', name: 'RAID 6', description: 'Striping with double parity - Higher redundancy than RAID 5' },
  { id: 'raid10', name: 'RAID 10', description: 'Mirror + Stripe - Excellent performance and redundancy' },
];

const StorageServersManager = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [servers, setServers] = useState<any[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEditItem, setCurrentEditItem] = useState<any>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [serverLocations, setServerLocations] = useState<any[]>([]);
  
  // New server state
  const [newServer, setNewServer] = useState({
    name: '',
    storageType: '',
    cpu: 4,
    ram: 16,
    storage: 500,
    capacityType: 'GB',
    bandwidth: '20',
    port: '1 Gbps',
    price: 119.99,
    dataTransferNote: 'Unlimited Available',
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
      const response = await fetch('/api/pricing/storage-server');
      
      if (response.ok) {
        const data = await response.json();
        console.log('Storage servers from API:', data);
        
        // Process the data to ensure all required fields are present
        const processedData = data.map((server: any) => {
          // Normalize fields - handle both old and new schema formats
          const normalizedServer = {
            ...server,
            // If using the old schema with storageSize, convert it to storage
            storage: server.storage || server.storageSize || 500,
            // Ensure CPU and RAM are set
            cpu: server.cpu || 4,
            ram: server.ram || 16,
            // Ensure port is set
            port: server.port || '1 Gbps',
            // Ensure dataTransferNote is set
            dataTransferNote: server.dataTransferNote || 'Unlimited Available'
          };
          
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
        
        setServers(processedData);
      } else {
        console.log('Failed to fetch storage servers, using sample data');
        // Use sample data if API fails
        setServers([
          { 
            id: 'storage-1', 
            name: 'Enterprise SSD', 
            description: 'High-performance storage array with SSD drives', 
            storageType: 'ssd',
            cpu: 4,
            ram: 16,
            storage: 500,
            bandwidth: '20',
            port: '1 Gbps',
            price: 119.99,
            dataTransferNote: 'Unlimited Available',
            selectedLocations: [],
            isActive: true
          },
          { 
            id: 'storage-2', 
            name: 'NVMe Ultra', 
            description: 'Ultra-fast SSD storage for critical applications', 
            storageType: 'nvme',
            cpu: 8,
            ram: 32,
            storage: 1000,
            bandwidth: '20',
            port: '10 Gbps',
            price: 189.99,
            dataTransferNote: 'Unlimited Available',
            selectedLocations: [],
            isActive: true
          },
          { 
            id: 'storage-3', 
            name: 'Archive Storage', 
            description: 'Cost-effective HDD storage for archives and backups', 
            storageType: 'hdd',
            cpu: 2,
            ram: 8,
            storage: 2000,
            bandwidth: '10',
            port: '1 Gbps',
            price: 89.99,
            dataTransferNote: 'Unlimited Available',
            selectedLocations: [],
            isActive: true
          },
        ]);
      }
    } catch (error) {
      console.error('Error fetching storage servers:', error);
      toast({
        title: "Error",
        description: "Failed to load storage servers. Please try again.",
        variant: "destructive"
      });
      
      // Fallback sample data
      setServers([
        { 
          id: 'storage-1', 
          name: 'Enterprise SSD', 
          description: 'High-performance storage array with SSD drives', 
          storageType: 'ssd',
          cpu: 4,
          ram: 16,
          storage: 500,
          bandwidth: '20',
          port: '1 Gbps',
          price: 119.99,
          dataTransferNote: 'Unlimited Available',
          selectedLocations: [],
          isActive: true
        },
        { 
          id: 'storage-2', 
          name: 'NVMe Ultra', 
          description: 'Ultra-fast SSD storage for critical applications', 
          storageType: 'nvme',
          cpu: 8,
          ram: 32,
          storage: 1000,
          bandwidth: '20',
          port: '10 Gbps',
          price: 189.99,
          dataTransferNote: 'Unlimited Available',
          selectedLocations: [],
          isActive: true
        },
        { 
          id: 'storage-3', 
          name: 'Archive Storage', 
          description: 'Cost-effective HDD storage for archives and backups', 
          storageType: 'hdd',
          cpu: 2,
          ram: 8,
          storage: 2000,
          bandwidth: '10',
          port: '1 Gbps',
          price: 89.99,
          dataTransferNote: 'Unlimited Available',
          selectedLocations: [],
          isActive: true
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
      if (!newServer.name || !newServer.storageType || !newServer.storage || !newServer.price) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields.",
          variant: "destructive"
        });
        return;
      }
      
      // Ensure numeric fields are properly formatted for API
      const formattedServer = {
        ...newServer,
        cpu: Number(newServer.cpu),
        ram: Number(newServer.ram),
        storage: Number(newServer.storage),
        capacityType: newServer.capacityType,
        bandwidth: String(newServer.bandwidth || 20),  // bandwidth is stored as String in database
        price: Number(newServer.price)
      };
      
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
      
      console.log('Submitting new storage server data:', { ...formattedServer, ...locationData });
      
      // Call the API to create a new storage server
      const response = await fetch('/api/pricing/storage-server', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formattedServer,
          ...locationData
        }),
        credentials: 'include'
      });
      
      // Get response text first for debugging
      const responseText = await response.text();
      console.log('Server response text:', responseText);
      
      // Try to parse the response as JSON
      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch (parseError) {
        console.error('Failed to parse response as JSON:', parseError);
        responseData = { error: 'Invalid JSON response from server', details: responseText };
      }
      
      if (!response.ok) {
        // Handle API error
        let errorMessage = responseData.error 
          ? `${responseData.error}: ${responseData.details || 'No details provided'}`
          : "Failed to create storage server";
        
        throw new Error(errorMessage);
      }
      
      // Add the new server to the local state
      setServers([...servers, {
        ...responseData,
        selectedLocations: newServer.selectedLocations
      }]);
      
      // Reset the form
      resetForm();
      
      // Close the dialog
      setIsDialogOpen(false);
      
      toast({
        title: "Success",
        description: "Storage server created successfully.",
      });
    } catch (error) {
      console.error('Error creating storage server:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An unknown error occurred",
        variant: "destructive"
      });
    }
  };
  
  const resetForm = () => {
    setNewServer({
      name: '',
      storageType: '',
      cpu: 4,
      ram: 16,
      storage: 500,
      capacityType: 'GB',
      bandwidth: '20',
      port: '1 Gbps',
      price: 119.99,
      dataTransferNote: 'Unlimited Available',
      isActive: true,
      selectedLocations: []
    });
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
    
    console.log('Editing storage server:', server);
    setCurrentEditItem(server);
    setNewServer({
      name: server.name || '',
      storageType: server.storageType || '',
      cpu: server.cpu || 4,
      ram: server.ram || 16,
      storage: server.storage || 500,
      capacityType: server.capacityType || 'GB',
      bandwidth: server.bandwidth || 20,
      port: server.port || '1 Gbps',
      price: server.price || 119.99,
      dataTransferNote: server.dataTransferNote || 'Unlimited Available',
      isActive: server.isActive !== undefined ? server.isActive : true,
      selectedLocations: selectedLocations
    });
    setIsEditMode(true);
    setIsDialogOpen(true);
  };
  
  const handleEditSubmit = async () => {
    try {
      // Validate required fields
      if (!newServer.name || !newServer.storageType || !newServer.storage || !newServer.price) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields.",
          variant: "destructive"
        });
        return;
      }
      
      // Ensure numeric fields are properly formatted for API
      const formattedServer = {
        ...newServer,
        cpu: Number(newServer.cpu),
        ram: Number(newServer.ram),
        storage: Number(newServer.storage),
        capacityType: newServer.capacityType,
        bandwidth: String(newServer.bandwidth || 20),  // bandwidth is stored as String in database
        price: Number(newServer.price)
      };
      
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
      
      const requestData = {
        id: currentEditItem.id,
        ...formattedServer,
        ...locationData
      };
      
      console.log('=== STORAGE SERVER UPDATE REQUEST ===');
      console.log('Request data:', JSON.stringify(requestData, null, 2));
      console.log('Formatted server:', formattedServer);
      console.log('Location data:', locationData);
      
      // Call the API to update the storage server
      const response = await fetch('/api/pricing/storage-server', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
        credentials: 'include'
      });
      
      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);
      
      // Get response text first for debugging
      const responseText = await response.text();
      console.log('Server response text:', responseText);
      
      // Try to parse the response as JSON
      let responseData;
      try {
        responseData = JSON.parse(responseText);
        console.log('Parsed response data:', responseData);
      } catch (parseError) {
        console.error('Failed to parse response as JSON:', parseError);
        responseData = { error: 'Invalid JSON response from server', details: responseText };
      }
      
      if (!response.ok) {
        // Handle API error - show full error details
        console.error('=== API ERROR ===');
        console.error('Status:', response.status);
        console.error('Response data:', responseData);
        
        let errorMessage = 'Failed to update storage server';
        
        if (responseData.error) {
          errorMessage = responseData.error;
          if (responseData.details) {
            errorMessage += `\n\nDetails: ${responseData.details}`;
          }
        }
        
        // Show the full error in toast
        toast({
          title: "Update Failed",
          description: errorMessage,
          variant: "destructive"
        });
        
        throw new Error(errorMessage);
      }
      
      // Update the server in the local state
      const updatedServerList = servers.map(server => 
        server.id === currentEditItem.id ? {
          ...responseData,
          selectedLocations: newServer.selectedLocations
        } : server
      );
      
      setServers(updatedServerList);
      
      // Reset the form and close the dialog
      resetForm();
      setIsEditMode(false);
      setCurrentEditItem(null);
      setIsDialogOpen(false);
      
      toast({
        title: "Success",
        description: "Storage server updated successfully.",
      });
    } catch (error) {
      console.error('Error updating storage server:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An unknown error occurred",
        variant: "destructive"
      });
    }
  };
  
  const toggleActive = async (id: string, currentStatus: boolean) => {
    try {
      // Check if this is a sample server
      const isSampleServer = id.startsWith('storage-');
      
      if (isSampleServer) {
        // For sample data, just update the local state without API call
        console.log('Sample server detected, updating local state only');
        
        const updatedServer = {
          ...servers.find(s => s.id === id)!,
          isActive: !currentStatus,
          updatedAt: new Date()
        };
        
        // Update the local state
        setServers(servers.map(server => 
          server.id === id ? updatedServer : server
        ));
        
        toast({
          title: "Status changed",
          description: `Storage server is now ${!currentStatus ? 'active' : 'inactive'}.`,
        });
        
        return;
      }
      
      // Call the API to update the storage server
      const response = await fetch('/api/pricing/storage-server', {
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
        description: `Storage server is now ${updatedServer.isActive ? 'active' : 'inactive'}.`,
      });
    } catch (error) {
      console.error('Error toggling storage server status:', error);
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
      // Check if this is a sample server
      const isSampleServer = itemToDelete.startsWith('storage-');
      
      if (isSampleServer) {
        // For sample data, just update the local state without API call
        console.log('Sample server detected, updating local state only');
        
        // Update the local state
        setServers(servers.filter(server => server.id !== itemToDelete));
        
        // Close dialog and reset state
        setIsDeleteDialogOpen(false);
        setItemToDelete(null);
        
        toast({
          title: "Storage server deleted",
          description: "The sample storage server has been removed from the interface.",
        });
        
        return;
      }
      
      console.log(`Attempting to delete storage server with ID: ${itemToDelete}`);
      
      // Call the API to delete the storage server
      const response = await fetch(`/api/pricing/storage-server?id=${itemToDelete}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      
      const responseText = await response.text();
      console.log('Delete server response:', responseText);
      
      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch (parseError) {
        console.error('Failed to parse response as JSON:', parseError);
        responseData = { message: responseText };
      }
      
      if (!response.ok) {
        // Handle API error
        const errorMessage = responseData.error || "Failed to delete storage server";
        throw new Error(errorMessage);
      }
      
      // Update the local state regardless - we want the item removed from UI
      setServers(servers.filter(server => server.id !== itemToDelete));
      
      // Close dialog and reset state
      setIsDeleteDialogOpen(false);
      setItemToDelete(null);
      
      toast({
        title: "Storage server deleted",
        description: responseData.message || "The storage server has been removed successfully.",
      });
    } catch (error) {
      console.error('Error deleting storage server:', error);
      
      // Even if there was an error, remove the item from the UI
      // This handles cases where the item might be a local/sample item that doesn't exist in the DB
      setServers(servers.filter(server => server.id !== itemToDelete));
      setIsDeleteDialogOpen(false);
      setItemToDelete(null);
      
      toast({
        title: "Warning",
        description: error instanceof Error 
          ? `Item removed from view but may still exist in database: ${error.message}` 
          : "Item removed from view but may still exist in database",
        variant: "destructive"
      });
    }
  };
  

  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Storage Servers</h2>
        <Button onClick={() => {
          setIsEditMode(false);
          setCurrentEditItem(null);
          resetForm();
          setIsDialogOpen(true);
        }}>
          <Plus className="h-4 w-4 mr-2" />
          Add Storage Server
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
                    <div className="flex items-center space-x-2">
                      <CardTitle>{server.name}</CardTitle>
                      {server.storageType && <Badge variant="outline">{server.storageType}</Badge>}
                    </div>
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
                      <span>{server.cpu} CPU Cores</span>
                    </div>
                    <div className="flex items-center">
                      <HardDrive className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>{server.storage} {server.capacityType || 'GB'} Storage</span>
                    </div>
                    <div className="flex items-center">
                      <Memory className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>{server.ram} GB RAM</span>
                    </div>
                    <div className="flex items-center">
                      <Wifi className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>{server.bandwidth} TB/mo</span>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    {server.storageType && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Storage Type:</span>
                        <span className="font-medium">{server.storageType}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Network Port:</span>
                      <span className="font-medium">{server.port || '1 Gbps'}</span>
                    </div>
                    {server.dataTransferNote && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Bandwidth:</span>
                        <span className="font-medium">{server.dataTransferNote}</span>
                      </div>
                    )}
                    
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
                  
                  <div className="flex flex-col border-t border-border pt-3 mt-2 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Price:</span>
                      <span className="text-lg font-bold">${server.price ? server.price.toFixed(2) : '0.00'}/mo</span>
                    </div>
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
              No storage servers found. Click "Add Storage Server" to create one.
            </div>
          )}
        </div>
      )}
      
      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-screen overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditMode ? "Edit Storage Server" : "Add Storage Server"}</DialogTitle>
            <DialogDescription>
              {isEditMode 
                ? "Update the storage server details below." 
                : "Create a new storage server configuration with the details below."}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-5 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Enterprise Storage"
                  value={newServer.name}
                  onChange={(e) => setNewServer({ ...newServer, name: e.target.value })}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="storageType">Storage Type</Label>
                <Input
                  id="storageType"
                  placeholder="e.g., SSD, NVMe, HDD"
                  value={newServer.storageType}
                  onChange={(e) => setNewServer({ ...newServer, storageType: e.target.value })}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cpu">CPU Cores</Label>
                <Input
                  id="cpu"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="e.g., 4"
                  value={newServer.cpu}
                  onChange={(e) => setNewServer({ ...newServer, cpu: Number(e.target.value) })}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="ram">RAM (GB)</Label>
                <Input
                  id="ram"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="e.g., 16"
                  value={newServer.ram}
                  onChange={(e) => setNewServer({ ...newServer, ram: Number(e.target.value) })}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2 col-span-2">
                <Label htmlFor="storage">Storage Capacity</Label>
                <Input
                  id="storage"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="e.g., 500"
                  value={newServer.storage}
                  onChange={(e) => setNewServer({ ...newServer, storage: Number(e.target.value) })}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="capacityType">Capacity Unit</Label>
                <Select 
                  value={newServer.capacityType} 
                  onValueChange={(value) => setNewServer({ ...newServer, capacityType: value })}
                >
                  <SelectTrigger id="capacityType">
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GB">GB</SelectItem>
                    <SelectItem value="TB">TB</SelectItem>
                  </SelectContent>
                </Select>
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
              
              <div className="space-y-2">
                <Label htmlFor="price">Price ($/month)</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g., 119.99"
                  value={newServer.price}
                  onChange={(e) => setNewServer({ ...newServer, price: Number(e.target.value) })}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="bandwidth">Bandwidth</Label>
                <Input
                  id="bandwidth"
                  type="text"
                  placeholder="e.g., 20 TB or Unlimited"
                  value={newServer.bandwidth}
                  onChange={(e) => setNewServer({ ...newServer, bandwidth: e.target.value })}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="dataTransferNote">Bandwidth Description</Label>
                <Input
                  id="dataTransferNote"
                  placeholder="e.g., Unlimited Available"
                  value={newServer.dataTransferNote}
                  onChange={(e) => setNewServer({ ...newServer, dataTransferNote: e.target.value })}
                />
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
              {isEditMode ? 'Update Server' : 'Create Server'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the storage server configuration. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default StorageServersManager; 