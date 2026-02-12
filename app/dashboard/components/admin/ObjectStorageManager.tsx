"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Plus, Trash, Edit, Cloud, HardDrive } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface CustomStorageSize {
  id: string;
  sizeGB: number;
  price: number;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const ObjectStorageManager = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [objectStoragePlans, setObjectStoragePlans] = useState<any[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEditItem, setCurrentEditItem] = useState<any>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("standard");
  const [customStorageSizes, setCustomStorageSizes] = useState<CustomStorageSize[]>([]);
  const [newCustomSize, setNewCustomSize] = useState<number>(0);
  const [newCustomPrice, setNewCustomPrice] = useState<number>(0);
  
  // New object storage plan state
  const [newPlan, setNewPlan] = useState({
    name: '',
    storageGB: 500,
    price: 9.99,
    isActive: true
  });
  
  useEffect(() => {
    fetchPlans();
    fetchCustomSizes();
  }, []);
  
  const fetchCustomSizes = async () => {
    try {
      // Fetch custom storage sizes from API
      const response = await fetch('/api/pricing/custom-storage-sizes');
      
      if (response.ok) {
        const data = await response.json();
        setCustomStorageSizes(data);
      } else {
        console.error('Failed to fetch custom storage sizes');
        // Show error toast
        toast({
          title: "Error",
          description: "Failed to fetch custom storage sizes. Please try again.",
          variant: "destructive"
        });
        
        // Fallback to empty array
        setCustomStorageSizes([]);
      }
    } catch (error) {
      console.error('Error fetching custom storage sizes:', error);
      toast({
        title: "Error",
        description: "Failed to load custom storage sizes. Please try again.",
        variant: "destructive"
      });
      
      // Fallback to empty array
      setCustomStorageSizes([]);
    }
  };
  
  const fetchPlans = async () => {
    setIsLoading(true);
    try {
      // Attempt to fetch from API
      const response = await fetch('/api/pricing/object-storage');
      
      if (response.ok) {
        const data = await response.json();
        setObjectStoragePlans(data);
      } else {
        console.log('Failed to fetch object storage plans, showing empty state');
        // No fallback data - show empty state for progressive loading
        setObjectStoragePlans([]);
      }
    } catch (error) {
      console.error('Error fetching object storage plans:', error);
      toast({
        title: "Error",
        description: "Failed to load object storage plans. Please try again.",
        variant: "destructive"
      });
      
      // No fallback data - show empty state for progressive loading
      setObjectStoragePlans([]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleAdd = async () => {
    try {
      // Validate required fields
      if (!newPlan.storageGB || !newPlan.price) {
        toast({
          title: "Validation Error",
          description: "Please enter storage size and price.",
          variant: "destructive"
        });
        return;
      }
      
      // Prepare the data for API submission - Match exactly what API expects
      const planData = {
        name: newPlan.name || `Storage Plan ${newPlan.storageGB}GB`,
        tier: 'standard',
        storageGB: Number(newPlan.storageGB),
        price: Number(newPlan.price),
        isActive: newPlan.isActive,
        // Add these required fields with default values
        includedBandwidthGB: 1000,
        egress: 0.01,
        ingress: 0,
        apiBatchOperations: 0.005,
        apiReadOperations: 0.004,
        apiWriteOperations: 0.005,
        isCustom: false,
        capacityType: 'GB',
        description: ''
      };
      
      console.log("Submitting plan data:", planData);
      
      // Call the API to create a new object storage plan
      const response = await fetch('/api/pricing/object-storage', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(planData),
        credentials: 'include'
      });
      
      // Get the response as text for better debugging
      const responseText = await response.text();
      console.log("API Response:", response.status, responseText);
      
      // If not successful, handle the error
      if (!response.ok) {
        let errorMessage = "Failed to create object storage plan";
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.error || errorMessage;
          if (errorData.details) {
            errorMessage += `: ${errorData.details}`;
          }
        } catch (e) {
          console.error("Error parsing error response:", e);
        }
        
        throw new Error(errorMessage);
      }
      
      // Parse the created plan from the response
      let createdPlan;
      try {
        createdPlan = JSON.parse(responseText);
      } catch (e) {
        console.error("Error parsing success response:", e);
        // If parsing fails, create a mock response
        createdPlan = {
          ...planData,
          id: `obj-${Date.now()}`,
          createdAt: new Date(),
          updatedAt: new Date()
        };
      }
      
      // Update the local state with the newly created plan
      setObjectStoragePlans([...objectStoragePlans, createdPlan]);
      
      // Reset form and close dialog
      resetForm();
      setIsDialogOpen(false);
      
      toast({
        title: "Object storage plan added",
        description: "The new object storage plan has been saved successfully.",
      });
    } catch (error) {
      console.error('Error adding object storage plan:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add object storage plan",
        variant: "destructive"
      });
    }
  };
  
  const resetForm = () => {
    setNewPlan({
      name: '',
      storageGB: 500,
      price: 9.99,
      isActive: true
    });
  };
  
  const handleEdit = (plan: any) => {
    setCurrentEditItem(plan);
    setNewPlan({
      name: plan.name,
      storageGB: plan.storageGB,
      price: plan.price,
      isActive: plan.isActive
    });
    setIsEditMode(true);
    setIsDialogOpen(true);
  };
  
  const handleEditSubmit = async () => {
    try {
      // Validate required fields
      if (!newPlan.storageGB || !newPlan.price) {
        toast({
          title: "Validation Error",
          description: "Please enter storage size and price.",
          variant: "destructive"
        });
        return;
      }
      
      // Prepare the data for API submission
      const planData = {
        id: currentEditItem.id,
        name: newPlan.name || `Storage Plan ${newPlan.storageGB}GB`,
        tier: currentEditItem.tier || 'standard',
        storageGB: Number(newPlan.storageGB),
        price: Number(newPlan.price),
        isActive: newPlan.isActive,
        // Preserve existing values or use defaults
        includedBandwidthGB: currentEditItem.includedBandwidthGB || 1000,
        egress: currentEditItem.egress || 0.01,
        ingress: currentEditItem.ingress || 0,
        apiBatchOperations: currentEditItem.apiBatchOperations || 0.005,
        apiReadOperations: currentEditItem.apiReadOperations || 0.004,
        apiWriteOperations: currentEditItem.apiWriteOperations || 0.005,
        isCustom: currentEditItem.isCustom || false,
        capacityType: currentEditItem.capacityType || 'GB',
        description: currentEditItem.description || ''
      };
      
      console.log("Submitting edit plan data:", planData);
      
      // Call the API to update the object storage plan
      const response = await fetch('/api/pricing/object-storage', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(planData),
        credentials: 'include'
      });
      
      // Get the response as text for better debugging
      const responseText = await response.text();
      console.log("API Edit Response:", response.status, responseText);
      
      if (!response.ok) {
        let errorMessage = "Failed to update object storage plan";
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.error || errorMessage;
          if (errorData.details) {
            errorMessage += `: ${errorData.details}`;
          }
        } catch (e) {
          console.error("Error parsing edit error response:", e);
        }
        
        throw new Error(errorMessage);
      }
      
      let updatedPlan;
      try {
        updatedPlan = JSON.parse(responseText);
      } catch (e) {
        console.error("Error parsing edit success response:", e);
        // If parsing fails, create a mock response
        updatedPlan = {
          ...currentEditItem,
          ...planData,
          updatedAt: new Date()
        };
      }
      
      // Update the local state
      setObjectStoragePlans(objectStoragePlans.map(plan => 
        plan.id === currentEditItem.id ? updatedPlan : plan
      ));
      
      // Reset form and close dialog
      resetForm();
      setIsEditMode(false);
      setCurrentEditItem(null);
      setIsDialogOpen(false);
      
      toast({
        title: "Object storage plan updated",
        description: "The object storage plan has been updated successfully.",
      });
    } catch (error) {
      console.error('Error updating object storage plan:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update object storage plan",
        variant: "destructive"
      });
    }
  };
  
  const toggleActive = async (id: string, currentStatus: boolean) => {
    try {
      // Call the API to update the object storage plan
      const response = await fetch('/api/pricing/object-storage', {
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
      
      let updatedPlan;
      try {
        updatedPlan = await response.json();
      } catch (e) {
        // If parsing fails, create a mock response
        const plan = objectStoragePlans.find(p => p.id === id);
        updatedPlan = {
          ...plan,
          isActive: !currentStatus,
          updatedAt: new Date()
        };
      }
      
      // Update the local state
      setObjectStoragePlans(objectStoragePlans.map(plan => 
        plan.id === id ? updatedPlan : plan
      ));
      
      toast({
        title: "Status changed",
        description: `Object storage plan is now ${updatedPlan.isActive ? 'active' : 'inactive'}.`,
      });
    } catch (error) {
      console.error('Error toggling object storage plan status:', error);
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
      // Call the API to delete the object storage plan
      const response = await fetch(`/api/pricing/object-storage?id=${itemToDelete}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      
      if (!response.ok) {
        // Handle API error
        let errorMessage = "Failed to delete object storage plan";
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {}
        
        throw new Error(errorMessage);
      }
      
      // Update the local state
      setObjectStoragePlans(objectStoragePlans.filter(plan => plan.id !== itemToDelete));
      
      // Close dialog and reset state
      setIsDeleteDialogOpen(false);
      setItemToDelete(null);
      
      toast({
        title: "Object storage plan deleted",
        description: "The object storage plan has been removed successfully.",
      });
    } catch (error) {
      console.error('Error deleting object storage plan:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete object storage plan",
        variant: "destructive"
      });
    }
  };

  const handleAddCustomSize = async () => {
    if (!newCustomSize || newCustomSize <= 0) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid storage size (greater than 0).",
        variant: "destructive"
      });
      return;
    }

    if (!newCustomPrice || newCustomPrice <= 0) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid price (greater than 0).",
        variant: "destructive"
      });
      return;
    }

    try {
      // Call the API to create a new custom storage size
      const response = await fetch('/api/pricing/custom-storage-sizes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sizeGB: newCustomSize,
          price: newCustomPrice
        }),
        credentials: 'include'
      });
      
      if (!response.ok) {
        // Handle API error
        let errorMessage = "Failed to create custom storage size";
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {}
        
        throw new Error(errorMessage);
      }
      
      // Get the newly created size from the response
      const createdSize = await response.json();
      
      // Update the local state with the newly created size
      setCustomStorageSizes([...customStorageSizes, createdSize].sort((a, b) => a.sizeGB - b.sizeGB));
      
      // Reset form
      setNewCustomSize(0);
      setNewCustomPrice(0);
      
      toast({
        title: "Custom size added",
        description: `Added ${createdSize.sizeGB}GB at $${createdSize.price.toFixed(2)}/mo.`,
      });
    } catch (error) {
      console.error('Error adding custom storage size:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add custom storage size",
        variant: "destructive"
      });
    }
  };

  const handleDeleteCustomSize = async (sizeId: string) => {
    try {
      // Call the API to delete the custom storage size
      const response = await fetch(`/api/pricing/custom-storage-sizes?id=${sizeId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      
      if (!response.ok) {
        // Handle API error
        let errorMessage = "Failed to delete custom storage size";
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {}
        
        throw new Error(errorMessage);
      }
      
      // Update the local state
      setCustomStorageSizes(customStorageSizes.filter(item => item.id !== sizeId));
      
      toast({
        title: "Custom size removed",
        description: "Custom storage size has been removed successfully.",
      });
    } catch (error) {
      console.error('Error deleting custom storage size:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete custom storage size",
        variant: "destructive"
      });
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Object Storage</h2>
        <Button onClick={() => {
          setIsEditMode(false);
          setCurrentEditItem(null);
          resetForm();
          setIsDialogOpen(true);
        }}>
          <Plus className="h-4 w-4 mr-2" />
          Add Object Storage Plan
        </Button>
      </div>
      
      <Tabs defaultValue="standard" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="grid w-[400px] grid-cols-2">
          <TabsTrigger value="standard">Standard Plans</TabsTrigger>
          <TabsTrigger value="custom">Custom Storage</TabsTrigger>
        </TabsList>
        
        <TabsContent value="standard" className="mt-6">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {objectStoragePlans.map((plan) => (
                <Card key={plan.id} className={`border ${!plan.isActive ? 'opacity-60' : ''}`}>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>{plan.name}</CardTitle>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <Switch
                          checked={plan.isActive}
                          onCheckedChange={() => toggleActive(plan.id, plan.isActive)}
                          className="data-[state=checked]:bg-green-600"
                        />
                        <span className={`text-[10px] font-medium ${plan.isActive ? 'text-green-600' : 'text-muted-foreground'}`}>
                          {plan.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 gap-2 text-sm">
                        <div className="flex items-center">
                          <HardDrive className="h-4 w-4 mr-2 text-muted-foreground" />
                          <span>{plan.storageGB} GB Storage</span>
                        </div>
                      </div>
                      
                      <div className="flex flex-col border-t border-border pt-3 mt-2 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">Base Price:</span>
                          <span className="text-lg font-bold">${plan.price.toFixed(2)}/mo</span>
                        </div>
                      </div>
                      
                      <div className="flex justify-end gap-2 mt-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(plan)}
                          className="h-8"
                        >
                          <Edit className="h-3.5 w-3.5 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(plan.id)}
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
              
              {objectStoragePlans.length === 0 && (
                <div className="col-span-full text-center py-8 text-muted-foreground">
                  No object storage plans found. Click "Add Object Storage Plan" to create one.
                </div>
              )}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="custom" className="mt-6">
          <div className="rounded-lg border p-6 bg-card">
            <h3 className="text-xl font-semibold mb-6">Custom Storage Sizes</h3>
            
            <div className="space-y-6">
              <div>
                <h4 className="font-medium mb-2">Add Custom Storage Size (GB)</h4>
                <div className="flex gap-4">
                  <div className="flex flex-col gap-4 sm:flex-row w-full sm:w-auto">
                    <div className="flex-1">
                      <Input
                        placeholder="e.g., 1500"
                        type="number"
                        min="1"
                        step="1"
                        value={newCustomSize || ''}
                        onChange={(e) => setNewCustomSize(Number(e.target.value))}
                      />
                    </div>
                    <div className="flex-1">
                      <Input
                        placeholder="Price (e.g., 29.99)"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={newCustomPrice || ''}
                        onChange={(e) => setNewCustomPrice(Number(e.target.value))}
                      />
                    </div>
                  </div>
                  <Button onClick={handleAddCustomSize}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Size
                  </Button>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-3">Available Custom Sizes</h4>
                <div className="flex flex-wrap gap-3">
                  {customStorageSizes.map((item) => (
                    <div 
                      key={item.id} 
                      className="relative flex items-center bg-muted rounded-full px-3 py-1.5 text-sm"
                    >
                      <span className="font-medium">{item.sizeGB} GB</span>
                      <span className="mx-2 text-muted-foreground">·</span>
                      <span>${item.price.toFixed(2)}/mo</span>
                      <button 
                        className="ml-2 text-muted-foreground hover:text-destructive transition-colors"
                        onClick={() => handleDeleteCustomSize(item.id)}
                      >
                        <Trash className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  
                  {customStorageSizes.length === 0 && (
                    <div className="text-muted-foreground py-4">
                      No custom storage sizes defined. Add one above to get started.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
      
      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg max-h-screen overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditMode ? "Edit Object Storage Plan" : "Add Object Storage Plan"}</DialogTitle>
            <DialogDescription>
              {isEditMode 
                ? "Update the object storage plan details below." 
                : "Create a new object storage plan with the details below."}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-5 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name (Optional)</Label>
              <Input
                id="name"
                placeholder="e.g., Basic Object Storage"
                value={newPlan.name}
                onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                If left blank, a name will be generated based on the storage size.
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="storageGB">Storage Amount (GB)</Label>
                <Input
                  id="storageGB"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="e.g., 500"
                  value={newPlan.storageGB}
                  onChange={(e) => setNewPlan({ ...newPlan, storageGB: Number(e.target.value) })}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="price">Price ($/month)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={newPlan.price}
                  onChange={(e) => setNewPlan({ ...newPlan, price: parseFloat(e.target.value) || 0 })}
                  placeholder="e.g., 9.99"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                id="isActive"
                checked={newPlan.isActive}
                onCheckedChange={(value) => setNewPlan({ ...newPlan, isActive: value })}
              />
              <Label htmlFor="isActive">Active</Label>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={isEditMode ? handleEditSubmit : handleAdd}>
              {isEditMode ? "Save Changes" : "Add Object Storage Plan"}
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
              Are you sure you want to delete this object storage plan? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ObjectStorageManager; 