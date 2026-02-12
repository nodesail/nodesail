"use client";

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, Plus, Trash, Edit, Server, Save, X, MapPin, GripVertical, RefreshCw } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';
import DedicatedServersManager from './DedicatedServersManager';
import BareMetalServersManager from './BareMetalServersManager';
import StorageServersManager from './StorageServersManager';
import ObjectStorageManager from './ObjectStorageManager';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Type definitions
interface SelectedLocation {
  id: string;
  name: string;
  description?: string;
  price: number;
}

interface ExtendedServerConfig {
  id: string;
  name: string;
  description?: string;
  cpu: number;
  ram: number;
  storage: number;
  alternativeStorage?: number;
  bandwidth: number;
  price: number;
  isActive: boolean;
  selectedLocations?: SelectedLocation[];
  storageOptions?: any[];
  versions?: any[];
  city?: string;
  region?: string;
}

// Mock data for initial UI (In real app, this would come from API)
// NOTE: This data is no longer used as default state to avoid confusion
// The admin panel now starts with empty state and shows proper empty UI when no data exists
const initialServerConfigs = [
  { id: '1', name: 'Basic', description: 'For personal projects and small websites', cpu: 2, ram: 4, storage: 80, alternativeStorage: 80, bandwidth: '1', price: 15, isActive: true },
  { id: '2', name: 'Standard', description: 'For small to medium-sized businesses', cpu: 4, ram: 8, storage: 160, alternativeStorage: 160, bandwidth: '2', price: 30, isActive: true },
  { id: '3', name: 'Professional', description: 'For growing businesses with higher demands', cpu: 8, ram: 16, storage: 320, alternativeStorage: 320, bandwidth: '5', price: 60, isActive: true },
  { id: '4', name: 'Enterprise', description: 'For large-scale applications with high traffic', cpu: 16, ram: 32, storage: 640, alternativeStorage: 640, bandwidth: '10', price: 120, isActive: true },
];

const initialOSs = [
  { id: '1', name: 'Ubuntu', version: '22.04 LTS', logo: '/images/ubuntu.svg', price: 0, isActive: true, versions: [{ id: 'v1', version: '22.04 LTS', osId: '1', isActive: true }] },
  { id: '2', name: 'CentOS', version: '9 Stream', logo: '/images/centos.svg', price: 0, isActive: true, versions: [{ id: 'v2', version: '9 Stream', osId: '2', isActive: true }] },
  { id: '3', name: 'Windows Server', version: '2022', logo: '/images/windows.svg', price: 10, isActive: true, versions: [{ id: 'v3', version: '2022', osId: '3', isActive: true }] },
];

const initialControlPanels: {
  id: string;
  name: string;
  description?: string;
  logo?: string | null;
  price: number;
  isActive: boolean;
  versions?: {
    id: string;
    version: string;
    price: number;
    isActive?: boolean;
  }[];
}[] = [];

const initialApps = [
  { id: '1', name: 'WordPress', category: 'CMS', logo: '/images/tools/wordpress-icon.svg', price: 0, isActive: true },
  { id: '2', name: 'MySQL', category: 'Database', logo: '/images/tools/mysql-icon.svg', price: 0, isActive: true },
  { id: '3', name: 'Docker', category: 'Container', logo: '/images/tools/docker-icon.svg', price: 5, isActive: true },
];

const initialLocations = [
  { id: '1', name: 'US East', code: 'US', country: 'United States', description: 'New York, USA', isActive: true, isDefault: false },
  { id: '2', name: 'Europe West', code: 'EU', country: 'European Union', description: 'London, UK', isActive: true, isDefault: true },
  { id: '3', name: 'Asia Pacific', code: 'SG', country: 'Asia', description: 'Singapore', isActive: true, isDefault: false },
];

// Sortable Operating System Item Component
function SortableOSItem({ os, toggleOSActive, handleEditOS, handleDeleteOS }: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: os.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-card border rounded-lg p-4 ${!os.isActive ? 'opacity-60' : ''}`}
    >
      <div className="flex items-center gap-3">
        {/* Drag Handle */}
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground"
        >
          <GripVertical className="h-5 w-5" />
        </div>

        {/* Logo */}
        {os.logo && (
          <div className="w-10 h-10 flex items-center justify-center flex-shrink-0">
            <img src={os.logo} alt={os.name} className="max-w-full max-h-full" />
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-base">{os.name}</h3>
          </div>
          {os.description && (
            <p className="text-sm text-muted-foreground mb-2">{os.description}</p>
          )}

          {/* Versions */}
          <div className="flex flex-wrap gap-2">
            {os.versions && Array.isArray(os.versions) && os.versions.length > 0 ? (
              os.versions.map((version: any) => (
                <span
                  key={version.id || `${os.id}-${version.version}`}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-secondary text-secondary-foreground rounded text-xs"
                >
                  {version.version}
                  <span className="font-medium">
                    {version.price > 0 ? `$${version.price.toFixed(2)}/mo` : 'Free'}
                  </span>
                </span>
              ))
            ) : (
              <span className="text-xs text-muted-foreground">No versions available</span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="flex flex-col items-center gap-1">
            <Switch
              checked={os.isActive}
              onCheckedChange={() => toggleOSActive(os.id)}
              className="data-[state=checked]:bg-green-600"
            />
            <span className={`text-[10px] font-medium ${os.isActive ? 'text-green-600' : 'text-muted-foreground'}`}>
              {os.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleEditOS(os)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => handleDeleteOS(os.id)}
          >
            <Trash className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// Sortable Application Item Component
function SortableApplicationItem({ app, toggleAppActive, handleEditApp, handleDeleteApp }: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: app.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-card border rounded-lg p-4 ${!app.isActive ? 'opacity-60' : ''}`}
    >
      <div className="flex items-center gap-3">
        {/* Drag Handle */}
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground"
        >
          <GripVertical className="h-5 w-5" />
        </div>

        {/* Logo */}
        {app.logo && (
          <div className="w-10 h-10 flex items-center justify-center flex-shrink-0">
            <img src={app.logo} alt={app.name} className="max-w-full max-h-full" />
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-base">{app.name}</h3>
            {app.category && (
              <span className="inline-flex items-center px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs">
                {app.category}
              </span>
            )}
          </div>
          {app.description && (
            <p className="text-sm text-muted-foreground mb-2">{app.description}</p>
          )}

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">
              {app.price > 0 ? `$${app.price.toFixed(2)}/mo` : 'Free'}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="flex flex-col items-center gap-1">
            <Switch
              checked={app.isActive}
              onCheckedChange={() => toggleAppActive(app.id)}
              className="data-[state=checked]:bg-green-600"
            />
            <span className={`text-[10px] font-medium ${app.isActive ? 'text-green-600' : 'text-muted-foreground'}`}>
              {app.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleEditApp(app)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => handleDeleteApp(app.id)}
          >
            <Trash className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// Sortable Control Panel Item Component
function SortableControlPanelItem({ cp, toggleCPActive, handleEditCP, handleDeleteCP }: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: cp.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-card border rounded-lg p-4 ${!cp.isActive ? 'opacity-60' : ''}`}
    >
      <div className="flex items-center gap-3">
        {/* Drag Handle */}
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground"
        >
          <GripVertical className="h-5 w-5" />
        </div>

        {/* Logo */}
        {cp.logo && (
          <div className="w-10 h-10 flex items-center justify-center flex-shrink-0">
            <img src={cp.logo} alt={cp.name} className="max-w-full max-h-full" />
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-base">{cp.name}</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-2">{cp.description}</p>

          {/* Versions */}
          <div className="flex flex-wrap gap-2">
            {cp.versions && Array.isArray(cp.versions) && cp.versions.length > 0 ? (
              cp.versions.map((version: any) => (
                <span
                  key={version.id || `${cp.id}-${version.version}`}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-secondary text-secondary-foreground rounded text-xs"
                >
                  {version.version}
                  <span className="font-medium">
                    ${(version.price !== undefined && !isNaN(version.price) ? version.price : 0).toFixed(2)}/mo
                  </span>
                </span>
              ))
            ) : (
              <span className="text-xs text-muted-foreground">No versions available</span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="flex flex-col items-center gap-1">
            <Switch
              checked={cp.isActive}
              onCheckedChange={() => toggleCPActive(cp.id)}
              className="data-[state=checked]:bg-green-600"
            />
            <span className={`text-[10px] font-medium ${cp.isActive ? 'text-green-600' : 'text-muted-foreground'}`}>
              {cp.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleEditCP(cp)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => handleDeleteCP(cp.id)}
          >
            <Trash className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

const PricingManager = ({ showOnlySoftware = false }: { showOnlySoftware?: boolean } = {}) => {
  const [activeTab, setActiveTab] = useState<string>(showOnlySoftware ? 'software' : 'servers');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // State for different entities
  const [serverConfigs, setServerConfigs] = useState<ExtendedServerConfig[]>([]);
  const [operatingSystems, setOperatingSystems] = useState<any[]>(initialOSs);
  const [controlPanels, setControlPanels] = useState<any[]>(initialControlPanels);
  const [applications, setApplications] = useState<any[]>(initialApps);
  const [serverLocations, setServerLocations] = useState<any[]>(initialLocations);

  // Dialog states
  const [isServerDialogOpen, setIsServerDialogOpen] = useState(false);
  const [isOSDialogOpen, setIsOSDialogOpen] = useState(false);
  const [isCPDialogOpen, setIsCPDialogOpen] = useState(false);
  const [isAppDialogOpen, setIsAppDialogOpen] = useState(false);
  const [isLocationDialogOpen, setIsLocationDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [configToDelete, setConfigToDelete] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEditServer, setCurrentEditServer] = useState<any>(null);
  const [currentEditOS, setCurrentEditOS] = useState<any>(null);
  const [currentEditCP, setCurrentEditCP] = useState<any>(null);
  const [currentEditApp, setCurrentEditApp] = useState<any>(null);
  const [currentEditLocation, setCurrentEditLocation] = useState<any>(null);

  // New item states
  const [newServer, setNewServer] = useState<{
    name: string;
    cpu: number;
    ram: number;
    storage: number;  // This will now be NVMe storage
    alternativeStorage: number; // This will be SSD storage
    bandwidth: string;
    bandwidthDescription: string;
    port: string;
    price: number;
    isActive: boolean;
    storageOptions: { type: string, size: number, price: number }[];
    defaultStorageSize?: number;
    selectedLocations?: { id: string, name: string, price: number }[];
  }>({
    name: '',
    cpu: 1,
    ram: 1,
    storage: 20,
    alternativeStorage: 20,
    bandwidth: '1',
    bandwidthDescription: '',
    port: '1 Gbps',
    price: 5,
    isActive: true,
    storageOptions: [] as { type: string, size: number, price: number }[],
    defaultStorageSize: 20,
    selectedLocations: []
  });
  const [newOS, setNewOS] = useState({ name: '', logo: '', isActive: true });
  const [newOSVersions, setNewOSVersions] = useState<string[]>(['']);
  const [newCP, setNewCP] = useState({ name: '', description: '', logo: '', isActive: true });
  // Add state for CP versions and their prices
  const [newCPVersions, setNewCPVersions] = useState<string[]>(['']);
  const [cpVersionPrices, setCpVersionPrices] = useState<number[]>([0]);

  const [newApp, setNewApp] = useState({ name: '', logo: '', price: 0, isActive: true });
  // Add state for App versions and their prices
  const [newAppVersions, setNewAppVersions] = useState<string[]>(['']);
  const [appVersionPrices, setAppVersionPrices] = useState<number[]>([0]);
  const [newLocation, setNewLocation] = useState({
    name: '',
    code: '',
    country: '',
    description: '',
    price: 0,
    isActive: true,
    isDefault: false
  });

  // Add new state for version prices
  const [versionPrices, setVersionPrices] = useState<number[]>([0]);

  // Function to load storage options for a server from the API
  const loadStorageOptions = async (serverId: string) => {
    try {
      console.log("Loading storage options for server:", serverId);

      const response = await fetch(`/api/pricing/server-storage-options?serverId=${serverId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to load storage options');
      }

      const data = await response.json();
      console.log("Loaded storage options:", data.storageOptions);

      return data.storageOptions || [];
    } catch (error) {
      console.error("Error loading storage options:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load storage options",
        variant: "destructive"
      });
      return [];
    }
  };

  const handleAddServer = async () => {
    try {
      // Validate required fields
      if (!newServer.name || !newServer.cpu || !newServer.ram || !newServer.storage || !newServer.bandwidth || newServer.price === undefined) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields (name, CPU, RAM, storage, bandwidth, and price).",
          variant: "destructive"
        });
        return;
      }

      // Set loading state
      setIsLoading(true);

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

      console.log('Final location data:', locationData);

      // Prepare the request body
      const requestBody = {
        ...newServer,
        storage: newServer.storage, // NVMe storage
        alternativeStorage: newServer.alternativeStorage, // SSD storage
        ...locationData,
        // Remove locationPriceMultiplier as it's no longer used
        locationPriceMultiplier: undefined
      };

      console.log('Sending request with body:', requestBody);

      // Call the API to create a new server configuration
      const response = await fetch('/api/pricing/server-config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Server creation failed with status:', response.status, errorData);
        throw new Error(errorData.error || `Failed to create server configuration (${response.status})`);
      }

      const createdConfig = await response.json();
      console.log('Successfully created server configuration:', createdConfig);

      // Update the local state with the newly created configuration
      setServerConfigs([...serverConfigs, createdConfig]);

      // Reset form and close dialog
      setNewServer({
        name: '',
        cpu: 1,
        ram: 1,
        storage: 20,
        alternativeStorage: 20,
        bandwidth: '1',
        bandwidthDescription: '',
        port: '1 Gbps',
        price: 5,
        isActive: true,
        storageOptions: [] as { type: string, size: number, price: number }[],
        defaultStorageSize: 20,
        selectedLocations: []
      });
      setIsServerDialogOpen(false);

      // Show success message
      toast({
        title: "Success",
        description: `Server "${createdConfig.name}" created successfully.`,
        variant: "default"
      });

      // Refresh the server list to ensure it's up to date
      const fetchData = async () => {
        try {
          // First, ensure we have fresh location data
          const locationResponse = await fetch('/api/locations/server-locations?serverType=virtual', {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Cache-Control': 'no-cache, no-store, must-revalidate',
              'Pragma': 'no-cache',
              'Expires': '0'
            },
            credentials: 'include'
          });

          // Get the current locations to use when processing server data
          let currentLocations = serverLocations;
          if (locationResponse.ok) {
            const locationData = await locationResponse.json();
            console.log('Server locations refreshed successfully:', locationData);
            setServerLocations(locationData);
            currentLocations = locationData;
          }

          // Now fetch server configurations with fresh location data available
          const serverResponse = await fetch('/api/pricing/server-config', {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Cache-Control': 'no-cache, no-store, must-revalidate',
              'Pragma': 'no-cache',
              'Expires': '0'
            },
            credentials: 'include'
          });

          if (serverResponse.ok) {
            const serverData = await serverResponse.json();
            console.log('Server configurations refreshed successfully:', serverData);

            // Process the servers to ensure storage options and location info are properly formatted
            const processedServers = serverData.map((server: any) => {
              // Handle storage options that may be stored as JSON strings
              let storageOptions = [];

              if (typeof server.storageOptions === 'string') {
                try {
                  storageOptions = JSON.parse(server.storageOptions);
                } catch (e) {
                  console.error('Failed to parse storage options:', e);
                  storageOptions = [];
                }
              } else if (Array.isArray(server.storageOptions)) {
                storageOptions = server.storageOptions;
              }

              // Handle location IDs and prices that are stored as JSON strings
              let selectedLocations = [];

              if (typeof server.locationId === 'string' && server.locationId) {
                try {
                  const locationIds = JSON.parse(server.locationId);
                  const locationPrices = server.locationPrice ? JSON.parse(server.locationPrice) : [];

                  // Match up location IDs with location info from currentLocations (not serverLocations state)
                  selectedLocations = locationIds.map((id: string, index: number) => {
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
                  selectedLocations = [];
                }
              }

              return {
                ...server,
                storageOptions,
                selectedLocations
              };
            });

            setServerConfigs(processedServers);
            console.log('Processed servers with location info:', processedServers);
          } else {
            console.error('Failed to refresh server configurations');
          }
        } catch (error) {
          console.error('Error refreshing server configurations:', error);
        }
      };

      // Call the refresh function
      fetchData();
    } catch (error) {
      console.error('Error adding server:', error);

      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create server configuration",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddOS = async () => {
    try {
      // Validate required fields
      if (!newOS.name || newOSVersions.length === 0 || newOSVersions[0] === '') {
        toast({
          title: "Validation Error",
          description: "Please provide a name and at least one version for the operating system.",
          variant: "destructive"
        });
        return;
      }

      // Create versions with their prices
      const versionsWithPrices = newOSVersions
        .filter(v => v !== '')
        .map((version, index) => ({
          version,
          price: versionPrices[index] // Only use version-specific price
        }));

      // Call the API to create a new operating system with versions
      const response = await fetch('/api/pricing/os', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newOS,
          versions: versionsWithPrices
        }),
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create operating system');
      }

      const createdOS = await response.json();

      // Update the local state with the newly created OS
      setOperatingSystems([...operatingSystems, createdOS]);

      // Reset form and close dialog
      setNewOS({ name: '', logo: '', isActive: true });
      setNewOSVersions(['']);
      setVersionPrices([0]);
      setIsOSDialogOpen(false);

      toast({
        title: "Operating system added",
        description: "The new operating system has been saved successfully.",
      });
    } catch (error) {
      console.error('Error adding operating system:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add operating system",
        variant: "destructive"
      });
    }
  };

  const handleAddCP = async () => {
    try {
      // Validate required fields
      if (!newCP.name || newCPVersions.length === 0 || newCPVersions[0] === '') {
        toast({
          title: "Validation Error",
          description: "Please provide a name and at least one version for the control panel.",
          variant: "destructive"
        });
        return;
      }

      // Create versions with their prices
      const versionsWithPrices = newCPVersions
        .filter(v => v !== '')
        .map((version, index) => ({
          version,
          price: cpVersionPrices[index] // Only use version-specific price
        }));

      // Call the API to create a new control panel
      const response = await fetch('/api/pricing/control-panel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newCP,
          versions: versionsWithPrices
        }),
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create control panel');
      }

      const createdCP = await response.json();

      // Update the local state with the newly created control panel
      setControlPanels([...controlPanels, createdCP]);

      // Reset form and close dialog
      setNewCP({ name: '', description: '', logo: '', isActive: true });
      setNewCPVersions(['']);
      setCpVersionPrices([0]);
      setIsCPDialogOpen(false);

      toast({
        title: "Control panel added",
        description: "The new control panel has been saved successfully.",
      });
    } catch (error) {
      console.error('Error adding control panel:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add control panel",
        variant: "destructive"
      });
    }
  };

  const handleAddApp = async () => {
    try {
      // Validate required fields
      if (!newApp.name) {
        toast({
          title: "Validation Error",
          description: "Please provide a name for the application.",
          variant: "destructive"
        });
        return;
      }

      // Call the API to create a new application
      const response = await fetch('/api/pricing/application', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newApp,
          type: 'pricing',
          category: 'Application'
        }),
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create application');
      }

      const createdApp = await response.json();

      // Update the local state with the newly created application
      setApplications([...applications, createdApp]);

      // Reset form and close dialog
      setNewApp({ name: '', logo: '', price: 0, isActive: true });
      setIsAppDialogOpen(false);

      toast({
        title: "Application added",
        description: "The new application has been saved successfully.",
      });
    } catch (error) {
      console.error('Error adding application:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add application",
        variant: "destructive"
      });
    }
  };

  const handleAddLocation = async () => {
    try {
      // Validate required fields
      if (!newLocation.name) {
        toast({
          title: "Validation Error",
          description: "Please provide a name for the server location.",
          variant: "destructive"
        });
        return;
      }

      // Call the API to create a new server location
      const response = await fetch('/api/pricing/server-location', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newLocation),
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create server location');
      }

      const createdLocation = await response.json();

      // Update the local state with the newly created location
      setServerLocations([...serverLocations, createdLocation]);

      // Reset form and close dialog
      setNewLocation({ name: '', code: '', country: '', description: '', price: 0, isActive: true, isDefault: false });
      setIsLocationDialogOpen(false);

      toast({
        title: "Server location added",
        description: "The new server location has been saved successfully.",
      });
    } catch (error) {
      console.error('Error adding server location:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add server location",
        variant: "destructive"
      });
    }
  };

  const handleEditServer = async (server: any) => {
    setCurrentEditServer(server);

    // Get the latest location data to ensure accurate location names
    try {
      const locationResponse = await fetch('/api/locations/server-locations?serverType=virtual', {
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

    // Load the latest storage options from the API
    loadStorageOptions(server.id).then(storageOptions => {
      setNewServer({
        name: server.name,
        cpu: server.cpu,
        ram: server.ram,
        storage: server.storage,
        alternativeStorage: server.alternativeStorage || server.storage,
        bandwidth: server.bandwidth,
        bandwidthDescription: server.bandwidthDescription || '',
        port: server.port || '1 Gbps',
        price: server.price,
        isActive: server.isActive,
        storageOptions: storageOptions,
        defaultStorageSize: server.defaultStorageSize || 20,
        selectedLocations: server.selectedLocations ? server.selectedLocations.map((loc: any) => ({ id: loc.id, name: loc.name, price: loc.price })) : []
      });

      console.log("Editing server with storage options:", storageOptions);
    });

    setIsEditMode(true);
    setIsServerDialogOpen(true);
  };

  const handleServerFormSubmit = async () => {
    // Validate required fields for both new and edit mode
    if (!newServer.name || !newServer.cpu || !newServer.ram || !newServer.storage || !newServer.bandwidth || newServer.price === undefined) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields (name, CPU, RAM, storage, bandwidth, and price).",
        variant: "destructive"
      });
      return;
    }

    // Set loading state
    setIsLoading(true);

    // Ensure storageOptions is an array
    const storageOptionsToSave = Array.isArray(newServer.storageOptions) ? newServer.storageOptions : [];
    console.log("Storage options to save with server:", storageOptionsToSave);

    if (isEditMode && currentEditServer) {
      try {
        // Make sure we have a valid ID
        if (!currentEditServer.id) {
          throw new Error("Missing server ID");
        }

        console.log("Updating server with ID:", currentEditServer.id);

        // Update existing server
        const response = await fetch('/api/pricing/server-config', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            id: currentEditServer.id,
            ...newServer,
            storage: newServer.storage, // NVMe storage
            alternativeStorage: newServer.alternativeStorage, // SSD storage
            locationId: newServer.selectedLocations ? JSON.stringify(newServer.selectedLocations.map(loc => loc.id)) : null,
            locationPrice: newServer.selectedLocations ? JSON.stringify(newServer.selectedLocations.map(loc => loc.price)) : null,
            // Remove locationPriceMultiplier as it's no longer used
            locationPriceMultiplier: undefined
          }),
          credentials: 'include'
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error("Server update failed with status:", response.status, errorData);
          throw new Error(errorData.error || `Failed to update server configuration (${response.status})`);
        }

        const updatedConfig = await response.json();
        console.log("Server updated successfully:", updatedConfig);

        // Now also save storage options to the server-storage-options endpoint
        if (storageOptionsToSave.length > 0) {
          try {
            // Send request to API
            const storageResponse = await fetch('/api/pricing/server-storage-options', {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                serverId: currentEditServer.id,
                storageOptions: storageOptionsToSave
              }),
              credentials: 'include'
            });

            if (!storageResponse.ok) {
              const errorData = await storageResponse.json();
              throw new Error(errorData.error || 'Failed to save storage options');
            }

            // Successfully saved storage options
            console.log("Storage options saved successfully");
          } catch (storageError) {
            console.error('Error saving storage options:', storageError);
            toast({
              title: "Warning",
              description: "Server was updated but there was an error saving storage options",
              variant: "destructive"
            });
          }
        }

        // Update the UI with the updated server configuration
        setServerConfigs(
          serverConfigs.map(config =>
            config.id === currentEditServer.id ? {
              ...updatedConfig,
              storageOptions: storageOptionsToSave
            } : config
          )
        );

        toast({
          title: "Server configuration updated",
          description: "The server configuration has been updated successfully.",
        });
      } catch (error) {
        console.error('Error updating server configuration:', error);
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to update server configuration",
          variant: "destructive"
        });
      }
    } else {
      // Add new server
      await handleAddServer();
    }

    // Reset form and close dialog
    setIsLoading(false);
    setIsEditMode(false);
    setCurrentEditServer(null);
    setIsServerDialogOpen(false);
    setNewServer({
      name: '',
      cpu: 1,
      ram: 1,
      storage: 20,
      alternativeStorage: 20,
      bandwidth: '1',
      bandwidthDescription: '',
      port: '1 Gbps',
      price: 5,
      isActive: true,
      storageOptions: [] as { type: string, size: number, price: number }[],
      defaultStorageSize: 20,
      selectedLocations: []
    });
  };

  const handleDeleteServer = async (id: string) => {
    try {
      setIsLoading(true);
      console.log('Deleting server with ID:', id);

      // Call the API to delete the server configuration
      const response = await fetch(`/api/pricing/server-config?id=${id}`, {
        method: 'DELETE',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        },
        credentials: 'include'
      });

      if (!response.ok) {
        let errorMessage = 'Failed to delete server configuration';

        // Try to extract error message from response
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (parseError) {
          console.error('Error parsing error response:', parseError);
        }

        throw new Error(errorMessage);
      }

      // Update local state by removing the deleted configuration
      setServerConfigs(serverConfigs.filter(config => config.id !== id));

      toast({
        title: "Success",
        description: "The server configuration has been deleted successfully.",
        variant: "default"
      });

      // Reset delete dialog state
      setConfigToDelete(null);
      setIsDeleteDialogOpen(false);

      // Refresh the server list to ensure it's up to date
      const fetchData = async () => {
        try {
          // First, ensure we have fresh location data
          const locationResponse = await fetch('/api/locations/server-locations?serverType=virtual', {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Cache-Control': 'no-cache, no-store, must-revalidate',
              'Pragma': 'no-cache',
              'Expires': '0'
            },
            credentials: 'include'
          });

          // Get the current locations to use when processing server data
          let currentLocations = serverLocations;
          if (locationResponse.ok) {
            const locationData = await locationResponse.json();
            console.log('Server locations refreshed successfully:', locationData);
            setServerLocations(locationData);
            currentLocations = locationData;
          }

          // Now fetch server configurations with fresh location data available
          const serverResponse = await fetch('/api/pricing/server-config', {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Cache-Control': 'no-cache, no-store, must-revalidate',
              'Pragma': 'no-cache',
              'Expires': '0'
            },
            credentials: 'include'
          });

          if (serverResponse.ok) {
            const serverData = await serverResponse.json();
            console.log('Server configurations refreshed successfully:', serverData);

            // Process the servers to ensure storage options and location info are properly formatted
            const processedServers = serverData.map((server: any) => {
              // Handle storage options that may be stored as JSON strings
              let storageOptions = [];

              if (typeof server.storageOptions === 'string') {
                try {
                  storageOptions = JSON.parse(server.storageOptions);
                } catch (e) {
                  console.error('Failed to parse storage options:', e);
                  storageOptions = [];
                }
              } else if (Array.isArray(server.storageOptions)) {
                storageOptions = server.storageOptions;
              }

              // Handle location IDs and prices that are stored as JSON strings
              let selectedLocations = [];

              if (typeof server.locationId === 'string' && server.locationId) {
                try {
                  const locationIds = JSON.parse(server.locationId);
                  const locationPrices = server.locationPrice ? JSON.parse(server.locationPrice) : [];

                  // Match up location IDs with location info from currentLocations (not serverLocations state)
                  selectedLocations = locationIds.map((id: string, index: number) => {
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
                  selectedLocations = [];
                }
              }

              return {
                ...server,
                storageOptions,
                selectedLocations
              };
            });

            setServerConfigs(processedServers);
            console.log('Processed servers with location info:', processedServers);
          } else {
            console.error('Failed to refresh server configurations');
          }
        } catch (refreshError) {
          console.error('Error refreshing server configurations:', refreshError);
        }
      };

      // Call the refresh function
      fetchData();

    } catch (error) {
      console.error('Error deleting server configuration:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete server configuration",
        variant: "destructive"
      });

      // Make sure dialog is closed even on error
      setConfigToDelete(null);
      setIsDeleteDialogOpen(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmDelete = () => {
    if (configToDelete) {
      handleDeleteServer(configToDelete);
      setConfigToDelete(null);
      setIsDeleteDialogOpen(false);
    }
  };

  const handleCancelDelete = () => {
    setConfigToDelete(null);
    setIsDeleteDialogOpen(false);
  };

  // Edit handlers for OS, CP, and App
  const handleEditOS = (os: any) => {
    setCurrentEditOS(os);
    setIsEditMode(true);

    setNewOS({
      name: os.name,
      logo: os.logo,
      isActive: os.isActive
    });

    // Extract versions and their prices
    if (os.versions && os.versions.length > 0) {
      setNewOSVersions(os.versions.map((v: any) => v.version));
      setVersionPrices(os.versions.map((v: any) => v.price || 0));
    } else {
      setNewOSVersions(['']);
      setVersionPrices([0]);
    }

    setIsOSDialogOpen(true);
  };

  const handleEditCP = (cp: any) => {
    setCurrentEditCP(cp);
    setNewCP({
      name: cp.name,
      description: cp.description || '',
      logo: cp.logo || '',
      isActive: cp.isActive
    });

    // Extract versions and their prices
    if (cp.versions && cp.versions.length > 0) {
      setNewCPVersions(cp.versions.map((v: any) => v.version));
      setCpVersionPrices(cp.versions.map((v: any) => v.price || 0));
    } else {
      setNewCPVersions(['']);
      setCpVersionPrices([0]);
    }

    setIsEditMode(true);
    setIsCPDialogOpen(true);
  };

  const handleEditApp = (app: any) => {
    setCurrentEditApp(app);
    setNewApp({
      name: app.name,
      logo: app.logo || '',
      price: app.price || 0,
      isActive: app.isActive
    });

    // Extract versions and their prices
    if (app.versions && app.versions.length > 0) {
      setNewAppVersions(app.versions.map((v: any) => v.version));
      setAppVersionPrices(app.versions.map((v: any) => v.price || 0));
    } else {
      setNewAppVersions(['']);
      setAppVersionPrices([0]);
    }

    setIsEditMode(true);
    setIsAppDialogOpen(true);
  };

  // Form submit handlers for OS, CP, and App
  const handleOSFormSubmit = async () => {
    if (isEditMode && currentEditOS) {
      try {
        // Create versions with their prices
        const versionsWithPrices = newOSVersions
          .filter(v => v !== '')
          .map((version, index) => ({
            version,
            price: versionPrices[index] // Only use version-specific price
          }));

        // Update existing OS
        const response = await fetch('/api/pricing/os', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            id: currentEditOS.id,
            ...newOS,
            versions: versionsWithPrices
          }),
          credentials: 'include'
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to update operating system');
        }

        const updatedOS = await response.json();

        // Update the UI with the updated OS
        setOperatingSystems(
          operatingSystems.map(os =>
            os.id === currentEditOS.id ? updatedOS : os
          )
        );

        toast({
          title: "Operating system updated",
          description: "The operating system has been updated successfully.",
        });
      } catch (error) {
        console.error('Error updating operating system:', error);
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to update operating system",
          variant: "destructive"
        });
      }
    } else {
      // Add new OS
      await handleAddOS();
    }

    // Close dialog and reset edit mode
    setIsOSDialogOpen(false);
    setIsEditMode(false);
    setCurrentEditOS(null);
    setNewOS({ name: '', logo: '', isActive: true });
    setNewOSVersions(['']);
    setVersionPrices([0]);
  };

  // Helper function to add a new version field
  const addVersionField = () => {
    setNewOSVersions([...newOSVersions, '']);
    setVersionPrices([...versionPrices, 0]); // Default to 0 instead of OS price
  };

  // Helper function to remove a version field
  const removeVersionField = (index: number) => {
    const updatedVersions = [...newOSVersions];
    updatedVersions.splice(index, 1);
    setNewOSVersions(updatedVersions);

    const updatedPrices = [...versionPrices];
    updatedPrices.splice(index, 1);
    setVersionPrices(updatedPrices);
  };

  // Helper function to update a version value
  const updateVersionValue = (index: number, value: string) => {
    const updatedVersions = [...newOSVersions];
    updatedVersions[index] = value;
    setNewOSVersions(updatedVersions);
  };

  // Helper function to update a version price
  const updateVersionPrice = (index: number, price: number) => {
    const updatedPrices = [...versionPrices];
    updatedPrices[index] = price;
    setVersionPrices(updatedPrices);
  };

  // Helper functions for Control Panel versions
  const addCPVersionField = () => {
    setNewCPVersions([...newCPVersions, '']);
    setCpVersionPrices([...cpVersionPrices, 0]); // Default to 0 instead of CP price
  };

  const removeCPVersionField = (index: number) => {
    const updatedVersions = [...newCPVersions];
    updatedVersions.splice(index, 1);
    setNewCPVersions(updatedVersions);

    const updatedPrices = [...cpVersionPrices];
    updatedPrices.splice(index, 1);
    setCpVersionPrices(updatedPrices);
  };

  const updateCPVersionValue = (index: number, value: string) => {
    const updatedVersions = [...newCPVersions];
    updatedVersions[index] = value;
    setNewCPVersions(updatedVersions);
  };

  const updateCPVersionPrice = (index: number, price: number) => {
    const updatedPrices = [...cpVersionPrices];
    updatedPrices[index] = price;
    setCpVersionPrices(updatedPrices);
  };

  // Helper functions for Application versions
  const addAppVersionField = () => {
    setNewAppVersions([...newAppVersions, '']);
    setAppVersionPrices([...appVersionPrices, 0]); // Default to 0 instead of main App price
  };

  const removeAppVersionField = (index: number) => {
    const updatedVersions = [...newAppVersions];
    updatedVersions.splice(index, 1);
    setNewAppVersions(updatedVersions);

    const updatedPrices = [...appVersionPrices];
    updatedPrices.splice(index, 1);
    setAppVersionPrices(updatedPrices);
  };

  const updateAppVersionValue = (index: number, value: string) => {
    const updatedVersions = [...newAppVersions];
    updatedVersions[index] = value;
    setNewAppVersions(updatedVersions);
  };

  const updateAppVersionPrice = (index: number, price: number) => {
    const updatedPrices = [...appVersionPrices];
    updatedPrices[index] = price;
    setAppVersionPrices(updatedPrices);
  };

  const handleCPFormSubmit = async () => {
    if (isEditMode && currentEditCP) {
      try {
        // Create versions with their prices
        const versionsWithPrices = newCPVersions
          .filter(v => v !== '')
          .map((version, index) => ({
            version,
            price: cpVersionPrices[index] // Only use version-specific price
          }));

        // Update existing control panel
        const response = await fetch('/api/pricing/control-panel', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            id: currentEditCP.id,
            ...newCP,
            versions: versionsWithPrices
          }),
          credentials: 'include'
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to update control panel');
        }

        const updatedCP = await response.json();

        // Update the UI with the updated control panel
        setControlPanels(
          controlPanels.map(cp =>
            cp.id === currentEditCP.id ? updatedCP : cp
          )
        );

        toast({
          title: "Control panel updated",
          description: "The control panel has been updated successfully.",
        });
      } catch (error) {
        console.error('Error updating control panel:', error);
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to update control panel",
          variant: "destructive"
        });
      }
    } else {
      // Add new control panel
      handleAddCP();
    }

    // Reset form and close dialog
    setIsEditMode(false);
    setCurrentEditCP(null);
    setIsCPDialogOpen(false);
    setNewCP({ name: '', description: '', logo: '', isActive: true });
    setNewCPVersions(['']);
    setCpVersionPrices([0]);
  };

  const handleAppFormSubmit = async () => {
    if (isEditMode && currentEditApp) {
      try {
        // Update existing application
        const response = await fetch('/api/pricing/application', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            id: currentEditApp.id,
            ...newApp,
            type: 'pricing',
            category: 'Application'
          }),
          credentials: 'include'
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to update application');
        }

        const updatedApp = await response.json();

        // Update the UI with the updated application
        setApplications(
          applications.map(app =>
            app.id === currentEditApp.id ? updatedApp : app
          )
        );

        toast({
          title: "Application updated",
          description: "The application has been updated successfully.",
        });
      } catch (error) {
        console.error('Error updating application:', error);
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to update application",
          variant: "destructive"
        });
      }
    } else {
      // Add new application
      handleAddApp();
    }

    // Reset form and close dialog
    setIsEditMode(false);
    setCurrentEditApp(null);
    setIsAppDialogOpen(false);
    setNewApp({ name: '', logo: '', price: 0, isActive: true });
  };

  // Delete handlers for OS, CP, and App
  const handleDeleteOS = async (id: string) => {
    try {
      // Call the API to delete the operating system
      const response = await fetch(`/api/pricing/os?id=${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete operating system');
      }

      // Update local state by removing the deleted operating system
      setOperatingSystems(operatingSystems.filter(os => os.id !== id));

      toast({
        title: "Operating system deleted",
        description: "The operating system has been deleted successfully.",
      });
    } catch (error) {
      console.error('Error deleting operating system:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete operating system",
        variant: "destructive"
      });
    }
  };

  const handleDeleteCP = async (id: string) => {
    try {
      // Call the API to delete the control panel
      const response = await fetch(`/api/pricing/control-panel?id=${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete control panel');
      }

      // Update local state by removing the deleted control panel
      setControlPanels(controlPanels.filter(cp => cp.id !== id));

      toast({
        title: "Control panel deleted",
        description: "The control panel has been deleted successfully.",
      });
    } catch (error) {
      console.error('Error deleting control panel:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete control panel",
        variant: "destructive"
      });
    }
  };

  const handleDeleteApp = async (id: string) => {
    try {
      // Call the API to delete the application
      const response = await fetch(`/api/pricing/application?id=${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete application');
      }

      // Update local state by removing the deleted application
      setApplications(applications.filter(app => app.id !== id));

      toast({
        title: "Application deleted",
        description: "The application has been deleted successfully.",
      });
    } catch (error) {
      console.error('Error deleting application:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete application",
        variant: "destructive"
      });
    }
  };

  const handleEditLocation = (location: any) => {
    setCurrentEditLocation(location);
    setNewLocation({
      name: location.name,
      code: location.code || '',
      country: location.country || '',
      description: location.description || '',
      price: location.price || 0,
      isActive: location.isActive,
      isDefault: location.isDefault || false
    });
    setIsEditMode(true);
    setIsLocationDialogOpen(true);
  };

  const handleLocationFormSubmit = async () => {
    if (isEditMode && currentEditLocation) {
      try {
        // Call the API to update the location
        const response = await fetch(`/api/pricing/server-location/${currentEditLocation.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(newLocation),
          credentials: 'include'
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to update server location');
        }

        const updatedLocation = await response.json();

        // Update state with the new data
        setServerLocations(serverLocations.map(loc =>
          loc.id === currentEditLocation.id ? updatedLocation : loc
        ));

        // Reset and close
        setNewLocation({ name: '', code: '', country: '', description: '', price: 0, isActive: true, isDefault: false });
        setCurrentEditLocation(null);
        setIsEditMode(false);
        setIsLocationDialogOpen(false);

        toast({
          title: "Location updated",
          description: "The server location has been updated successfully.",
        });

      } catch (error) {
        console.error('Error updating server location:', error);
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to update server location",
          variant: "destructive"
        });
      }
    } else {
      handleAddLocation();
    }
  };

  const handleDeleteLocation = async (id: string) => {
    try {
      // Call the API to delete the location
      const response = await fetch(`/api/pricing/server-location/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete server location');
      }

      // Update state by removing the deleted location
      setServerLocations(serverLocations.filter(loc => loc.id !== id));

      toast({
        title: "Location deleted",
        description: "The server location has been deleted successfully.",
      });

    } catch (error) {
      console.error('Error deleting server location:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete server location",
        variant: "destructive"
      });
    }
  };

  // Toggle server active state
  const toggleServerActive = async (id: string) => {
    try {
      // Find the server config to toggle
      const config = serverConfigs.find(c => c.id === id);
      if (!config) return;

      // Call the API to update the server configuration with all required fields
      const response = await fetch('/api/pricing/server-config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: id,
          name: config.name,
          description: config.description,
          cpu: config.cpu,
          ram: config.ram,
          storage: config.storage,
          alternativeStorage: config.alternativeStorage,
          bandwidth: config.bandwidth,
          // Remove bandwidthDescription as it's causing errors
          price: config.price,
          isActive: !config.isActive
        }),
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update server configuration');
      }

      const updatedConfig = await response.json();

      // Update local state
      setServerConfigs(
        serverConfigs.map(config =>
          config.id === id ? updatedConfig : config
        )
      );

      toast({
        title: updatedConfig.isActive ? "Configuration Activated" : "Configuration Deactivated",
        description: `${updatedConfig.name} has been ${updatedConfig.isActive ? 'activated' : 'deactivated'}.`,
      });
    } catch (error) {
      console.error('Error toggling server configuration:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update server configuration",
        variant: "destructive"
      });
    }
  };

  const toggleOSActive = async (id: string) => {
    try {
      // Find the OS to toggle
      const os = operatingSystems.find(o => o.id === id);
      if (!os) return;

      // Call the API to update the OS
      const response = await fetch('/api/pricing/os', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id,
          isActive: !os.isActive
        }),
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update operating system');
      }

      const updatedOS = await response.json();

      // Update local state
      setOperatingSystems(
        operatingSystems.map(os =>
          os.id === id ? updatedOS : os
        )
      );

      toast({
        title: updatedOS.isActive ? "OS Activated" : "OS Deactivated",
        description: `${updatedOS.name} has been ${updatedOS.isActive ? 'activated' : 'deactivated'}.`,
      });
    } catch (error) {
      console.error('Error toggling operating system:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update operating system",
        variant: "destructive"
      });
    }
  };

  // Drag and drop sensors for operating systems
  const osSensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleOSDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setOperatingSystems((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);

        return arrayMove(items, oldIndex, newIndex);
      });

      toast({
        title: "Order Updated",
        description: "Operating system order has been updated.",
      });
    }
  };

  const toggleCPActive = async (id: string) => {
    try {
      // Find the control panel to toggle
      const cp = controlPanels.find(c => c.id === id);
      if (!cp) return;

      // Call the API to update the control panel
      const response = await fetch('/api/pricing/control-panel', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id,
          isActive: !cp.isActive
        }),
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update control panel');
      }

      const updatedCP = await response.json();

      // Update local state
      setControlPanels(
        controlPanels.map(cp =>
          cp.id === id ? updatedCP : cp
        )
      );

      toast({
        title: updatedCP.isActive ? "Control Panel Activated" : "Control Panel Deactivated",
        description: `${updatedCP.name} has been ${updatedCP.isActive ? 'activated' : 'deactivated'}.`,
      });
    } catch (error) {
      console.error('Error toggling control panel:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update control panel",
        variant: "destructive"
      });
    }
  };

  // Drag and drop sensors for control panels
  const cpSensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleCPDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setControlPanels((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);

        return arrayMove(items, oldIndex, newIndex);
      });

      toast({
        title: "Order Updated",
        description: "Control panel order has been updated.",
      });
    }
  };

  const toggleAppActive = async (id: string) => {
    try {
      // Find the application to toggle
      const app = applications.find(a => a.id === id);
      if (!app) return;

      // Call the API to update the application
      const response = await fetch('/api/pricing/application', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id,
          isActive: !app.isActive
        }),
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update application');
      }

      const updatedApp = await response.json();

      // Update local state
      setApplications(
        applications.map(app =>
          app.id === id ? updatedApp : app
        )
      );

      toast({
        title: updatedApp.isActive ? "Application Activated" : "Application Deactivated",
        description: `${updatedApp.name} has been ${updatedApp.isActive ? 'activated' : 'deactivated'}.`,
      });
    } catch (error) {
      console.error('Error toggling application:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update application",
        variant: "destructive"
      });
    }
  };

  // Drag and drop sensors for applications
  const appSensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleAppDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setApplications((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);

        return arrayMove(items, oldIndex, newIndex);
      });

      toast({
        title: "Order Updated",
        description: "Application order has been updated.",
      });
    }
  };

  const toggleLocationActive = async (id: string) => {
    try {
      // Find the location to toggle
      const locationToToggle = serverLocations.find(loc => loc.id === id);
      if (!locationToToggle) return;

      // Call the API to update the location
      const response = await fetch(`/api/pricing/server-location/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive: !locationToToggle.isActive }),
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update server location');
      }

      const updatedLocation = await response.json();

      // Update state with the new data
      setServerLocations(serverLocations.map(loc =>
        loc.id === id ? updatedLocation : loc
      ));

      toast({
        title: `Location ${updatedLocation.isActive ? 'activated' : 'deactivated'}`,
        description: `${updatedLocation.name} has been ${updatedLocation.isActive ? 'activated' : 'deactivated'}.`,
      });

    } catch (error) {
      console.error('Error toggling location status:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update location status",
        variant: "destructive"
      });
    }
  };

  // Fetch data from API endpoints
  const fetchData = async () => {
    setIsLoading(true);

    try {
      // Fetch server locations first to ensure they're available when processing server configs
      const locationResponse = await fetch('/api/locations/server-locations?serverType=virtual', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      // Set the server locations
      let currentLocations = initialLocations;
      if (locationResponse.ok) {
        const locationData = await locationResponse.json();
        console.log('Server locations fetched successfully:', locationData);
        setServerLocations(locationData);
        currentLocations = locationData;
      } else {
        console.error('Failed to fetch server locations:', locationResponse.status, locationResponse.statusText);
        // Fall back to initial data if API fails
        setServerLocations(initialLocations);
      }

      // Now fetch server configurations after locations are available
      const serverResponse = await fetch('/api/pricing/server-config', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      if (serverResponse.ok) {
        const serverData = await serverResponse.json();
        console.log('Server configurations refreshed successfully:', serverData);

        // Ensure serverData is an array before processing
        if (!Array.isArray(serverData)) {
          console.error('Refresh: Server data is not an array:', typeof serverData, serverData);
          console.error('Refresh: Server data keys:', serverData ? Object.keys(serverData) : 'null');

          // Handle paginated response format
          if (serverData && typeof serverData === 'object' && serverData.configs && Array.isArray(serverData.configs)) {
            console.log('Handling paginated response format, extracting configs array');
            const configsArray = serverData.configs;

            if (configsArray.length === 0) {
              console.warn('Refresh: Configs array in paginated response is empty');
              setServerConfigs([]);

              toast({
                title: "No server configurations found",
                description: "The database contains no server configurations. Add some configurations to get started.",
                variant: "default"
              });
              return;
            }

            // Process the configs array from paginated response
            const processedServers = configsArray.map((server: any) => {
              // Handle storage options that may be stored as JSON strings
              let storageOptions = [];

              if (typeof server.storageOptions === 'string') {
                try {
                  storageOptions = JSON.parse(server.storageOptions);
                } catch (e) {
                  console.error('Failed to parse storage options:', e);
                  storageOptions = [];
                }
              } else if (Array.isArray(server.storageOptions)) {
                storageOptions = server.storageOptions;
              }

              // Handle location IDs and prices that are stored as JSON strings
              let selectedLocations = [];

              if (typeof server.locationId === 'string' && server.locationId) {
                try {
                  const locationIds = JSON.parse(server.locationId);
                  const locationPrices = server.locationPrice ? JSON.parse(server.locationPrice) : [];

                  // Match up location IDs with location info from currentLocations
                  selectedLocations = locationIds.map((id: string, index: number) => {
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
                  selectedLocations = [];
                }
              }

              return {
                ...server,
                storageOptions,
                selectedLocations
              };
            });

            setServerConfigs(processedServers);
            console.log('Processed servers from paginated response:', processedServers);
            return;
          }

          // If it's not a paginated response, show empty state
          console.warn('No valid server data found, showing empty state');
          setServerConfigs([]);

          toast({
            title: "No server configurations found",
            description: "The database contains no server configurations. Add some configurations to get started.",
            variant: "default"
          });
          return;
        }

        if (serverData.length === 0) {
          console.warn('Refresh: Server configurations array is empty');
          setServerConfigs([]);

          toast({
            title: "No server configurations found",
            description: "The database contains no server configurations. Add some configurations to get started.",
            variant: "default"
          });
          return;
        }
        // Process the servers to ensure storage options and location info are properly formatted
        const processedServers = serverData.map((server: any) => {
          // Handle storage options that may be stored as JSON strings
          let storageOptions = [];

          if (typeof server.storageOptions === 'string') {
            try {
              storageOptions = JSON.parse(server.storageOptions);
            } catch (e) {
              console.error('Failed to parse storage options:', e);
              storageOptions = [];
            }
          } else if (Array.isArray(server.storageOptions)) {
            storageOptions = server.storageOptions;
          }

          // Handle location IDs and prices that are stored as JSON strings
          let selectedLocations = [];

          if (typeof server.locationId === 'string' && server.locationId) {
            try {
              const locationIds = JSON.parse(server.locationId);
              const locationPrices = server.locationPrice ? JSON.parse(server.locationPrice) : [];

              // Match up location IDs with location info from currentLocations (not serverLocations state)
              selectedLocations = locationIds.map((id: string, index: number) => {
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
              selectedLocations = [];
            }
          }

          return {
            ...server,
            storageOptions,
            selectedLocations
          };
        });

        setServerConfigs(processedServers);
        console.log('Processed servers with location info:', processedServers);
      } else {
        // Try to extract error message from response
        try {
          const errorData = await serverResponse.json();
          console.error('Failed to fetch server configurations:', {
            status: serverResponse.status,
            statusText: serverResponse.statusText,
            error: errorData
          });

          // Show toast with error information
          toast({
            title: "Error loading server configurations",
            description: errorData.error || `API returned ${serverResponse.status}`,
            variant: "destructive"
          });
        } catch (parseError) {
          console.error('Failed to parse error response:', parseError);
          console.error('Original response status:', serverResponse.status, serverResponse.statusText);
        }

        // Fall back to initial data if API fails
        console.warn('Server configurations API failed, showing empty state instead of fallback data');
        setServerConfigs([]);

        toast({
          title: "No server configurations found",
          description: "The database contains no server configurations. Add some configurations to get started.",
          variant: "default"
        });
      }

      // Fetch operating systems
      const osResponse = await fetch('/api/pricing/os', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      if (osResponse.ok) {
        const osData = await osResponse.json();
        console.log('Operating systems fetched successfully:', osData);
        setOperatingSystems(osData);
      } else {
        console.error('Failed to fetch operating systems:', osResponse.status, osResponse.statusText);
        // Fall back to initial data if API fails
        setOperatingSystems(initialOSs);
      }

      // Fetch control panels
      const cpResponse = await fetch('/api/pricing/control-panel', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      if (cpResponse.ok) {
        const cpData = await cpResponse.json();
        console.log('Control panels fetched successfully:', cpData);
        setControlPanels(cpData);
      } else {
        console.error('Failed to fetch control panels:', cpResponse.status, cpResponse.statusText);
        // Fall back to initial data if API fails
        setControlPanels(initialControlPanels);
      }

      // Fetch applications
      const appResponse = await fetch('/api/pricing/application', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      if (appResponse.ok) {
        const appData = await appResponse.json();
        console.log('Applications fetched successfully:', appData);
        setApplications(appData);
      } else {
        console.error('Failed to fetch applications:', appResponse.status, appResponse.statusText);
        // Fall back to initial data if API fails
        setApplications(initialApps);
      }

    } catch (error) {
      console.error('Error fetching pricing data:', error);

      // Show toast with error information
      toast({
        title: "Connection Error",
        description: error instanceof Error ? error.message : "Failed to connect to API",
        variant: "destructive"
      });

      // Fall back to empty state instead of initial data
      console.warn('Connection error, showing empty state instead of fallback data');
      setServerConfigs([]);
      setOperatingSystems(initialOSs);
      setControlPanels(initialControlPanels);
      setApplications(initialApps);
      setServerLocations(initialLocations);

      // Show specific toast for server configs
      toast({
        title: "No server configurations found",
        description: "Could not load server configurations. Add some configurations to get started.",
        variant: "default"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Refresh function to reload all data
  const handleRefresh = async () => {
    toast({
      title: "Refreshing...",
      description: "Reloading all pricing data from the server.",
    });
    await fetchData();
    toast({
      title: "Refreshed",
      description: "All pricing data has been reloaded successfully.",
    });
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Function to save storage options
  const handleSaveStorageOptions = async () => {
    try {
      // Validate current server
      if (!currentEditServer || !currentEditServer.id) {
        toast({
          title: "Error",
          description: "Cannot save storage options: No server is being edited",
          variant: "destructive"
        });
        return;
      }

      // Show loading state
      setIsLoading(true);

      console.log("Saving storage options for server:", currentEditServer.id);
      console.log("Storage options to save:", newServer.storageOptions);

      // Send request to API
      const response = await fetch('/api/pricing/server-storage-options', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          serverId: currentEditServer.id,
          storageOptions: newServer.storageOptions
        }),
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save storage options');
      }

      const savedData = await response.json();
      console.log("API response:", savedData);

      // Update server configs with the new data
      setServerConfigs(prev => prev.map(server =>
        server.id === currentEditServer.id ?
          {
            ...server,
            storageOptions: newServer.storageOptions,
            updatedAt: new Date().toISOString()
          } :
          server
      ));

      // Show success message
      toast({
        title: "Storage options saved",
        description: "Storage options have been saved to the database."
      });

    } catch (error) {
      console.error("Error saving storage options:", error);

      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save storage options",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // If showOnlySoftware is true, render only the software section
  if (showOnlySoftware) {
    return (
      <div className="space-y-6">
        <Tabs defaultValue="os" className="w-full">
          <div className="mb-6">
            <TabsList className="w-full grid grid-cols-3 bg-slate-800/50 p-1 rounded-lg">
              <TabsTrigger
                value="os"
                className="data-[state=active]:bg-slate-700 data-[state=active]:text-white"
              >
                Operating Systems
              </TabsTrigger>
              <TabsTrigger
                value="cp"
                className="data-[state=active]:bg-slate-700 data-[state=active]:text-white"
              >
                Control Panels
              </TabsTrigger>
              <TabsTrigger
                value="apps"
                className="data-[state=active]:bg-slate-700 data-[state=active]:text-white"
              >
                Applications
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="os">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Operating Systems</h2>
                <Button onClick={() => {
                  setIsEditMode(false);
                  setCurrentEditOS(null);
                  setNewOS({ name: '', logo: '', isActive: true });
                  setNewOSVersions(['']);
                  setIsOSDialogOpen(true);
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Operating System
                </Button>
              </div>

              {operatingSystems.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                  <p className="text-lg mb-2">No operating systems found</p>
                  <p className="text-sm">Click "Add Operating System" to create one.</p>
                </div>
              ) : (
                <DndContext
                  sensors={osSensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleOSDragEnd}
                >
                  <SortableContext
                    items={operatingSystems.map(os => os.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-3">
                      {operatingSystems.map((os) => (
                        <SortableOSItem
                          key={os.id}
                          os={os}
                          toggleOSActive={toggleOSActive}
                          handleEditOS={handleEditOS}
                          handleDeleteOS={handleDeleteOS}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </div>
          </TabsContent>

          <TabsContent value="cp">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Control Panels</h2>
                <Button onClick={() => {
                  setIsEditMode(false);
                  setCurrentEditCP(null);
                  setNewCP({ name: '', description: '', logo: '', isActive: true });
                  setIsCPDialogOpen(true);
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Control Panel
                </Button>
              </div>

              {controlPanels.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                  <p className="text-lg mb-2">No control panels found</p>
                  <p className="text-sm">Click "Add Control Panel" to create one.</p>
                </div>
              ) : (
                <DndContext
                  sensors={cpSensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleCPDragEnd}
                >
                  <SortableContext
                    items={controlPanels.map(cp => cp.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-3">
                      {controlPanels.map((cp) => (
                        <SortableControlPanelItem
                          key={cp.id}
                          cp={cp}
                          toggleCPActive={toggleCPActive}
                          handleEditCP={handleEditCP}
                          handleDeleteCP={handleDeleteCP}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </div>
          </TabsContent>

          <TabsContent value="apps">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Applications</h2>
                <Button onClick={() => {
                  setIsEditMode(false);
                  setCurrentEditApp(null);
                  setNewApp({ name: '', logo: '', price: 0, isActive: true });
                  setIsAppDialogOpen(true);
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Application
                </Button>
              </div>

              {applications.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                  <p className="text-lg mb-2">No applications found</p>
                  <p className="text-sm">Click "Add Application" to create one.</p>
                </div>
              ) : (
                <DndContext
                  sensors={appSensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleAppDragEnd}
                >
                  <SortableContext
                    items={applications.map(app => app.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-3">
                      {applications.map((app) => (
                        <SortableApplicationItem
                          key={app.id}
                          app={app}
                          toggleAppActive={toggleAppActive}
                          handleEditApp={handleEditApp}
                          handleDeleteApp={handleDeleteApp}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Operating System Dialog */}
        <Dialog open={isOSDialogOpen} onOpenChange={setIsOSDialogOpen}>
          <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
            <DialogHeader className="space-y-3">
              <DialogTitle className="text-2xl font-bold">{isEditMode ? 'Edit Operating System' : 'Add Operating System'}</DialogTitle>
              <DialogDescription className="text-base">
                {isEditMode ? 'Update operating system details' : 'Create a new operating system'}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="osName">Name</Label>
                <Input
                  id="osName"
                  value={newOS.name}
                  onChange={(e) => setNewOS({ ...newOS, name: e.target.value })}
                  placeholder="e.g., Ubuntu, Windows Server"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="osLogo">Logo URL</Label>
                <Input
                  id="osLogo"
                  value={newOS.logo}
                  onChange={(e) => setNewOS({ ...newOS, logo: e.target.value })}
                  placeholder="e.g., /images/tools/ubuntu-icon.svg"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Versions</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addVersionField}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Version
                  </Button>
                </div>

                {newOSVersions.map((version, index) => (
                  <div key={index} className="flex items-center gap-2 mb-2">
                    <div className="flex-1">
                      <Input
                        value={version}
                        onChange={(e) => updateVersionValue(index, e.target.value)}
                        placeholder="e.g., 22.04 LTS"
                      />
                    </div>
                    <div className="w-24">
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={versionPrices[index] !== undefined && !isNaN(versionPrices[index]) ? versionPrices[index] : 0}
                        onChange={(e) => updateVersionPrice(index, parseFloat(e.target.value))}
                        placeholder="Price"
                        aria-label={`Price for version ${version || index + 1}`}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-500"
                      onClick={() => removeVersionField(index)}
                      disabled={newOSVersions.length === 1}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="osActive"
                  checked={newOS.isActive}
                  onCheckedChange={(checked) => setNewOS({ ...newOS, isActive: checked })}
                />
                <Label htmlFor="osActive">Active</Label>
              </div>
            </div>

            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button
                variant="outline"
                onClick={() => setIsOSDialogOpen(false)}
                type="button"
                className="flex-1 sm:flex-none min-w-[120px]"
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                onClick={handleOSFormSubmit}
                disabled={isLoading}
                className="flex-1 sm:flex-none min-w-[120px]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    {isEditMode ? 'Save Changes' : 'Add Operating System'}
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Control Panel Dialog */}
        <Dialog open={isCPDialogOpen} onOpenChange={setIsCPDialogOpen}>
          <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
            <DialogHeader className="space-y-3">
              <DialogTitle className="text-2xl font-bold">{isEditMode ? 'Edit Control Panel' : 'Add Control Panel'}</DialogTitle>
              <DialogDescription className="text-base">
                {isEditMode ? 'Update control panel details' : 'Create a new control panel'}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="cpName">Name</Label>
                <Input
                  id="cpName"
                  value={newCP.name}
                  onChange={(e) => setNewCP({ ...newCP, name: e.target.value })}
                  placeholder="e.g., cPanel, Plesk"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cpDescription">Description (Optional)</Label>
                <Textarea
                  id="cpDescription"
                  value={newCP.description}
                  onChange={(e) => setNewCP({ ...newCP, description: e.target.value })}
                  placeholder="Brief description of the control panel"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cpLogo">Logo URL</Label>
                <Input
                  id="cpLogo"
                  value={newCP.logo}
                  onChange={(e) => setNewCP({ ...newCP, logo: e.target.value })}
                  placeholder="e.g., /images/tools/cpanel-icon.svg"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Versions</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addCPVersionField}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Version
                  </Button>
                </div>

                {newCPVersions.map((version, index) => (
                  <div key={index} className="flex items-center gap-2 mb-2">
                    <div className="flex-1">
                      <Input
                        value={version}
                        onChange={(e) => updateCPVersionValue(index, e.target.value)}
                        placeholder="e.g., v11.0"
                      />
                    </div>
                    <div className="w-24">
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={cpVersionPrices[index] !== undefined && !isNaN(cpVersionPrices[index]) ? cpVersionPrices[index] : 0}
                        onChange={(e) => updateCPVersionPrice(index, parseFloat(e.target.value))}
                        placeholder="Price"
                        aria-label={`Price for version ${version || index + 1}`}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-500"
                      onClick={() => removeCPVersionField(index)}
                      disabled={newCPVersions.length === 1}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="cpActive"
                  checked={newCP.isActive}
                  onCheckedChange={(checked) => setNewCP({ ...newCP, isActive: checked })}
                />
                <Label htmlFor="cpActive">Active</Label>
              </div>
            </div>

            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button
                variant="outline"
                onClick={() => setIsCPDialogOpen(false)}
                type="button"
                className="flex-1 sm:flex-none min-w-[120px]"
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCPFormSubmit}
                disabled={isLoading}
                className="flex-1 sm:flex-none min-w-[120px]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    {isEditMode ? 'Save Changes' : 'Add Control Panel'}
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Application Dialog */}
        <Dialog open={isAppDialogOpen} onOpenChange={setIsAppDialogOpen}>
          <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
            <DialogHeader className="space-y-3">
              <DialogTitle className="text-2xl font-bold">{isEditMode ? 'Edit Application' : 'Add Application'}</DialogTitle>
              <DialogDescription className="text-base">
                {isEditMode ? 'Update application details' : 'Create a new application'}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="appName">Name</Label>
                <Input
                  id="appName"
                  value={newApp.name}
                  onChange={(e) => setNewApp({ ...newApp, name: e.target.value })}
                  placeholder="e.g., WordPress, MySQL"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="appLogo">Logo URL</Label>
                <Input
                  id="appLogo"
                  value={newApp.logo}
                  onChange={(e) => setNewApp({ ...newApp, logo: e.target.value })}
                  placeholder="e.g., /images/tools/wordpress-icon.svg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="appPrice">Price ($/month)</Label>
                <Input
                  id="appPrice"
                  type="number"
                  step="0.01"
                  value={newApp.price}
                  onChange={(e) => setNewApp({ ...newApp, price: parseFloat(e.target.value) || 0 })}
                  placeholder="0.00"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="appActive"
                  checked={newApp.isActive}
                  onCheckedChange={(checked) => setNewApp({ ...newApp, isActive: checked })}
                />
                <Label htmlFor="appActive">Active</Label>
              </div>
            </div>

            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button
                variant="outline"
                onClick={() => setIsAppDialogOpen(false)}
                type="button"
                className="flex-1 sm:flex-none min-w-[120px]"
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAppFormSubmit}
                disabled={isLoading}
                className="flex-1 sm:flex-none min-w-[120px]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    {isEditMode ? 'Save Changes' : 'Add Application'}
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Refresh Button */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Pricing Manager</h1>
          <p className="text-muted-foreground mt-1">Manage server configurations, pricing plans, and add-ons</p>
        </div>
        <Button
          onClick={handleRefresh}
          variant="outline"
          size="sm"
          disabled={isLoading}
          className="gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <Tabs defaultValue="servers" value={activeTab} onValueChange={setActiveTab}>
        <div className="mb-6 bg-slate-900 rounded-lg p-3 shadow-md border border-slate-800">
          <TabsList className="w-full flex overflow-x-auto gap-1 bg-transparent border-0 p-0 h-auto">
            <TabsTrigger
              value="servers"
              className="flex-1 py-2.5 rounded-md text-sm font-medium text-slate-300 hover:bg-slate-800 data-[state=active]:bg-slate-800 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:border-b-2 data-[state=active]:border-purple-500"
            >
              VPS Servers
            </TabsTrigger>
            <TabsTrigger
              value="dedicated"
              className="flex-1 py-2.5 rounded-md text-sm font-medium text-slate-300 hover:bg-slate-800 data-[state=active]:bg-slate-800 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:border-b-2 data-[state=active]:border-purple-500"
            >
              Dedicated Servers
            </TabsTrigger>
            <TabsTrigger
              value="baremetal"
              className="flex-1 py-2.5 rounded-md text-sm font-medium text-slate-300 hover:bg-slate-800 data-[state=active]:bg-slate-800 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:border-b-2 data-[state=active]:border-purple-500"
            >
              Bare Metal
            </TabsTrigger>
            <TabsTrigger
              value="storageserver"
              className="flex-1 py-2.5 rounded-md text-sm font-medium text-slate-300 hover:bg-slate-800 data-[state=active]:bg-slate-800 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:border-b-2 data-[state=active]:border-purple-500"
            >
              Storage Servers
            </TabsTrigger>
            <TabsTrigger
              value="objectstorage"
              className="flex-1 py-2.5 rounded-md text-sm font-medium text-slate-300 hover:bg-slate-800 data-[state=active]:bg-slate-800 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:border-b-2 data-[state=active]:border-purple-500"
            >
              Object Storage
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="servers">
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">VPS Servers</h2>
              <Button onClick={() => {
                setIsEditMode(false);
                setCurrentEditServer(null);
                setNewServer({
                  name: '',
                  cpu: 1,
                  ram: 1,
                  storage: 20,
                  alternativeStorage: 20,
                  bandwidth: '1',
                  bandwidthDescription: '',
                  port: '1 Gbps',
                  price: 5,
                  isActive: true,
                  storageOptions: [] as { type: string, size: number, price: number }[],
                  defaultStorageSize: 20,
                  selectedLocations: []
                });
                setIsServerDialogOpen(true);
              }}>
                <Plus className="h-4 w-4 mr-2" />
                Add VPS Server
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {serverConfigs.map((config) => (
                <Card key={config.id} className={`border ${!config.isActive ? 'opacity-60' : ''}`}>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle>{config.name}</CardTitle>
                      <div className="flex flex-col items-center gap-1">
                        <Switch
                          checked={config.isActive}
                          onCheckedChange={() => toggleServerActive(config.id)}
                          className="data-[state=checked]:bg-green-600"
                        />
                        <span className={`text-[10px] font-medium ${config.isActive ? 'text-green-600' : 'text-muted-foreground'}`}>
                          {config.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    <CardDescription>{config.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center">
                          <span className="font-medium mr-2">CPU:</span>
                          <span>{config.cpu} Cores</span>
                        </div>
                        <div className="flex items-center">
                          <span className="font-medium mr-2">RAM:</span>
                          <span>{config.ram} GB</span>
                        </div>
                        <div className="flex items-center">
                          <span className="font-medium mr-2">Storage:</span>
                          <span>{config.storage} GB</span>
                        </div>
                        <div className="flex items-center">
                          <span className="font-medium mr-2">Bandwidth:</span>
                          <span>{config.bandwidth} TB</span>
                        </div>
                        <div className="flex items-center col-span-2">
                          <span className="font-medium mr-2">Location{config.selectedLocations?.length !== 1 ? 's' : ''}:</span>
                          {config.selectedLocations && config.selectedLocations.length > 0 ? (
                            <div className="flex flex-col">
                              {config.selectedLocations.map((location: any, index: number) => (
                                <div key={index} className="flex items-center">
                                  <span>{location.name}</span>
                                  {location.price > 0 && (
                                    <span className="ml-1 text-xs text-blue-600">
                                      +${location.price.toFixed(2)}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-slate-500">No specific location</span>
                          )}
                        </div>
                      </div>

                      <div className="flex justify-between items-center">
                        <div className="text-lg font-bold">${config.price.toFixed(2)}/mo</div>
                      </div>

                      <div className="flex justify-end gap-2 mt-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditServer(config)}
                          className="h-8"
                        >
                          <Edit className="h-3.5 w-3.5 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            setConfigToDelete(config.id);
                            setIsDeleteDialogOpen(true);
                          }}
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

              {serverConfigs.length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
                  <Server className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Server Configurations</h3>
                  <p className="text-gray-500 mb-4 text-center">The database contains no virtual server configurations. Get started by adding your first server configuration.</p>
                  <Button onClick={() => setIsServerDialogOpen(true)} className="flex items-center">
                    <Plus className="h-4 w-4 mr-2" />
                    Add VPS Server
                  </Button>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="dedicated">
          <DedicatedServersManager />
        </TabsContent>

        <TabsContent value="baremetal">
          <BareMetalServersManager />
        </TabsContent>

        <TabsContent value="storageserver">
          <StorageServersManager />
        </TabsContent>

        <TabsContent value="objectstorage">
          <ObjectStorageManager />
        </TabsContent>
      </Tabs>

      {/* Server Dialog Form */}
      <Dialog open={isServerDialogOpen} onOpenChange={setIsServerDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-2xl font-bold">{isEditMode ? 'Edit VPS Server' : 'Add VPS Server'}</DialogTitle>
            <DialogDescription className="text-base">
              {isEditMode ? 'Update VPS server details' : 'Create a new VPS server configuration'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={newServer.name}
                  onChange={(e) => setNewServer({ ...newServer, name: e.target.value })}
                  placeholder="e.g., Basic, Standard"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Price ($/mo)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={newServer.price !== undefined && !isNaN(newServer.price) ? newServer.price : ''}
                  onChange={(e) => setNewServer({ ...newServer, price: parseFloat(e.target.value) || 0 })}
                  placeholder="e.g., 19.99"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cpu">CPU Cores</Label>
              <Input
                id="cpu"
                type="number"
                min="1"
                value={newServer.cpu !== undefined && !isNaN(newServer.cpu) ? newServer.cpu : ''}
                onChange={(e) => setNewServer({ ...newServer, cpu: parseInt(e.target.value) || 1 })}
                placeholder="e.g., 4"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ram">RAM (GB)</Label>
              <Input
                id="ram"
                type="number"
                min="1"
                value={newServer.ram !== undefined && !isNaN(newServer.ram) ? newServer.ram : ''}
                onChange={(e) => setNewServer({ ...newServer, ram: parseInt(e.target.value) || 1 })}
                placeholder="e.g., 8"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="storage">NVMe Storage (GB)</Label>
              <Input
                id="storage"
                type="number"
                min="1"
                value={newServer.storage !== undefined && !isNaN(newServer.storage) ? newServer.storage : ''}
                onChange={(e) => setNewServer({ ...newServer, storage: parseInt(e.target.value) || 1 })}
                placeholder="e.g., 20"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="alternativeStorage">SSD Storage (GB)</Label>
              <div className="flex flex-col space-y-2">
                <Input
                  id="alternativeStorage"
                  type="number"
                  min="1"
                  value={(newServer.alternativeStorage !== undefined && !isNaN(newServer.alternativeStorage) ? newServer.alternativeStorage : (newServer.storage !== undefined && !isNaN(newServer.storage) ? newServer.storage : ''))}
                  onChange={(e) => setNewServer({ ...newServer, alternativeStorage: parseInt(e.target.value) || 1 })}
                  placeholder="e.g., 20"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bandwidth">Bandwidth (TB)</Label>
              <Input
                id="bandwidth"
                type="text"
                value={newServer.bandwidth}
                onChange={(e) => setNewServer({ ...newServer, bandwidth: e.target.value })}
                placeholder="e.g., 2 or Unlimited"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bandwidthDescription">Bandwidth Description</Label>
              <Input
                id="bandwidthDescription"
                value={newServer.bandwidthDescription}
                onChange={(e) => setNewServer({ ...newServer, bandwidthDescription: e.target.value })}
                placeholder="e.g., Incoming Unlimited"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="port">Port Speed</Label>
              <Input
                id="port"
                type="text"
                value={newServer.port}
                onChange={(e) => setNewServer({ ...newServer, port: e.target.value })}
                placeholder="e.g., 1 Gbps, 10 Gbps"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Server Locations</Label>
                <div className="text-sm text-muted-foreground">Select locations and set prices</div>
              </div>

              <div className="border rounded-lg overflow-hidden bg-card">
                <div className="grid grid-cols-12 gap-3 items-center px-4 py-3 bg-muted/50 border-b">
                  <div className="col-span-1 text-xs font-semibold text-muted-foreground uppercase">Select</div>
                  <div className="col-span-4 text-xs font-semibold text-muted-foreground uppercase">Location</div>
                  <div className="col-span-3 text-xs font-semibold text-muted-foreground uppercase">City</div>
                  <div className="col-span-3 text-xs font-semibold text-muted-foreground uppercase">Price ($)</div>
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
                      <div key={location.id} className={`grid grid-cols-12 gap-3 items-center px-4 py-3 hover:bg-muted/30 transition-colors ${isSelected ? 'bg-primary/5' : ''}`}>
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
                            className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                          />
                        </div>

                        <div className="col-span-4">
                          <label htmlFor={`location-${location.id}`} className="text-sm font-medium cursor-pointer flex items-center gap-2">
                            {location.name}
                            {location.isDefault && (
                              <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full font-semibold">
                                Default
                              </span>
                            )}
                          </label>
                        </div>

                        <div className="col-span-3">
                          <span className="text-sm text-muted-foreground">
                            {location.city || "-"}
                            {location.region && location.city && (
                              <span className="text-xs ml-1">
                                ({location.region})
                              </span>
                            )}
                            {!location.city && location.region && (
                              <span className="text-sm">
                                {location.region}
                              </span>
                            )}
                          </span>
                        </div>

                        <div className="col-span-3">
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="0.00"
                            disabled={!isSelected}
                            value={locationPrice !== undefined && !isNaN(locationPrice) ? locationPrice : 0}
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
                            className="h-9 text-sm"
                          />
                        </div>

                        <div className="col-span-1 flex justify-end">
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
                              className="text-red-500 hover:text-red-400 hover:bg-red-500/10 p-1 rounded transition-colors"
                              title="Remove location"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {serverLocations.filter(loc => loc.isActive).length === 0 && (
                    <div className="p-8 text-center">
                      <MapPin className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
                      <p className="text-sm font-medium text-muted-foreground mb-1">No server locations available</p>
                      <p className="text-xs text-muted-foreground">Please add locations in the Server Locations manager.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Storage Options */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Storage Options</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="bg-primary hover:bg-primary/90 text-white"
                  onClick={() => {
                    const updatedServer = { ...newServer };
                    updatedServer.storageOptions = [
                      ...(updatedServer.storageOptions || []),
                      { type: 'SSD', size: 100, price: 5 }
                    ];
                    setNewServer(updatedServer);
                  }}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Add Storage Option
                </Button>
              </div>
            </div>

            <div className="border rounded-md overflow-hidden max-h-[30vh] overflow-y-auto">
              {(newServer.storageOptions || []).length > 0 ? (
                <div>
                  <div className="grid grid-cols-12 gap-2 items-center p-3 bg-slate-800 sticky top-0 z-10">
                    <div className="col-span-3 text-xs font-semibold text-slate-300">Type</div>
                    <div className="col-span-4 text-xs font-semibold text-slate-300">Size (GB)</div>
                    <div className="col-span-3 text-xs font-semibold text-slate-300">Price ($)</div>
                    <div className="col-span-2"></div>
                  </div>
                  <div className="divide-y">
                    {(newServer.storageOptions || []).map((option, index) => (
                      <div key={index} className="grid grid-cols-12 gap-2 items-center p-3">
                        <div className="col-span-3">
                          <Select
                            value={option.type}
                            onValueChange={(value) => {
                              const updatedOptions = [...(newServer.storageOptions || [])];
                              updatedOptions[index].type = value;
                              setNewServer({ ...newServer, storageOptions: updatedOptions });
                            }}
                          >
                            <SelectTrigger id={`storage-type-${index}`}>
                              <SelectValue placeholder="Type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="SSD">SSD</SelectItem>
                              <SelectItem value="NVMe">NVMe</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="col-span-4">
                          <Input
                            type="number"
                            min="10"
                            placeholder="Size (GB)"
                            value={option.size !== undefined && !isNaN(option.size) ? option.size : ''}
                            onChange={(e) => {
                              const updatedOptions = [...(newServer.storageOptions || [])];
                              updatedOptions[index].size = parseInt(e.target.value) || 10;
                              setNewServer({ ...newServer, storageOptions: updatedOptions });
                            }}
                          />
                        </div>

                        <div className="col-span-3">
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="Price"
                            value={option.price !== undefined && !isNaN(option.price) ? option.price : ''}
                            onChange={(e) => {
                              const updatedOptions = [...(newServer.storageOptions || [])];
                              updatedOptions[index].price = parseFloat(e.target.value) || 0;
                              setNewServer({ ...newServer, storageOptions: updatedOptions });
                            }}
                          />
                        </div>

                        <div className="col-span-2 flex justify-end">
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              const updatedOptions = [...(newServer.storageOptions || [])];
                              updatedOptions.splice(index, 1);
                              setNewServer({ ...newServer, storageOptions: updatedOptions });
                            }}
                            disabled={isLoading}
                          >
                            <Trash className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center text-muted-foreground text-sm p-4 border-dashed border-t-0 border-r-0 border-l-0">
                  No storage options added yet. Click the button above to add one.
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="gap-3 pt-6 border-t mt-6">
            <Button
              variant="outline"
              onClick={() => setIsServerDialogOpen(false)}
              className="flex-1 sm:flex-none min-w-[120px]"
              disabled={isLoading}
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button
              onClick={handleServerFormSubmit}
              disabled={isLoading}
              className="flex-1 sm:flex-none min-w-[120px]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {isEditMode ? 'Save Changes' : 'Add Server'}
                </>
              )}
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
              Are you sure you want to delete this item? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={handleCancelDelete}>Cancel</Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Operating System Dialog */}
      <Dialog open={isOSDialogOpen} onOpenChange={setIsOSDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-2xl font-bold">{isEditMode ? 'Edit Operating System' : 'Add Operating System'}</DialogTitle>
            <DialogDescription className="text-base">
              {isEditMode ? 'Update operating system details' : 'Create a new operating system'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="osName">Name</Label>
              <Input
                id="osName"
                value={newOS.name}
                onChange={(e) => setNewOS({ ...newOS, name: e.target.value })}
                placeholder="e.g., Ubuntu, Windows Server"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="osLogo">Logo URL</Label>
              <Input
                id="osLogo"
                value={newOS.logo}
                onChange={(e) => setNewOS({ ...newOS, logo: e.target.value })}
                placeholder="e.g., /images/ubuntu.svg"
              />
            </div>

            <div className="space-y-2">
              <Label>Versions</Label>
              {newOSVersions.map((version, index) => (
                <div key={index} className="flex items-center gap-2 mb-2">
                  <div className="flex-1">
                    <Input
                      value={version}
                      onChange={(e) => updateVersionValue(index, e.target.value)}
                      placeholder="e.g., 22.04 LTS"
                    />
                  </div>
                  <div className="w-24">
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={versionPrices[index] !== undefined && !isNaN(versionPrices[index]) ? versionPrices[index] : 0}
                      onChange={(e) => updateVersionPrice(index, parseFloat(e.target.value))}
                      placeholder="Price"
                      aria-label={`Price for version ${version || index + 1}`}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-red-500"
                    onClick={() => removeVersionField(index)}
                    disabled={newOSVersions.length === 1}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addVersionField}
                className="mt-2"
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Add Version
              </Button>
            </div>

          </div>

          <DialogFooter className="gap-3 pt-6 border-t mt-6">
            <Button
              variant="outline"
              onClick={() => setIsOSDialogOpen(false)}
              className="flex-1 sm:flex-none min-w-[120px]"
              disabled={isLoading}
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button
              onClick={handleOSFormSubmit}
              disabled={isLoading}
              className="flex-1 sm:flex-none min-w-[120px]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {isEditMode ? 'Save Changes' : 'Add Operating System'}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Control Panel Dialog */}
      <Dialog open={isCPDialogOpen} onOpenChange={setIsCPDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-2xl font-bold">{isEditMode ? 'Edit Control Panel' : 'Add Control Panel'}</DialogTitle>
            <DialogDescription className="text-base">
              {isEditMode ? 'Update control panel details' : 'Create a new control panel'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="cpName">Name</Label>
              <Input
                id="cpName"
                value={newCP.name}
                onChange={(e) => setNewCP({ ...newCP, name: e.target.value })}
                placeholder="e.g., cPanel, Plesk"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cpDescription">Description</Label>
              <Input
                id="cpDescription"
                value={newCP.description}
                onChange={(e) => setNewCP({ ...newCP, description: e.target.value })}
                placeholder="e.g., Web hosting control panel"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cpLogo">Logo URL</Label>
              <Input
                id="cpLogo"
                value={newCP.logo}
                onChange={(e) => setNewCP({ ...newCP, logo: e.target.value })}
                placeholder="e.g., /images/tools/cpanel-icon.svg"
              />
            </div>

            <div className="space-y-2">
              <Label>Versions</Label>
              {newCPVersions.map((version, index) => (
                <div key={index} className="flex items-center gap-2 mb-2">
                  <div className="flex-1">
                    <Input
                      value={version}
                      onChange={(e) => updateCPVersionValue(index, e.target.value)}
                      placeholder="e.g., 1.2.3"
                    />
                  </div>
                  <div className="w-24">
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={cpVersionPrices[index] !== undefined && !isNaN(cpVersionPrices[index]) ? cpVersionPrices[index] : 0}
                      onChange={(e) => updateCPVersionPrice(index, parseFloat(e.target.value))}
                      placeholder="Price"
                      aria-label={`Price for version ${version || index + 1}`}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-red-500"
                    onClick={() => removeCPVersionField(index)}
                    disabled={newCPVersions.length === 1}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addCPVersionField}
                className="mt-2"
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Add Version
              </Button>
            </div>

          </div>

          <DialogFooter className="gap-3 pt-6 border-t mt-6">
            <Button
              variant="outline"
              onClick={() => setIsCPDialogOpen(false)}
              className="flex-1 sm:flex-none min-w-[120px]"
              disabled={isLoading}
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button
              onClick={handleCPFormSubmit}
              disabled={isLoading}
              className="flex-1 sm:flex-none min-w-[120px]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {isEditMode ? 'Save Changes' : 'Add Control Panel'}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Application Dialog */}
      <Dialog open={isAppDialogOpen} onOpenChange={setIsAppDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-2xl font-bold">{isEditMode ? 'Edit Application' : 'Add Application'}</DialogTitle>
            <DialogDescription className="text-base">
              {isEditMode ? 'Update application details' : 'Create a new application'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="appName">Name</Label>
              <Input
                id="appName"
                value={newApp.name}
                onChange={(e) => setNewApp({ ...newApp, name: e.target.value })}
                placeholder="e.g., WordPress, MySQL"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="appLogo">Logo URL</Label>
              <Input
                id="appLogo"
                value={newApp.logo}
                onChange={(e) => setNewApp({ ...newApp, logo: e.target.value })}
                placeholder="e.g., /images/tools/wordpress-icon.svg"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="appPrice">Price ($/month)</Label>
              <Input
                id="appPrice"
                type="number"
                step="0.01"
                min="0"
                value={newApp.price !== undefined && !isNaN(newApp.price) ? newApp.price : ''}
                onChange={(e) => setNewApp({ ...newApp, price: parseFloat(e.target.value) || 0 })}
                placeholder="0.00"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="appActive"
                checked={newApp.isActive}
                onCheckedChange={(checked) => setNewApp({ ...newApp, isActive: checked })}
              />
              <Label htmlFor="appActive">Active</Label>
            </div>
          </div>

          <DialogFooter className="gap-3 pt-6 border-t mt-6">
            <Button
              variant="outline"
              onClick={() => setIsAppDialogOpen(false)}
              className="flex-1 sm:flex-none min-w-[120px]"
              disabled={isLoading}
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button
              onClick={handleAppFormSubmit}
              disabled={isLoading}
              className="flex-1 sm:flex-none min-w-[120px]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {isEditMode ? 'Save Changes' : 'Add Application'}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PricingManager; 