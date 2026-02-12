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
  CalendarIcon,
  Eye,
  EyeOff,
  ListFilter,
  LayoutGrid,
  ExternalLink,
  Filter,
  Calendar,
  FileCode
} from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { cn } from "@/lib/utils";
import { format } from "date-fns";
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
  status: 'active' | 'inactive' | 'pending' | 'suspended' | 'maintenance';
  type: string;
  typeDisplay?: string;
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
    image?: string;
  };
  icon?: string;
  plan?: string;
  customFields?: Record<string, string>;
}

type User = {
  id: string;
  name: string;
  email: string;
  image?: string;
};

// Empty initial arrays - will be populated from API
const initialServiceTypes: ServiceType[] = [];
const mockServices: UserService[] = [];

// Mock users and service plans removed
export function UserServices({ userId, userRole }: { userId: string; userRole: string }) {
  const { data: session } = useSession();
  const [services, setServices] = useState<UserService[]>([]);
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Search and filter states
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedServiceTypes, setSelectedServiceTypes] = useState<string[]>([]);
  const [createdDate, setCreatedDate] = useState<Date | undefined>();
  const [expiryDate, setExpiryDate] = useState<Date | undefined>();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Form state for creating/editing services
  const [serviceName, setServiceName] = useState('');
  const [serviceStatus, setServiceStatus] = useState<'active' | 'inactive' | 'pending' | 'suspended' | 'maintenance'>('active');
  const [serviceType, setServiceType] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('');
  const [selectedServiceType, setSelectedServiceType] = useState('');
  const [serviceCustomFields, setServiceCustomFields] = useState<{ key: string; value: string; }[]>([]);
  const [newCustomFieldKey, setNewCustomFieldKey] = useState('');
  const [newCustomFieldValue, setNewCustomFieldValue] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [saving, setSaving] = useState(false);
  const [currentService, setCurrentService] = useState<UserService | null>(null);

  // UI state
  const [addServiceDialogOpen, setAddServiceDialogOpen] = useState(false);
  const [manageDialogOpen, setManageDialogOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [expandedCredentials, setExpandedCredentials] = useState<Record<string, boolean>>({});

  // Validity period state
  const [validityPeriods, setValidityPeriods] = useState<{ id: string; name: string; days: number; price: string }[]>([]);
  const [selectedValidityPeriod, setSelectedValidityPeriod] = useState<string>('');
  const [customValidityDays, setCustomValidityDays] = useState<string | number>('');

  const isAdmin = userRole === 'admin';

  // Get unique service types from services
  const uniqueServiceTypes = Array.from(
    new Set(services.map(s => s.serviceType?.name).filter(Boolean))
  ) as string[];

  // Advanced filtering logic
  const filteredServices = services.filter(service => {
    // User search filter (for admin)
    if (userSearchQuery && isAdmin) {
      const userQuery = userSearchQuery.toLowerCase();
      const matchesUser = 
        service.user?.name?.toLowerCase().includes(userQuery) ||
        service.user?.email?.toLowerCase().includes(userQuery);
      if (!matchesUser) return false;
    }

    // General search filter (service name, type)
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch = 
        service.name?.toLowerCase().includes(query) ||
        service.serviceType?.name?.toLowerCase().includes(query) ||
        service.id?.toLowerCase().includes(query);
      if (!matchesSearch) return false;
    }

    // Status filter
    if (selectedStatuses.length > 0 && !selectedStatuses.includes(service.status)) {
      return false;
    }

    // Service type filter
    if (selectedServiceTypes.length > 0 && !selectedServiceTypes.includes(service.serviceType?.name || '')) {
      return false;
    }

    // Created date filter - exact date match
    if (createdDate && service.createdAt) {
      const serviceCreatedDate = new Date(service.createdAt);
      const filterDate = new Date(createdDate);
      // Compare only the date part (ignore time)
      if (
        serviceCreatedDate.getFullYear() !== filterDate.getFullYear() ||
        serviceCreatedDate.getMonth() !== filterDate.getMonth() ||
        serviceCreatedDate.getDate() !== filterDate.getDate()
      ) {
        return false;
      }
    }

    // Expiry date filter - exact date match
    if (expiryDate && service.expiresAt) {
      const serviceExpiryDate = new Date(service.expiresAt);
      const filterDate = new Date(expiryDate);
      // Compare only the date part (ignore time)
      if (
        serviceExpiryDate.getFullYear() !== filterDate.getFullYear() ||
        serviceExpiryDate.getMonth() !== filterDate.getMonth() ||
        serviceExpiryDate.getDate() !== filterDate.getDate()
      ) {
        return false;
      }
    }

    return true;
  });

  // Pagination calculations
  const totalPages = Math.ceil(filteredServices.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedServices = filteredServices.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, userSearchQuery, selectedStatuses, selectedServiceTypes, createdDate, expiryDate]);

  // Clear all filters
  const clearAllFilters = () => {
    setSearchQuery("");
    setUserSearchQuery("");
    setSelectedStatuses([]);
    setSelectedServiceTypes([]);
    setCreatedDate(undefined);
    setExpiryDate(undefined);
  };

  // Count active filters
  const activeFiltersCount = 
    (searchQuery ? 1 : 0) +
    (userSearchQuery ? 1 : 0) +
    selectedStatuses.length +
    selectedServiceTypes.length +
    (createdDate ? 1 : 0) +
    (expiryDate ? 1 : 0);

  useEffect(() => {
    // Set the current user ID as the selected user for admins when component mounts
    if (isAdmin && session?.user?.id) {
      setSelectedUser(session.user.id);
    } else if (!isAdmin && userId) {
      // For non-admins, force-select the current user
      setSelectedUser(userId);
    }
  }, [isAdmin, session?.user?.id, userId]);

  // Define functions outside useEffect so they can be called from anywhere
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
        console.log('Filtering services for non-admin user');
        console.log('Current userId:', userId);
        console.log('Services before filter:', data.map((s: UserService) => ({ id: s.id, name: s.name, userId: s.userId, status: s.status })));

        const filteredData = data.filter((service: UserService) => {
          const matches = service.userId === userId;
          if (!matches) {
            console.log(`Service ${service.name} userId mismatch: ${service.userId} !== ${userId}`);
          }
          return matches;
        });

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
    fetchServices();
    fetchServiceTypes();
    console.log('UserServices useEffect - isAdmin:', isAdmin, 'userId:', userId, 'userRole:', userRole);
    if (isAdmin) {
      fetchUsers();
    }
    fetchValidityPeriods();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, userId, userRole]);

  const fetchUsers = async () => {
    try {
      console.log('Fetching users from API with credentials...');
      // Fetch users from API
      const response = await fetch('/api/users', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      console.log('Users API response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Users API error response:', errorText);
        throw new Error(`Failed to fetch users: ${response.status} ${response.statusText}`);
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
    console.log(`Creating service for type: ${typeId}`);

    // Reset form state first
    resetServiceForm();

    // Pre-select service type and open dialog
    setSelectedServiceType(typeId);

    // Open the dialog
    console.log('Opening service creation dialog');
    setAddServiceDialogOpen(true);
  };

  const resetServiceForm = () => {
    setServiceName('');
    setServiceType('');
    setSelectedIcon('');
    setSelectedValidityPeriod('');
    setCustomValidityDays('');
    setServiceCustomFields([]);
    setNewCustomFieldKey('');
    setNewCustomFieldValue('');
    setSelectedUser('');
    setAddServiceDialogOpen(false);
  };

  const handleServiceCreationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      // Validations
      if (!serviceName.trim()) {
        toast({
          title: "Error",
          description: "Service name is required",
          variant: "destructive",
        });
        setSaving(false);
        return;
      }

      // Find matching service type by name (case insensitive)
      const typeNameLower = serviceType.trim().toLowerCase();
      const matchingServiceType = serviceTypes.find(
        (st) => st.name.toLowerCase() === typeNameLower
      );

      let serviceTypeId: string;

      if (matchingServiceType) {
        // Use the matching service type's ID
        serviceTypeId = matchingServiceType.id;
      } else {
        // If no match found, create a custom service type on the fly
        // We'll use a special ID format for custom types
        serviceTypeId = "custom";
      }

      // Prepare custom fields
      const customFields: Record<string, any> = {};
      serviceCustomFields.forEach((field) => {
        if (field.key.trim() && field.value.trim()) {
          customFields[field.key.trim()] = field.value.trim();
        }
      });

      // Calculate expiry date based on customValidityDays
      let expiryDate = null;
      // Always use customValidityDays if it has a value
      if (customValidityDays) {
        const date = new Date();
        date.setDate(date.getDate() + parseInt(customValidityDays.toString()));
        expiryDate = date.toISOString();
        console.log(`Using custom validity period: ${customValidityDays} days, expiry: ${expiryDate}`);
      } else {
        // Default 30 days only if no custom value
        const date = new Date();
        date.setDate(date.getDate() + 30);
        expiryDate = date.toISOString();
        console.log(`Using default validity period: 30 days, expiry: ${expiryDate}`);
      }

      const serviceData: any = {
        name: serviceName.trim(),
        serviceTypeId: serviceTypeId,
        typeDisplay: serviceType.trim() || "Custom", // Use custom type name
        icon: selectedIcon || null,
        customFields,
        // Always include the expiryDate
        expiresAt: expiryDate,
        // Store the validityPeriod in the resource
        resource: {
          validityPeriod: `${customValidityDays || 30} days`,
          typeDisplay: serviceType.trim() || "Custom"
        }
      };

      // If admin is creating service for another user
      if (isAdmin && selectedUser) {
        serviceData.userId = selectedUser;
      }

      console.log('Creating service with data:', serviceData);

      const response = await fetch('/api/services', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(serviceData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Service creation error:', errorData);
        throw new Error(errorData.error || 'Failed to create service');
      }

      const newService = await response.json();

      // Update services state
      setServices(prev => [...prev, newService]);

      // Reset form and close dialog
      resetServiceForm();
      setAddServiceDialogOpen(false);

      toast({
        title: 'Service Created',
        description: `${serviceName} has been created successfully.`,
      });
    } catch (err: any) {
      console.error('Service creation error:', err);
      toast({
        title: 'Error',
        description: err.message || 'Failed to create service',
        variant: 'destructive'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveServiceChanges = async () => {
    if (!currentService) return;

    try {
      console.log('Current service before update:', currentService);
      console.log('Custom fields before update:', currentService.resource?.customFields);

      // Ensure custom fields are properly extracted and included
      const customFields = currentService.resource?.customFields || {};
      console.log('Extracted custom fields:', customFields);

      // Calculate expiry date if validity period was changed
      let expiresAt = currentService.expiresAt;
      if (customValidityDays) {
        const createdDate = new Date(currentService.createdAt);
        const date = new Date(createdDate);
        date.setDate(date.getDate() + (customValidityDays as number));
        expiresAt = date.toISOString();
      }

      // Prepare updated service data with explicit structure
      const updatedService = {
        id: currentService.id,
        name: serviceName,
        status: serviceStatus,
        serviceTypeId: currentService.serviceTypeId,
        userId: currentService.userId,
        expiresAt: expiresAt,
        icon: selectedIcon || null, // Include the icon URL
        resource: {
          ...currentService.resource,
          customFields: customFields,
          typeDisplay: serviceType, // Include the custom service type
          validityPeriod: `${customValidityDays} days` // Include validity period
        }
      };

      console.log('Sending updated service data:', JSON.stringify(updatedService, null, 2));

      // Use a timeout to make sure UI doesn't lock up
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

      const response = await fetch(`/api/services/${currentService.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedService),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        let errorMessage = `Server returned ${response.status}`;

        try {
          const errorData = await response.json();
          console.error('Service update error response:', errorData);
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (parseErr) {
          console.error('Error parsing error response:', parseErr);
        }

        throw new Error(`Failed to update service: ${errorMessage}`);
      }

      const updatedServiceData = await response.json();
      console.log('Service updated successfully:', updatedServiceData);

      // Update the services list with the updated service
      setServices(services.map(service =>
        service.id === updatedServiceData.id ? updatedServiceData : service
      ));

      // Close the dialog
      setManageDialogOpen(false);

      toast({
        title: 'Service Updated',
        description: `${updatedServiceData.name} has been updated successfully.`,
      });
    } catch (err) {
      console.error('Error updating service:', err);
      toast({
        title: 'Error',
        description: err instanceof Error ? err.message : 'Failed to update service. Please try again later.',
        variant: 'destructive'
      });
    }
  };

  // Simple URL validation helper
  const isValidUrl = (text: string) => {
    if (!text || typeof text !== 'string') return false;
    try {
      new URL(text);
      return text.startsWith('http://') || text.startsWith('https://');
    } catch {
      return false;
    }
  };

  const getIconComponent = (iconName: string) => {

    // Original switch case for built-in icons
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
      case 'FileCode':
        return FileCode;
      case 'FileText':
        return FileCode; // Use FileCode for FileText as well
      case 'CloudCog':
        return Cloud; // CloudCog not imported, use Cloud

      default:
        return Globe;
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

  const handleManageService = (service: UserService) => {
    // Update the currentService state
    setCurrentService(service);

    // Initialize form fields with service data
    setServiceName(service.name);
    setServiceStatus(service.status);

    // Set icon from service.icon
    setSelectedIcon(service.icon || '');

    // Set service type from resource.typeDisplay or serviceType.name
    setServiceType(service.resource?.typeDisplay ||
      (service.serviceType ? service.serviceType.name : 'Custom'));

    // Calculate validity period in days
    if (service.expiresAt && service.createdAt) {
      const expiryDate = new Date(service.expiresAt);
      const createdDate = new Date(service.createdAt);
      const daysDiff = Math.ceil((expiryDate.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
      setCustomValidityDays(daysDiff);
    } else {
      setCustomValidityDays(30); // Default to 30 days
    }

    // Open the dialog
    setManageDialogOpen(true);
  };

  const handleToggleServiceStatus = async (service: UserService, newStatus: 'active' | 'inactive' | 'pending' | 'suspended') => {
    try {
      const response = await fetch(`/api/services/${service.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update service status');
      }

      const updatedService = await response.json();

      // Update the services list with the updated service
      setServices(services.map(s =>
        s.id === updatedService.id ? updatedService : s
      ));

      toast({
        title: 'Status Updated',
        description: `${service.name} is now ${newStatus}.`,
      });
    } catch (err) {
      console.error('Error toggling service status:', err);
      toast({
        title: 'Error',
        description: 'Failed to update service status.',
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
        throw new Error('Failed to delete service');
      }

      // Remove the service from the list
      setServices(services.filter(service => service.id !== currentService.id));

      // Close the dialogs
      setConfirmDeleteOpen(false);
      setManageDialogOpen(false);

      toast({
        title: 'Service Deleted',
        description: `${currentService.name} has been deleted.`,
      });
    } catch (err) {
      console.error('Error deleting service:', err);
      toast({
        title: 'Error',
        description: 'Failed to delete service.',
        variant: 'destructive',
      });
    }
  };

  // Modify handleViewCredentials to toggle expanded state instead of opening a dialog
  const handleViewCredentials = (service: UserService) => {
    if (service.resource?.customFields) {
      // Toggle the expanded state for this service
      setExpandedCredentials(prev => ({
        ...prev,
        [service.id]: !prev[service.id]
      }));
    }
  };

  // Add a function to copy credential values to clipboard
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Copied!",
        description: "Value copied to clipboard",
        duration: 2000,
      });
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  };

  // Component to render service icons consistently
  const ServiceIcon = ({ service, className = "h-5 w-5 text-primary shrink-0" }: {
    service: UserService,
    className?: string
  }) => {
    // Priority 1: Free tier services always use Box icon
    if (service.plan === 'free') {
      return <Box className={className} />;
    }
    
    // Priority 2: Server services (Virtual Server, Dedicated Server, Storage Server, etc.) use Server icon
    const serverTypes = ['Virtual Server', 'Dedicated Server', 'Storage Server', 'Bare Metal Server', 'Object Storage'];
    const serviceTypeName = service.resource?.typeDisplay || service.resource?.serverConfigName || service.serviceType?.name || '';
    const isServerService = serverTypes.some(type => serviceTypeName.includes(type));
    
    if (isServerService) {
      return <Server className={className} />;
    }
    
    // Priority 3: Domain services use Globe icon (check if icon is explicitly Globe)
    if (service.icon === 'Globe') {
      return <Globe className={className} />;
    }
    
    // Priority 4: Check if service has a direct icon
    if (service.icon) {
      const IconComponent = getIconComponent(service.icon);
      return <IconComponent className={className} />;
    }
    
    // Priority 5: Check if serviceType has an icon
    if (service.serviceType?.icon) {
      const IconComponent = getIconComponent(service.serviceType.icon);
      return <IconComponent className={className} />;
    }
    
    // Priority 6: Default to Server icon
    return <Server className={className} />;
  };

  // Always render the main content immediately, let data load in background
  // Individual components handle their own loading states

  return (
    <div className="space-y-8">

      {/* Header Section */}
      <div className="flex justify-end items-center gap-3 mb-6">
        {isAdmin && (
          <Button
            onClick={() => setAddServiceDialogOpen(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white dark:bg-blue-600 dark:hover:bg-blue-700 shadow-md"
          >
            <PlusCircle className="h-4 w-4" />
            Add Service
          </Button>
        )}
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Search and Filters */}
      <div className="space-y-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Service Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-10 bg-background"
              placeholder="Search...."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* User Search - Admin Only */}
          {isAdmin && (
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-10 bg-background"
                placeholder="Search...."
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
              />
            </div>
          )}

          {/* Status Filter */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                Status
                {selectedStatuses.length > 0 && (
                  <Badge variant="secondary" className="ml-1 rounded-full px-1.5 py-0.5 text-xs">
                    {selectedStatuses.length}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-56" align="start">
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Filter by Status</h4>
                {['active', 'pending', 'suspended', 'inactive'].map((status) => (
                  <label key={status} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedStatuses.includes(status)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedStatuses([...selectedStatuses, status]);
                        } else {
                          setSelectedStatuses(selectedStatuses.filter(s => s !== status));
                        }
                      }}
                      className="rounded border-gray-300"
                    />
                    <span className="text-sm capitalize">{status}</span>
                  </label>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          {/* Created Date Filter */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Calendar className="h-4 w-4" />
                Created
                {createdDate && (
                  <Badge variant="secondary" className="ml-1 rounded-full px-1.5 py-0.5 text-xs">
                    1
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <CalendarComponent
                mode="single"
                selected={createdDate}
                onSelect={setCreatedDate}
              />
              {createdDate && (
                <div className="p-3 pt-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCreatedDate(undefined)}
                    className="w-full"
                  >
                    Clear
                  </Button>
                </div>
              )}
            </PopoverContent>
          </Popover>

          {/* Expiry Date Filter */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Calendar className="h-4 w-4" />
                Expiry
                {expiryDate && (
                  <Badge variant="secondary" className="ml-1 rounded-full px-1.5 py-0.5 text-xs">
                    1
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <CalendarComponent
                mode="single"
                selected={expiryDate}
                onSelect={setExpiryDate}
              />
              {expiryDate && (
                <div className="p-3 pt-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setExpiryDate(undefined)}
                    className="w-full"
                  >
                    Clear
                  </Button>
                </div>
              )}
            </PopoverContent>
          </Popover>

          {/* Refresh Button */}
          <Button
            onClick={refreshServices}
            variant="outline"
            className="gap-2"
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Active Filters Display */}
        {activeFiltersCount > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-muted-foreground">Active filters:</span>
            {searchQuery && (
              <Badge variant="secondary" className="gap-1">
                Search: {searchQuery}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => setSearchQuery("")}
                />
              </Badge>
            )}
            {userSearchQuery && (
              <Badge variant="secondary" className="gap-1">
                User: {userSearchQuery}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => setUserSearchQuery("")}
                />
              </Badge>
            )}
            {selectedStatuses.map(status => (
              <Badge key={status} variant="secondary" className="gap-1">
                Status: {status}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => setSelectedStatuses(selectedStatuses.filter(s => s !== status))}
                />
              </Badge>
            ))}
            {createdDate && (
              <Badge variant="secondary" className="gap-1">
                Created: {format(createdDate, "PP")}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => setCreatedDate(undefined)}
                />
              </Badge>
            )}
            {expiryDate && (
              <Badge variant="secondary" className="gap-1">
                Expiry: {format(expiryDate, "PP")}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => setExpiryDate(undefined)}
                />
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
              className="h-6 px-2 text-xs"
            >
              Clear all
            </Button>
          </div>
        )}
      </div>

      {/* Table container - always show structure */}
      <div className="bg-white dark:bg-gray-900 rounded-lg border-2 border-gray-300 dark:border-gray-700 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead className="bg-gray-100 dark:bg-gray-800 border-b-2 border-gray-300 dark:border-gray-700">
              <tr>
                <th className="text-left py-3 px-2 sm:py-4 sm:px-6 font-semibold text-gray-800 dark:text-gray-100 text-xs sm:text-sm">
                  Service
                </th>
                <th className="text-left py-3 px-2 sm:py-4 sm:px-6 font-semibold text-gray-800 dark:text-gray-100 text-xs sm:text-sm">
                  Created
                </th>
                <th className="text-left py-3 px-2 sm:py-4 sm:px-6 font-semibold text-gray-800 dark:text-gray-100 text-xs sm:text-sm">
                  Expires
                </th>
                <th className="text-left py-3 px-2 sm:py-4 sm:px-6 font-semibold text-gray-800 dark:text-gray-100 text-xs sm:text-sm">
                  Price
                </th>
                {isAdmin && (
                  <th className="text-left py-3 px-2 sm:py-4 sm:px-6 font-semibold text-gray-800 dark:text-gray-100 text-xs sm:text-sm">
                    User
                  </th>
                )}
                <th className="text-left py-3 px-2 sm:py-4 sm:px-6 font-semibold text-gray-800 dark:text-gray-100 text-xs sm:text-sm">
                  Status
                </th>
                <th className="text-right py-3 px-2 sm:py-4 sm:px-6 font-semibold text-gray-800 dark:text-gray-100 text-xs sm:text-sm">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-300 dark:divide-gray-700 bg-white dark:bg-gray-900">
              {loading ? (
                /* Loading skeleton rows - only in table body */
                Array.from({ length: 3 }).map((_, index) => (
                  <tr key={`skeleton-${index}`} className="animate-pulse">
                    <td className="py-3 px-2 sm:py-4 sm:px-6">
                      <div className="flex items-center gap-2 sm:gap-4">
                        <div className="h-6 w-6 sm:h-8 sm:w-8 bg-gray-200 dark:bg-gray-700 rounded"></div>
                        <div className="space-y-2">
                          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
                          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-2 sm:py-4 sm:px-6">
                      <div className="space-y-1">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
                      </div>
                    </td>
                    <td className="py-3 px-2 sm:py-4 sm:px-6">
                      <div className="space-y-1">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
                        <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                      </div>
                    </td>
                    {isAdmin && (
                      <td className="py-3 px-2 sm:py-4 sm:px-6">
                        <div className="flex items-center gap-2">
                          <div className="h-6 w-6 sm:h-8 sm:w-8 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                          <div className="space-y-1">
                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-24 hidden sm:block"></div>
                          </div>
                        </div>
                      </td>
                    )}
                    <td className="py-3 px-2 sm:py-4 sm:px-6">
                      <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
                    </td>
                    <td className="py-3 px-2 sm:py-4 sm:px-6">
                      <div className="flex items-center justify-end gap-2">
                        <div className="h-7 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
                        <div className="h-7 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                      </div>
                    </td>
                  </tr>
                ))
              ) : services.length === 0 ? (
                /* Empty state in table body */
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} className="py-12">
                    <div className="text-center space-y-4">
                      <Server className="h-12 w-12 mx-auto text-muted-foreground" />
                      <h3 className="text-xl font-medium">No services found</h3>
                      <p className="text-muted-foreground max-w-md mx-auto">
                        {isAdmin
                          ? 'There are no services in the system yet. Create a new service to get started.'
                          : 'You don\'t have any active services yet.'}
                      </p>
                      {isAdmin && (
                        <Button
                          onClick={() => setAddServiceDialogOpen(true)}
                          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white dark:bg-blue-600 dark:hover:bg-blue-700 shadow-md"
                        >
                          <PlusCircle className="h-4 w-4" />
                          Add Service
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : paginatedServices.length === 0 ? (
                /* No services found */
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} className="py-8 text-center text-muted-foreground">
                    {activeFiltersCount > 0 ? "No services found matching your filters" : "No services found"}
                  </td>
                </tr>
              ) : (
                /* Actual service data */
                paginatedServices.map((service) => {
                  // Icons are now hardcoded to Globe

                  // First try to use service's direct icon if available, otherwise fall back to service type's icon
                  const iconComponent = service.icon ? getIconComponent(service.icon) :
                    (service.serviceType ? getIconComponent(service.serviceType.icon) : Server);

                  const typeInfo = service.serviceType ?
                    { ...service.serviceType, icon: iconComponent } :
                    { name: 'Unknown', icon: iconComponent };

                  // Calculate remaining days
                  const expiryDate = new Date(service.expiresAt);
                  const startDate = new Date(service.createdAt);
                  const currentDate = new Date();
                  const remainingDays = Math.max(0, Math.ceil((expiryDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24)));
                  
                  // Format remaining time based on duration
                  const formatRemainingTime = (days: number) => {
                    if (days <= 30) {
                      return { full: `${days} days left`, short: `${days}d` };
                    } else if (days <= 365) {
                      const months = Math.floor(days / 30);
                      return { full: `${months} ${months === 1 ? 'month' : 'months'} left`, short: `${months}mo` };
                    } else {
                      const years = Math.floor(days / 365);
                      return { full: `${years} ${years === 1 ? 'year' : 'years'} left`, short: `${years}y` };
                    }
                  };
                  
                  const remainingTime = formatRemainingTime(remainingDays);

                  return (
                    <React.Fragment key={service.id}>
                      <tr className="hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors duration-200 group border-b border-gray-200 dark:border-gray-700">
                        <td className="py-3 px-2 sm:py-4 sm:px-6">
                          <div className="flex items-center gap-2 sm:gap-4">
                            <div className="flex-shrink-0">
                              <ServiceIcon service={service} className="h-6 w-6 sm:h-8 sm:w-8 text-gray-700 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200" />
                            </div>
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="font-semibold text-gray-900 dark:text-gray-100 text-sm sm:text-base group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-200">
                                {service.name}
                              </div>
                              <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-mono">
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
                        <td className="py-3 px-2 sm:py-4 sm:px-6">
                          <div className="text-xs sm:text-sm text-gray-700 dark:text-gray-400 space-y-1">
                            <div className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-200">
                              {startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </div>
                            <div className="text-xs text-gray-600 dark:text-gray-500">
                              {startDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-2 sm:py-4 sm:px-6">
                          <div className="space-y-1 sm:space-y-2">
                            {/* Check if this is a custom application with timeline */}
                            {service.serviceType?.name === 'Custom Application' && service.resource?.timeline ? (
                              <>
                                <div className="font-medium text-gray-900 dark:text-gray-100 text-xs sm:text-sm group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-200">
                                  Timeline
                                </div>
                                <div className="text-xs font-medium px-2 py-1 rounded inline-block max-w-fit text-blue-700 bg-blue-100 dark:text-blue-300 dark:bg-blue-900/30">
                                  {service.resource.timeline} {parseInt(service.resource.timeline) === 1 ? 'month' : 'months'}
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="font-medium text-gray-900 dark:text-gray-100 text-xs sm:text-sm group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-200">
                                  {expiryDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </div>
                                <div className={`text-xs font-medium px-2 py-1 rounded inline-block max-w-fit ${remainingDays > 30 ? 'text-blue-700 bg-blue-100 dark:text-blue-300 dark:bg-blue-900/30' :
                                  remainingDays > 7 ? 'text-amber-700 bg-amber-100 dark:text-amber-300 dark:bg-amber-900/30' :
                                    'text-red-700 bg-red-100 dark:text-red-300 dark:bg-red-900/30'
                                  }`}>
                                  <span className="hidden xs:inline">{remainingTime.full}</span>
                                  <span className="xs:hidden">{remainingTime.short}</span>
                                </div>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-2 sm:py-4 sm:px-6">
                          <div className="font-semibold text-gray-900 dark:text-gray-100 text-sm sm:text-base group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-200">
                            {/* Check if this is a custom application with budget */}
                            {service.serviceType?.name === 'Custom Application' && service.resource?.budget ? (
                              `$${service.resource.budget}`
                            ) : (
                              `$${service.resource?.price || service.resource?.totalPrice || 0}`
                            )}
                          </div>
                        </td>
                        {isAdmin && (
                          <td className="py-3 px-2 sm:py-4 sm:px-6">
                            <div className="flex items-center gap-2 sm:gap-3">
                              <Avatar className="h-6 w-6 sm:h-8 sm:w-8 border border-gray-200 dark:border-gray-600 group-hover:border-blue-300 dark:group-hover:border-blue-500 transition-colors duration-200">
                                <AvatarImage src={service.user?.image} />
                                <AvatarFallback className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs font-medium group-hover:bg-blue-100 dark:group-hover:bg-blue-800/30 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-200">
                                  {(service.user?.name || service.userName || 'U').charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="font-medium text-gray-900 dark:text-gray-100 text-xs sm:text-sm group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-200 truncate">
                                  {service.user?.name || service.userName || 'Unknown'}
                                </div>
                                {service.user?.email && (
                                  <div className="text-xs text-gray-500 dark:text-gray-400 truncate hidden sm:block">
                                    {service.user.email}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                        )}
                        <td className="py-3 px-2 sm:py-4 sm:px-6">
                          <div className="flex items-center gap-1 sm:gap-2">
                            <span className={`text-xs sm:text-sm font-medium capitalize px-2 py-1 rounded max-w-fit ${service.status === 'active' && remainingDays > 0 ? 'text-green-700 bg-green-100 dark:text-green-300 dark:bg-green-900/30' :
                              service.status === 'active' && remainingDays <= 0 ? 'text-orange-700 bg-orange-100 dark:text-orange-300 dark:bg-orange-900/30' :
                                service.status === 'pending' ? 'text-blue-700 bg-blue-100 dark:text-blue-300 dark:bg-blue-900/30' :
                                  service.status === 'maintenance' ? 'text-yellow-700 bg-yellow-100 dark:text-yellow-300 dark:bg-yellow-900/30' :
                                    service.status === 'suspended' ? 'text-red-700 bg-red-100 dark:text-red-300 dark:bg-red-900/30' :
                                      'text-gray-700 bg-gray-100 dark:text-gray-300 dark:bg-gray-900/30'
                              }`}>
                              <span className="hidden xs:inline">
                                {service.status === 'active' && remainingDays <= 0 ? 'Expired' :
                                  service.status === 'maintenance' ? 'Processing' :
                                    service.status}
                              </span>
                              <span className="xs:hidden">
                                {service.status === 'active' && remainingDays <= 0 ? 'Exp' :
                                  service.status === 'maintenance' ? 'Proc' :
                                    service.status.charAt(0).toUpperCase()}
                              </span>
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-2 sm:py-4 sm:px-6">
                          <div className="flex items-center justify-end gap-1 sm:gap-2">
                            {isAdmin ? (
                              <>
                                {service.resource?.customFields && Object.keys(service.resource.customFields).length > 0 && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-7 px-2 sm:h-8 sm:px-3 text-gray-600 border-gray-300 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-400 dark:text-gray-400 dark:border-gray-600 dark:hover:bg-blue-900/20 dark:hover:text-blue-400 dark:hover:border-blue-500 transition-all duration-200"
                                    onClick={() => handleViewCredentials(service)}
                                  >
                                    {expandedCredentials[service.id] ? (
                                      <>
                                        <EyeOff className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-1.5" />
                                        <span className="hidden sm:inline">Hide</span>
                                      </>
                                    ) : (
                                      <>
                                        <Eye className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-1.5" />
                                        <span className="hidden sm:inline">Details</span>
                                      </>
                                    )}
                                  </Button>
                                )}
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-7 px-2 sm:h-8 sm:px-3 text-blue-600 border-blue-300 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-500 dark:text-blue-400 dark:border-blue-600 dark:hover:bg-blue-900/20 dark:hover:text-blue-300 dark:hover:border-blue-400 transition-all duration-200"
                                  onClick={() => handleManageService(service)}
                                >
                                  <Settings className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-1.5" />
                                  <span className="hidden sm:inline">Manage</span>
                                </Button>
                              </>
                            ) : (
                              <>
                                {/* Show hyphen if status is Pending */}
                                {service.status === 'pending' ? (
                                  <span className="text-gray-400 dark:text-gray-600 text-lg font-light">-</span>
                                ) : service.status === 'maintenance' && service.resource?.customButton?.url && service.resource?.customButton?.label ? (
                                  /* Show custom button if status is Processing/Maintenance and custom button is configured */
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-7 px-2 sm:h-8 sm:px-3 text-blue-600 border-blue-300 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-500 dark:text-blue-400 dark:border-blue-600 dark:hover:bg-blue-900/20 dark:hover:text-blue-300 dark:hover:border-blue-400 transition-all duration-200"
                                    onClick={() => window.open(service.resource.customButton.url, '_blank')}
                                  >
                                    <ExternalLink className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-1.5" />
                                    <span className="hidden sm:inline">{service.resource.customButton.label}</span>
                                  </Button>
                                ) : (
                                  /* Show View Details button if custom fields exist */
                                  service.resource?.customFields && Object.keys(service.resource.customFields).length > 0 && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="h-7 px-2 sm:h-8 sm:px-3 text-gray-600 border-gray-300 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-400 dark:text-gray-400 dark:border-gray-600 dark:hover:bg-blue-900/20 dark:hover:text-blue-400 dark:hover:border-blue-500 transition-all duration-200"
                                      onClick={() => handleViewCredentials(service)}
                                    >
                                      {expandedCredentials[service.id] ? (
                                        <>
                                          <EyeOff className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-1.5" />
                                          <span className="hidden sm:inline">Hide Details</span>
                                        </>
                                      ) : (
                                        <>
                                          <Eye className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-1.5" />
                                          <span className="hidden sm:inline">View Details</span>
                                        </>
                                      )}
                                    </Button>
                                  )
                                )}
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                      {expandedCredentials[service.id] && service.resource?.customFields && (
                        <tr className="bg-blue-50/30 dark:bg-blue-900/5">
                          <td colSpan={isAdmin ? 6 : 5} className="py-3 px-2 sm:py-4 sm:px-6">
                            <div className="bg-white dark:bg-gray-900 rounded-lg border border-blue-200 dark:border-blue-800 overflow-hidden">
                              <div className="bg-blue-50 dark:bg-blue-900/20 px-3 py-2 sm:px-4 sm:py-3 border-b border-blue-200 dark:border-blue-700">
                                <h4 className="font-medium text-blue-900 dark:text-blue-100 flex items-center gap-2 text-sm">
                                  <Shield className="h-4 w-4" />
                                  {service.name} - Service Credentials
                                </h4>
                              </div>
                              <div className="p-3 sm:p-4 space-y-2 sm:space-y-3">
                                {Object.entries(service.resource.customFields).map(([key, value]) => (
                                  <div key={key} className="flex items-center justify-between p-2 sm:p-3 bg-gray-50 dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-600 hover:bg-blue-50 dark:hover:bg-blue-900/10 hover:border-blue-300 dark:hover:border-blue-600 transition-colors duration-200 group">
                                    <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 capitalize group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-200">
                                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:
                                    </span>
                                    <div className="flex items-center gap-2 sm:gap-3">
                                      <code className="px-2 py-1 sm:px-3 sm:py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-xs sm:text-sm font-mono text-gray-800 dark:text-gray-200 max-w-xs truncate group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 group-hover:border-blue-300 dark:group-hover:border-blue-600 transition-colors duration-200">
                                        {isValidUrl(String(value)) ? (
                                          <a
                                            href={String(value)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                                          >
                                            {String(value)}
                                            <ExternalLink className="h-3 w-3" />
                                          </a>
                                        ) : (
                                          String(value)
                                        )}
                                      </code>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 w-6 sm:h-8 sm:w-8 p-0 hover:bg-blue-100 dark:hover:bg-blue-800/30 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-200"
                                        onClick={() => copyToClipboard(String(value))}
                                      >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" className="sm:w-[14px] sm:h-[14px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                          <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                                          <path d="M4 16V4a2 2 0 0 1 2-2h10" />
                                        </svg>
                                        <span className="sr-only">Copy to clipboard</span>
                                      </Button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {filteredServices.length > 0 && (
          <div className="flex items-center justify-between border-t-2 border-gray-300 dark:border-gray-700 px-6 py-4 bg-gray-50 dark:bg-gray-800">
            <div className="text-sm text-muted-foreground">
              Showing {startIndex + 1} to {Math.min(endIndex, filteredServices.length)} of {filteredServices.length} services
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                  // Show first page, last page, current page, and pages around current
                  if (
                    page === 1 ||
                    page === totalPages ||
                    (page >= currentPage - 1 && page <= currentPage + 1)
                  ) {
                    return (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(page)}
                        className="w-9"
                      >
                        {page}
                      </Button>
                    );
                  } else if (page === currentPage - 2 || page === currentPage + 2) {
                    return <span key={page} className="px-1">...</span>;
                  }
                  return null;
                })}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Service Management Dialog */}
      <Dialog open={manageDialogOpen} onOpenChange={setManageDialogOpen}>
        <DialogContent className={`sm:max-w-[600px] max-h-[90vh] overflow-y-auto ${!isAdmin ? 'bg-gray-900 text-white border-0' : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700'} shadow-2xl`}>
          <DialogHeader className="pb-5 mb-2 border-b-2 border-gray-300 dark:border-gray-600">
            <DialogTitle className="text-2xl font-bold text-gray-900 dark:text-white">{isAdmin ? 'Manage Service' : 'Service Details'}</DialogTitle>
            {!isAdmin && (
              <p className="text-sm text-gray-400 mt-2 font-medium">
                {currentService?.name} - {getServiceTypeInfo(currentService?.serviceTypeId || '').name}
              </p>
            )}
            {isAdmin && (
              <DialogDescription className="text-sm text-gray-600 dark:text-gray-400 mt-2 font-medium">
                {currentService?.name} - {getServiceTypeInfo(currentService?.serviceTypeId || '').name}
              </DialogDescription>
            )}
          </DialogHeader>

          {isAdmin ? (
            <Tabs defaultValue="details" className="w-full mt-2">
              <TabsList className="w-full bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
                <TabsTrigger value="details" className="w-full data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm rounded-md py-2.5 font-semibold">
                  Details & Custom Fields
                </TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="space-y-6 pt-6">
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="serviceName" className="block mb-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300">Service Name</Label>
                    <Input
                      id="serviceName"
                      value={serviceName}
                      onChange={(e) => setServiceName(e.target.value)}
                      placeholder="Enter service name"
                      className="w-full h-12 border-2 border-gray-300 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400 rounded-lg"
                    />
                  </div>

                  <div>
                    <Label htmlFor="serviceStatus" className="block mb-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300">Status</Label>
                    <Select
                      value={serviceStatus}
                      onValueChange={(value) => setServiceStatus(value as 'active' | 'inactive' | 'pending' | 'suspended' | 'maintenance')}
                    >
                      <SelectTrigger className="w-full h-12 border-2 border-gray-300 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400 rounded-lg">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg">
                        <SelectItem value="active" className="cursor-pointer">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-green-500"></div>
                            <span>Active</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="pending" className="cursor-pointer">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                            <span>Pending</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="maintenance" className="cursor-pointer">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                            <span>Processing</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="suspended" className="cursor-pointer">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-red-500"></div>
                            <span>Suspended</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="serviceType" className="block mb-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300">Service Type</Label>
                    <Input
                      id="serviceType"
                      value={serviceType}
                      onChange={(e) => {
                        setServiceType(e.target.value);
                        if (currentService) {
                          setCurrentService({
                            ...currentService,
                            resource: {
                              ...(currentService.resource || {}),
                              typeDisplay: e.target.value
                            }
                          });
                        }
                      }}
                      placeholder="e.g. Virtual Server, Dedicated Server, etc."
                      className="w-full h-12 border-2 border-gray-300 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400 rounded-lg"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                      Enter a custom service type
                    </p>
                  </div>

                  {/* Custom Button Section */}
                  <div className="mb-5 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900/20">
                    <h4 className="text-sm font-semibold mb-3">Custom Button</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                      Add a custom button that will replace "View Details" when status is "Processing"
                    </p>

                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="customButtonLabel" className="block mb-2 text-sm font-medium">Button Label</Label>
                        <Input
                          id="customButtonLabel"
                          value={currentService?.resource?.customButton?.label || ''}
                          onChange={(e) => {
                            if (currentService) {
                              setCurrentService({
                                ...currentService,
                                resource: {
                                  ...(currentService.resource || {}),
                                  customButton: {
                                    ...(currentService.resource?.customButton || {}),
                                    label: e.target.value
                                  }
                                }
                              });
                            }
                          }}
                          placeholder="e.g. Open Console, Access Panel"
                          className="w-full h-11"
                        />
                      </div>

                      <div>
                        <Label htmlFor="customButtonUrl" className="block mb-2 text-sm font-medium">Button URL</Label>
                        <Input
                          id="customButtonUrl"
                          type="url"
                          value={currentService?.resource?.customButton?.url || ''}
                          onChange={(e) => {
                            if (currentService) {
                              setCurrentService({
                                ...currentService,
                                resource: {
                                  ...(currentService.resource || {}),
                                  customButton: {
                                    ...(currentService.resource?.customButton || {}),
                                    url: e.target.value
                                  }
                                }
                              });
                            }
                          }}
                          placeholder="https://example.com/console"
                          className="w-full h-11"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mb-5">
                    <Label htmlFor="validityPeriod" className="block mb-2 text-sm font-medium">Validity Period (days)</Label>
                    <Input
                      id="validityPeriod"
                      type="number"
                      min="1"
                      value={customValidityDays}
                      onChange={(e) => {
                        const days = e.target.value ? parseInt(e.target.value) : '';
                        setCustomValidityDays(days);

                        if (currentService) {
                          // Calculate new expiry date
                          const date = new Date(currentService.createdAt);
                          date.setDate(date.getDate() + (days as number));

                          setCurrentService({
                            ...currentService,
                            expiresAt: date.toISOString(),
                            resource: {
                              ...(currentService.resource || {}),
                              validityPeriod: `${days} days`
                            }
                          });
                        }
                      }}
                      placeholder="Enter number of days"
                      className="w-full h-11"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                      Set the number of days this service will be valid for
                    </p>
                  </div>

                  <div className="mb-5">
                    <h4 className="text-sm font-semibold mb-3">Service Information</h4>
                    <div className="bg-gray-50 dark:bg-gray-900/40 rounded-lg p-4 text-sm space-y-3 border border-gray-200 dark:border-gray-700">
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Type:</span>
                        <span className="font-medium">
                          {currentService?.resource?.typeDisplay ||
                            getServiceTypeInfo(currentService?.serviceTypeId || '').name}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Validity Period:</span>
                        <span className="font-medium">
                          {currentService?.resource?.validityPeriod ||
                            (currentService?.expiresAt ?
                              `${Math.ceil((new Date(currentService.expiresAt).getTime() - new Date(currentService.createdAt).getTime()) / (1000 * 60 * 60 * 24))} days` :
                              "Unknown")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Created:</span>
                        <span className="font-medium">
                          {currentService?.createdAt ? new Date(currentService.createdAt).toLocaleString() : "Unknown"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Expires:</span>
                        <span className="font-medium">
                          {currentService?.expiresAt ? new Date(currentService.expiresAt).toLocaleString() : "Unknown"}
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
                          try {
                            // Add a new empty custom field
                            const newCustomFields = {
                              ...(currentService?.resource?.customFields || {})
                            };

                            // Generate a unique field name
                            const fieldKey = `field_${Object.keys(newCustomFields).length + 1}`;
                            newCustomFields[fieldKey] = '';

                            // Update the current service state
                            if (currentService) {
                              setCurrentService({
                                ...currentService,
                                resource: {
                                  ...(currentService?.resource || {}),
                                  customFields: newCustomFields
                                }
                              });
                              console.log('Added new custom field:', fieldKey);
                            }
                          } catch (err) {
                            console.error('Error adding custom field:', err);
                            toast({
                              title: 'Error',
                              description: 'Failed to add custom field',
                              variant: 'destructive'
                            });
                          }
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
                                  try {
                                    const newKey = e.target.value;
                                    if (currentService && currentService.resource) {
                                      const newCustomFields = { ...(currentService.resource.customFields || {}) };
                                      const oldValue = newCustomFields[key];

                                      // Only update if the key actually changed
                                      if (newKey !== key) {
                                        // Remove old key and add with new key
                                        delete newCustomFields[key];
                                        newCustomFields[newKey] = oldValue;

                                        // Update current service state
                                        const updatedService = {
                                          ...currentService,
                                          resource: {
                                            ...(currentService.resource || {}),
                                            customFields: newCustomFields
                                          }
                                        };

                                        setCurrentService(updatedService);
                                        console.log(`Changed field key from "${key}" to "${newKey}"`);
                                      }
                                    }
                                  } catch (err) {
                                    console.error('Error updating custom field key:', err);
                                    toast({
                                      title: 'Error',
                                      description: 'Failed to update field name',
                                      variant: 'destructive'
                                    });
                                  }
                                }}
                              />
                              <Input
                                className="text-sm h-8 col-span-1"
                                value={String(value)}
                                onChange={(e) => {
                                  try {
                                    const newValue = e.target.value;
                                    if (currentService && currentService.resource) {
                                      const newCustomFields = { ...(currentService.resource.customFields || {}) };
                                      newCustomFields[key] = newValue;

                                      // Create a copy of the current service state
                                      const updatedService = {
                                        ...currentService,
                                        resource: {
                                          ...(currentService.resource || {}),
                                          customFields: newCustomFields
                                        }
                                      };

                                      setCurrentService(updatedService);
                                      console.log(`Updated field "${key}" value:`, newValue);
                                    }
                                  } catch (err) {
                                    console.error('Error updating custom field value:', err);
                                    toast({
                                      title: 'Error',
                                      description: 'Failed to update field value',
                                      variant: 'destructive'
                                    });
                                  }
                                }}
                              />
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-muted-foreground"
                              onClick={() => {
                                try {
                                  if (currentService && currentService.resource) {
                                    // Use a different variable name to avoid redeclaration
                                    const updatedCustomFields = { ...(currentService.resource.customFields || {}) };
                                    delete updatedCustomFields[key];

                                    setCurrentService({
                                      ...currentService,
                                      resource: {
                                        ...(currentService.resource || {}),
                                        customFields: updatedCustomFields
                                      }
                                    });
                                    console.log(`Removed field "${key}"`);
                                  }
                                } catch (err) {
                                  console.error('Error removing custom field:', err);
                                  toast({
                                    title: 'Error',
                                    description: 'Failed to remove field',
                                    variant: 'destructive'
                                  });
                                }
                              }}
                              type="button"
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

          <DialogFooter className="flex items-center justify-between gap-3 py-5 px-1 border-t-2 border-gray-300 dark:border-gray-600 mt-6 bg-gray-50 dark:bg-gray-800/50">
            {isAdmin ? (
              <>
                <div>
                  <Button
                    variant="destructive"
                    onClick={() => setConfirmDeleteOpen(true)}
                    className="h-11 px-5 font-semibold shadow-md hover:shadow-lg transition-all"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Service
                  </Button>
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setManageDialogOpen(false)}
                    className="h-11 px-6 font-semibold border-2 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSaveServiceChanges}
                    className="h-11 px-6 font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all"
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Save Changes
                  </Button>
                </div>
              </>
            ) : (
              <Button
                variant="outline"
                onClick={() => setManageDialogOpen(false)}
                className="ml-auto h-11 px-6 font-semibold border-2 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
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

          <DialogFooter className="flex justify-end gap-2 py-4 border-t-2 border-gray-300 dark:border-gray-600 mt-6">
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
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Service</DialogTitle>
            <DialogDescription>
              Fill in the details to create a new service.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={(e) => {
            e.preventDefault();
            handleServiceCreationSubmit(e);
          }}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="serviceName" className="text-right">
                  Service Name
                </Label>
                <Input
                  id="serviceName"
                  placeholder="My Service"
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  className="col-span-3"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="serviceType" className="text-right">
                  Service Type
                </Label>
                <div className="col-span-3 space-y-1">
                  <Input
                    id="serviceType"
                    placeholder="Container, IDE, etc."
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="col-span-3"
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter any service type - custom types are allowed
                  </p>
                </div>
              </div>

              {isAdmin && (
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="selectedUser" className="text-right">
                    User
                  </Label>
                  <div className="col-span-3 space-y-1">
                    <Select
                      value={selectedUser}
                      onValueChange={setSelectedUser}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a user" />
                      </SelectTrigger>
                      <SelectContent>
                        {users.map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.email || user.name || user.id}
                          </SelectItem>
                        ))}
                        {!users.length && (
                          <SelectItem value="" disabled>
                            No users found
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Select the user who will own this service
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="iconCode" className="text-right">
                  Icon Code
                </Label>
                <div className="col-span-3 space-y-1">
                  <Input
                    id="iconCode"
                    placeholder="https://example.com/icon.svg"
                    value={selectedIcon}
                    onChange={(e) => setSelectedIcon(e.target.value)}
                  />
                  <div className="flex items-center mt-1">
                    <div className="text-xs text-muted-foreground">
                      Enter URL for an external SVG icon
                    </div>
                    {selectedIcon && (
                      <div className="ml-auto flex items-center border bg-background rounded-md p-1 px-2">
                        <span className="text-xs mr-2">Preview:</span>
                        <div className="h-5 w-5 flex items-center justify-center">
                          {isValidUrl(selectedIcon) ? (
                            <img
                              src={selectedIcon}
                              alt="Icon Preview"
                              className="h-full w-full object-contain"
                              onError={(e) => {
                                // Replace with fallback icon silently without logging error
                                (e.target as HTMLImageElement).style.display = 'none';
                                // Show fallback icon
                                const parent = (e.target as HTMLImageElement).parentElement;
                                if (parent) {
                                  const fallback = document.createElement('span');
                                  fallback.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-globe"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/><path d="M2 12h20"/></svg>`;
                                  parent.appendChild(fallback);
                                }
                              }}
                            />
                          ) : (
                            // For non-URL icons, use the built-in icon component
                            React.createElement(getIconComponent(selectedIcon), { className: "h-5 w-5" })
                          )}
                        </div>
                      </div>
                    )}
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
                  <p className="text-sm text-muted-foreground">
                    Enter a custom number of days for your service validity period
                  </p>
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
                              const newCustomFields = [...serviceCustomFields];
                              newCustomFields[index] = { ...newCustomFields[index], key: newKey };
                              setServiceCustomFields(newCustomFields);
                            }}
                          />
                          <Input
                            className="text-sm h-8 col-span-1"
                            value={field.value}
                            onChange={(e) => {
                              const newValue = e.target.value;
                              const newCustomFields = [...serviceCustomFields];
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
                            const newCustomFields = [...serviceCustomFields];
                            newCustomFields.splice(index, 1);
                            setServiceCustomFields(newCustomFields);
                          }}
                          type="button"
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
                    type="button"
                  >
                    Add Field
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Add custom fields to store additional information about this service
                </p>
              </div>
            </div>

            <DialogFooter className="py-4 border-t-2 border-gray-300 dark:border-gray-600 mt-6">
              <Button type="button" variant="outline" onClick={resetServiceForm}>
                Cancel
              </Button>
              <Button type="submit">Create</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
} 
