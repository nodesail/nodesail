"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Plus, Trash, Edit, Save, X, HardDrive } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

const AdditionalStorageManager = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [storageOptions, setStorageOptions] = useState<any[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEditItem, setCurrentEditItem] = useState<any>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  
  // New item state
  const [newItem, setNewItem] = useState({
    size: 100,
    type: 'SSD',
    price: 10,
    isActive: true
  });
  
  useEffect(() => {
    fetchStorageOptions();
  }, []);
  
  const fetchStorageOptions = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/pricing/additional-storage');
      if (!response.ok) {
        throw new Error('Failed to fetch additional storage options');
      }
      
      const data = await response.json();
      setStorageOptions(data);
    } catch (error) {
      console.error('Error fetching additional storage options:', error);
      toast({
        title: "Error",
        description: "Failed to load storage options. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleAdd = async () => {
    try {
      // Validate required fields
      if (!newItem.size || newItem.size <= 0 || !newItem.type || newItem.price < 0) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields correctly.",
          variant: "destructive"
        });
        return;
      }
      
      // Call the API to create a new storage option
      const response = await fetch('/api/pricing/additional-storage', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newItem),
        credentials: 'include'
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create storage option');
      }
      
      const createdItem = await response.json();
      
      // Update the local state with the newly created item
      setStorageOptions([...storageOptions, createdItem]);
      
      // Reset form and close dialog
      setNewItem({
        size: 100,
        type: 'SSD',
        price: 10,
        isActive: true
      });
      setIsDialogOpen(false);
      
      toast({
        title: "Storage option added",
        description: "The new storage option has been saved successfully.",
      });
    } catch (error) {
      console.error('Error adding storage option:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add storage option",
        variant: "destructive"
      });
    }
  };
  
  const handleEdit = (item: any) => {
    setCurrentEditItem(item);
    setNewItem({
      size: item.size,
      type: item.type,
      price: item.price,
      isActive: item.isActive
    });
    setIsEditMode(true);
    setIsDialogOpen(true);
  };
  
  const handleEditSubmit = async () => {
    try {
      // Validate required fields
      if (!newItem.size || newItem.size <= 0 || !newItem.type || newItem.price < 0) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields correctly.",
          variant: "destructive"
        });
        return;
      }
      
      // Call the API to update the storage option
      const response = await fetch('/api/pricing/additional-storage', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: currentEditItem.id,
          ...newItem
        }),
        credentials: 'include'
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update storage option');
      }
      
      const updatedItem = await response.json();
      
      // Update the local state
      setStorageOptions(storageOptions.map(item => 
        item.id === currentEditItem.id ? updatedItem : item
      ));
      
      // Reset form and close dialog
      setNewItem({
        size: 100,
        type: 'SSD',
        price: 10,
        isActive: true
      });
      setIsEditMode(false);
      setCurrentEditItem(null);
      setIsDialogOpen(false);
      
      toast({
        title: "Storage option updated",
        description: "The storage option has been updated successfully.",
      });
    } catch (error) {
      console.error('Error updating storage option:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update storage option",
        variant: "destructive"
      });
    }
  };
  
  const toggleActive = async (id: string, currentStatus: boolean) => {
    try {
      // Call the API to update the storage option
      const response = await fetch('/api/pricing/additional-storage', {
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
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update storage option');
      }
      
      const updatedItem = await response.json();
      
      // Update the local state
      setStorageOptions(storageOptions.map(item => 
        item.id === id ? updatedItem : item
      ));
      
      toast({
        title: "Status changed",
        description: `Storage option is now ${updatedItem.isActive ? 'active' : 'inactive'}.`,
      });
    } catch (error) {
      console.error('Error toggling storage option status:', error);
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
      // Call the API to delete the storage option
      const response = await fetch(`/api/pricing/additional-storage?id=${itemToDelete}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete storage option');
      }
      
      // Update the local state
      setStorageOptions(storageOptions.filter(item => item.id !== itemToDelete));
      
      // Close dialog and reset state
      setIsDeleteDialogOpen(false);
      setItemToDelete(null);
      
      toast({
        title: "Storage option deleted",
        description: "The storage option has been removed successfully.",
      });
    } catch (error) {
      console.error('Error deleting storage option:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete storage option",
        variant: "destructive"
      });
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Additional Storage Options</h2>
        <Button onClick={() => {
          setIsEditMode(false);
          setNewItem({
            size: 100,
            type: 'SSD',
            price: 10,
            isActive: true
          });
          setIsDialogOpen(true);
        }}>
          <Plus className="h-4 w-4 mr-2" />
          Add Storage Option
        </Button>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {storageOptions.map((option) => (
            <Card key={option.id} className={`border ${!option.isActive ? 'opacity-60' : ''}`}>
              <CardHeader className="pb-2">
                <CardTitle className="flex justify-between items-center">
                  <span>{option.size} GB {option.type}</span>
                  <div className="flex flex-col items-center gap-1">
                    <Switch
                      checked={option.isActive}
                      onCheckedChange={() => toggleActive(option.id, option.isActive)}
                      className="data-[state=checked]:bg-green-600"
                    />
                    <span className={`text-[10px] font-medium ${option.isActive ? 'text-green-600' : 'text-muted-foreground'}`}>
                      {option.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <HardDrive className="h-5 w-5 mr-2 text-muted-foreground" />
                      <Badge variant={option.type === 'NVMe' ? 'default' : 'secondary'}>
                        {option.type}
                      </Badge>
                    </div>
                    <div className="text-lg font-bold">${option.price.toFixed(2)}</div>
                  </div>
                  
                  <div className="flex justify-end gap-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(option)}
                      className="h-8"
                    >
                      <Edit className="h-3.5 w-3.5 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(option.id)}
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
          
          {storageOptions.length === 0 && (
            <div className="col-span-full text-center py-8 text-muted-foreground">
              No storage options found. Click "Add Storage Option" to create one.
            </div>
          )}
        </div>
      )}
      
      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditMode ? "Edit Storage Option" : "Add Storage Option"}</DialogTitle>
            <DialogDescription>
              {isEditMode 
                ? "Update the storage option details below." 
                : "Create a new storage option with the details below."}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="size">Storage Size (GB)</Label>
              <Input
                id="size"
                type="number"
                min="1"
                placeholder="e.g., 100"
                value={newItem.size}
                onChange={(e) => setNewItem({ ...newItem, size: Number(e.target.value) })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="type">Storage Type</Label>
              <Select
                value={newItem.type}
                onValueChange={(value) => setNewItem({ ...newItem, type: value })}
              >
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select storage type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SSD">SSD</SelectItem>
                  <SelectItem value="NVMe">NVMe</SelectItem>
                  <SelectItem value="HDD">HDD</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="price">Price ($)</Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g., 10.00"
                value={newItem.price}
                onChange={(e) => setNewItem({ ...newItem, price: Number(e.target.value) })}
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                id="isActive"
                checked={newItem.isActive}
                onCheckedChange={(value) => setNewItem({ ...newItem, isActive: value })}
              />
              <Label htmlFor="isActive">Active</Label>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={isEditMode ? handleEditSubmit : handleAdd}>
              {isEditMode ? "Save Changes" : "Add Storage Option"}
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
              Are you sure you want to delete this storage option? This action cannot be undone.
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

export default AdditionalStorageManager; 