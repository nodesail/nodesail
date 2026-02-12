"use client"

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, Trash2, HardDrive, Network, Upload, Settings2, X, Server, Loader2 } from 'lucide-react';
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

// Define types for additional configuration options
type AdditionalStorageOption = {
  id: string;
  size: number;
  type: 'SSD' | 'NVMe';
  price: number;
  serverType?: string;
  isActive?: boolean;
};

type AdditionalIPv4Option = {
  id: string;
  quantity: number;
  price: number;
  serverType?: string;
  isActive?: boolean;
};

type AdditionalBandwidthOption = {
  id: string;
  amount: number; // in TB
  price: number;
  serverType?: string;
  isActive?: boolean;
};

type BackupSpaceOption = {
  id: string;
  size: number; // in GB
  price: number;
  serverType?: string;
  isActive?: boolean;
};

type KVMOption = {
  id: string;
  name: string;
  description?: string;
  price: number;
  serverType?: string;
  isActive?: boolean;
};

type OptionType = 'storage' | 'ipv4' | 'bandwidth' | 'backup' | 'kvm';
type ServerType = 'virtual' | 'dedicated' | 'bare-metal' | 'storage';

export default function AdditionalConfigManager() {
  const { toast } = useToast();
  // Active server type
  const [activeServerType, setActiveServerType] = useState<ServerType>('virtual');
  
  // Add isFetching state
  const [isFetching, setIsFetching] = useState(false);
  
  // Loading and error states
  const [isLoading, setIsLoading] = useState({
    storage: false,
    ipv4: false,
    bandwidth: false,
    backup: false,
    kvm: false
  });
  const [error, setError] = useState<{
    storage: string | null;
    ipv4: string | null;
    bandwidth: string | null;
    backup: string | null;
    kvm: string | null;
  }>({
    storage: null,
    ipv4: null,
    bandwidth: null,
    backup: null,
    kvm: null
  });
  
  // State for toggling sections per server type - all options are always enabled now
  const storageEnabled = {
    virtual: true,
    dedicated: true,
    'bare-metal': true,
    storage: true
  };
  
  const ipv4Enabled = {
    virtual: true,
    dedicated: true,
    'bare-metal': true,
    storage: true
  };
  
  const bandwidthEnabled = {
    virtual: true,
    dedicated: true,
    'bare-metal': true,
    storage: true
  };
  
  const backupEnabled = {
    virtual: true,
    dedicated: true,
    'bare-metal': true,
    storage: true
  };
  
  const kvmEnabled = {
    virtual: true,
    dedicated: true,
    'bare-metal': true,
    storage: true
  };
  
  // Additional configuration data per server type
  const [additionalStorageOptions, setAdditionalStorageOptions] = useState<Record<ServerType, AdditionalStorageOption[]>>({
    virtual: [],
    dedicated: [],
    'bare-metal': [],
    storage: []
  });

  const [additionalIPv4Options, setAdditionalIPv4Options] = useState<Record<ServerType, AdditionalIPv4Option[]>>({
    virtual: [],
    dedicated: [],
    'bare-metal': [],
    storage: []
  });

  const [additionalBandwidthOptions, setAdditionalBandwidthOptions] = useState<Record<ServerType, AdditionalBandwidthOption[]>>({
    virtual: [],
    dedicated: [],
    'bare-metal': [],
    storage: []
  });

  const [backupSpaceOptions, setBackupSpaceOptions] = useState<Record<ServerType, BackupSpaceOption[]>>({
    virtual: [],
    dedicated: [],
    'bare-metal': [],
    storage: []
  });

  const [kvmOptions, setKvmOptions] = useState<Record<ServerType, KVMOption[]>>({
    virtual: [],
    dedicated: [],
    'bare-metal': [],
    storage: []
  });

  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<'add' | 'edit'>('add');
  const [dialogType, setDialogType] = useState<OptionType>('storage');
  const [currentItemId, setCurrentItemId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Form state
  const [formState, setFormState] = useState({
    // Storage
    storageSize: '100',
    storageType: 'SSD',
    storagePrice: '3.99',
    // IPv4
    ipv4Quantity: '1',
    ipv4Price: '2.50',
    // Bandwidth
    bandwidthAmount: '5',
    bandwidthPrice: '5.00',
    // Backup Space
    backupSize: '100',
    backupPrice: '3.99',
    // KVM
    kvmName: 'Standard KVM',
    kvmDescription: 'Basic remote access',
    kvmPrice: '4.99'
  });

  // Fetch data on component mount and when server type changes
  useEffect(() => {
    fetchAdditionalOptions();
  }, [activeServerType]);
  
  // Function to fetch all additional options for the current server type
  const fetchAdditionalOptions = async () => {
    setIsFetching(true);
    
    await Promise.all([
      fetchStorageOptions(),
      fetchIPv4Options(),
      fetchBandwidthOptions(),
      fetchBackupSpaceOptions(),
      fetchKvmOptions()
    ]);
    
    setIsFetching(false);
  };
  
  // Function to fetch storage options
  const fetchStorageOptions = async () => {
    setIsLoading(prev => ({ ...prev, storage: true }));
    setError(prev => ({ ...prev, storage: null }));
    
    try {
      const response = await axios.get<AdditionalStorageOption[]>(`/api/pricing/additional-storage?serverType=${activeServerType}`);
      setAdditionalStorageOptions(prev => ({ 
        ...prev,
        [activeServerType]: response.data 
      }));
    } catch (err) {
      console.error('Error fetching storage options:', err);
      let errorMessage = 'Failed to load storage options';
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      setError(prev => ({ ...prev, storage: errorMessage }));
      toast({
        title: "Error",
        description: `Failed to load storage options: ${errorMessage}`,
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, storage: false }));
    }
  };
  
  // Function to fetch IPv4 options
  const fetchIPv4Options = async () => {
    setIsLoading(prev => ({ ...prev, ipv4: true }));
    setError(prev => ({ ...prev, ipv4: null }));
    
    try {
      const response = await axios.get<AdditionalIPv4Option[]>(`/api/pricing/additional-ipv4?serverType=${activeServerType}`);
      setAdditionalIPv4Options(prev => ({ 
        ...prev,
        [activeServerType]: response.data 
      }));
    } catch (err) {
      console.error('Error fetching IPv4 options:', err);
      let errorMessage = 'Failed to load IPv4 options';
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      setError(prev => ({ ...prev, ipv4: errorMessage }));
      toast({
        title: "Error",
        description: `Failed to load IPv4 options: ${errorMessage}`,
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, ipv4: false }));
    }
  };
  
  // Function to fetch bandwidth options
  const fetchBandwidthOptions = async () => {
    setIsLoading(prev => ({ ...prev, bandwidth: true }));
    setError(prev => ({ ...prev, bandwidth: null }));
    
    try {
      const response = await axios.get<AdditionalBandwidthOption[]>(`/api/pricing/additional-bandwidth?serverType=${activeServerType}`);
      setAdditionalBandwidthOptions(prev => ({ 
        ...prev,
        [activeServerType]: response.data 
      }));
    } catch (err) {
      console.error('Error fetching bandwidth options:', err);
      let errorMessage = 'Failed to load bandwidth options';
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      setError(prev => ({ ...prev, bandwidth: errorMessage }));
      toast({
        title: "Error",
        description: `Failed to load bandwidth options: ${errorMessage}`,
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, bandwidth: false }));
    }
  };
  
  // Function to fetch backup space options
  const fetchBackupSpaceOptions = async () => {
    setIsLoading(prev => ({ ...prev, backup: true }));
    setError(prev => ({ ...prev, backup: null }));
    
    try {
      const response = await axios.get<BackupSpaceOption[]>(`/api/pricing/backup-space?serverType=${activeServerType}`);
      setBackupSpaceOptions(prev => ({ 
        ...prev,
        [activeServerType]: response.data 
      }));
    } catch (err) {
      console.error('Error fetching backup space options:', err);
      let errorMessage = 'Failed to load backup space options';
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      setError(prev => ({ ...prev, backup: errorMessage }));
      toast({
        title: "Error",
        description: `Failed to load backup space options: ${errorMessage}`,
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, backup: false }));
    }
  };
  
  // Function to fetch KVM options
  const fetchKvmOptions = async () => {
    setIsLoading(prev => ({ ...prev, kvm: true }));
    setError(prev => ({ ...prev, kvm: null }));
    
    try {
      const response = await axios.get<KVMOption[]>(`/api/pricing/kvm?serverType=${activeServerType}`);
      setKvmOptions(prev => ({ 
        ...prev,
        [activeServerType]: response.data 
      }));
    } catch (err) {
      console.error('Error fetching KVM options:', err);
      let errorMessage = 'Failed to load KVM options';
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      setError(prev => ({ ...prev, kvm: errorMessage }));
      toast({
        title: "Error",
        description: `Failed to load KVM options: ${errorMessage}`,
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, kvm: false }));
    }
  };

  // Handler functions
  const handleAddOption = (type: OptionType) => {
    setDialogMode('add');
    setDialogType(type);
    resetForm();
    setIsDialogOpen(true);
  };

  const handleEditOption = (id: string, type: OptionType) => {
    setDialogMode('edit');
    setDialogType(type);
    setCurrentItemId(id);
    
    // Load current values into form
    if (type === 'storage') {
      const option = additionalStorageOptions[activeServerType].find(opt => opt.id === id);
      if (option) {
        setFormState({
          ...formState,
          storageSize: option.size.toString(),
          storageType: option.type,
          storagePrice: option.price.toString()
        });
      }
    } else if (type === 'ipv4') {
      const option = additionalIPv4Options[activeServerType].find(opt => opt.id === id);
      if (option) {
        setFormState({
          ...formState,
          ipv4Quantity: option.quantity.toString(),
          ipv4Price: option.price.toString()
        });
      }
    } else if (type === 'bandwidth') {
      const option = additionalBandwidthOptions[activeServerType].find(opt => opt.id === id);
      if (option) {
        setFormState({
          ...formState,
          bandwidthAmount: option.amount.toString(),
          bandwidthPrice: option.price.toString()
        });
      }
    } else if (type === 'backup') {
      const option = backupSpaceOptions[activeServerType].find(opt => opt.id === id);
      if (option) {
        setFormState({
          ...formState,
          backupSize: option.size.toString(),
          backupPrice: option.price.toString()
        });
      }
    } else if (type === 'kvm') {
      const option = kvmOptions[activeServerType].find(opt => opt.id === id);
      if (option) {
        setFormState({
          ...formState,
          kvmName: option.name,
          kvmDescription: option.description || '',
          kvmPrice: option.price.toString()
        });
      }
    }
    
    setIsDialogOpen(true);
  };

  const handleDeleteOption = async (id: string, type: OptionType) => {
    try {
      setIsSaving(true);
      
      if (type === 'storage') {
        await axios.delete(`/api/pricing/additional-storage?id=${id}`);
        setAdditionalStorageOptions(prev => ({
          ...prev,
          [activeServerType]: prev[activeServerType].filter(item => item.id !== id)
        }));
      } else if (type === 'ipv4') {
        await axios.delete(`/api/pricing/additional-ipv4?id=${id}`);
        setAdditionalIPv4Options(prev => ({
          ...prev,
          [activeServerType]: prev[activeServerType].filter(item => item.id !== id)
        }));
      } else if (type === 'bandwidth') {
        await axios.delete(`/api/pricing/additional-bandwidth?id=${id}`);
        setAdditionalBandwidthOptions(prev => ({
          ...prev,
          [activeServerType]: prev[activeServerType].filter(item => item.id !== id)
        }));
      } else if (type === 'backup') {
        await axios.delete(`/api/pricing/backup-space?id=${id}`);
        setBackupSpaceOptions(prev => ({
          ...prev,
          [activeServerType]: prev[activeServerType].filter(item => item.id !== id)
        }));
      } else if (type === 'kvm') {
        await axios.delete(`/api/pricing/kvm?id=${id}`);
        setKvmOptions(prev => ({
          ...prev,
          [activeServerType]: prev[activeServerType].filter(item => item.id !== id)
        }));
      }
      
      toast({
        title: "Success",
        description: `Option deleted successfully.`,
        variant: "default"
      });
    } catch (err) {
      console.error(`Error deleting ${type} option:`, err);
      
      let errorMessage = `Failed to delete ${type} option`;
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

  const resetForm = () => {
    setFormState({
      storageSize: '100',
      storageType: 'SSD',
      storagePrice: '3.99',
      ipv4Quantity: '1',
      ipv4Price: '2.50',
      bandwidthAmount: '5',
      bandwidthPrice: '5.00',
      backupSize: '100',
      backupPrice: '3.99',
      kvmName: 'Standard KVM',
      kvmDescription: 'Basic remote access',
      kvmPrice: '4.99'
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormState(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveOption = async () => {
    setIsSaving(true);
    
    try {
      if (dialogType === 'storage') {
        const storageData = {
          size: parseInt(formState.storageSize),
          type: formState.storageType as 'SSD' | 'NVMe',
          price: parseFloat(formState.storagePrice),
          serverType: activeServerType,
          isActive: true
        };
        
        let response: { data: AdditionalStorageOption };
        
        if (dialogMode === 'add') {
          response = await axios.post<AdditionalStorageOption>('/api/pricing/additional-storage', storageData);
          setAdditionalStorageOptions(prev => ({
            ...prev,
            [activeServerType]: [...prev[activeServerType], response.data]
          }));
        } else {
          response = await axios.put<AdditionalStorageOption>('/api/pricing/additional-storage', {
            id: currentItemId,
            ...storageData
          });
          setAdditionalStorageOptions(prev => ({
            ...prev,
            [activeServerType]: prev[activeServerType].map(opt => 
              opt.id === currentItemId ? response.data : opt
            )
          }));
        }
      } else if (dialogType === 'ipv4') {
        const ipv4Data = {
          quantity: parseInt(formState.ipv4Quantity),
          price: parseFloat(formState.ipv4Price),
          serverType: activeServerType,
          isActive: true
        };
        
        let response: { data: AdditionalIPv4Option };
        
        if (dialogMode === 'add') {
          response = await axios.post<AdditionalIPv4Option>('/api/pricing/additional-ipv4', ipv4Data);
          setAdditionalIPv4Options(prev => ({
            ...prev,
            [activeServerType]: [...prev[activeServerType], response.data]
          }));
        } else {
          response = await axios.put<AdditionalIPv4Option>('/api/pricing/additional-ipv4', {
            id: currentItemId,
            ...ipv4Data
          });
          setAdditionalIPv4Options(prev => ({
            ...prev,
            [activeServerType]: prev[activeServerType].map(opt => 
              opt.id === currentItemId ? response.data : opt
            )
          }));
        }
      } else if (dialogType === 'bandwidth') {
        const bandwidthData = {
          amount: parseInt(formState.bandwidthAmount),
          price: parseFloat(formState.bandwidthPrice),
          serverType: activeServerType,
          isActive: true
        };
        
        let response: { data: AdditionalBandwidthOption };
        
        if (dialogMode === 'add') {
          response = await axios.post<AdditionalBandwidthOption>('/api/pricing/additional-bandwidth', bandwidthData);
          setAdditionalBandwidthOptions(prev => ({
            ...prev,
            [activeServerType]: [...prev[activeServerType], response.data]
          }));
        } else {
          response = await axios.put<AdditionalBandwidthOption>('/api/pricing/additional-bandwidth', {
            id: currentItemId,
            ...bandwidthData
          });
          setAdditionalBandwidthOptions(prev => ({
            ...prev,
            [activeServerType]: prev[activeServerType].map(opt => 
              opt.id === currentItemId ? response.data : opt
            )
          }));
        }
      } else if (dialogType === 'backup') {
        const backupData = {
          size: parseInt(formState.backupSize),
          price: parseFloat(formState.backupPrice),
          serverType: activeServerType,
          isActive: true
        };
        
        let response: { data: BackupSpaceOption };
        
        if (dialogMode === 'add') {
          response = await axios.post<BackupSpaceOption>('/api/pricing/backup-space', backupData);
          setBackupSpaceOptions(prev => ({
            ...prev,
            [activeServerType]: [...prev[activeServerType], response.data]
          }));
        } else {
          response = await axios.put<BackupSpaceOption>('/api/pricing/backup-space', {
            id: currentItemId,
            ...backupData
          });
          setBackupSpaceOptions(prev => ({
            ...prev,
            [activeServerType]: prev[activeServerType].map(opt => 
              opt.id === currentItemId ? response.data : opt
            )
          }));
        }
      } else if (dialogType === 'kvm') {
        const kvmData = {
          name: formState.kvmName,
          description: formState.kvmDescription,
          price: parseFloat(formState.kvmPrice),
          serverType: activeServerType,
          isActive: true
        };
        
        let response: { data: KVMOption };
        
        if (dialogMode === 'add') {
          response = await axios.post<KVMOption>('/api/pricing/kvm', kvmData);
          setKvmOptions(prev => ({
            ...prev,
            [activeServerType]: [...prev[activeServerType], response.data]
          }));
        } else {
          response = await axios.put<KVMOption>('/api/pricing/kvm', {
            id: currentItemId,
            ...kvmData
          });
          setKvmOptions(prev => ({
            ...prev,
            [activeServerType]: prev[activeServerType].map(opt => 
              opt.id === currentItemId ? response.data : opt
            )
          }));
        }
      }
      
      toast({
        title: "Success",
        description: `Option ${dialogMode === 'add' ? 'added' : 'updated'} successfully.`,
        variant: "default"
      });
      
      setIsDialogOpen(false);
    } catch (err) {
      console.error(`Error ${dialogMode === 'add' ? 'adding' : 'updating'} ${dialogType} option:`, err);
      
      let errorMessage = `Failed to ${dialogMode === 'add' ? 'add' : 'update'} option`;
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

  // Dialog content based on type
  const renderDialogContent = () => {
    if (dialogType === 'storage') {
      return (
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 items-center gap-4">
                <Label htmlFor="storageSize">Storage Size (GB)</Label>
                <Input 
                  id="storageSize" 
                  name="storageSize" 
                  value={formState.storageSize} 
                  onChange={handleInputChange}
              className="col-span-3"
                  type="number" 
                  min="10"
                />
              </div>
          <div className="grid grid-cols-2 items-center gap-4">
                <Label htmlFor="storageType">Storage Type</Label>
                <Select 
                  value={formState.storageType} 
                  onValueChange={(value) => handleSelectChange('storageType', value)}
                >
              <SelectTrigger id="storageType">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
              <SelectContent>
                    <SelectItem value="SSD">SSD</SelectItem>
                    <SelectItem value="NVMe">NVMe</SelectItem>
                  </SelectContent>
                </Select>
              </div>
          <div className="grid grid-cols-2 items-center gap-4">
              <Label htmlFor="storagePrice">Price ($/mo)</Label>
              <Input 
                id="storagePrice" 
                name="storagePrice" 
                value={formState.storagePrice} 
                onChange={handleInputChange}
              className="col-span-3"
                type="text" 
              />
            </div>
          </div>
      );
    } else if (dialogType === 'ipv4') {
      return (
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-1 items-center gap-4">
              <Label htmlFor="ipv4Quantity">Number of IPv4 Addresses</Label>
              <Input 
                id="ipv4Quantity" 
                name="ipv4Quantity" 
                value={formState.ipv4Quantity} 
                onChange={handleInputChange}
              className="col-span-3"
                type="number" 
                min="1"
              />
            </div>
          <div className="grid grid-cols-1 items-center gap-4">
              <Label htmlFor="ipv4Price">Price ($/mo)</Label>
              <Input 
                id="ipv4Price" 
                name="ipv4Price" 
                value={formState.ipv4Price} 
                onChange={handleInputChange}
              className="col-span-3"
                type="text" 
              />
            </div>
          </div>
      );
    } else if (dialogType === 'bandwidth') {
      return (
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-1 items-center gap-4">
              <Label htmlFor="bandwidthAmount">Bandwidth Amount (TB)</Label>
              <Input 
                id="bandwidthAmount" 
                name="bandwidthAmount" 
                value={formState.bandwidthAmount} 
                onChange={handleInputChange}
              className="col-span-3"
                type="number" 
                min="1"
              />
            </div>
          <div className="grid grid-cols-1 items-center gap-4">
              <Label htmlFor="bandwidthPrice">Price ($/mo)</Label>
              <Input 
                id="bandwidthPrice" 
                name="bandwidthPrice" 
                value={formState.bandwidthPrice} 
                onChange={handleInputChange}
              className="col-span-3"
                type="text" 
              />
            </div>
          </div>
      );
    } else if (dialogType === 'backup') {
      return (
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-1 items-center gap-4">
              <Label htmlFor="backupSize">Backup Space Size (GB)</Label>
              <Input 
                id="backupSize" 
                name="backupSize" 
                value={formState.backupSize} 
                onChange={handleInputChange}
              className="col-span-3"
                type="number" 
                min="10"
              />
            </div>
          <div className="grid grid-cols-1 items-center gap-4">
              <Label htmlFor="backupPrice">Price ($/mo)</Label>
              <Input 
                id="backupPrice" 
                name="backupPrice" 
                value={formState.backupPrice} 
                onChange={handleInputChange}
              className="col-span-3"
                type="text" 
              />
            </div>
          </div>
      );
    } else if (dialogType === 'kvm') {
      return (
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-1 items-center gap-4">
              <Label htmlFor="kvmName">KVM Option Name</Label>
              <Input 
                id="kvmName" 
                name="kvmName" 
                value={formState.kvmName} 
                onChange={handleInputChange}
              className="col-span-3"
                type="text" 
              />
            </div>
          <div className="grid grid-cols-1 items-center gap-4">
              <Label htmlFor="kvmDescription">Description (optional)</Label>
              <Input 
                id="kvmDescription" 
                name="kvmDescription" 
                value={formState.kvmDescription} 
                onChange={handleInputChange}
              className="col-span-3"
                type="text" 
              />
            </div>
          <div className="grid grid-cols-1 items-center gap-4">
              <Label htmlFor="kvmPrice">Price ($/mo)</Label>
              <Input 
                id="kvmPrice" 
                name="kvmPrice" 
                value={formState.kvmPrice} 
                onChange={handleInputChange}
              className="col-span-3"
                type="text" 
              />
            </div>
          </div>
      );
    }
  };

  // Render loading spinner for a section
  const renderLoading = (type: OptionType) => {
    return (
      <div className="flex justify-center items-center p-8">
        <Loader2 className="h-8 w-8 text-blue-400 animate-spin" />
        <span className="ml-2 text-white">Loading {type} options...</span>
      </div>
    );
  };

  // Render error message for a section
  const renderError = (type: OptionType, errorMessage: string) => {
    return (
      <div className="p-6 text-center">
        <div className="text-red-400 mb-2">Error loading {type} options</div>
        <div className="text-sm text-slate-400">{errorMessage}</div>
        <Button 
          variant="outline"
          size="sm"
          className="mt-4 bg-slate-800 hover:bg-slate-700 text-white"
          onClick={() => {
            if (type === 'storage') fetchAdditionalOptions();
            if (type === 'ipv4') fetchIPv4Options();
            if (type === 'bandwidth') fetchBandwidthOptions();
            if (type === 'backup') fetchBackupSpaceOptions();
            if (type === 'kvm') fetchKvmOptions();
          }}
        >
          Retry
        </Button>
      </div>
    );
  };

  // Render empty state for a section
  const renderEmptyState = (type: OptionType) => {
    return (
      <div className="text-center p-6 border border-dashed border-slate-700 rounded-lg">
        <div className="text-slate-400 mb-2">
          No {type} options in the database for this server type.
        </div>
        <Button 
          variant="outline" 
          size="sm"
          className="mt-2 bg-slate-800 hover:bg-slate-700 text-white"
          onClick={() => handleAddOption(type)}
        >
          <Plus className="h-4 w-4 mr-2" /> Add {type} option
        </Button>
      </div>
    );
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold text-white flex items-center gap-2">
          <Settings2 className="h-5 w-5 text-blue-400" />
          Additional Configurations
        </h3>
        <div className="flex flex-wrap gap-2">
          <Button 
            variant="outline" 
            className="rounded-full bg-indigo-950 border-indigo-500 text-blue-400 hover:bg-indigo-900"
            onClick={() => handleAddOption('storage')}
          >
            <Plus className="h-4 w-4 mr-1" /> Add Storage
          </Button>
          <Button 
            variant="outline" 
            className="rounded-full bg-indigo-950 border-indigo-500 text-blue-400 hover:bg-indigo-900"
            onClick={() => handleAddOption('ipv4')}
          >
            <Plus className="h-4 w-4 mr-1" /> Add IPv4
          </Button>
          <Button 
            variant="outline" 
            className="rounded-full bg-indigo-950 border-indigo-500 text-blue-400 hover:bg-indigo-900"
            onClick={() => handleAddOption('bandwidth')}
          >
            <Plus className="h-4 w-4 mr-1" /> Add Bandwidth
          </Button>
          <Button 
            variant="outline" 
            className="rounded-full bg-indigo-950 border-indigo-500 text-blue-400 hover:bg-indigo-900"
            onClick={() => handleAddOption('backup')}
          >
            <Plus className="h-4 w-4 mr-1" /> Add Backup
          </Button>
          <Button 
            variant="outline" 
            className="rounded-full bg-indigo-950 border-indigo-500 text-blue-400 hover:bg-indigo-900"
            onClick={() => handleAddOption('kvm')}
          >
            <Plus className="h-4 w-4 mr-1" /> Add KVM
          </Button>
        </div>
      </div>
      
      {/* Server Type Tabs */}
      <Tabs
        value={activeServerType}
        onValueChange={(value) => setActiveServerType(value as ServerType)}
        className="mb-6"
      >
        <TabsList className="grid grid-cols-4 w-full bg-slate-800">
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
            <HardDrive className="h-4 w-4 mr-2" /> Storage Servers
          </TabsTrigger>
        </TabsList>

        {/* Content for each server type */}
        {(['virtual', 'dedicated', 'bare-metal', 'storage'] as const).map((serverType) => (
          <TabsContent key={serverType} value={serverType} className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Storage Options - Show if there are options or if loading */}
              {(isLoading.storage || additionalStorageOptions[serverType].length > 0) && (
                <div className="bg-slate-900/50 rounded-lg border border-slate-800 overflow-hidden">
                  <div className="border-b border-slate-800 px-4 py-3 flex justify-between items-center">
                    <h4 className="font-medium text-white flex items-center">
                      <HardDrive className="h-4 w-4 mr-2 text-blue-400" />
                      Object Storage
                    </h4>
                  </div>
                  <div className="p-4">
                    {isLoading.storage ? (
                      renderLoading('storage')
                    ) : error.storage ? (
                      renderError('storage', error.storage)
                    ) : (
                      <div className="space-y-3">
                        {additionalStorageOptions[serverType].map((option) => (
                          <div key={option.id} className="flex justify-between items-center p-3 bg-slate-800 rounded-lg border border-slate-700">
                            <div className="flex items-center">
                              <div className="flex flex-col">
                                <span className="text-white font-medium">{option.size} GB</span>
                                <span className="text-xs text-slate-400">${option.price.toFixed(2)}/mo</span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="h-8 w-8 p-0 rounded-lg border-slate-600"
                                onClick={() => handleEditOption(option.id, 'storage')}
                              >
                                <Pencil className="h-3 w-3 text-blue-400" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="h-8 w-8 p-0 rounded-lg border-slate-600"
                                onClick={() => handleDeleteOption(option.id, 'storage')}
                              >
                                <Trash2 className="h-3 w-3 text-red-400" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {/* IPv4 Options - Show if there are options or if loading */}
              {(isLoading.ipv4 || additionalIPv4Options[serverType].length > 0) && (
                <div className="bg-slate-900/50 rounded-lg border border-slate-800 overflow-hidden">
                  <div className="border-b border-slate-800 px-4 py-3 flex justify-between items-center">
                    <h4 className="font-medium text-white flex items-center">
                      <Network className="h-4 w-4 mr-2 text-green-400" />
                      Add IPv4
                    </h4>
                  </div>
                  <div className="p-4">
                    {isLoading.ipv4 ? (
                      renderLoading('ipv4')
                    ) : error.ipv4 ? (
                      renderError('ipv4', error.ipv4)
                    ) : (
                      <div className="space-y-3">
                        {additionalIPv4Options[serverType].map((option) => (
                          <div key={option.id} className="flex justify-between items-center p-3 bg-slate-800 rounded-lg border border-slate-700">
                            <div className="flex items-center">
                              <div className="flex flex-col">
                                <span className="text-white font-medium">{option.quantity} {option.quantity === 1 ? 'IPv4 Address' : 'IPv4 Addresses'}</span>
                                <span className="text-xs text-slate-400">${option.price.toFixed(2)}/mo</span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="h-8 w-8 p-0 rounded-lg border-slate-600"
                                onClick={() => handleEditOption(option.id, 'ipv4')}
                              >
                                <Pencil className="h-3 w-3 text-green-400" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="h-8 w-8 p-0 rounded-lg border-slate-600"
                                onClick={() => handleDeleteOption(option.id, 'ipv4')}
                              >
                                <Trash2 className="h-3 w-3 text-red-400" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {/* Bandwidth Options - Show if there are options or if loading */}
              {(isLoading.bandwidth || additionalBandwidthOptions[serverType].length > 0) && (
                <div className="bg-slate-900/50 rounded-lg border border-slate-800 overflow-hidden">
                  <div className="border-b border-slate-800 px-4 py-3 flex justify-between items-center">
                    <h4 className="font-medium text-white flex items-center">
                      <Upload className="h-4 w-4 mr-2 text-purple-400" />
                      Add Bandwidth
                    </h4>
                  </div>
                  <div className="p-4">
                    {isLoading.bandwidth ? (
                      renderLoading('bandwidth')
                    ) : error.bandwidth ? (
                      renderError('bandwidth', error.bandwidth)
                    ) : (
                      <div className="space-y-3">
                        {additionalBandwidthOptions[serverType].map((option) => (
                          <div key={option.id} className="flex justify-between items-center p-3 bg-slate-800 rounded-lg border border-slate-700">
                            <div className="flex items-center">
                              <div className="flex flex-col">
                                <span className="text-white font-medium">{option.amount} TB Bandwidth</span>
                                <span className="text-xs text-slate-400">${option.price.toFixed(2)}/mo</span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="h-8 w-8 p-0 rounded-lg border-slate-600"
                                onClick={() => handleEditOption(option.id, 'bandwidth')}
                              >
                                <Pencil className="h-3 w-3 text-purple-400" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="h-8 w-8 p-0 rounded-lg border-slate-600"
                                onClick={() => handleDeleteOption(option.id, 'bandwidth')}
                              >
                                <Trash2 className="h-3 w-3 text-red-400" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Backup Space Options - Show if there are options or if loading */}
              {(isLoading.backup || backupSpaceOptions[serverType].length > 0) && (
                <div className="bg-slate-900/50 rounded-lg border border-slate-800 overflow-hidden">
                  <div className="border-b border-slate-800 px-4 py-3 flex justify-between items-center">
                    <h4 className="font-medium text-white flex items-center">
                      <HardDrive className="h-4 w-4 mr-2 text-amber-400" />
                      Backup Space
                    </h4>
                  </div>
                  <div className="p-4">
                    {isLoading.backup ? (
                      renderLoading('backup')
                    ) : error.backup ? (
                      renderError('backup', error.backup)
                    ) : (
                      <div className="space-y-3">
                        {backupSpaceOptions[serverType].map((option) => (
                          <div key={option.id} className="flex justify-between items-center p-3 bg-slate-800 rounded-lg border border-slate-700">
                            <div className="flex items-center">
                              <div className="flex flex-col">
                                <span className="text-white font-medium">{option.size} GB Backup Space</span>
                                <span className="text-xs text-slate-400">${option.price.toFixed(2)}/mo</span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="h-8 w-8 p-0 rounded-lg border-slate-600"
                                onClick={() => handleEditOption(option.id, 'backup')}
                              >
                                <Pencil className="h-3 w-3 text-amber-400" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="h-8 w-8 p-0 rounded-lg border-slate-600"
                                onClick={() => handleDeleteOption(option.id, 'backup')}
                              >
                                <Trash2 className="h-3 w-3 text-red-400" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* KVM Options - Show if there are options or if loading */}
              {(isLoading.kvm || kvmOptions[serverType].length > 0) && (
                <div className="bg-slate-900/50 rounded-lg border border-slate-800 overflow-hidden">
                  <div className="border-b border-slate-800 px-4 py-3 flex justify-between items-center">
                    <h4 className="font-medium text-white flex items-center">
                      <Settings2 className="h-4 w-4 mr-2 text-cyan-400" />
                      KVM Access
                    </h4>
                  </div>
                  <div className="p-4">
                    {isLoading.kvm ? (
                      renderLoading('kvm')
                    ) : error.kvm ? (
                      renderError('kvm', error.kvm)
                    ) : (
                      <div className="space-y-3">
                        {kvmOptions[serverType].map((option) => (
                          <div key={option.id} className="flex justify-between items-center p-3 bg-slate-800 rounded-lg border border-slate-700">
                            <div className="flex items-center">
                              <div className="flex flex-col">
                                <span className="text-white font-medium">{option.name}</span>
                                {option.description && (
                                  <span className="text-xs text-slate-300">{option.description}</span>
                                )}
                                <span className="text-xs text-slate-400">${option.price.toFixed(2)}/mo</span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="h-8 w-8 p-0 rounded-lg border-slate-600"
                                onClick={() => handleEditOption(option.id, 'kvm')}
                              >
                                <Pencil className="h-3 w-3 text-cyan-400" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="h-8 w-8 p-0 rounded-lg border-slate-600"
                                onClick={() => handleDeleteOption(option.id, 'kvm')}
                              >
                                <Trash2 className="h-3 w-3 text-red-400" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Show a message if no configuration cards are visible and not in loading state */}
              {!isLoading.storage && !isLoading.ipv4 && !isLoading.bandwidth && !isLoading.backup && !isLoading.kvm &&
                additionalStorageOptions[serverType].length === 0 && 
                additionalIPv4Options[serverType].length === 0 && 
                additionalBandwidthOptions[serverType].length === 0 && 
                backupSpaceOptions[serverType].length === 0 && 
                kvmOptions[serverType].length === 0 && (
                <div className="col-span-1 md:col-span-2 lg:col-span-3">
                  <div className="bg-slate-900/50 rounded-lg border border-slate-800 p-8 text-center">
                    <p className="text-slate-400 mb-4">No configuration options available for {serverType.charAt(0).toUpperCase() + serverType.slice(1).replace('-', ' ')} servers.</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      <Button 
                        variant="outline" 
                        className="bg-indigo-950 border-indigo-500 text-blue-400 hover:bg-indigo-900"
                        onClick={() => handleAddOption('storage')}
                      >
                        <Plus className="h-4 w-4 mr-1" /> Add Storage
                      </Button>
                      <Button 
                        variant="outline" 
                        className="bg-indigo-950 border-indigo-500 text-green-400 hover:bg-indigo-900"
                        onClick={() => handleAddOption('ipv4')}
                      >
                        <Plus className="h-4 w-4 mr-1" /> Add IPv4
                      </Button>
                      <Button 
                        variant="outline" 
                        className="bg-indigo-950 border-indigo-500 text-purple-400 hover:bg-indigo-900"
                        onClick={() => handleAddOption('bandwidth')}
                      >
                        <Plus className="h-4 w-4 mr-1" /> Add Bandwidth
                      </Button>
                      <Button 
                        variant="outline" 
                        className="bg-indigo-950 border-indigo-500 text-amber-400 hover:bg-indigo-900"
                        onClick={() => handleAddOption('backup')}
                      >
                        <Plus className="h-4 w-4 mr-1" /> Add Backup
                      </Button>
                      <Button 
                        variant="outline" 
                        className="bg-indigo-950 border-indigo-500 text-cyan-400 hover:bg-indigo-900"
                        onClick={() => handleAddOption('kvm')}
                      >
                        <Plus className="h-4 w-4 mr-1" /> Add KVM
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Edit/Add Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === 'add' ? 'Add' : 'Edit'} {dialogType === 'storage' ? 'Storage' : dialogType === 'ipv4' ? 'IPv4' : dialogType === 'bandwidth' ? 'Bandwidth' : dialogType === 'backup' ? 'Backup Space' : 'KVM'} Option for {activeServerType.charAt(0).toUpperCase() + activeServerType.slice(1)} Servers
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Configure the {dialogType} option details below. Click save when you're done.
            </DialogDescription>
          </DialogHeader>
          
          {renderDialogContent()}
          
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
              onClick={handleSaveOption}
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
} 