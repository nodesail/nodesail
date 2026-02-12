"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/use-toast';
import { PlusCircle, Trash, Loader2, Save, RefreshCw, Box } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

// Define the CloudService interface
interface CloudService {
  id: string;
  icon: string;
  title: string;
  description: string;
  color: string;
  path: string;
}

// Default cloud services based on ServicesSection.tsx
const defaultCloudServices: CloudService[] = [
  {
    id: uuidv4(),
    icon: "/icons/docker-icon.svg",
    title: "Containerization",
    description: "Simplify application deployment with Docker and Docker Swarm for efficient container management and orchestration.",
    color: "#2496ED", // Docker blue
    path: "/docs/containerization"
  },
  {
    id: uuidv4(),
    icon: "/icons/kubernetes-icon.svg",
    title: "Orchestration",
    description: "Scale and manage containerized applications with Kubernetes, the industry-standard container orchestration platform.",
    color: "#326CE5", // Kubernetes blue
    path: "/docs/orchestration"
  },
  {
    id: uuidv4(),
    icon: "/icons/argocd-icon.svg",
    title: "Continuous Deployment/Delivery",
    description: "Automate your software delivery pipeline with integrated CI/CD solutions using GitHub, GitLab, Jenkins, and ArgoCD.",
    color: "#EF7B4D", // ArgoCD orange
    path: "/docs/ci-cd"
  },
  {
    id: uuidv4(),
    icon: "/icons/terraform-icon.svg",
    title: "Infrastructure as Code",
    description: "Manage your infrastructure consistently and reliably with Terraform-based IaC solutions.",
    color: "#7B42BC", // Terraform purple
    path: "/docs/infrastructure-as-code"
  },
  {
    id: uuidv4(),
    icon: "/icons/grafana-icon.svg",
    title: "Monitoring & Logging",
    description: "Gain comprehensive visibility into your applications and infrastructure with Prometheus and Grafana.",
    color: "#F46800", // Grafana orange
    path: "/docs/monitoring-logging"
  },
  {
    id: uuidv4(),
    icon: "/icons/postgresql-icon.svg",
    title: "Database Management",
    description: "Deploy, manage, and optimize PostgreSQL, MySQL, and MongoDB databases for your applications.",
    color: "#336791", // PostgreSQL blue
    path: "/docs/database-management"
  }
];

// Section settings interface
interface SectionSettings {
  title: string;
  subtitle: string;
  description: string;
}

// Default section settings
const defaultSectionSettings: SectionSettings = {
  title: "Cloud-Native Services",
  subtitle: "OUR OFFERINGS",
  description: "Enterprise-grade infrastructure and solutions to power your modern applications"
};

const CloudNativeServicesSettings = () => {
  const [cloudServices, setCloudServices] = useState<CloudService[]>(defaultCloudServices);
  const [sectionSettings, setSectionSettings] = useState<SectionSettings>(defaultSectionSettings);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Available icons for selection (SVG file paths)
  const availableIcons = [
    "/icons/docker-icon.svg",
    "/icons/kubernetes-icon.svg", 
    "/icons/argocd-icon.svg",
    "/icons/terraform-icon.svg",
    "/icons/grafana-icon.svg",
    "/icons/postgresql-icon.svg",
    "/icons/prometheus-icon.svg",
    "/icons/jenkins-icon.svg",
    "/icons/github-icon.svg"
  ];

  // Available colors for selection (updated with icon-matching colors)
  const availableColors = [
    { name: "Docker Blue", value: "#2496ED" },
    { name: "Kubernetes Blue", value: "#326CE5" },
    { name: "ArgoCD Orange", value: "#EF7B4D" },
    { name: "Terraform Purple", value: "#7B42BC" },
    { name: "Grafana Orange", value: "#F46800" },
    { name: "PostgreSQL Blue", value: "#336791" },
    { name: "GitHub Black", value: "#24292e" },
    { name: "Jenkins Blue", value: "#335061" },
    { name: "Prometheus Orange", value: "#E6522C" }
  ];

  // Fetch cloud services settings from API
  const fetchSettings = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/site-settings?category=cloud-services');
      if (!response.ok) {
        throw new Error('Failed to fetch cloud services settings');
      }
      
      const data = await response.json();
      console.log('Fetched cloud services:', data);
      
      if (data.settings && data.settings.length > 0 && data.settings[0].value) {
        if (data.settings[0].value.services) {
          // Ensure each service has a stable unique id for React keys
          const servicesWithIds = (data.settings[0].value.services as any[]).map((svc, idx) => ({
            id: svc.id || uuidv4(),
            icon: svc.icon,
            title: svc.title,
            description: svc.description,
            color: svc.color,
            path: svc.path,
          }));
          setCloudServices(servicesWithIds);
        }
        if (data.settings[0].value.sectionSettings) {
          setSectionSettings(data.settings[0].value.sectionSettings);
        }
      } else {
        // Fallback to default if structure is not as expected
        console.warn('Cloud services settings not found, using defaults');
        setCloudServices(defaultCloudServices);
        setSectionSettings(defaultSectionSettings);
      }
    } catch (error) {
      console.error('Error fetching cloud services settings:', error);
      toast({
        title: "Error loading settings",
        description: "Failed to load cloud services settings",
        variant: "destructive"
      });
      // Fallback to default settings in case of error
      setCloudServices(defaultCloudServices);
      setSectionSettings(defaultSectionSettings);
    } finally {
      setIsLoading(false);
    }
  };

  // Load settings on component mount
  useEffect(() => {
    fetchSettings();
  }, []);

  // Add a new empty cloud service
  const addCloudService = () => {
    setCloudServices([
      ...cloudServices,
      {
        id: uuidv4(),
        icon: "/icons/kubernetes-icon.svg",
        title: "New Service",
        description: "Description of the new service goes here.",
        color: "#326CE5",
        path: "/docs/new-service"
      }
    ]);
  };

  // Remove a cloud service by index
  const removeCloudService = (index: number) => {
    setCloudServices(cloudServices.filter((_, i) => i !== index));
  };

  // Update a specific field in a cloud service
  const updateCloudService = (index: number, field: keyof CloudService, value: string) => {
    const updatedServices = [...cloudServices];
    updatedServices[index] = { ...updatedServices[index], [field]: value };
    setCloudServices(updatedServices);
  };

  // Update section settings
  const updateSectionSetting = (field: keyof SectionSettings, value: string) => {
    setSectionSettings({
      ...sectionSettings,
      [field]: value
    });
  };

  // Save all cloud services settings
  const saveSettings = async () => {
    setIsSaving(true);
    
    try {
      const response = await fetch('/api/site-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          key: 'cloud-services',
          category: 'cloud-services',
          value: {
            services: cloudServices,
            sectionSettings: sectionSettings
          }
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to save cloud services settings');
      }
      
      const data = await response.json();
      console.log('Save response:', data);
      
      toast({
        title: "Settings saved",
        description: "Cloud services settings have been updated",
      });
      
      // Refresh the data after saving to ensure we're showing the latest
      setTimeout(() => {
        fetchSettings();
      }, 1000);
    } catch (error) {
      console.error('Error saving cloud services settings:', error);
      toast({
        title: "Error saving settings",
        description: "Failed to save cloud services settings",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to default settings
  const resetToDefaults = () => {
    setCloudServices(defaultCloudServices);
    setSectionSettings(defaultSectionSettings);
    toast({
      title: "Settings reset",
      description: "Cloud services settings have been reset to defaults",
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex justify-end items-center">
          <Button 
            onClick={saveSettings}
            disabled={isSaving}
            className="bg-[rgba(var(--primary),0.9)] hover:bg-[rgba(var(--primary),1)]"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="space-y-6">
          {/* Section Settings */}
          <div className="border rounded-md p-4">
            <h3 className="text-lg font-medium mb-4">Section Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="section-title">Section Title</Label>
                <Input
                  id="section-title"
                  value={sectionSettings.title}
                  onChange={(e) => updateSectionSetting('title', e.target.value)}
                  placeholder="Cloud-Native Services"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="section-subtitle">Section Subtitle</Label>
                <Input
                  id="section-subtitle"
                  value={sectionSettings.subtitle}
                  onChange={(e) => updateSectionSetting('subtitle', e.target.value)}
                  placeholder="OUR OFFERINGS"
                  className="mt-1"
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="section-description">Section Description</Label>
                <Textarea
                  id="section-description"
                  value={sectionSettings.description}
                  onChange={(e) => updateSectionSetting('description', e.target.value)}
                  placeholder="Enterprise-grade infrastructure and solutions to power your modern applications"
                  rows={2}
                  className="mt-1"
                />
              </div>
            </div>
          </div>
          
          {/* Cloud Services List */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">Cloud Services</h3>
              <Button onClick={addCloudService} size="sm">
                <PlusCircle className="h-4 w-4 mr-2" />
                Add Service
              </Button>
            </div>
            
            <div className="border rounded-md">
              {cloudServices.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground">
                  No cloud services added yet. Click "Add Service" to get started.
                </div>
              ) : (
                <div className="divide-y">
                  {cloudServices.map((service, index) => (
                    <div key={service.id} className="p-4 grid grid-cols-1 gap-4">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-8 h-8 flex items-center justify-center rounded"
                            style={{ backgroundColor: service.color }}
                          >
                            <Box className="h-5 w-5 text-white" />
                          </div>
                          <h4 className="font-medium">{service.title}</h4>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeCloudService(index)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor={`service-title-${index}`}>Service Title</Label>
                          <Input
                            id={`service-title-${index}`}
                            value={service.title}
                            onChange={(e) => updateCloudService(index, 'title', e.target.value)}
                            placeholder="Service Title"
                            className="mt-1"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor={`service-path-${index}`}>Service Path</Label>
                          <Input
                            id={`service-path-${index}`}
                            value={service.path}
                            onChange={(e) => updateCloudService(index, 'path', e.target.value)}
                            placeholder="/docs/service-name"
                            className="mt-1"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor={`service-icon-${index}`}>Icon</Label>
                          <select
                            id={`service-icon-${index}`}
                            value={service.icon}
                            onChange={(e) => updateCloudService(index, 'icon', e.target.value)}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 mt-1"
                          >
                            {availableIcons.map((icon) => (
                              <option key={icon} value={icon}>{icon}</option>
                            ))}
                          </select>
                        </div>
                        
                        <div>
                          <Label htmlFor={`service-color-${index}`}>Color</Label>
                          <select
                            id={`service-color-${index}`}
                            value={service.color}
                            onChange={(e) => updateCloudService(index, 'color', e.target.value)}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 mt-1"
                          >
                            {availableColors.map((color) => (
                              <option key={color.name} value={color.value}>{color.name}</option>
                            ))}
                          </select>
                        </div>
                        
                        <div className="md:col-span-2">
                          <Label htmlFor={`service-description-${index}`}>Description</Label>
                          <Textarea
                            id={`service-description-${index}`}
                            value={service.description}
                            onChange={(e) => updateCloudService(index, 'description', e.target.value)}
                            placeholder="Service description"
                            rows={3}
                            className="mt-1"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CloudNativeServicesSettings; 