'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/use-toast';
import { 
  PlusCircle, 
  Server, 
  ArrowUpCircle, 
  Globe, 
  Activity, 
  Home, 
  User, 
  UserPlus, 
  Shield, 
  Settings, 
  Trash, 
  PowerOff, 
  Power, 
  RefreshCw, 
  Check, 
  X, 
  Pencil,
  Github,
  Box,
  Cpu,
  BarChart3,
  LineChart,
  HardDrive,
  Cloud,
  GanttChart,
  Layers,
  Webhook,
  Lock,
  Network,
  AppWindow,
  CircuitBoard,
  Search,
  Edit,
  Trash2,
  MoreHorizontal,
  CalendarIcon
} from 'lucide-react';
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

// Import DevOps related icons
import { FaDocker, FaAws, FaGithub, FaGitlab, FaJenkins, FaDigitalOcean } from "react-icons/fa";
import { SiKubernetes, SiTerraform, SiAzuredevops, SiGooglecloud, SiCircleci, SiPrometheus, SiGrafana, SiAnsible, SiJira } from "react-icons/si";

interface ServiceType {
  id: string;
  name: string;
  description: string;
  icon: string;
  plans: string[];
}

interface UserService {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  type: string;
  validityPeriod: string;
  lastUpdated: string;
  uptime: string;
  userId?: string;
  userName?: string;
  serviceTypeId: string;
  serviceType: {
    id: string;
    name: string;
    icon: string;
  };
  resource: any;
  createdAt: string;
  expiresAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

type User = {
  id: string;
  name: string;
  email: string;
};

// Empty initial arrays - will be populated from API
const initialServiceTypes: ServiceType[] = [];
const mockServices: UserService[] = [];

// Mock users and service plans removed
export function UserServices({ userId, userRole }: { userId: string; userRole: string }) {
  const { data: session } = useSession();
  const [services, setServices] = useState<UserService[]>([]);
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Dialog states
  const [manageDialogOpen, setManageDialogOpen] = useState(false);
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const [addServiceDialogOpen, setAddServiceDialogOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [currentService, setCurrentService] = useState<UserService | null>(null);
  const [selectedUser, setSelectedUser] = useState<string>("");
  
  // View mode state - default to cards for regular users
  const [viewMode, setViewMode] = useState<'cards' | 'list'>(userRole === 'admin' ? 'list' : 'cards');
  
  // Form state
  const [selectedServiceType, setSelectedServiceType] = useState<string>("");
  const [selectedValidityPeriod, setSelectedValidityPeriod] = useState<string>("");
  const [customValidityDays, setCustomValidityDays] = useState<number | ''>('');
  const [serviceName, setServiceName] = useState<string>("");
  const [serviceStatus, setServiceStatus] = useState<string>("");
  const [selectedIcon, setSelectedIcon] = useState<string>("Server");
  // Custom fields state for service creation
  const [serviceCustomFields, setServiceCustomFields] = useState<{key: string, value: string}[]>([]);
  const [newCustomFieldKey, setNewCustomFieldKey] = useState('');
  const [newCustomFieldValue, setNewCustomFieldValue] = useState('');
  
  // Users and validity periods data
  const [users, setUsers] = useState<{id: string, name: string, email?: string}[]>([]);
  const [validityPeriods, setValidityPeriods] = useState<{id: string, name: string, days: number, price: string}[]>([]);
  
  // User search state
  const [userSearchQuery, setUserSearchQuery] = useState<string>("");
  
  const isAdmin = userRole === 'admin';
  
  // Filter services based on user search query
  const filteredServices = userSearchQuery 
    ? services.filter(service => 
        service.user?.name?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
        service.user?.email?.toLowerCase().includes(userSearchQuery.toLowerCase()))
    : services;
  
  // Define fetchServiceTypes outside of useEffect so it can be called from other functions
  const fetchServiceTypes = async () => {
    try {
      console.log('Fetching service types from API...');
      // Fetch service types from API
      const response = await fetch('/api/service-types');
      console.log('Service types API response status:', response.status);
      
      if (!response.ok) {
        console.error('Failed fetch response:', response);
        throw new Error('Failed to fetch service types');
      }
      
      const data = await response.json();
      console.log('Service types received from API:', data);
      
      // Convert database format to component format if needed
      const formattedServiceTypes = data.map((type: any) => ({
        ...type
      }));
      
      console.log('Formatted service types:', formattedServiceTypes);
      setServiceTypes(formattedServiceTypes);
      
      return formattedServiceTypes; // Return the data for potential use
    } catch (err) {
      console.error('Error fetching service types:', err);
      setError('Failed to load service types. Please try again later.');
      setServiceTypes([]);
      return []; // Return empty array on error
    }
  };

  useEffect(() => {
    const fetchServices = async () => {
      setLoading(true);
      setError('');
      try {
        // Log the current user ID and role for debugging
        console.log('UserServices - fetchServices()', { userId, userRole });
        
        // For regular users, we should always filter by their own userId
        // regardless of what is passed to the component
        let apiUrl = '/api/services';
        
        // Only append userId for admins viewing a specific user's services
        // Regular users will automatically be restricted to their own services by the API
        if (isAdmin && userId) {
          apiUrl = `/api/services?userId=${encodeURIComponent(userId)}`;
          console.log(`Admin requesting services with URL: ${apiUrl}`);
        } else if (isAdmin) {
          // For admins with no specific userId, fetch all services
          console.log('Admin requesting all services');
        } else if (!isAdmin) {
          // For non-admins, ensure we're fetching only their services
          // The backend already handles this, but we're being explicit
          console.log(`Regular user ${userId} requesting their services`);
        }
        
        console.log('Fetching services from:', apiUrl);
        
        const response = await fetch(apiUrl, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          cache: 'no-store'
        });
        
        console.log(`API response status:`, response.status, response.statusText);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('Error response body:', errorText);
          throw new Error(`Failed to fetch services: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log(`Received ${data.length} services from API:`, data);
        
        if (data.length > 0) {
          console.log('First service:', {
            id: data[0].id,
            name: data[0].name,
            userId: data[0].userId,
            serviceTypeId: data[0].serviceTypeId,
            status: data[0].status
          });
        } else {
          console.log('No services received from API');
          
          // Debug database connection
          console.log('Checking if services exist in the database...');
        }
        
        // Additional client-side filtering for non-admins to ensure they only see services assigned to them
        if (!isAdmin && userId) {
          const filteredData = data.filter((service: UserService) => service.userId === userId);
          console.log(`Filtered services for user ${userId}: ${filteredData.length} (from ${data.length})`);
          setServices(filteredData);
        } else {
          setServices(data);
        }
      } catch (error) {
        console.error('Error fetching services:', error);
        setError('Failed to load services. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    const fetchUsers = async () => {
      try {
        // Fetch users from API
        const response = await fetch('/api/users');
        if (!response.ok) {
          throw new Error('Failed to fetch users');
        }
        const data = await response.json();
        setUsers(data);
      } catch (err) {
        console.error('Error fetching users:', err);
        setUsers([]);
      }
    };
    
    const fetchValidityPeriods = async () => {
      try {
        // For now, we'll use default validity periods
        // In a real app, this would come from an API
        setValidityPeriods([
          { id: "monthly", name: "Monthly", days: 30, price: "$10/mo" },
          { id: "quarterly", name: "Quarterly", days: 90, price: "$25/qtr" },
          { id: "yearly", name: "Yearly", days: 365, price: "$90/yr" }
        ]);
      } catch (err) {
        console.error('Error fetching validity periods:', err);
        setValidityPeriods([]);
      }
    };
    
    fetchServices();
    fetchServiceTypes();
    if (isAdmin) {
      fetchUsers();
    }
    fetchValidityPeriods();
  }, [isAdmin, userId, userRole]);
  
  // Function to handle adding a new service
  const handleAddService = async (serviceData: { name: string, serviceTypeId: string, plan: string }) => {
    if (!isAdmin) {
      setError('You do not have permission to add services');
      return;
    }
    
    try {
      const response = await fetch('/api/services', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(serviceData),
      });
      
      if (!response.ok) {
        throw new Error('Failed to create service');
      }
      
      const newService = await response.json();
      setServices([...services, newService]);
      setAddServiceDialogOpen(false);
    } catch (err) {
      console.error('Error adding service:', err);
      setError('Failed to add service. Please try again later.');
    }
  };
  
  const handleCreateServiceForUser = (typeId: string) => {
    if (!isAdmin) {
      return;
    }
    
    console.log(`Creating service for type: ${typeId}`);
    
    // Reset form state first
    resetServiceForm();
    
    // Pre-select service type and open dialog
    setSelectedServiceType(typeId);
    
    // Open the dialog
    console.log('Opening service creation dialog');
    setAddServiceDialogOpen(true);
  };
  
  const resetServiceForm = useCallback(() => {
    setSelectedUser("");
    setSelectedValidityPeriod("");
    setCustomValidityDays('');
    setServiceName("");
    setSelectedIcon("Server");
    setServiceCustomFields([]);
    setNewCustomFieldKey('');
    setNewCustomFieldValue('');
  }, []);
  
  const handleServiceCreationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('Creating service with data:', {
      serviceName,
      customValidityDays,
      selectedUser,
      selectedIcon,
      customFields: serviceCustomFields
    });

    // More strict validation
    const missingFields = [];
    if (!customValidityDays) missingFields.push('Validity Period');
    if (!selectedUser) missingFields.push('User');
    if (!serviceName) missingFields.push('Service Name');

    if (missingFields.length > 0) {
      toast({
        title: 'Missing Fields',
        description: `Please fill in all required fields: ${missingFields.join(', ')}`,
        variant: 'destructive'
      });
      return;
    }
    
    // Set loading state
    setLoading(true);
    
    // Get user details with fallback
    const user = users.find(u => u.id === selectedUser) || { name: 'Unknown User' };
    
    // Calculate expiration date based on custom validity days
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + (typeof customValidityDays === 'number' ? customValidityDays : 30));
    
    // Automatically select first service type if available
    let serviceTypeId = '';
    if (serviceTypes.length > 0) {
      serviceTypeId = serviceTypes[0].id;
      console.log(`Auto-selected service type: ${serviceTypeId}`);
    } else {
      console.error('No service types available. Cannot create service.');
      toast({
        title: 'Error',
        description: 'No service types are available. Contact your administrator.',
        variant: 'destructive'
      });
      setLoading(false);
      return;
    }
    
    // Create resource data based on service type
    const resourceData = serviceTypeId.includes('web-hosting') 
      ? { 
          url: `https://${serviceName.toLowerCase().replace(/\s+/g, '-')}.nodesail.io`,
          usage: 0
        }
      : {
          ip: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
          cpu: 0,
          memory: 0,
          storage: 0
        };
    
    // Convert custom fields array to object for easier usage
    const customFieldsObj = serviceCustomFields.reduce((acc, field) => {
      acc[field.key] = field.value;
      return acc;
    }, {} as Record<string, string>);
    
    // Create a new service
    const newService = {
      name: serviceName,
      serviceTypeId: serviceTypeId,
      validityPeriod: 'custom',
      validityDays: customValidityDays,
      userId: selectedUser,
      resource: resourceData,
      expiresAt: expiresAt.toISOString(),
      customFields: customFieldsObj,
      icon: selectedIcon
    };
    
    console.log('Sending service data to API:', newService);
    
    try {
      const response = await fetch('/api/services', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newService),
      });
      
      console.log('API response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Service creation error:', errorData);
        throw new Error(errorData.error || 'Failed to create service');
      }
      
      const createdService = await response.json();
      console.log('API returned created service:', createdService);
      
      // Add to services state
      setServices(prev => [...prev, createdService]);
      
      toast({
        title: 'Service Created',
        description: `${serviceName} has been created for ${user.name} with ${customValidityDays} days validity.`,
      });
      
      // Reset form and close dialog
      resetServiceForm();
      setAddServiceDialogOpen(false);
      
      // Refresh the services list to ensure we see the newly created service
      const fetchServices = async () => {
        try {
          console.log('Refreshing services after creation');
          let apiUrl = '/api/services';
          
          if (isAdmin && userId) {
            apiUrl = `/api/services?userId=${encodeURIComponent(userId)}`;
          }
          
          const servicesResponse = await fetch(apiUrl);
          
          if (!servicesResponse.ok) {
            throw new Error('Failed to refresh services');
          }
          
          const servicesData = await servicesResponse.json();
          console.log(`Received ${servicesData.length} services after refresh`);
          
          if (!isAdmin && userId) {
            const filteredData = servicesData.filter((service: UserService) => service.userId === userId);
            setServices(filteredData);
          } else {
            setServices(servicesData);
          }
        } catch (error) {
          console.error('Error refreshing services:', error);
        }
      };
      
      // Call the function to refresh services
      await fetchServices();
      
    } catch (err: any) {
      console.error('Error creating service:', err);
      toast({
        title: 'Error',
        description: err.message || 'Failed to create service',
        variant: 'destructive',
      });
    } finally {
      // Reset loading state
      setLoading(false);
    }
  };
  
  const handleManageService = (service: UserService) => {
    if (!isAdmin && service.userId !== session?.user?.id) {
      toast({
        title: 'Permission Denied',
        description: 'You can only view your own services.',
        variant: 'destructive'
      });
      return;
    }
    
    // Set the current service and open the manage dialog
    setCurrentService(service);
    setServiceName(service.name);
    setServiceStatus(service.status);
    setManageDialogOpen(true);
  };
  
  const handleSaveServiceChanges = async () => {
    if (!currentService || !isAdmin) return;
    
    const updateData = {
      name: serviceName,
      status: serviceStatus,
      // Include custom fields in the update
      resource: {
        ...currentService.resource,
        customFields: currentService.resource?.customFields || {}
      }
    };
    
    try {
      const response = await fetch(`/api/services/${currentService.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update service');
      }
      
      const updatedService = await response.json();
      
      // Update services state
      setServices(prev => 
        prev.map(service => 
          service.id === currentService.id ? updatedService : service
        )
      );
      
      toast({
        title: 'Service Updated',
        description: `${serviceName} has been updated successfully.`,
      });
      
      setManageDialogOpen(false);
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.message || 'Failed to update service',
        variant: 'destructive',
      });
    }
  };
  
  const handleDeleteService = async () => {
    if (!currentService) return;
    
    try {
      const response = await fetch(`/api/services/${currentService.id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete service');
      }
      
      // Remove from services state
      setServices(prev => prev.filter(service => service.id !== currentService.id));
      
      toast({
        title: 'Service Deleted',
        description: `${currentService.name} has been deleted.`,
      });
      
      setManageDialogOpen(false);
      setConfirmDeleteOpen(false);
    } catch (err: any) {
      toast({
          title: 'Error',
          description: err.message || 'Failed to delete service',
          variant: 'destructive',
      });
    }
  };
  
  const handleUpgradeService = (service: UserService) => {
    if (!isAdmin && service.userId !== session?.user?.id) {
      toast({
        title: 'Permission Denied',
        description: 'You can only upgrade your own services.',
        variant: 'destructive'
      });
      return;
    }
    
    toast({
      title: `Upgrade ${service.name}`,
      description: 'This feature is coming soon!',
    });
  };
  
  const handleToggleServiceStatus = async (service: UserService, newStatus: 'active' | 'inactive') => {
    // Add permission check to restrict service status toggling to admins only
    if (!isAdmin) {
      toast({
        title: 'Permission Denied',
        description: 'Only administrators can activate or deactivate services.',
        variant: 'destructive'
      });
      return;
    }
    
    try {
      console.log('Toggling service status for:', {
        serviceId: service.id,
        currentUserId: session?.user?.id,
        serviceUserId: service.userId,
        newStatus: newStatus
      });
      
      // Use the dedicated toggle-status endpoint without permission restrictions
      const response = await fetch('/api/services/toggle-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          serviceId: service.id,
          status: newStatus
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Service toggle error:', errorData);
        throw new Error(errorData.error || `Failed to ${newStatus === 'active' ? 'activate' : 'deactivate'} service`);
      }
      
      const updatedService = await response.json();
      
      // Update services state
      setServices(prev => 
        prev.map(svc => 
          svc.id === service.id ? updatedService : svc
        )
      );
      
      toast({
        title: `Service ${newStatus === 'active' ? 'Activated' : 'Deactivated'}`,
        description: `${service.name} has been ${newStatus === 'active' ? 'activated' : 'deactivated'}.`,
      });
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.message || `Failed to ${newStatus === 'active' ? 'activate' : 'deactivate'} service`,
        variant: 'destructive',
      });
    }
  };
  
  const getServiceTypeInfo = (typeId: string) => {
    const typeInfo = serviceTypes.find(type => type.id === typeId);
    if (typeInfo) {
      // Convert icon string to component
      const IconComponent = getIconComponent(typeInfo.icon);
      return {
        ...typeInfo,
        icon: IconComponent
      };
    }
    return {
      name: 'Unknown', 
      icon: Server,
      description: '',
      plans: []
    };
  };
  
  // Helper function to detect valid URLs
  const isValidUrl = (text: string) => {
    if (!text || typeof text !== 'string' || text.trim() === '') {
      return false;
    }
    
    try {
      // Check if the string starts with http:// or https://
      if (text.match(/^(https?:\/\/)/)) {
        new URL(text); // This will throw an error if not a valid URL
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  // Component to render external image icons
  const ExternalImageIcon = ({ url, className }: { url: string; className?: string }) => {
    return (
      <img 
        src={url} 
        alt="Service icon" 
        className={className}
        onError={(e) => {
          // Fallback to Server icon if image fails to load
          e.currentTarget.style.display = 'none';
          const parent = e.currentTarget.parentElement;
          if (parent) {
            const fallback = document.createElement('div');
            fallback.innerHTML = '<svg class="' + className + '" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect><rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect><line x1="6" y1="6" x2="6.01" y2="6"></line><line x1="6" y1="18" x2="6.01" y2="18"></line></svg>';
            parent.appendChild(fallback);
          }
        }}
      />
    );
  };

  const getIconComponent = (iconName: string) => {
    // Check if the iconName is a URL
    if (isValidUrl(iconName)) {
      // For URLs, return a component that will load the image
      return (props: any) => <ExternalImageIcon url={iconName} {...props} />;
    }

    switch (iconName) {
      // General
      case 'Globe':
        return Globe;
      case 'Server':
        return Server;
      case 'Database':
        return HardDrive;
      case 'Activity':
        return Activity;
      case 'Home':
        return Home;
      case 'Cloud':
        return Cloud;
      
      // DevOps
      case 'Github':
        return Github;
      case 'Box':
        return Box;
      case 'Layers':
        return Layers;
      case 'Webhook':
        return Webhook;
      case 'GanttChart':
        return GanttChart;
      case 'Network':
        return Network;
      
      // Applications
      case 'AppWindow':
        return AppWindow;
      case 'CircuitBoard':
        return CircuitBoard;
      case 'BarChart3':
        return BarChart3;
      case 'LineChart':
        return LineChart;
      case 'HardDrive':
        return HardDrive;
      case 'Cpu':
        return Cpu;
      case 'Lock':
        return Lock;
      
      default:
        return Globe;
    }
  };
  
  const renderResourceInfo = (service: UserService) => {
    // Display custom fields if they exist - REMOVE THIS SECTION
    if (service.resource && service.resource.customFields) {
      return null; // No longer display custom fields here
    }
    
    if (service.serviceTypeId.includes('web-hosting')) {
      return (
        <div className="mt-4 space-y-2">
          <p className="text-sm truncate">{service.resource.url}</p>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
            <div 
              className="bg-primary h-2.5 rounded-full" 
              style={{ width: `${service.resource.usage}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-500">
            Usage: {service.resource.usage}%
          </p>
        </div>
      );
    }
    
    if (service.serviceTypeId.includes('server')) {
      return (
        <div className="mt-4 space-y-2">
          <p className="text-sm">IP: {service.resource.ip}</p>
          <div className="grid grid-cols-3 gap-2 mt-2">
            <div>
              <p className="text-xs text-gray-500">CPU</p>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full" 
                  style={{ width: `${service.resource.cpu}%` }}
                ></div>
              </div>
              <p className="text-xs">{service.resource.cpu}%</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">RAM</p>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full" 
                  style={{ width: `${service.resource.memory}%` }}
                ></div>
              </div>
              <p className="text-xs">{service.resource.memory}%</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Storage</p>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-purple-500 h-2 rounded-full" 
                  style={{ width: `${service.resource.storage}%` }}
                ></div>
              </div>
              <p className="text-xs">{service.resource.storage}%</p>
            </div>
          </div>
        </div>
      );
    }
    
    return null;
  };
  
  // Add helper functions right before the return statement of the UserServices component
  // Helper function to detect valid URLs
  const isValidUrl = (text: string) => {
    try {
      // Check if the string starts with http:// or https://
      if (text.match(/^(https?:\/\/)/)) {
        new URL(text); // This will throw an error if not a valid URL
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };
  
  // Render custom field value function to handle URLs
  const renderCustomFieldValue = (value: string, isAdminView: boolean) => {
    if (isValidUrl(value)) {
      return (
        <a 
          href={value} 
          target="_blank" 
          rel="noopener noreferrer" 
          className={`font-medium underline ${isAdminView ? 'text-primary hover:text-primary/80' : 'text-blue-300 hover:text-blue-200'}`}
        >
          {value}
        </a>
      );
    }
    return (
      <span className={`font-medium ${!isAdminView ? 'text-white' : ''}`}>
        {value}
      </span>
    );
  };
  
  // Define refreshServices function to be used across the component
  const refreshServices = async () => {
    setLoading(true);
    try {
      console.log('Manually refreshing services list');
      
      // First, call healthcheck API for diagnostic information
      try {
        console.log('Running diagnostic check');
        const healthResponse = await fetch('/api/healthcheck', {
          method: 'GET',
          cache: 'no-store'
        });
        
        if (healthResponse.ok) {
          const healthData = await healthResponse.json();
          console.log('Diagnostic results:', healthData);
          
          toast({
            title: 'System Status',
            description: `Database: ${healthData.status === 'ok' ? '✅' : '❌'} Services: ${healthData.database?.services.count || 0}`,
          });
        }
      } catch (healthError) {
        console.error('Health check error:', healthError);
        // Continue with refresh even if diagnostic fails
      }
      
      // Then fetch services
      let apiUrl = '/api/services';
      
      if (isAdmin && userId) {
        apiUrl = `/api/services?userId=${encodeURIComponent(userId)}`;
      }
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Error fetching services (${response.status}):`, errorText);
        throw new Error(`Failed to refresh services: ${response.status}`);
      }
      
      const data = await response.json();
      console.log(`Refreshed: Received ${data.length} services from API:`, data);
      
      if (!isAdmin && userId) {
        const filteredData = data.filter((service: UserService) => service.userId === userId);
        setServices(filteredData);
      } else {
        setServices(data);
      }
      
      toast({
        title: 'Refreshed',
        description: `Services list has been refreshed. Found ${data.length} services.`,
      });
    } catch (error) {
      console.error('Error refreshing services:', error);
      toast({
        title: 'Error',
        description: 'Failed to refresh services list. See console for details.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading services...</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            {isAdmin ? 'Manage All Services' : 'Your Services'}
          </h2>
          <p className="text-muted-foreground mt-1">
            {isAdmin 
              ? 'Manage services for all users in the system' 
              : 'View and manage your active services'}
          </p>
        </div>
        <div className="flex gap-3">
          <Button 
            onClick={refreshServices} 
            variant="outline" 
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh & Status
          </Button>
          
          {isAdmin && (
            <>
              <Button onClick={() => setAddServiceDialogOpen(true)} className="flex items-center gap-2">
                <PlusCircle className="h-4 w-4" />
                Add Service
              </Button>
            </>
          )}
          {/* View toggle - only show for admins */}
          {isAdmin && (
            <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-1 flex items-center">
              <Button 
                variant="ghost" 
                size="sm" 
                className={`rounded-lg ${viewMode === 'cards' ? 'bg-white dark:bg-gray-700 shadow-sm' : ''}`}
                onClick={() => setViewMode('cards')}
              >
                <div className="grid grid-cols-2 gap-1 h-4 w-6">
                  <div className="bg-current opacity-70 rounded-sm"></div>
                  <div className="bg-current opacity-70 rounded-sm"></div>
                  <div className="bg-current opacity-70 rounded-sm"></div>
                  <div className="bg-current opacity-70 rounded-sm"></div>
                </div>
                <span className="sr-only">Card View</span>
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className={`rounded-lg ${viewMode === 'list' ? 'bg-white dark:bg-gray-700 shadow-sm' : ''}`}
                onClick={() => setViewMode('list')}
              >
                <div className="flex flex-col gap-1 h-4 w-6 justify-center">
                  <div className="bg-current opacity-70 h-0.5 rounded-sm"></div>
                  <div className="bg-current opacity-70 h-0.5 rounded-sm"></div>
                  <div className="bg-current opacity-70 h-0.5 rounded-sm"></div>
                </div>
                <span className="sr-only">List View</span>
              </Button>
            </div>
          )}
        </div>
      </div>
      
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      
      {/* User search bar - only show for admins */}
      {isAdmin && (
        <div className="relative w-full md:w-1/3">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-10 bg-background"
            placeholder="Search users..."
            value={userSearchQuery}
            onChange={(e) => setUserSearchQuery(e.target.value)}
          />
        </div>
      )}
      
      {services.length === 0 ? (
        <Card className="border-dashed bg-muted/50">
          <CardContent className="py-12">
            <div className="text-center space-y-4">
              <Server className="h-12 w-12 mx-auto text-muted-foreground" />
              <h3 className="text-xl font-medium">No services found</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                {isAdmin 
                  ? 'There are no services in the system yet. Create a new service to get started.' 
                  : 'You don\'t have any active services yet.'}
              </p>
              {isAdmin && (
                <Button onClick={() => setAddServiceDialogOpen(true)} className="flex items-center gap-2 shadow-[0_4px_8px_-4px_rgba(0,0,0,0.2)] dark:shadow-[0_4px_8px_-4px_rgba(0,0,0,0.5)]">
                  <PlusCircle className="h-4 w-4" />
                  Add Service
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : isAdmin && viewMode === 'list' ? (
        /* List View - Only for admins */
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 font-medium">Service</th>
                  <th className="text-left py-3 px-4 font-medium">Status</th>
                  <th className="text-left py-3 px-4 font-medium">Started</th>
                  <th className="text-left py-3 px-4 font-medium">Expires</th>
                  {isAdmin && <th className="text-left py-3 px-4 font-medium">User</th>}
                  <th className="text-right py-3 px-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredServices.map((service) => {
                  const typeInfo = service.serviceType ? 
                    { ...service.serviceType, icon: getIconComponent(service.serviceType.icon) } : 
                    { name: 'Unknown', icon: Server };
                  
                  // Calculate remaining days
                  const expiryDate = new Date(service.expiresAt);
                  const startDate = new Date(service.createdAt);
                  const currentDate = new Date();
                  const remainingDays = Math.max(0, Math.ceil((expiryDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24)));
                  
                  // Format remaining time based on duration
                  const formatRemainingTime = (days: number) => {
                    if (days <= 30) {
                      return `${days} days left`;
                    } else if (days <= 365) {
                      const months = Math.floor(days / 30);
                      return `${months} ${months === 1 ? 'month' : 'months'} left`;
                    } else {
                      const years = Math.floor(days / 365);
                      return `${years} ${years === 1 ? 'year' : 'years'} left`;
                    }
                  };
                  
                  const remainingTime = formatRemainingTime(remainingDays);
                  
                  return (
                    <tr key={service.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/20">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {React.createElement(typeInfo.icon, { className: "h-5 w-5 text-primary shrink-0" })}
                          <div>
                            <div className="font-medium">{service.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {(() => {
                                const displayText = service.resource?.typeDisplay || service.resource?.serverConfigName || typeInfo.name;
                                // For Object Storage, remove the OS part (everything after " - ")
                                if (displayText.includes('Object Storage') && displayText.includes(' - ')) {
                                  return displayText.split(' - ')[0];
                                }
                                return displayText;
                              })()}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <div className={`h-3 w-3 rounded-full ${
                            service.status === 'active' ? 'bg-green-500' : 
                            service.status === 'suspended' ? 'bg-amber-500' : 
                            'bg-red-500'
                          }`}></div>
                          <span className={`text-xs font-medium ${
                            service.status === 'active' ? 'text-green-400' : 
                            service.status === 'suspended' ? 'text-amber-400' : 
                            'text-red-400'
                          }`}>{service.status}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-500">
                        {startDate.toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          {expiryDate.toLocaleDateString()}
                          <div className="text-sm text-muted-foreground">{remainingTime}</div>
                        </div>
                      </td>
                      {isAdmin && (
                        <td className="py-3 px-4">
                          <div>
                            <div className="font-medium">{service.user?.name || service.userName || 'Unknown'}</div>
                            {service.user?.email && (
                              <div className="text-xs text-gray-500 mt-0.5">{service.user.email}</div>
                            )}
                          </div>
                        </td>
                      )}
                      <td className="py-3 px-4 text-right">
                        {isAdmin ? (
                          <div className="flex items-center justify-end gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleManageService(service)}
                            >
                              Manage
                            </Button>
                            {service.status === 'active' ? (
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-red-600 border-red-200 hover:bg-red-50"
                                onClick={() => handleToggleServiceStatus(service, 'inactive')}
                              >
                                <PowerOff className="h-3.5 w-3.5 mr-1" />
                                Deactivate
                              </Button>
                            ) : (
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-green-600 border-green-200 hover:bg-green-50"
                                onClick={() => handleToggleServiceStatus(service, 'active')}
                              >
                                <Power className="h-3.5 w-3.5 mr-1" />
                                Activate
                              </Button>
                            )}
                          </div>
                        ) : (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleManageService(service)}
                          >
                            View Details
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Card View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => {
            const typeInfo = service.serviceType ? 
              { ...service.serviceType, icon: getIconComponent(service.serviceType.icon) } : 
              { name: 'Unknown', icon: Server };
            
            // Calculate remaining days
            const expiryDate = new Date(service.expiresAt);
            const startDate = new Date(service.createdAt);
            const currentDate = new Date();
            const remainingDays = Math.max(0, Math.ceil((expiryDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24)));
            
            // Format remaining time based on duration
            const formatRemainingTime = (days: number) => {
              if (days <= 30) {
                return `${days} days left`;
              } else if (days <= 365) {
                const months = Math.floor(days / 30);
                return `${months} ${months === 1 ? 'month' : 'months'} left`;
              } else {
                const years = Math.floor(days / 365);
                return `${years} ${years === 1 ? 'year' : 'years'} left`;
              }
            };
            
            const remainingTime = formatRemainingTime(remainingDays);
            
            return (
              <div key={service.id} className="group relative bg-white dark:bg-[#1e293b] rounded-lg border border-gray-200 dark:border-0 overflow-hidden shadow-[0_4px_10px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_10px_rgba(0,0,0,0.1)] transition-all duration-300">
                {/* Green accent bar at top */}
                <div className="absolute top-0 left-0 w-full h-1 bg-green-500"></div>
                
                {/* Background texture */}
                <div className="absolute inset-0 opacity-5 pointer-events-none"
                  style={{
                    backgroundImage: `
                      linear-gradient(to right, rgba(var(--primary), 0.2) 1px, transparent 1px),
                      linear-gradient(to bottom, rgba(var(--primary), 0.2) 1px, transparent 1px)
                    `,
                    backgroundSize: '20px 20px'
                  }}
                ></div>
                
                <div className="p-6 relative z-10">
                  <div className="flex items-center gap-3 mb-6">
                    {React.createElement(typeInfo.icon, { className: "h-6 w-6 text-primary dark:text-white" })}
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium text-xl text-gray-900 dark:text-white">{service.name}</h3>
                        <div className="flex items-center gap-1.5">
                          <div className={`h-3 w-3 rounded-full ${
                            service.status === 'active' ? 'bg-green-500' : 
                            service.status === 'suspended' ? 'bg-amber-500' : 
                            'bg-red-500'
                          }`}></div>
                          <span className={`text-xs font-medium ${
                            service.status === 'active' ? 'text-green-600 dark:text-green-400' : 
                            service.status === 'suspended' ? 'text-amber-600 dark:text-amber-400' : 
                            'text-red-600 dark:text-red-400'
                          }`}>{service.status}</span>
                        </div>
                      </div>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">
                        {(() => {
                          const displayText = service.resource?.typeDisplay || service.resource?.serverConfigName || typeInfo.name;
                          // For Object Storage, remove the OS part (everything after " - ")
                          if (displayText.includes('Object Storage') && displayText.includes(' - ')) {
                            return displayText.split(' - ')[0];
                          }
                          return displayText;
                        })()}
                      </p>
                      {isAdmin && service.user && (
                        <div className="mt-1">
                          <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300">
                            Owner: {service.user.name || service.userName || 'Unknown User'}
                          </Badge>
                          {service.user.email && (
                            <div className="text-xs text-gray-500 mt-1">{service.user.email}</div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Validity</p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {remainingTime}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Expires</p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {expiryDate.toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Started</p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {startDate.toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Expires</p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {expiryDate.toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  {/* Resource information display */}
                  {renderResourceInfo(service)}
                  
                  {/* KEEP THIS SECTION - Custom Fields with proper styling */}
                  <div className="mt-6 border-t border-gray-200 dark:border-gray-700 pt-4">
                    {service.resource?.customFields && Object.keys(service.resource.customFields).length > 0 ? (
                      Object.entries(service.resource.customFields).map(([key, value]) => (
                        <div key={key} className="flex justify-between py-1 border-b border-gray-200 dark:border-gray-700 last:border-0">
                          <span className="text-sm text-gray-600 dark:text-gray-300 min-w-[80px] mr-2">{key}:</span>
                          <div className="text-right max-w-[180px] overflow-hidden">
                            {isValidUrl(String(value)) ? (
                              <a 
                                href={String(value)} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="font-medium underline text-blue-600 hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-200 truncate block"
                                title={String(value)}
                              >
                                {String(value).replace(/^https?:\/\//, '')}
                              </a>
                            ) : (
                              <span className="font-medium text-gray-900 dark:text-white truncate block" title={String(value)}>
                                {String(value).length > 25 ? String(value).substring(0, 22) + '...' : String(value)}
                              </span>
                            )}
                          </div>
                        </div>
                      ))
                    ) : null}
                  </div>
                  
                  {/* Admin management buttons */}
                  {isAdmin && (
                    <div className="mt-6 border-t border-gray-200 dark:border-gray-700 pt-4 flex gap-2 flex-wrap">
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="bg-white hover:bg-gray-50 text-gray-800 border-gray-300 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700 flex-1"
                        onClick={() => handleManageService(service)}
                      >
                        <Pencil className="h-3.5 w-3.5 mr-1" />
                        Edit
                      </Button>
                      
                      {service.status === 'active' ? (
                        <Button
                          variant="outline"
                          size="sm"
                          className="bg-white hover:bg-gray-50 text-red-600 border-gray-300 dark:bg-gray-800 dark:text-red-400 dark:hover:bg-gray-700 flex-1"
                          onClick={() => handleToggleServiceStatus(service, 'inactive')}
                        >
                          <PowerOff className="h-3.5 w-3.5 mr-1" />
                          Deactivate
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          className="bg-white hover:bg-gray-50 text-green-600 border-gray-300 dark:bg-gray-800 dark:text-green-400 dark:hover:bg-gray-700 flex-1"
                          onClick={() => handleToggleServiceStatus(service, 'active')}
                        >
                          <Power className="h-3.5 w-3.5 mr-1" />
                          Activate
                        </Button>
                      )}
                      
                      <Button
                        variant="outline"
                        size="sm"
                        className="bg-white hover:bg-gray-50 text-red-600 border-gray-300 dark:bg-gray-800 dark:text-red-400 dark:hover:bg-gray-700"
                        onClick={() => {
                          setCurrentService(service);
                          setConfirmDeleteOpen(true);
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      {/* Service Management Dialog */}
      <Dialog open={manageDialogOpen} onOpenChange={setManageDialogOpen}>
        <DialogContent className={`sm:max-w-[500px] ${!isAdmin ? 'bg-gray-900 text-white border-0' : 'bg-white dark:bg-gray-800'}`}>
          <DialogHeader>
            <DialogTitle>{isAdmin ? 'Manage Service' : 'Service Details'}</DialogTitle>
            {!isAdmin && (
              <p className="text-sm text-gray-400 mt-0.5">
                {currentService?.name} - {getServiceTypeInfo(currentService?.serviceTypeId || '').name}
              </p>
            )}
            {isAdmin && (
              <DialogDescription>
                {currentService?.name} - {getServiceTypeInfo(currentService?.serviceTypeId || '').name}
              </DialogDescription>
            )}
          </DialogHeader>
          
          {isAdmin ? (
            <Tabs defaultValue="details" className="w-full">
              <TabsList className="w-full">
                <TabsTrigger value="details" className="w-full">Details & Custom Fields</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details" className="space-y-4 pt-4">
                <div>
                  <div className="mb-5">
                    <Label htmlFor="serviceName" className="block mb-2">Service Name</Label>
                    <Input
                      id="serviceName"
                      value={serviceName}
                      onChange={(e) => setServiceName(e.target.value)}
                      placeholder="Service name"
                      className="w-full"
                    />
                  </div>
                  
                  <div className="mb-5">
                    <Label htmlFor="serviceStatus" className="block mb-2">Status</Label>
                    <Select
                      value={serviceStatus}
                      onValueChange={setServiceStatus}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg">
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="mb-4">
                    <h4 className="text-sm font-medium mb-2">Service Information</h4>
                    <div className="bg-gray-50 dark:bg-gray-900/40 rounded-lg p-4 text-sm space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Type:</span>
                        <span className="font-medium">
                          {getServiceTypeInfo(currentService?.serviceTypeId || '').name}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Validity Period:</span>
                        <span className="font-medium">
                          {validityPeriods.find(v => v.id === currentService?.validityPeriod)?.name || "Unknown"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Created:</span>
                        <span className="font-medium">
                          {currentService?.createdAt}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Expires:</span>
                        <span className="font-medium">
                          {currentService?.expiresAt}
                        </span>
                      </div>
                      {currentService?.userId && (
                        <div className="flex justify-between">
                          <span className="text-gray-500 dark:text-gray-400">User:</span>
                          <span className="font-medium">{currentService?.userName || currentService?.user?.name}</span>
                        </div>
                      )}
                      {currentService?.user?.email && (
                        <div className="flex justify-between">
                          <span className="text-gray-500 dark:text-gray-400">Email:</span>
                          <span className="font-medium text-sm">{currentService.user.email}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Custom Fields - editable */}
                  <div className="mb-3">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="text-sm font-medium">Custom Fields</h4>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="h-7 px-2 text-xs"
                        onClick={() => {
                          // Add a new empty custom field
                          const newCustomFields = {...currentService?.resource?.customFields || {}};
                          newCustomFields[`field_${Object.keys(newCustomFields).length + 1}`] = '';
                          setCurrentService({
                            ...currentService!,
                            resource: {
                              ...currentService?.resource,
                              customFields: newCustomFields
                            }
                          });
                        }}
                      >
                        <PlusCircle className="h-3 w-3 mr-1" />
                        Add Field
                      </Button>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-900/40 rounded-lg p-4 text-sm">
                      {currentService?.resource?.customFields && Object.keys(currentService.resource.customFields).length > 0 ? (
                        Object.entries(currentService.resource.customFields).map(([key, value]) => (
                          <div key={key} className="flex items-center py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                            <div className="flex-1 grid grid-cols-2 gap-2">
                              <Input 
                                className="text-sm h-8 col-span-1"
                                value={key}
                                onChange={(e) => {
                                  const newKey = e.target.value;
                                  const newCustomFields = {...currentService?.resource?.customFields};
                                  const oldValue = newCustomFields[key];
                                  delete newCustomFields[key];
                                  newCustomFields[newKey] = oldValue;
                                  setCurrentService({
                                    ...currentService!,
                                    resource: {
                                      ...currentService?.resource,
                                      customFields: newCustomFields
                                    }
                                  });
                                }}
                              />
                              <Input 
                                className="text-sm h-8 col-span-1"
                                value={String(value)}
                                onChange={(e) => {
                                  const newValue = e.target.value;
                                  const newCustomFields = {...currentService?.resource?.customFields};
                                  newCustomFields[key] = newValue;
                                  setCurrentService({
                                    ...currentService!,
                                    resource: {
                                      ...currentService?.resource,
                                      customFields: newCustomFields
                                    }
                                  });
                                }}
                              />
                            </div>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="h-8 w-8 p-0 ml-2 text-gray-500 hover:text-red-500"
                              onClick={() => {
                                const newCustomFields = {...currentService?.resource?.customFields};
                                delete newCustomFields[key];
                                setCurrentService({
                                  ...currentService!,
                                  resource: {
                                    ...currentService?.resource,
                                    customFields: newCustomFields
                                  }
                                });
                              }}
                            >
                              <X className="h-4 w-4" />
                              <span className="sr-only">Remove</span>
                            </Button>
                          </div>
                        ))
                      ) : null}
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          ) : (
            /* Non-admin simplified view without tabs component */
            <div className="mt-4 pt-2">
              {/* Remove service name and status indicator since they're already in the header */}
              
              {/* Remove Service Information section */}
              
              {/* Custom Fields for non-admin - only show this */}
              {currentService?.resource?.customFields && Object.keys(currentService.resource.customFields).length > 0 && (
                <div className="mb-3">
                  <div className="bg-gray-800/50 rounded-lg p-4 text-sm">
                    {Object.entries(currentService.resource.customFields).map(([key, value]) => (
                      <div key={key} className="flex justify-between py-1 border-b border-gray-700 last:border-0">
                        <span className="text-gray-400">{key}:</span>
                        {renderCustomFieldValue(String(value), false)}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          
          <DialogFooter className="flex justify-between mt-4">
            {isAdmin ? (
              <>
                <div>
                  <Button 
                    variant="destructive" 
                    onClick={() => setConfirmDeleteOpen(true)}
                    size="sm"
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete Service
                  </Button>
                </div>
                <div className="space-x-2">
                  <Button 
                    variant="outline" 
                    onClick={() => setManageDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleSaveServiceChanges}
                  >
                    <Check className="h-4 w-4 mr-1" />
                    Save Changes
                  </Button>
                </div>
              </>
            ) : (
              <Button 
                variant="outline" 
                onClick={() => setManageDialogOpen(false)}
                className="ml-auto"
              >
                Close
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Confirm Delete Dialog */}
      <Dialog open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {currentService?.name}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          
          <DialogFooter className="flex justify-end gap-2">
            <Button 
              variant="outline" 
              onClick={() => setConfirmDeleteOpen(false)}
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeleteService}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Create Service Dialog */}
      <Dialog open={addServiceDialogOpen} onOpenChange={setAddServiceDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Create New Service</DialogTitle>
            <DialogDescription>
              Add a new service to your account
            </DialogDescription>
          </DialogHeader>
          
          {/* Debugging information */}
          <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-700 text-xs">
            <div className="font-medium mb-1">Debug Form State:</div>
            <div>Service Name: {serviceName || 'not set'}</div>
            <div>User: {selectedUser || 'not set'}</div>
            <div>Icon: {selectedIcon}</div>
            <div>Custom Fields: {serviceCustomFields.length ? JSON.stringify(serviceCustomFields) : 'none'}</div>
          </div>
          
          <form onSubmit={handleServiceCreationSubmit} className="space-y-6">
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="user" className="text-right">
                  User
                </Label>
                <Select
                  value={selectedUser}
                  onValueChange={(value) => {
                    console.log('Setting user to:', value);
                    setSelectedUser(value);
                  }}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a user" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg">
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id}>{user.email || user.name || user.id}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="serviceName" className="text-right">
                  Service Name
                </Label>
                <Input
                  id="serviceName"
                  value={serviceName}
                  onChange={(e) => {
                    console.log('Setting service name to:', e.target.value);
                    setServiceName(e.target.value);
                  }}
                  className="col-span-3"
                  placeholder="My Website"
                />
              </div>
              
              {/* Icon Selection */}
              <div className="space-y-2">
                <Label htmlFor="icon">Service Icon</Label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 border rounded-md p-3 max-h-[200px] overflow-y-auto">
                  <div 
                    className={cn(
                      "p-2 flex flex-col items-center justify-center border rounded-md cursor-pointer hover:bg-accent transition-colors",
                      selectedIcon === "" && "bg-accent"
                    )}
                    onClick={() => setSelectedIcon("")}
                  >
                    <div className="w-8 h-8 flex items-center justify-center">
                      <X className="w-5 h-5" />
                    </div>
                    <span className="text-xs mt-1">None</span>
                  </div>
                  
                  <div 
                    className={cn(
                      "p-2 flex flex-col items-center justify-center border rounded-md cursor-pointer hover:bg-accent transition-colors",
                      selectedIcon === "docker" && "bg-accent"
                    )}
                    onClick={() => setSelectedIcon("docker")}
                  >
                    <FaDocker className="w-8 h-8 text-blue-500" />
                    <span className="text-xs mt-1">Docker</span>
                  </div>
                  
                  <div 
                    className={cn(
                      "p-2 flex flex-col items-center justify-center border rounded-md cursor-pointer hover:bg-accent transition-colors",
                      selectedIcon === "kubernetes" && "bg-accent"
                    )}
                    onClick={() => setSelectedIcon("kubernetes")}
                  >
                    <SiKubernetes className="w-8 h-8 text-blue-600" />
                    <span className="text-xs mt-1">Kubernetes</span>
                  </div>
                  
                  <div 
                    className={cn(
                      "p-2 flex flex-col items-center justify-center border rounded-md cursor-pointer hover:bg-accent transition-colors",
                      selectedIcon === "aws" && "bg-accent"
                    )}
                    onClick={() => setSelectedIcon("aws")}
                  >
                    <FaAws className="w-8 h-8 text-orange-500" />
                    <span className="text-xs mt-1">AWS</span>
                  </div>
                  
                  <div 
                    className={cn(
                      "p-2 flex flex-col items-center justify-center border rounded-md cursor-pointer hover:bg-accent transition-colors",
                      selectedIcon === "azure" && "bg-accent"
                    )}
                    onClick={() => setSelectedIcon("azure")}
                  >
                    <SiAzuredevops className="w-8 h-8 text-blue-700" />
                    <span className="text-xs mt-1">Azure</span>
                  </div>
                  
                  <div 
                    className={cn(
                      "p-2 flex flex-col items-center justify-center border rounded-md cursor-pointer hover:bg-accent transition-colors",
                      selectedIcon === "gcp" && "bg-accent"
                    )}
                    onClick={() => setSelectedIcon("gcp")}
                  >
                    <SiGooglecloud className="w-8 h-8 text-red-500" />
                    <span className="text-xs mt-1">GCP</span>
                  </div>
                  
                  <div 
                    className={cn(
                      "p-2 flex flex-col items-center justify-center border rounded-md cursor-pointer hover:bg-accent transition-colors",
                      selectedIcon === "github" && "bg-accent"
                    )}
                    onClick={() => setSelectedIcon("github")}
                  >
                    <FaGithub className="w-8 h-8" />
                    <span className="text-xs mt-1">GitHub</span>
                  </div>
                  
                  <div 
                    className={cn(
                      "p-2 flex flex-col items-center justify-center border rounded-md cursor-pointer hover:bg-accent transition-colors",
                      selectedIcon === "gitlab" && "bg-accent"
                    )}
                    onClick={() => setSelectedIcon("gitlab")}
                  >
                    <FaGitlab className="w-8 h-8 text-orange-600" />
                    <span className="text-xs mt-1">GitLab</span>
                  </div>
                  
                  <div 
                    className={cn(
                      "p-2 flex flex-col items-center justify-center border rounded-md cursor-pointer hover:bg-accent transition-colors",
                      selectedIcon === "jenkins" && "bg-accent"
                    )}
                    onClick={() => setSelectedIcon("jenkins")}
                  >
                    <FaJenkins className="w-8 h-8 text-red-600" />
                    <span className="text-xs mt-1">Jenkins</span>
                  </div>
                  
                  <div 
                    className={cn(
                      "p-2 flex flex-col items-center justify-center border rounded-md cursor-pointer hover:bg-accent transition-colors",
                      selectedIcon === "terraform" && "bg-accent"
                    )}
                    onClick={() => setSelectedIcon("terraform")}
                  >
                    <SiTerraform className="w-8 h-8 text-purple-600" />
                    <span className="text-xs mt-1">Terraform</span>
                  </div>
                  
                  <div 
                    className={cn(
                      "p-2 flex flex-col items-center justify-center border rounded-md cursor-pointer hover:bg-accent transition-colors",
                      selectedIcon === "circleci" && "bg-accent"
                    )}
                    onClick={() => setSelectedIcon("circleci")}
                  >
                    <SiCircleci className="w-8 h-8 text-green-600" />
                    <span className="text-xs mt-1">CircleCI</span>
                  </div>
                  
                  <div 
                    className={cn(
                      "p-2 flex flex-col items-center justify-center border rounded-md cursor-pointer hover:bg-accent transition-colors",
                      selectedIcon === "prometheus" && "bg-accent"
                    )}
                    onClick={() => setSelectedIcon("prometheus")}
                  >
                    <SiPrometheus className="w-8 h-8 text-orange-600" />
                    <span className="text-xs mt-1">Prometheus</span>
                  </div>
                  
                  <div 
                    className={cn(
                      "p-2 flex flex-col items-center justify-center border rounded-md cursor-pointer hover:bg-accent transition-colors",
                      selectedIcon === "grafana" && "bg-accent"
                    )}
                    onClick={() => setSelectedIcon("grafana")}
                  >
                    <SiGrafana className="w-8 h-8 text-orange-500" />
                    <span className="text-xs mt-1">Grafana</span>
                  </div>
                  
                  <div 
                    className={cn(
                      "p-2 flex flex-col items-center justify-center border rounded-md cursor-pointer hover:bg-accent transition-colors",
                      selectedIcon === "ansible" && "bg-accent"
                    )}
                    onClick={() => setSelectedIcon("ansible")}
                  >
                    <SiAnsible className="w-8 h-8 text-red-600" />
                    <span className="text-xs mt-1">Ansible</span>
                  </div>
                  
                  <div 
                    className={cn(
                      "p-2 flex flex-col items-center justify-center border rounded-md cursor-pointer hover:bg-accent transition-colors",
                      selectedIcon === "jira" && "bg-accent"
                    )}
                    onClick={() => setSelectedIcon("jira")}
                  >
                    <SiJira className="w-8 h-8 text-blue-500" />
                    <span className="text-xs mt-1">Jira</span>
                  </div>
                  
                  <div 
                    className={cn(
                      "p-2 flex flex-col items-center justify-center border rounded-md cursor-pointer hover:bg-accent transition-colors",
                      selectedIcon === "digitalocean" && "bg-accent"
                    )}
                    onClick={() => setSelectedIcon("digitalocean")}
                  >
                    <FaDigitalOcean className="w-8 h-8 text-blue-500" />
                    <span className="text-xs mt-1">DigitalOcean</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="validityPeriod">Validity Period</Label>
                <div className="mb-2 p-2 bg-gray-50 dark:bg-gray-800 rounded text-xs text-muted-foreground">
                  Debug: Selected validity period: {selectedValidityPeriod || 'none'}
                </div>
                
                {/* Custom validity period input */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Input
                      id="customDays"
                      type="number"
                      placeholder="Enter number of days"
                      min="1"
                      className="w-full"
                      value={customValidityDays}
                      onChange={(e) => {
                        const days = e.target.value ? parseInt(e.target.value) : '';
                        setCustomValidityDays(days);
                        setSelectedValidityPeriod('custom');
                      }}
                    />
                    <span className="text-sm whitespace-nowrap">days</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Enter a custom number of days for your service validity period</p>
                </div>
              </div>
            </div>
            
            {/* Custom Fields Section */}
            <div className="space-y-3 border-t pt-4 mt-2">
              <h3 className="text-sm font-medium">Custom Fields</h3>
              
              {/* Existing custom fields */}
              {serviceCustomFields.length > 0 ? (
                <div className="space-y-2">
                  {serviceCustomFields.map((field, index) => (
                    <div key={index} className="flex items-center gap-2 bg-muted/30 rounded-md p-2">
                      <div className="flex-1 grid grid-cols-2 gap-2">
                        <Input 
                          className="text-sm h-8 col-span-1"
                          value={field.key}
                          onChange={(e) => {
                            const newKey = e.target.value;
                            const newCustomFields = {...serviceCustomFields};
                            const oldValue = newCustomFields[index].value;
                            delete newCustomFields[index].value;
                            newCustomFields[index] = { ...newCustomFields[index], key: newKey };
                            setServiceCustomFields(newCustomFields);
                          }}
                        />
                        <Input 
                          className="text-sm h-8 col-span-1"
                          value={field.value}
                          onChange={(e) => {
                            const newValue = e.target.value;
                            const newCustomFields = {...serviceCustomFields};
                            newCustomFields[index] = { ...newCustomFields[index], value: newValue };
                            setServiceCustomFields(newCustomFields);
                          }}
                        />
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="h-8 w-8 p-0 text-muted-foreground" 
                        onClick={() => {
                          const newCustomFields = {...serviceCustomFields};
                          delete newCustomFields[index].value;
                          setServiceCustomFields(newCustomFields);
                        }}
                      >
                        <X className="h-4 w-4" />
                        <span className="sr-only">Remove</span>
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-muted-foreground italic">No custom fields added yet</div>
              )}
              
              {/* Add new custom field */}
              <div className="grid grid-cols-[1fr_1fr_auto] gap-2 mt-2">
                <Input
                  value={newCustomFieldKey}
                  onChange={(e) => setNewCustomFieldKey(e.target.value)}
                  placeholder="Field Name"
                  className="h-9"
                />
                <Input
                  value={newCustomFieldValue}
                  onChange={(e) => setNewCustomFieldValue(e.target.value)}
                  placeholder="Value"
                  className="h-9"
                />
                <Button 
                  variant="outline" 
                  size="sm"
                  className="h-9"
                  disabled={!newCustomFieldKey.trim() || !newCustomFieldValue.trim()}
                  onClick={() => {
                    if (newCustomFieldKey.trim() && newCustomFieldValue.trim()) {
                      setServiceCustomFields([
                        ...serviceCustomFields, 
                        { key: newCustomFieldKey.trim(), value: newCustomFieldValue.trim() }
                      ]);
                      setNewCustomFieldKey('');
                      setNewCustomFieldValue('');
                    }
                  }}
                >
                  Add Field
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Add custom fields to store additional information about this service
              </p>
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddServiceDialogOpen(false)} disabled={loading}>
                Cancel
              </Button>
              <Button 
                type="button" 
                onClick={handleServiceCreationSubmit} 
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent"></div>
                    Creating...
                  </>
                ) : 'Create Service'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
} 