"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/use-toast';
import { PlusCircle, Trash, Loader2, Save, RefreshCw, Image as ImageIcon, GripVertical } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Define types for developer tools data
type ToolTag = string;

type Tool = {
  name: string;
  description: string;
  tags: ToolTag[];
  github: string;
  visitLink: string;
  icon: string;
  image: string;
  version: string;
  isActive: boolean;
};

type DeveloperToolsSettings = {
  sectionTitle: string;
  sectionSubtitle: string;
  sectionDescription: string;
  githubLink: string;
  tools: Tool[];
};

// Default developer tools settings
const defaultDeveloperToolsSettings: DeveloperToolsSettings = {
  sectionTitle: "",
  sectionSubtitle: "",
  sectionDescription: "",
  githubLink: "",
  tools: []
};

// Available icons for tools
const availableIcons = [
  "Terminal", "Package", "Database", "Server", "Sailboat", 
  "Code", "Github", "ExternalLink", "Cpu", "Radar", "BarChart", "Navigation"
];

export default function DeveloperToolsSettings() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [developerToolsSettings, setDeveloperToolsSettings] = useState<DeveloperToolsSettings>(defaultDeveloperToolsSettings);
  const [activeToolIndex, setActiveToolIndex] = useState(0);
  
  // Drag and drop state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  
  useEffect(() => {
    const fetchSettings = async () => {
      setIsLoading(true);
      try {
        // Add timestamp to prevent caching
        const timestamp = new Date().getTime();
        const response = await fetch(`/api/site-settings?category=developer-tools&t=${timestamp}`);
        
        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Fetched developer tools settings:', data);
        
        if (data.settings && data.settings.length > 0) {
          // Use the first matching settings from the response
          const loadedSettings = data.settings[0].value;
          
          // Ensure all tools have the new fields with default values
          if (loadedSettings.tools) {
            loadedSettings.tools = loadedSettings.tools.map((tool: Partial<Tool>) => ({
              ...tool,
              visitLink: tool.visitLink || '',
              isActive: typeof tool.isActive === 'boolean' ? tool.isActive : true
            }));
          }
          
          setDeveloperToolsSettings(loadedSettings);
          console.log('Successfully loaded developer tools settings');
        } else {
          console.log('No developer tools settings found, using defaults');
          // Use default settings if none found
          setDeveloperToolsSettings(defaultDeveloperToolsSettings);
        }
      } catch (error) {
        console.error('Error fetching developer tools settings:', error);
        toast({
          title: 'Error',
          description: 'Failed to load developer tools settings',
          variant: 'destructive',
        });
        // Use default settings on error
        setDeveloperToolsSettings(defaultDeveloperToolsSettings);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchSettings();
    
    // Expose the fetchSettings function for reuse
    (window as any).fetchDeveloperToolsSettings = fetchSettings;
  }, []);
  
  const saveSettings = async () => {
    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(false);
    
    try {
      const settingKey = 'developer-tools-section';
      console.log('Saving developer tools settings with key:', settingKey);
      
      const response = await fetch('/api/site-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          key: settingKey,
          value: developerToolsSettings,
          category: 'developer-tools',
        }),
      });
  
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
  
      const result = await response.json();
      console.log('Save result:', result);
  
      // Trust the API response directly without additional verification
      let storageInfo = result.source || 'database';
      
      setSaveSuccess(true);
      toast({
        title: 'Success',
        description: `Developer tools settings saved to ${storageInfo}`,
      });
    } catch (error: any) {
      console.error('Error saving developer tools settings:', error);
      setSaveError(error.message);
      toast({
        title: 'Error',
        description: `Failed to save developer tools settings: ${error.message}`,
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleResetSettings = () => {
    setDeveloperToolsSettings(defaultDeveloperToolsSettings);
    toast({
      title: 'Reset',
      description: 'Developer tools settings have been reset to defaults.',
    });
  };
  
  const addTool = () => {
    setDeveloperToolsSettings({
      ...developerToolsSettings,
      tools: [
        ...developerToolsSettings.tools,
        {
          name: "New Tool",
          description: "Description of the new tool",
          tags: ["Tag1", "Tag2"],
          github: "https://github.com/nodesail/new-tool",
          visitLink: "",
          icon: "Code", 
          image: "/images/tools/new-tool.png",
          version: "v1.0.0",
          isActive: true
        }
      ],
    });
    
    // Set the active tool to the newly added one
    setTimeout(() => {
      setActiveToolIndex(developerToolsSettings.tools.length);
    }, 100);
  };
  
  const removeTool = (index: number) => {
    // Update active tool index if needed
    if (activeToolIndex >= index && activeToolIndex > 0) {
      setActiveToolIndex(activeToolIndex - 1);
    }
    
    setDeveloperToolsSettings({
      ...developerToolsSettings,
      tools: developerToolsSettings.tools.filter((_, i) => i !== index),
    });
  };
  
  const updateTool = (index: number, field: keyof Tool, value: any) => {
    const updatedTools = [...developerToolsSettings.tools];
    updatedTools[index] = { ...updatedTools[index], [field]: value };
    
    setDeveloperToolsSettings({
      ...developerToolsSettings,
      tools: updatedTools,
    });
  };
  
  const updateToolTag = (toolIndex: number, tagIndex: number, value: string) => {
    const updatedTools = [...developerToolsSettings.tools];
    const updatedTags = [...updatedTools[toolIndex].tags];
    updatedTags[tagIndex] = value;
    updatedTools[toolIndex] = { ...updatedTools[toolIndex], tags: updatedTags };
    
    setDeveloperToolsSettings({
      ...developerToolsSettings,
      tools: updatedTools,
    });
  };
  
  const addToolTag = (toolIndex: number) => {
    const updatedTools = [...developerToolsSettings.tools];
    updatedTools[toolIndex] = { 
      ...updatedTools[toolIndex], 
      tags: [...updatedTools[toolIndex].tags, "New Tag"] 
    };
    
    setDeveloperToolsSettings({
      ...developerToolsSettings,
      tools: updatedTools,
    });
  };
  
  const removeToolTag = (toolIndex: number, tagIndex: number) => {
    const updatedTools = [...developerToolsSettings.tools];
    const updatedTags = updatedTools[toolIndex].tags.filter((_, i) => i !== tagIndex);
    updatedTools[toolIndex] = { ...updatedTools[toolIndex], tags: updatedTags };
    
    setDeveloperToolsSettings({
      ...developerToolsSettings,
      tools: updatedTools,
    });
  };
  
  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    
    // Add visual feedback to the dragged element
    const target = e.currentTarget as HTMLElement;
    target.classList.add('dragging');
    
    // Set drag data for accessibility
    e.dataTransfer.setData('text/plain', index.toString());
  };
  
  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };
  
  const handleDragLeave = () => {
    setDragOverIndex(null);
  };
  
  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }
    
    const updatedTools = [...developerToolsSettings.tools];
    const draggedTool = updatedTools[draggedIndex];
    
    // Remove the dragged tool from its original position
    updatedTools.splice(draggedIndex, 1);
    
    // Insert the dragged tool at the new position
    updatedTools.splice(dropIndex, 0, draggedTool);
    
    setDeveloperToolsSettings({
      ...developerToolsSettings,
      tools: updatedTools,
    });
    
    // Update active tool index if needed
    if (activeToolIndex === draggedIndex) {
      setActiveToolIndex(dropIndex);
    } else if (activeToolIndex > draggedIndex && activeToolIndex <= dropIndex) {
      setActiveToolIndex(activeToolIndex - 1);
    } else if (activeToolIndex < draggedIndex && activeToolIndex >= dropIndex) {
      setActiveToolIndex(activeToolIndex + 1);
    }
    
    setDraggedIndex(null);
    setDragOverIndex(null);
    
    toast({
      title: 'Success',
      description: 'Tool order updated successfully',
    });
  };
  
  const handleDragEnd = () => {
    // Remove visual feedback
    const draggedElements = document.querySelectorAll('.dragging');
    draggedElements.forEach(el => el.classList.remove('dragging'));
    
    setDraggedIndex(null);
    setDragOverIndex(null);
  };
  
  return (
    <>
      <style jsx>{`
        .drag-preview {
          transform: rotate(2deg);
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
        }
        .drag-over {
          background: rgba(var(--primary), 0.1) !important;
          border-color: rgba(var(--primary), 0.5) !important;
        }
        .dragging {
          opacity: 0.5;
          transform: scale(0.95);
        }
      `}</style>
      <div className="space-y-6">
      <div className="flex justify-end items-center mb-6">
        <Button 
          onClick={saveSettings}
          disabled={isLoading || isSaving}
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
      
      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-4">
            <div className="flex justify-end">
              <Button 
                onClick={addTool}
                className="mb-4"
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                Add New Tool
              </Button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Tool List (Sidebar) */}
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle>Tools</CardTitle>
                  <CardDescription>Drag and drop to reorder tools, select to edit</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="space-y-1 p-2">
                    {developerToolsSettings.tools.map((tool, index) => (
                      <div 
                        key={index} 
                        className={`flex items-center p-2 rounded-md cursor-move hover:bg-secondary transition-colors ${
                          activeToolIndex === index ? 'bg-secondary' : ''
                        } ${
                          dragOverIndex === index ? 'bg-primary/10 border-2 border-primary/50' : 'border-2 border-transparent'
                        } ${
                          draggedIndex === index ? 'opacity-50' : ''
                        }`}
                        draggable
                        onDragStart={(e) => handleDragStart(e, index)}
                        onDragOver={(e) => handleDragOver(e, index)}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, index)}
                        onDragEnd={handleDragEnd}
                        onClick={() => setActiveToolIndex(index)}
                      >
                        <GripVertical className="h-4 w-4 text-gray-400 mr-2 cursor-move" />
                        <div className="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-xs font-medium text-gray-600 dark:text-gray-400 mr-2">
                          {index + 1}
                        </div>
                        <div className="flex-1 font-medium truncate">{tool.name}</div>
                        <div className="flex items-center gap-2">
                          <div className={`h-2 w-2 rounded-full ${
                            tool.isActive ? 'bg-green-500' : 'bg-red-500'
                          }`}></div>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={(e) => {
                              e.stopPropagation();
                              removeTool(index);
                            }}
                            className="h-8 w-8 p-0 opacity-70 hover:opacity-100 hover:bg-destructive/10"
                          >
                            <Trash className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    
                    {developerToolsSettings.tools.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        <div className="mb-2">
                          <GripVertical className="h-8 w-8 mx-auto opacity-50" />
                        </div>
                        <p className="font-medium mb-1">No tools added yet</p>
                        <p className="text-sm">Click "Add New Tool" to get started.<br />You can drag and drop to reorder tools once added.</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
              
              {/* Tool Editor */}
              {developerToolsSettings.tools.length > 0 && (
                <Card className="lg:col-span-3">
                  <CardHeader>
                    <CardTitle>Edit Tool: {developerToolsSettings.tools[activeToolIndex]?.name}</CardTitle>
                    <CardDescription>Configure the tool properties</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4">
                      <div>
                        <Label htmlFor="toolName">Tool Name</Label>
                        <Input
                          id="toolName"
                          value={developerToolsSettings.tools[activeToolIndex]?.name}
                          onChange={(e) => updateTool(activeToolIndex, 'name', e.target.value)}
                          placeholder="Tool Name"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="toolDescription">Description</Label>
                        <Textarea
                          id="toolDescription"
                          value={developerToolsSettings.tools[activeToolIndex]?.description}
                          onChange={(e) => updateTool(activeToolIndex, 'description', e.target.value)}
                          className="resize-none"
                          placeholder="Description of the tool"
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="toolGithub">GitHub Repository</Label>
                          <Input
                            id="toolGithub"
                            value={developerToolsSettings.tools[activeToolIndex]?.github}
                            onChange={(e) => updateTool(activeToolIndex, 'github', e.target.value)}
                            placeholder="https://github.com/nodesail/tool"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="toolVisitLink">Visit Link (Documentation/Website)</Label>
                          <Input
                            id="toolVisitLink"
                            value={developerToolsSettings.tools[activeToolIndex]?.visitLink}
                            onChange={(e) => updateTool(activeToolIndex, 'visitLink', e.target.value)}
                            placeholder="https://docs.nodesail.io/tool"
                          />
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="toolVersion">Version</Label>
                          <Input
                            id="toolVersion"
                            value={developerToolsSettings.tools[activeToolIndex]?.version}
                            onChange={(e) => updateTool(activeToolIndex, 'version', e.target.value)}
                            placeholder="v1.0.0"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="toolStatus">Status</Label>
                          <div className="flex items-center gap-2 mt-2">
                            <div className="w-full flex justify-between items-center h-9 px-4 py-2 rounded-md border border-input bg-background">
                              <span>{developerToolsSettings.tools[activeToolIndex]?.isActive ? 'Active' : 'Inactive'}</span>
                              <div className="flex items-center gap-2">
                                <div 
                                  className={`h-3 w-3 rounded-full ${developerToolsSettings.tools[activeToolIndex]?.isActive ? 'bg-green-500' : 'bg-red-500'}`}
                                ></div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                  <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    id="toolIsActive"
                                    checked={developerToolsSettings.tools[activeToolIndex]?.isActive}
                                    onChange={(e) => updateTool(activeToolIndex, 'isActive', e.target.checked)}
                                  />
                                  <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                </label>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="toolImage">Image Path</Label>
                        <Input
                          id="toolImage"
                          value={developerToolsSettings.tools[activeToolIndex]?.image}
                          onChange={(e) => updateTool(activeToolIndex, 'image', e.target.value)}
                          placeholder="/images/tools/tool.png"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
        </div>
      )}
    </div>
    </>
  );
} 