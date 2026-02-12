"use client"

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, Trash2, HardDrive, Database, Shield, Headphones, Save, X, Loader2, ChevronDown, ListPlus } from 'lucide-react';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

// Import React icons
import { FaDocker, FaAws, FaGithub, FaGitlab, FaJenkins, FaDigitalOcean, FaWordpress, FaExpeditedssl, FaLock } from "react-icons/fa";
import { SiKubernetes, SiTerraform, SiGooglecloud, SiCircleci, SiPrometheus, SiGrafana, SiAnsible, SiJira } from "react-icons/si";
import { HiCube } from "react-icons/hi";
import { VscCode } from "react-icons/vsc";
import { GrLocation, GrSupport } from "react-icons/gr";
import { LiaExpeditedssl } from "react-icons/lia";
// Define types for additional services and price options
type PriceOption = {
  id?: string;
  name: string;
  price: number;
  isDefault: boolean;
  additionalServiceId?: string;
  createdAt?: string;
  updatedAt?: string;
};

type AdditionalService = {
  id: string;
  name: string;
  description?: string;
  price: number;
  icon?: string;
  isActive: boolean;
  serviceType: 'regular' | 'dropdown';
  priceOptions: PriceOption[];
  createdAt: string;
  updatedAt: string;
};

type IconOption = {
  value: string;
  label: string;
  icon: React.ReactNode;
};

export default function AdditionalServicesManager() {
  const { toast } = useToast();
  
  // State for additional services
  const [services, setServices] = useState<AdditionalService[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<'add' | 'edit'>('add');
  const [currentService, setCurrentService] = useState<AdditionalService | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  // Form state
  const [formState, setFormState] = useState({
    name: '',
    description: '',
    price: '',
    icon: 'database',
    isActive: true,
    serviceType: 'regular' as 'regular' | 'dropdown',
  });
  
  // Price options state for dropdown type
  const [priceOptions, setPriceOptions] = useState<PriceOption[]>([]);
  
  // Icon options
  const iconOptions: IconOption[] = [
    { value: 'database', label: 'Database', icon: <Database className="h-4 w-4" /> },
    { value: 'shield', label: 'Shield', icon: <Shield className="h-4 w-4" /> },
    { value: 'headphones', label: 'Headphones', icon: <Headphones className="h-4 w-4" /> },
    { value: 'hardDrive', label: 'Hard Drive', icon: <HardDrive className="h-4 w-4" /> },
    // Add React icons
    { value: 'docker', label: 'Docker', icon: <FaDocker className="h-4 w-4" /> },
    { value: 'kubernetes', label: 'Kubernetes', icon: <SiKubernetes className="h-4 w-4" /> },
    { value: 'aws', label: 'AWS', icon: <FaAws className="h-4 w-4" /> },
    { value: 'github', label: 'GitHub', icon: <FaGithub className="h-4 w-4" /> },
    { value: 'gitlab', label: 'GitLab', icon: <FaGitlab className="h-4 w-4" /> },
    { value: 'jenkins', label: 'Jenkins', icon: <FaJenkins className="h-4 w-4" /> },
    { value: 'terraform', label: 'Terraform', icon: <SiTerraform className="h-4 w-4" /> },
    { value: 'gcp', label: 'Google Cloud', icon: <SiGooglecloud className="h-4 w-4" /> },
    { value: 'circleci', label: 'CircleCI', icon: <SiCircleci className="h-4 w-4" /> },
    { value: 'prometheus', label: 'Prometheus', icon: <SiPrometheus className="h-4 w-4" /> },
    { value: 'grafana', label: 'Grafana', icon: <SiGrafana className="h-4 w-4" /> },
    { value: 'ansible', label: 'Ansible', icon: <SiAnsible className="h-4 w-4" /> },
    { value: 'jira', label: 'Jira', icon: <SiJira className="h-4 w-4" /> },
    { value: 'vscode', label: 'VS Code', icon: <VscCode className="h-4 w-4" /> },
    { value: 'digitalocean', label: 'DigitalOcean', icon: <FaDigitalOcean className="h-4 w-4" /> },
    { value: 'wordpress', label: 'WordPress', icon: <FaWordpress className="h-4 w-4" /> },
    { value: 'container', label: 'Container', icon: <HiCube className="h-4 w-4" /> },
    { value: 'location', label: 'Location', icon: <GrLocation className="h-4 w-4" /> },
    { value: 'support', label: 'Support', icon: <GrSupport className="h-4 w-4" /> },
    { value: 'ssl', label: 'SSL', icon: <LiaExpeditedssl className="h-4 w-4" /> },
    { value: 'lock', label: 'Lock', icon: <FaLock className="h-4 w-4" /> },
  ];
  
  // Fetch services on component mount
  useEffect(() => {
    fetchServices();
  }, []);
  
  // Function to fetch additional services
  const fetchServices = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await axios.get<AdditionalService[]>('/api/pricing/additional-services');
      setServices(response.data);
    } catch (err) {
      console.error('Error fetching additional services:', err);
      let errorMessage = 'Failed to load additional services';
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      toast({
        title: "Error",
        description: `Failed to load additional services: ${errorMessage}`,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  // Function to add a new service
  const handleAddService = () => {
    setDialogMode('add');
    setCurrentService(null);
    setFormState({
      name: '',
      description: '',
      price: '',
      icon: 'database',
      isActive: true,
      serviceType: 'regular',
    });
    setPriceOptions([{ name: 'Basic', price: 0, isDefault: true }]);
    setIsDialogOpen(true);
  };
  
  // Function to edit an existing service
  const handleEditService = (service: AdditionalService) => {
    setDialogMode('edit');
    setCurrentService(service);
    setFormState({
      name: service.name,
      description: service.description || '',
      price: service.price.toString(),
      icon: service.icon || 'database',
      isActive: service.isActive,
      serviceType: service.serviceType,
    });
    
    // Set price options if it's a dropdown type service
    if (service.serviceType === 'dropdown' && service.priceOptions.length > 0) {
      setPriceOptions(service.priceOptions);
    } else {
      setPriceOptions([{ name: 'Basic', price: service.price, isDefault: true }]);
    }
    
    setIsDialogOpen(true);
  };
  
  // Function to delete a service
  const handleDeleteService = async (id: string) => {
    if (!confirm('Are you sure you want to delete this service?')) {
      return;
    }
    
    try {
      await axios.delete(`/api/pricing/additional-services/${id}`);
      setServices(prevServices => prevServices.filter(service => service.id !== id));
      
      toast({
        title: "Success",
        description: "Service deleted successfully",
      });
    } catch (err) {
      console.error('Error deleting service:', err);
      let errorMessage = 'Failed to delete service';
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      toast({
        title: "Error",
        description: `Failed to delete service: ${errorMessage}`,
        variant: "destructive"
      });
    }
  };
  
  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };
  
  // Handle switch toggle for isActive
  const handleSwitchChange = (checked: boolean) => {
    setFormState(prev => ({ ...prev, isActive: checked }));
  };
  
  // Handle select change for icon
  const handleSelectChange = (name: string, value: string) => {
    setFormState(prev => ({ ...prev, [name]: value }));
  };
  
  // Handle service type change
  const handleServiceTypeChange = (value: 'regular' | 'dropdown') => {
    setFormState(prev => ({ ...prev, serviceType: value }));
    
    if (value === 'dropdown' && priceOptions.length === 0) {
      // Initialize with one default option
      setPriceOptions([
        { name: 'Basic', price: formState.price ? parseFloat(formState.price) : 0, isDefault: true }
      ]);
    }
  };
  
  // Add a new price option
  const handleAddPriceOption = () => {
    setPriceOptions(prev => [
      ...prev, 
      { 
        name: `Option ${prev.length + 1}`, 
        price: 0, 
        isDefault: prev.length === 0 
      }
    ]);
  };
  
  // Update a price option
  const handleUpdatePriceOption = (index: number, field: keyof PriceOption, value: string | number | boolean) => {
    setPriceOptions(prev => {
      const newOptions = [...prev];
      newOptions[index] = { ...newOptions[index], [field]: value };
      return newOptions;
    });
  };
  
  // Set a price option as default
  const handleSetDefaultOption = (index: number) => {
    setPriceOptions(prev => {
      return prev.map((option, i) => ({
        ...option,
        isDefault: i === index
      }));
    });
  };
  
  // Remove a price option
  const handleRemovePriceOption = (index: number) => {
    setPriceOptions(prev => {
      const newOptions = prev.filter((_, i) => i !== index);
      
      // If we removed the default option, set the first one as default
      if (prev[index].isDefault && newOptions.length > 0) {
        newOptions[0].isDefault = true;
      }
      
      return newOptions;
    });
  };
  
  // Function to save a service (create or update)
  const handleSaveService = async () => {
    // Validate form
    if (!formState.name) {
      toast({
        title: "Validation Error",
        description: "Name is required",
        variant: "destructive"
      });
      return;
    }
    
    if (formState.serviceType === 'regular' && (!formState.price || isNaN(parseFloat(formState.price)) || parseFloat(formState.price) < 0)) {
      toast({
        title: "Validation Error",
        description: "Price must be a valid positive number",
        variant: "destructive"
      });
      return;
    }
    
    if (formState.serviceType === 'dropdown') {
      // Validate price options
      if (priceOptions.length === 0) {
        toast({
          title: "Validation Error",
          description: "At least one price option is required",
          variant: "destructive"
        });
        return;
      }
      
      // Check that all options have names and valid prices
      for (const option of priceOptions) {
        if (!option.name) {
          toast({
            title: "Validation Error",
            description: "All price options must have names",
            variant: "destructive"
          });
          return;
        }
        
        if (isNaN(option.price) || option.price < 0) {
          toast({
            title: "Validation Error",
            description: "All price options must have valid positive prices",
            variant: "destructive"
          });
          return;
        }
      }
      
      // Check that at least one option is set as default
      if (!priceOptions.some(option => option.isDefault)) {
        toast({
          title: "Validation Error",
          description: "One price option must be set as default",
          variant: "destructive"
        });
        return;
      }
    }
    
    setIsSaving(true);
    
    try {
      // For dropdown type, use the default option's price as the service price
      const servicePrice = formState.serviceType === 'dropdown'
        ? priceOptions.find(option => option.isDefault)?.price || parseFloat(formState.price)
        : parseFloat(formState.price);
      
      const data = {
        name: formState.name,
        description: formState.description,
        price: servicePrice,
        icon: formState.icon,
        isActive: formState.isActive,
        serviceType: formState.serviceType,
        ...(formState.serviceType === 'dropdown' && { priceOptions: priceOptions })
      };
      
      let response: { data: AdditionalService };
      
      if (dialogMode === 'add') {
        // Create new service
        response = await axios.post<AdditionalService>('/api/pricing/additional-services', data);
        setServices(prev => [...prev, response.data]);
        
        toast({
          title: "Success",
          description: "Service created successfully",
        });
      } else {
        // Update existing service
        if (!currentService) return;
        
        response = await axios.put<AdditionalService>(
          `/api/pricing/additional-services/${currentService.id}`, 
          data
        );
        setServices(prev => prev.map(service => 
          service.id === currentService.id ? response.data : service
        ));
        
        toast({
          title: "Success",
          description: "Service updated successfully",
        });
      }
      
      setIsDialogOpen(false);
    } catch (err) {
      console.error('Error saving service:', err);
      let errorMessage = 'Failed to save service';
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      toast({
        title: "Error",
        description: `Failed to save service: ${errorMessage}`,
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };
  
  // Render icon based on icon name
  const renderIcon = (iconName: string | undefined) => {
    const iconOption = iconOptions.find(option => option.value === iconName);
    if (iconOption) {
      return iconOption.icon;
    }
    
    // Default icon if not found
    return <Database className="h-4 w-4" />;
  };
  
  // Render loading state
  if (isLoading && services.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Loading additional services...</span>
      </div>
    );
  }
  
  // Render error state
  if (error && services.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="text-red-500 mb-4">
          <X className="h-12 w-12 mx-auto" />
          <h3 className="text-lg font-semibold mt-2">Error Loading Services</h3>
        </div>
        <p className="text-muted-foreground mb-4">{error}</p>
        <Button onClick={fetchServices}>Try Again</Button>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Additional Services</h2>
        <Button onClick={handleAddService}>
          <Plus className="h-4 w-4 mr-2" />
          Add Service
        </Button>
      </div>
      
      {services.length === 0 ? (
        <div className="text-center py-8 border rounded-md bg-muted/30">
          <HardDrive className="h-10 w-10 mx-auto text-muted-foreground" />
          <h3 className="mt-2 text-lg font-medium">No additional services found</h3>
          <p className="text-muted-foreground mb-4">Add your first service to get started.</p>
          <Button onClick={handleAddService}>
            <Plus className="h-4 w-4 mr-2" />
            Add Service
          </Button>
        </div>
      ) : (
        <div className="border rounded-md overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12"></TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.map((service) => (
                <TableRow key={service.id}>
                  <TableCell>
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-secondary text-primary">
                      {renderIcon(service.icon)}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{service.name}</TableCell>
                  <TableCell className="max-w-[200px] truncate">{service.description || '-'}</TableCell>
                  <TableCell>
                    {service.serviceType === 'dropdown' ? (
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        <ChevronDown className="h-3 w-3 mr-1" />
                        Dropdown
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
                        Regular
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {service.serviceType === 'dropdown' ? (
                      <div className="flex flex-col">
                        <span className="text-sm">${service.price.toFixed(2)}/mo</span>
                        <span className="text-xs text-muted-foreground">
                          {service.priceOptions.length} option{service.priceOptions.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    ) : (
                      <span>${service.price.toFixed(2)}/mo</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {service.isActive ? (
                      <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">Active</Badge>
                    ) : (
                      <Badge variant="outline" className="bg-gray-100 text-gray-800 border-gray-200">Inactive</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleEditService(service)}>
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Button>
                      <Button variant="outline" size="sm" className="text-red-500" onClick={() => handleDeleteService(service.id)}>
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      
      {/* Dialog for adding/editing services */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{dialogMode === 'add' ? 'Add New Service' : 'Edit Service'}</DialogTitle>
            <DialogDescription>
              {dialogMode === 'add'
                ? 'Create a new additional service that users can add to their server.'
                : 'Update the details of this additional service.'}
            </DialogDescription>
          </DialogHeader>
          
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="basic">Basic Information</TabsTrigger>
              <TabsTrigger value="pricing" disabled={formState.serviceType !== 'dropdown'}>
                Pricing Options
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="basic" className="space-y-4 py-4">
              <div className="grid grid-cols-4 gap-4">
                <div className="col-span-3">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    name="name"
                    value={formState.name}
                    onChange={handleInputChange}
                    placeholder="e.g., Daily Backups"
                  />
                </div>
                <div>
                  <Label htmlFor="icon">Icon</Label>
                  <Select value={formState.icon} onValueChange={(value) => handleSelectChange('icon', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select icon" />
                    </SelectTrigger>
                    <SelectContent>
                      {iconOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <div className="flex items-center">
                            {option.icon}
                            <span className="ml-2">{option.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formState.description}
                  onChange={handleInputChange}
                  placeholder="Describe what this service provides..."
                  rows={3}
                />
              </div>
              
              <div className="space-y-4">
                <Label>Service Type</Label>
                <RadioGroup 
                  value={formState.serviceType}
                  onValueChange={(value) => handleServiceTypeChange(value as 'regular' | 'dropdown')}
                  className="flex flex-col space-y-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="regular" id="service-type-regular" />
                    <Label htmlFor="service-type-regular" className="flex items-center cursor-pointer">
                      <Badge variant="outline" className="mr-2 bg-gray-50 text-gray-700 border-gray-200">Regular</Badge>
                      <span>Single fixed price</span>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="dropdown" id="service-type-dropdown" />
                    <Label htmlFor="service-type-dropdown" className="flex items-center cursor-pointer">
                      <Badge variant="outline" className="mr-2 bg-blue-50 text-blue-700 border-blue-200">
                        <ChevronDown className="h-3 w-3 mr-1" />
                        Dropdown
                      </Badge>
                      <span>Multiple price options</span>
                    </Label>
                  </div>
                </RadioGroup>
              </div>
              
              {formState.serviceType === 'regular' && (
                <div>
                  <Label htmlFor="price">Price ($/month)</Label>
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formState.price}
                    onChange={handleInputChange}
                    placeholder="e.g., 5.00"
                  />
                </div>
              )}
              
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formState.isActive}
                  onCheckedChange={handleSwitchChange}
                  id="isActive"
                />
                <Label htmlFor="isActive">Active</Label>
              </div>
              
              {formState.serviceType === 'dropdown' && (
                <div className="pt-4">
                  <Button 
                    variant="outline" 
                    type="button" 
                    onClick={() => {
                      if (priceOptions.length > 0) {
                        document.querySelector('[data-value="pricing"]')?.dispatchEvent(
                          new MouseEvent('click', { bubbles: true })
                        );
                      }
                    }}
                  >
                    <ChevronDown className="h-4 w-4 mr-2" />
                    Configure Price Options
                  </Button>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="pricing" className="space-y-4 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Price Options</h3>
                <Button variant="outline" size="sm" onClick={handleAddPriceOption}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Option
                </Button>
              </div>
              
              <div className="space-y-4">
                {priceOptions.map((option, index) => (
                  <Card key={index} className={option.isDefault ? 'border-primary' : ''}>
                    <CardHeader className="p-4 pb-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <Input
                            className="font-medium"
                            value={option.name}
                            onChange={(e) => handleUpdatePriceOption(index, 'name', e.target.value)}
                            placeholder="Option name"
                          />
                          {option.isDefault && (
                            <Badge className="ml-2 bg-primary">Default</Badge>
                          )}
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleRemovePriceOption(index)}
                          disabled={priceOptions.length === 1}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-2">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor={`price-${index}`}>Price ($/month)</Label>
                          <Input
                            id={`price-${index}`}
                            type="number"
                            min="0"
                            step="0.01"
                            value={option.price}
                            onChange={(e) => handleUpdatePriceOption(index, 'price', parseFloat(e.target.value))}
                            placeholder="0.00"
                          />
                        </div>
                        <div className="flex items-end">
                          {!option.isDefault && (
                            <Button 
                              variant="outline" 
                              className="w-full"
                              onClick={() => handleSetDefaultOption(index)}
                            >
                              Set as Default
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              
              {priceOptions.length === 0 && (
                <div className="text-center py-8 border rounded-md bg-muted/30">
                  <ListPlus className="h-10 w-10 mx-auto text-muted-foreground" />
                  <h3 className="mt-2 text-lg font-medium">No price options</h3>
                  <p className="text-muted-foreground mb-4">Add your first price option to get started.</p>
                  <Button onClick={handleAddPriceOption}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Price Option
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveService} disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {dialogMode === 'add' ? 'Add Service' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
} 