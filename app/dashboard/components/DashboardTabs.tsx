'use client';

import { useState, useEffect } from 'react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Settings, Settings2, Users, Monitor, DollarSign, Bell, Search, Clock, Menu,
  Plug, Cloud, Wrench, Globe, Lock, PlusCircle, ArrowUpCircle, Calendar,
  Activity, Home, User, UserPlus, Plus, Check, X, Puzzle, ChevronRight,
  Cog, ScrollText, Wrench as Tool, Network as Combine, Package, Layers,
  ShieldCheck, FileText, Layout, Bug, Share2, PaintBucket, Calculator,
  HardDrive, Database, Server, ExternalLink, Edit, Trash, Eye,
  MoreHorizontal, Power, PowerOff, Shield, FileCode, AlertTriangle, Box
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import UserProfile from './UserProfile';
import { UserServices } from './UserServices';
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
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { toast } from '@/components/ui/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import SiteSettings from './admin/SiteSettings';
import dynamic from 'next/dynamic';
import UserManagement from './admin/UserManagement';
import PricingManager from '@/app/dashboard/components/admin/PricingManager';
import AdditionalConfigManager from '@/app/dashboard/components/admin/AdditionalConfigManager';
import ServerLocationManager from './admin/ServerLocationManager';
import BillingCyclesManager from '@/app/dashboard/components/admin/BillingCyclesManager';
import AdditionalServicesManager from '@/app/dashboard/components/admin/AdditionalServicesManager';
import SavedConfigurationsManager from '@/app/dashboard/components/admin/SavedConfigurationsManager';
import FreeTierManagement from './admin/FreeTierManagement';
import BackupRestore from './admin/BackupRestore';
import CheckInServicesManager from './admin/CheckInServicesManager';

interface DashboardTabsProps {
  initialTab?: string;
}

interface User {
  id: string;
  name: string | null;
  email: string | null;
  role: string | null;
  image: string | null;
  emailVerified: Date | null;
}

// For service creation
interface SimplifiedUser {
  id: string;
  name: string;
  email: string;
  role?: string;
}

interface Service {
  id: string;
  name: string;
  status: 'active' | 'inactive' | 'maintenance';
  type: string;
  users: number;
  lastUpdated: string;
  icon: React.ReactNode;
}

interface Tool {
  id: string;
  name: string;
  description: string;
  category: string;
  status: 'active' | 'inactive' | 'beta';
  icon: React.ReactNode;
}

interface Setting {
  id: string;
  name: string;
  description: string;
  category: 'security' | 'performance' | 'notifications' | 'general';
  value: string | boolean;
  type: 'text' | 'boolean' | 'select';
  icon: React.ReactNode;
}

// Service type interface
interface ServiceType {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  plans: string[];
}

// Empty arrays instead of sample data
const sampleServices: Service[] = [];
const sampleTools: Tool[] = [];

// Sample settings data
const sampleSettings: Setting[] = [
  {
    id: "1",
    name: "Two-Factor Authentication",
    description: "Require 2FA for all admin users",
    category: "security",
    value: true,
    type: "boolean",
    icon: <Lock className="h-5 w-5" />
  },
  {
    id: "2",
    name: "Session Timeout",
    description: "Auto logout after inactivity (minutes)",
    category: "security",
    value: "30",
    type: "text",
    icon: <Clock className="h-5 w-5" />
  },
  {
    id: "3",
    name: "System Maintenance Mode",
    description: "Put the system in maintenance mode",
    category: "general",
    value: false,
    type: "boolean",
    icon: <Settings className="h-5 w-5" />
  },
  {
    id: "4",
    name: "Email Notifications",
    description: "Send email alerts for critical events",
    category: "notifications",
    value: true,
    type: "boolean",
    icon: <Globe className="h-5 w-5" />
  }
];

// Sample service types data
const sampleServiceTypes: ServiceType[] = [
  {
    id: "web-hosting",
    name: "Web Hosting",
    description: "Deploy and host web applications with ease",
    icon: Globe,
    plans: ["Basic", "Professional", "Enterprise"]
  },
  {
    id: "server",
    name: "Virtual Server",
    description: "Dedicated virtual servers with full root access",
    icon: Server,
    plans: ["Standard", "Performance", "Enterprise"]
  },
  {
    id: "database",
    name: "Database",
    description: "Managed database instances for your applications",
    icon: Database,
    plans: ["Starter", "Business", "Enterprise"]
  }
];

export default function DashboardTabs({ initialTab = 'services' }: DashboardTabsProps) {
  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';
  const router = useRouter();

  // State for users tab
  const [users, setUsers] = useState<SimplifiedUser[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState<boolean>(false);
  const [userError, setUserError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // State for services tab
  const [services, setServices] = useState<Service[]>([]);
  const [serviceSearchQuery, setServiceSearchQuery] = useState<string>("");

  // State for tools tab
  const [tools, setTools] = useState<Tool[]>(sampleTools);
  const [toolSearchQuery, setToolSearchQuery] = useState<string>("");

  // State for settings tab
  const [settings, setSettings] = useState<Setting[]>(sampleSettings);
  const [settingSearchQuery, setSettingSearchQuery] = useState<string>("");

  // Service creation state
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<string>("");
  const [selectedServiceType, setSelectedServiceType] = useState<string>("");
  const [selectedPlan, setSelectedPlan] = useState<string>("");
  const [serviceName, setServiceName] = useState<string>("");
  const [availablePlans, setAvailablePlans] = useState<string[]>([]);

  // Service types management
  const [editableServiceTypes, setEditableServiceTypes] = useState<ServiceType[]>([]);
  const [isServiceTypesDialogOpen, setIsServiceTypesDialogOpen] = useState(false);
  const [currentServiceType, setCurrentServiceType] = useState<ServiceType | null>(null);
  const [isAddingServiceType, setIsAddingServiceType] = useState(false);
  const [isEditingServiceType, setIsEditingServiceType] = useState(false);
  const [newServiceTypeName, setNewServiceTypeName] = useState('');
  const [newServiceTypeId, setNewServiceTypeId] = useState('');
  const [newServiceTypeDescription, setNewServiceTypeDescription] = useState('');
  const [newServiceTypePlans, setNewServiceTypePlans] = useState('');
  const [newServiceTypeIcon, setNewServiceTypeIcon] = useState('Globe');
  const [isLoadingServiceTypes, setIsLoadingServiceTypes] = useState<boolean>(false);
  const [serviceTypeError, setServiceTypeError] = useState<string | null>(null);

  // Add all dialog state variables
  const [isServicePlansDialogOpen, setIsServicePlansDialogOpen] = useState(false);
  const [isUserRolesDialogOpen, setIsUserRolesDialogOpen] = useState(false);
  const [isSystemSettingsDialogOpen, setIsSystemSettingsDialogOpen] = useState(false);
  const [isMaintenanceDialogOpen, setIsMaintenanceDialogOpen] = useState(false);
  const [isIntegrationsDialogOpen, setIsIntegrationsDialogOpen] = useState(false);
  const [isAuditLogDialogOpen, setIsAuditLogDialogOpen] = useState(false);
  const [maintenanceModeActive, setMaintenanceModeActive] = useState(false);
  const [activeAdminSection, setActiveAdminSection] = useState<string>("users");

  // Fetch users function
  const fetchUsers = async () => {
    if (!isAdmin) return;

    setIsLoadingUsers(true);
    setUserError(null);

    try {
      // In a real app, this would be an API call
      const response = await fetch('/api/users', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }
      const data = await response.json();
      setUsers(data);
      console.log('Users fetched:', data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      setUserError('Failed to load users. Please try again.');
      setUsers([]);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  // Update useEffect to use the fetch function
  useEffect(() => {
    if (isAdmin) {
      fetchUsers();
    }
  }, [isAdmin]);

  // Set admin as the default active tab if user is admin
  useEffect(() => {
    if (isAdmin) {
      setActiveTab('services');
    } else {
      setActiveTab(initialTab);
    }
  }, [isAdmin, initialTab]);

  // Log service types whenever they change
  useEffect(() => {
    console.log('Service types updated:', editableServiceTypes);
  }, [editableServiceTypes]);

  // Fetch service types from the API
  const fetchServiceTypes = async () => {
    setIsLoadingServiceTypes(true);
    setServiceTypeError(null);

    try {
      const response = await fetch('/api/service-types');
      if (!response.ok) {
        throw new Error('Failed to fetch service types');
      }
      const data = await response.json();

      // Transform the data to match our component's expected format
      const formattedServiceTypes = data.map((type: any) => ({
        ...type,
        icon: getIconComponent(type.icon) // Convert icon string to component
      }));

      setEditableServiceTypes(formattedServiceTypes);
      console.log('Service types fetched:', formattedServiceTypes);
    } catch (error) {
      console.error('Failed to fetch service types:', error);
      setServiceTypeError('Failed to load service types. Please try again.');
      setEditableServiceTypes([]);
    } finally {
      setIsLoadingServiceTypes(false);
    }
  };

  // Fetch service types when component mounts
  useEffect(() => {
    fetchServiceTypes();
  }, []);

  // Filter users based on search query
  const filteredUsers = users.filter(user =>
    (user.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
    (user.email?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  );

  // Filter services based on search query
  const filteredServices = services.filter(service =>
    service.name.toLowerCase().includes(serviceSearchQuery.toLowerCase()) ||
    service.type.toLowerCase().includes(serviceSearchQuery.toLowerCase())
  );

  // Filter tools based on search query
  const filteredTools = tools.filter(tool =>
    tool.name.toLowerCase().includes(toolSearchQuery.toLowerCase()) ||
    tool.description.toLowerCase().includes(toolSearchQuery.toLowerCase()) ||
    tool.category.toLowerCase().includes(toolSearchQuery.toLowerCase())
  );

  // Filter settings based on search query
  const filteredSettings = settings.filter(setting =>
    setting.name.toLowerCase().includes(settingSearchQuery.toLowerCase()) ||
    setting.description.toLowerCase().includes(settingSearchQuery.toLowerCase()) ||
    setting.category.toLowerCase().includes(settingSearchQuery.toLowerCase())
  );

  // Toggle a boolean setting
  const toggleSetting = (id: string) => {
    setSettings(prev =>
      prev.map(setting =>
        setting.id === id && setting.type === 'boolean'
          ? { ...setting, value: !(setting.value as boolean) }
          : setting
      )
    );
  };

  // Update a text setting
  const updateSetting = (id: string, value: string) => {
    setSettings(prev =>
      prev.map(setting =>
        setting.id === id ? { ...setting, value } : setting
      )
    );
  };

  // Toggle service status
  const toggleServiceStatus = (id: string) => {
    setServices(prev =>
      prev.map(service =>
        service.id === id
          ? {
            ...service,
            status: service.status === 'active' ? 'inactive' : 'active'
          }
          : service
      )
    );
  };

  // Update available plans when service type changes
  useEffect(() => {
    if (selectedServiceType) {
      const serviceType = editableServiceTypes.find(type => type.id === selectedServiceType);
      if (serviceType) {
        setAvailablePlans(serviceType.plans);
        setSelectedPlan(""); // Reset selected plan
      }
    } else {
      setAvailablePlans([]);
      setSelectedPlan("");
    }
  }, [selectedServiceType, editableServiceTypes]);

  // Fetch users for service creation with de-duplication
  useEffect(() => {
    if (isAdmin) {
      fetchUsers();
    }
  }, [isAdmin]);

  const handleManageServiceTypes = () => {
    console.log('Opening service types dialog');
    try {
      setIsServiceTypesDialogOpen(true);
    } catch (error) {
      console.error('Error opening service types dialog:', error);
      toast({
        title: 'Error',
        description: 'Failed to open service types management. Please try again.',
        variant: 'destructive'
      });
    }
  };

  const handleAddServiceType = () => {
    console.log('Adding new service type');
    try {
      setIsAddingServiceType(true);
      setNewServiceTypeName('');
      setNewServiceTypeId('');
      setNewServiceTypeDescription('');
      setNewServiceTypePlans('');
      setNewServiceTypeIcon('Globe');
    } catch (error) {
      console.error('Error preparing to add service type:', error);
      toast({
        title: 'Error',
        description: 'Failed to initialize service type creation. Please try again.',
        variant: 'destructive'
      });
    }
  };

  const handleCreateServiceForUser = (typeId: string) => {
    console.log('Creating service for user with type ID:', typeId);

    if (!isAdmin) {
      toast({
        title: 'Permission Denied',
        description: 'Only administrators can create services for users.',
        variant: 'destructive'
      });
      return;
    }

    try {
      // Pre-select service type and open dialog
      setSelectedServiceType(typeId);
      setIsCreateDialogOpen(true);
    } catch (error) {
      console.error('Error opening create service dialog:', error);
      toast({
        title: 'Error',
        description: 'Failed to open service creation dialog. Please try again.',
        variant: 'destructive'
      });
    }
  };

  const handleServiceCreationSubmit = async () => {
    // Validate form
    if (!selectedUser) {
      toast({
        title: 'Missing User',
        description: 'Please select a user for this service.',
        variant: 'destructive'
      });
      return;
    }

    if (!selectedServiceType) {
      toast({
        title: 'Missing Service Type',
        description: 'Please select a service type.',
        variant: 'destructive'
      });
      return;
    }

    if (!selectedPlan) {
      toast({
        title: 'Missing Plan',
        description: 'Please select a service plan.',
        variant: 'destructive'
      });
      return;
    }

    if (!serviceName.trim()) {
      toast({
        title: 'Missing Name',
        description: 'Please provide a name for this service.',
        variant: 'destructive'
      });
      return;
    }

    try {
      // Get user details
      const user = users.find(u => u.id === selectedUser);

      // Prepare service data
      const serviceData = {
        name: serviceName,
        status: 'active',
        plan: selectedPlan,
        userId: selectedUser,
        serviceTypeId: selectedServiceType
      };

      // Make API request to create service
      const response = await fetch('/api/services', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(serviceData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create service');
      }

      const newService = await response.json();
      console.log('Created service:', newService);

      toast({
        title: 'Service Created',
        description: `${serviceName} has been created for ${user?.name}.`,
      });

      // Reset form and close dialog
      resetServiceForm();
      setIsCreateDialogOpen(false);
    } catch (error) {
      console.error('Error creating service:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create service',
        variant: 'destructive'
      });
    }
  };

  const resetServiceForm = () => {
    setSelectedUser("");
    setSelectedServiceType("");
    setSelectedPlan("");
    setServiceName("");
  };

  // Helper function to get status badge styles
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'inactive':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'beta':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
      default:
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
    }
  };

  const handleSaveNewServiceType = async () => {
    if (!newServiceTypeName || !newServiceTypeDescription || !newServiceTypePlans) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all fields.',
        variant: 'destructive'
      });
      return;
    }

    try {
      // Parse plans
      const plans = newServiceTypePlans.split(',').map(plan => plan.trim());

      // Prepare the data for API request
      const serviceTypeData = {
        name: newServiceTypeName,
        description: newServiceTypeDescription,
        icon: newServiceTypeIcon,
        plans: plans
      };

      // Make API request to create service type
      const response = await fetch('/api/service-types', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(serviceTypeData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create service type');
      }

      const newServiceType = await response.json();
      console.log('Created service type from API:', newServiceType);

      // Add icon component to the response data
      const formattedServiceType = {
        ...newServiceType,
        icon: getIconComponent(newServiceType.icon)
      };

      // Refresh service types list
      await fetchServiceTypes();

      toast({
        title: 'Service Type Added',
        description: `${newServiceTypeName} has been added successfully.`,
      });

      // Reset form and exit add mode
      setNewServiceTypeName('');
      setNewServiceTypeId('');
      setNewServiceTypeDescription('');
      setNewServiceTypePlans('');
      setNewServiceTypeIcon('Globe');
      setIsAddingServiceType(false);
      setIsServiceTypesDialogOpen(false);
    } catch (error) {
      console.error('Error creating service type:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create service type',
        variant: 'destructive'
      });
    }
  };

  const handleDeleteServiceType = async (id: string) => {
    try {
      // Make API request to delete service type
      const response = await fetch(`/api/service-types/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();

        // Special handling for service types in use
        if (errorData.servicesCount) {
          toast({
            title: 'Cannot Delete',
            description: `This service type is in use by ${errorData.servicesCount} service(s).`,
            variant: 'destructive'
          });
          return;
        }

        throw new Error(errorData.error || 'Failed to delete service type');
      }

      // Refresh the service types
      await fetchServiceTypes();

      toast({
        title: 'Service Type Deleted',
        description: `Service type has been deleted.`,
      });
    } catch (error) {
      console.error('Error deleting service type:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete service type',
        variant: 'destructive'
      });
    }
  };

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'Globe':
        return Globe;
      case 'Server':
        return Server;
      case 'Database':
        return Database;
      case 'Activity':
        return Activity;
      case 'Cloud':
        return Cloud;
      default:
        return Globe;
    }
  };

  // Add a handleEditServiceType function
  const handleEditServiceType = (type: any) => {
    setCurrentServiceType(type);
    setNewServiceTypeName(type.name);
    setNewServiceTypeId(type.id);
    setNewServiceTypeDescription(type.description);
    setNewServiceTypePlans(type.plans.join(', '));

    // Determine the icon name
    let iconName = 'Globe';
    if (type.icon === Globe) iconName = 'Globe';
    else if (type.icon === Server) iconName = 'Server';
    else if (type.icon === Database) iconName = 'Database';
    else if (type.icon === Activity) iconName = 'Activity';
    else if (type.icon === Cloud) iconName = 'Cloud';

    setNewServiceTypeIcon(iconName);
    setIsEditingServiceType(true);
  };

  // Add a handleSaveEditedServiceType function
  const handleSaveEditedServiceType = async () => {
    if (!currentServiceType || !newServiceTypeName || !newServiceTypeDescription || !newServiceTypePlans) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all fields.',
        variant: 'destructive'
      });
      return;
    }

    try {
      // Prepare the data for API request
      const serviceTypeData = {
        name: newServiceTypeName,
        description: newServiceTypeDescription,
        icon: newServiceTypeIcon,
        plans: newServiceTypePlans.split(',').map(plan => plan.trim())
      };

      // Make API request to update service type
      const response = await fetch(`/api/service-types/${currentServiceType.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(serviceTypeData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update service type');
      }

      // Refresh service types list
      await fetchServiceTypes();

      toast({
        title: 'Service Type Updated',
        description: `${newServiceTypeName} has been updated successfully.`,
      });

      setIsEditingServiceType(false);
      setCurrentServiceType(null);
    } catch (error) {
      console.error('Error updating service type:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update service type',
        variant: 'destructive'
      });
    }
  };

  // Update the cancel function to handle both adding and editing
  const handleCancelServiceTypeEdit = () => {
    setIsAddingServiceType(false);
    setIsEditingServiceType(false);
    setCurrentServiceType(null);
  };

  // Add debugging function
  const debugState = () => {
    console.log('Current state:', {
      isAdmin,
      activeTab,
      isCreateDialogOpen,
      isServiceTypesDialogOpen,
      isAddingServiceType,
      isEditingServiceType,
      selectedServiceType,
      selectedUser,
      selectedPlan,
      serviceName,
      editableServiceTypes
    });

    toast({
      title: 'Debug Info',
      description: 'Check console for current state information',
    });
  };

  // Function to toggle maintenance mode
  const toggleMaintenanceMode = async (active: boolean) => {
    try {
      // In a real app, this would call an API to update the system setting
      // const response = await fetch('/api/system/maintenance', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ active }),
      // });

      // if (!response.ok) throw new Error('Failed to update maintenance mode');

      // For demo, just update the state directly
      setMaintenanceModeActive(active);

      // Also update the setting in the settings list
      setSettings(prev =>
        prev.map(setting =>
          setting.id === "3" ? { ...setting, value: active } : setting
        )
      );

      toast({
        title: active ? 'Maintenance Mode Activated' : 'Maintenance Mode Deactivated',
        description: active
          ? 'The system is now in maintenance mode. Users will be notified.'
          : 'The system is now in normal operation mode.',
      });
    } catch (error) {
      console.error('Error toggling maintenance mode:', error);
      toast({
        title: 'Error',
        description: 'Failed to update maintenance mode. Please try again.',
        variant: 'destructive'
      });
    }
  };

  // Check for maintenance mode on component mount
  useEffect(() => {
    // In a real app, this would be an API call to get the current state
    // For demo, we'll just use the settings state
    const maintenanceSetting = settings.find(setting => setting.id === "3");
    if (maintenanceSetting) {
      setMaintenanceModeActive(maintenanceSetting.value as boolean);
    }
  }, []);

  const adminTabItems = [
    {
      value: 'services',
      label: 'Services',
      icon: <HardDrive className="h-4 w-4" />,
    },
    {
      value: 'users',
      label: 'Users',
      icon: <Users className="h-4 w-4" />,
    },
    {
      value: 'free-tier',
      label: 'Free Tier',
      icon: <Box className="h-4 w-4" />,
    },
    {
      value: 'pricing',
      label: 'Pricing Calculator',
      icon: <Server className="h-4 w-4" />,
    },
    {
      value: 'checkin-services',
      label: 'Check-in Services',
      icon: <Check className="h-4 w-4" />,
    },
    {
      value: 'saved-configs',
      label: 'Saved Configurations',
      icon: <FileText className="h-4 w-4" />,
    },
    {
      value: 'site-settings',
      label: 'Settings',
      icon: <Settings className="h-4 w-4" />,
    },
    {
      value: 'backup-restore',
      label: 'Backup & Restore',
      icon: <Database className="h-4 w-4" />,
    },
  ];

  // Pricing sub-tabs
  const pricingSubTabs = [
    {
      value: 'pricing-main',
      label: 'Servers',
      icon: <Server className="h-4 w-4" />,
    },
    {
      value: 'software',
      label: 'Software & Add-ons',
      icon: <Package className="h-4 w-4" />,
    },
    {
      value: 'configs',
      label: 'Additional Configurations',
      icon: <Settings2 className="h-4 w-4" />,
    },
    {
      value: 'locations',
      label: 'Locations',
      icon: <Globe className="h-4 w-4" />,
    },
    {
      value: 'billing',
      label: 'Billing Cycles',
      icon: <Calculator className="h-4 w-4" />,
    },
    {
      value: 'additional-services',
      label: 'Additional Services',
      icon: <Plus className="h-4 w-4" />,
    },
  ];

  const userTabItems = [
    { value: "services", label: "My Services", icon: <Layers className="h-5 w-5" /> },
    { value: "profile", label: "My Profile", icon: <User className="h-5 w-5" /> },
  ];

  const AdminContent = () => {
    return (
      <div className="space-y-8">
        {/* Debug button */}
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={debugState}
        >
          <Bug className="h-3 w-3 mr-1" />
          Debug State
        </Button>

        {/* Users panel */}
        {activeTab === "users" && (
          <Card className="bg-background dark:bg-gray-800/50 rounded-xl shadow-md p-0 overflow-hidden border border-gray-200 dark:border-gray-700">
            <CardContent className="p-0">
              <UserManagement />
            </CardContent>
          </Card>
        )}

        {/* Services panel */}
        {activeTab === "services" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-center">Manage Service Types</h2>
            <div className="text-center text-gray-500">Service type management coming soon</div>
          </div>
        )}

        {/* Site Settings panel */}
        {activeTab === "site-settings" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-center">Site Settings</h2>
            <SiteSettings />
          </div>
        )}

        {/* Pricing panel */}
        {activeTab === "pricing" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Pricing Management</h2>
            <p className="text-muted-foreground">
              Manage server configurations, pricing plans, and add-ons
            </p>

            <Tabs defaultValue="pricing-main" className="w-full">
              <TabsList className="w-full border-b border-gray-200 dark:border-gray-700 bg-transparent mb-6 rounded-none p-0 h-auto space-x-4 flex justify-start overflow-x-auto scrollbar-hide">
                {pricingSubTabs.map((item) => (
                  <TabsTrigger
                    key={item.value}
                    value={item.value}
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none px-4 pb-2 pt-1 font-medium"
                  >
                    <div className="flex items-center gap-2">
                      {item.icon}
                      <span>{item.label}</span>
                    </div>
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value="pricing-main" className="mt-0">
                <PricingManager />
              </TabsContent>

              <TabsContent value="configs" className="mt-0">
                <div className="space-y-6">
                  <h3 className="text-xl font-bold">Additional Configurations</h3>
                  <p className="text-muted-foreground">
                    Manage additional configuration options for all server types
                  </p>
                  <AdditionalConfigManager />
                </div>
              </TabsContent>

              <TabsContent value="locations" className="mt-0">
                <div className="space-y-6">
                  <h3 className="text-xl font-bold">Server Locations</h3>
                  <p className="text-muted-foreground">
                    Manage server locations for all server types
                  </p>
                  <div className="pt-4">
                    <ServerLocationManager />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="billing" className="mt-0">
                <div className="space-y-6">
                  <h3 className="text-xl font-bold">Billing Cycles</h3>
                  <p className="text-muted-foreground">
                    Manage billing cycles and payment periods
                  </p>
                  <BillingCyclesManager />
                </div>
              </TabsContent>

              <TabsContent value="additional-services" className="mt-0">
                <div className="space-y-6">
                  <h3 className="text-xl font-bold">Additional Services</h3>
                  <p className="text-muted-foreground">
                    Manage additional services like Daily Backups, DDoS Protection, and Managed Support
                  </p>
                  <AdditionalServicesManager />
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="">
      {/* Maintenance Mode Banner - shown to all users when active */}
      {maintenanceModeActive && (
        <div className="bg-yellow-500 dark:bg-yellow-700 text-white p-3 mb-6 rounded-lg shadow-md flex items-center justify-between">
          <div className="flex items-center">
            <Wrench className="h-5 w-5 mr-2" />
            <span className="font-medium">System Maintenance Mode is Active</span>
            <span className="hidden sm:inline ml-2 text-yellow-100">— Some features may be unavailable during this time.</span>
          </div>
          {isAdmin && (
            <Button
              variant="secondary"
              size="sm"
              className="bg-yellow-600 hover:bg-yellow-700 text-white border-none"
              onClick={() => toggleMaintenanceMode(false)}
            >
              Deactivate
            </Button>
          )}
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full !bg-transparent !border-none !rounded-none !p-0 mb-8 h-auto space-x-4 flex justify-center overflow-x-auto scrollbar-hide">
          {isAdmin
            ? adminTabItems.map((item) => (
              <TabsTrigger
                key={item.value}
                value={item.value}
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none px-4 pb-2 pt-1 font-medium"
              >
                <div className="flex items-center gap-2">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
              </TabsTrigger>
            ))
            : userTabItems.map((item) => (
              <TabsTrigger
                key={item.value}
                value={item.value}
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none px-4 pb-2 pt-1 font-medium"
              >
                <div className="flex items-center gap-2">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
              </TabsTrigger>
            ))
          }
        </TabsList>

        <TabsContent value="services" className="mt-0">
          <UserServices
            userId={isAdmin ? '' : session?.user?.id || ''}
            userRole={session?.user?.role || 'user'}
          />
        </TabsContent>

        <TabsContent value="profile" className="mt-0">
          <UserProfile />
        </TabsContent>

        {isAdmin && (
          <>
            <TabsContent value="users" className="mt-0">
              <Card className="bg-background dark:bg-gray-800/50 rounded-xl shadow-md p-0 overflow-hidden border border-gray-200 dark:border-gray-700">
                <CardContent className="p-0">
                  <UserManagement />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="free-tier" className="mt-0">
              <FreeTierManagement />
            </TabsContent>

            <TabsContent value="site-settings" className="mt-0">
              <div className="space-y-6">
                <h2 className="text-2xl font-bold">Site Settings</h2>
                <p className="text-muted-foreground">
                  Manage website content and appearance
                </p>
                <SiteSettings />
              </div>
            </TabsContent>

            <TabsContent value="pricing" className="mt-0">
              <div className="space-y-6">
                <h2 className="text-2xl font-bold">Pricing Management</h2>
                <p className="text-muted-foreground">
                  Manage server configurations, pricing plans, and add-ons
                </p>

                <Tabs defaultValue="pricing-main" className="w-full">
                  <TabsList className="w-full border-b border-gray-200 dark:border-gray-700 bg-transparent mb-6 rounded-none p-0 h-auto space-x-4 flex justify-start overflow-x-auto scrollbar-hide">
                    {pricingSubTabs.map((item) => (
                      <TabsTrigger
                        key={item.value}
                        value={item.value}
                        className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none px-4 pb-2 pt-1 font-medium"
                      >
                        <div className="flex items-center gap-2">
                          {item.icon}
                          <span>{item.label}</span>
                        </div>
                      </TabsTrigger>
                    ))}
                  </TabsList>

                  <TabsContent value="pricing-main" className="mt-0">
                    <PricingManager />
                  </TabsContent>

                  <TabsContent value="software" className="mt-0">
                    <div className="space-y-6">
                      <h3 className="text-xl font-bold">Software & Add-ons</h3>
                      <p className="text-muted-foreground">
                        Manage operating systems, control panels, and applications
                      </p>
                      <PricingManager showOnlySoftware={true} />
                    </div>
                  </TabsContent>

                  <TabsContent value="configs" className="mt-0">
                    <div className="space-y-6">
                      <h3 className="text-xl font-bold">Additional Configurations</h3>
                      <p className="text-muted-foreground">
                        Manage additional configuration options for all server types
                      </p>
                      <AdditionalConfigManager />
                    </div>
                  </TabsContent>

                  <TabsContent value="locations" className="mt-0">
                    <div className="space-y-6">
                      <h3 className="text-xl font-bold">Server Locations</h3>
                      <p className="text-muted-foreground">
                        Manage server locations for all server types
                      </p>
                      <div className="pt-4">
                        <ServerLocationManager />
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="billing" className="mt-0">
                    <div className="space-y-6">
                      <h3 className="text-xl font-bold">Billing Cycles</h3>
                      <p className="text-muted-foreground">
                        Manage billing cycles and payment periods
                      </p>
                      <BillingCyclesManager />
                    </div>
                  </TabsContent>

                  <TabsContent value="additional-services" className="mt-0">
                    <div className="space-y-6">
                      <h3 className="text-xl font-bold">Additional Services</h3>
                      <p className="text-muted-foreground">
                        Manage additional services like Daily Backups, DDoS Protection, and Managed Support
                      </p>
                      <AdditionalServicesManager />
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </TabsContent>

            <TabsContent value="saved-configs" className="mt-0">
              <div className="space-y-6">
                <h2 className="text-2xl font-bold">Saved Configurations</h2>
                <p className="text-muted-foreground">
                  View and manage user-saved server configurations
                </p>
                <SavedConfigurationsManager />
              </div>
            </TabsContent>

            <TabsContent value="backup-restore" className="mt-0">
              <BackupRestore />
            </TabsContent>

            <TabsContent value="checkin-services" className="mt-0">
              <CheckInServicesManager />
            </TabsContent>

          </>
        )}
      </Tabs>

      {/* The rest of the dialogs */}

    </div>
  );
}


