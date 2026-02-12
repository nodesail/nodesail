"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import { Ship, Anchor, Waves, Edit, Trash, Plus, RefreshCw, Search, Filter, Calendar, X } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  status: 'active' | 'maintenance' | 'deprecated';
  validityPeriod: string;
  expiresAt?: string;
  createdAt?: string;
  user?: string;
  serviceType?: string;
}

// Mock services data (will be replaced with actual API calls)
const initialServices: Service[] = [
  {
    id: "1",
    title: "IDE223",
    description: "Container service for development environments",
    icon: "Ship",
    status: 'active',
    validityPeriod: "monthly",
    serviceType: "VPS",
    createdAt: new Date(new Date().setDate(new Date().getDate() - 25)).toISOString(),
    expiresAt: new Date(new Date().setDate(new Date().getDate() + 5)).toISOString(),
    user: "Lisa"
  },
  {
    id: "2",
    title: "IDE22",
    description: "Container service for testing environments",
    icon: "Anchor",
    status: 'active',
    validityPeriod: "quarterly",
    serviceType: "Dedicated",
    createdAt: new Date(new Date().setDate(new Date().getDate() - 47)).toISOString(),
    expiresAt: new Date(new Date().setDate(new Date().getDate() + 43)).toISOString(),
    user: "Lisa"
  },
  {
    id: "3",
    title: "IDE2",
    description: "Container service for staging environments",
    icon: "Waves",
    status: 'active',
    validityPeriod: "monthly",
    serviceType: "Storage",
    createdAt: new Date(new Date().setDate(new Date().getDate() - 28)).toISOString(),
    expiresAt: new Date(new Date().setDate(new Date().getDate() + 2)).toISOString(),
    user: "Lisa"
  },
  {
    id: "4",
    title: "IDE",
    description: "Container service for production environments",
    icon: "Ship",
    status: 'deprecated',
    validityPeriod: "monthly",
    serviceType: "Bare Metal",
    createdAt: new Date(new Date().setDate(new Date().getDate() - 31)).toISOString(),
    expiresAt: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(),
    user: "Lisa"
  },
];

const iconOptions = [
  { value: "Ship", label: "Ship" },
  { value: "Anchor", label: "Anchor" },
  { value: "Waves", label: "Waves" },
];

const statusOptions = [
  { value: "active", label: "Active" },
  { value: "maintenance", label: "Maintenance" },
  { value: "deprecated", label: "Deprecated" },
];

const validityOptions = [
  { value: "monthly", label: "Monthly (30 days)", days: 30 },
  { value: "quarterly", label: "Quarterly (90 days)", days: 90 },
  { value: "yearly", label: "Yearly (365 days)", days: 365 },
];

const getIconComponent = (iconName: string) => {
  switch (iconName) {
    case "Ship": return <Ship className="h-6 w-6" />;
    case "Anchor": return <Anchor className="h-6 w-6" />;
    case "Waves": return <Waves className="h-6 w-6" />;
    default: return <Ship className="h-6 w-6" />;
  }
};

export default function ServiceManagement() {
  const [services, setServices] = useState<Service[]>(initialServices);
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedServiceTypes, setSelectedServiceTypes] = useState<string[]>([]);
  const [createdDate, setCreatedDate] = useState<Date | undefined>();
  const [expiryDate, setExpiryDate] = useState<Date | undefined>();
  
  const [currentService, setCurrentService] = useState<Service>({
    id: "",
    title: "",
    description: "",
    icon: "Ship",
    status: "active",
    validityPeriod: "monthly",
  });

  // Get unique service types from services
  const serviceTypes = Array.from(new Set(services.map(s => s.serviceType).filter(Boolean))) as string[];

  // Advanced filtering logic
  const filteredServices = services.filter(service => {
    // Search filter (service name, user, service type)
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch = 
        service.title?.toLowerCase().includes(query) ||
        service.user?.toLowerCase().includes(query) ||
        service.serviceType?.toLowerCase().includes(query) ||
        service.description?.toLowerCase().includes(query);
      if (!matchesSearch) return false;
    }

    // Status filter
    if (selectedStatuses.length > 0 && !selectedStatuses.includes(service.status)) {
      return false;
    }

    // Service type filter
    if (selectedServiceTypes.length > 0 && !selectedServiceTypes.includes(service.serviceType || '')) {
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
  }, [searchQuery, selectedStatuses, selectedServiceTypes, createdDate, expiryDate]);

  // Clear all filters
  const clearAllFilters = () => {
    setSearchQuery("");
    setSelectedStatuses([]);
    setSelectedServiceTypes([]);
    setCreatedDate(undefined);
    setExpiryDate(undefined);
  };

  // Count active filters
  const activeFiltersCount = 
    (searchQuery ? 1 : 0) +
    selectedStatuses.length +
    selectedServiceTypes.length +
    (createdDate ? 1 : 0) +
    (expiryDate ? 1 : 0);

  // In a real app, you would fetch services from an API
  const fetchServices = async () => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      // In production, this would be an API call
      // const response = await fetch('/api/services');
      // const data = await response.json();
      // setServices(data);
      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching services:", error);
      toast({
        title: "Error",
        description: "Failed to load services. Please try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  const handleAddService = () => {
    setIsEditMode(false);
    setCurrentService({
      id: "",
      title: "",
      description: "",
      icon: "Ship",
      status: "active",
      validityPeriod: "monthly",
    });
    setIsDialogOpen(true);
  };

  const handleEditService = (service: Service) => {
    setIsEditMode(true);
    setCurrentService(service);
    setIsDialogOpen(true);
  };

  const handleDeleteService = async (id: string) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      // In production, this would be an API call
      // await fetch(`/api/services/${id}`, { method: 'DELETE' });
      
      setServices(services.filter(service => service.id !== id));
      toast({
        title: "Success",
        description: "Service deleted successfully.",
      });
    } catch (error) {
      console.error("Error deleting service:", error);
      toast({
        title: "Error",
        description: "Failed to delete service. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Calculate expiration date based on validity period
      const validityOption = validityOptions.find(opt => opt.value === currentService.validityPeriod);
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + (validityOption?.days || 30));
      
      const serviceWithExpiry = {
        ...currentService,
        expiresAt: expiresAt.toISOString()
      };
      
      if (isEditMode) {
        // Update existing service
        // In production, this would be an API call
        // await fetch(`/api/services/${currentService.id}`, {
        //   method: 'PUT',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify(serviceWithExpiry),
        // });
        
        setServices(services.map(service => 
          service.id === currentService.id ? serviceWithExpiry : service
        ));
        toast({
          title: "Success",
          description: "Service updated successfully.",
        });
      } else {
        // Add new service
        // In production, this would be an API call
        // const response = await fetch('/api/services', {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify(serviceWithExpiry),
        // });
        // const data = await response.json();
        
        const newService = {
          ...serviceWithExpiry,
          id: (services.length + 1).toString(), // Generate a simple ID (would come from backend in production)
        };
        setServices([...services, newService]);
        toast({
          title: "Success",
          description: "Service added successfully.",
        });
      }
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error saving service:", error);
      toast({
        title: "Error",
        description: "Failed to save service. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setCurrentService({
      ...currentService,
      [name]: value,
    });
  };

  const handleSelectChange = (name: string, value: string) => {
    setCurrentService({
      ...currentService,
      [name]: value,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Manage All Services</h2>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            onClick={fetchServices}
            disabled={isLoading}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={handleAddService}>
            <Plus className="h-4 w-4 mr-2" />
            Add Service
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-10 bg-background"
              placeholder="Search...."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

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
                {statusOptions.filter(option => option.value !== 'maintenance').map((option) => (
                  <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedStatuses.includes(option.value)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedStatuses([...selectedStatuses, option.value]);
                        } else {
                          setSelectedStatuses(selectedStatuses.filter(s => s !== option.value));
                        }
                      }}
                      className="rounded border-gray-300"
                    />
                    <span className="text-sm">{option.label}</span>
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

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner size={70} />
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Services</CardTitle>
            <CardDescription>
              Manage the services offered by your platform.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableCaption>List of all services</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Icon</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Service Type</TableHead>
                  <TableHead className="hidden md:table-cell">Description</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Expires</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedServices.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      {activeFiltersCount > 0 ? "No services found matching your filters" : "No services found"}
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedServices.map((service) => {
                    // Calculate remaining days
                    const expiryDate = service.expiresAt ? new Date(service.expiresAt) : new Date();
                    const currentDate = new Date();
                    const remainingDays = Math.max(0, Math.ceil((expiryDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24)));
                    
                    return (
                      <TableRow key={service.id}>
                        <TableCell>
                          <div className="bg-primary/10 p-2 rounded-md w-10 h-10 flex items-center justify-center">
                            {getIconComponent(service.icon)}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{service.title}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{service.serviceType || 'N/A'}</Badge>
                        </TableCell>
                        <TableCell className="hidden md:table-cell max-w-xs truncate">
                          {service.description}
                        </TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            service.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                            service.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                            'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                          }`}>
                            {service.status.charAt(0).toUpperCase() + service.status.slice(1)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="text-sm">{service.createdAt ? new Date(service.createdAt).toLocaleDateString() : 'N/A'}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="text-sm">{service.expiresAt ? new Date(service.expiresAt).toLocaleDateString() : 'N/A'}</span>
                            <span className="text-xs text-muted-foreground">
                              {remainingDays} {remainingDays === 1 ? 'day' : 'days'} left
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {service.user || "Lisa"}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEditService(service)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteService(service.id)}
                            >
                              <Trash className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
          {filteredServices.length > 0 && (
            <CardFooter className="flex items-center justify-between border-t px-6 py-4">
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
            </CardFooter>
          )}
        </Card>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {isEditMode ? "Edit Service" : "Add New Service"}
            </DialogTitle>
            <DialogDescription>
              {isEditMode
                ? "Make changes to the service details."
                : "Enter the details for the new service."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(e);
          }}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="title" className="text-right text-sm font-medium">
                  Title
                </label>
                <Input
                  id="title"
                  name="title"
                  value={currentService.title}
                  onChange={handleInputChange}
                  className="col-span-3"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="description" className="text-right text-sm font-medium">
                  Description
                </label>
                <Textarea
                  id="description"
                  name="description"
                  value={currentService.description}
                  onChange={handleInputChange}
                  className="col-span-3"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="icon" className="text-right text-sm font-medium">
                  Icon
                </label>
                <Select
                  value={currentService.icon}
                  onValueChange={(value) => handleSelectChange("icon", value)}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select an icon" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg">
                    {iconOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex items-center">
                          {getIconComponent(option.value)}
                          <span className="ml-2">{option.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="status" className="text-right text-sm font-medium">
                  Status
                </label>
                <Select
                  value={currentService.status}
                  onValueChange={(value) => handleSelectChange("status", value)}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a status" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg">
                    {statusOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="serviceType" className="text-right text-sm font-medium">
                  Service Type
                </label>
                <Select
                  value={currentService.serviceType || ""}
                  onValueChange={(value) => handleSelectChange("serviceType", value)}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a service type" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg">
                    <SelectItem value="VPS">VPS</SelectItem>
                    <SelectItem value="Dedicated">Dedicated</SelectItem>
                    <SelectItem value="Bare Metal">Bare Metal</SelectItem>
                    <SelectItem value="Storage">Storage</SelectItem>
                    <SelectItem value="Object Storage">Object Storage</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="validityPeriod" className="text-right text-sm font-medium">
                  Validity Period
                </label>
                <Select
                  value={currentService.validityPeriod}
                  onValueChange={(value) => handleSelectChange("validityPeriod", value)}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a validity period" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg">
                    {validityOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="user" className="text-right text-sm font-medium">
                  User
                </label>
                <Input
                  id="user"
                  name="user"
                  value={currentService.user || ""}
                  onChange={handleInputChange}
                  className="col-span-3"
                  placeholder="Assigned user"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">{isEditMode ? "Save Changes" : "Add Service"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
} 