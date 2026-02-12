"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Plus, Trash, Edit, Save, X } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';

const BillingCyclesManager = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [billingCycles, setBillingCycles] = useState<any[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEditItem, setCurrentEditItem] = useState<any>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  
  // New item state
  const [newItem, setNewItem] = useState({
    name: '',
    multiplier: 1,
    discount: 0,
    isActive: true
  });
  
  useEffect(() => {
    fetchBillingCycles();
  }, []);
  
  const fetchBillingCycles = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/pricing/billing-cycle');
      if (!response.ok) {
        throw new Error('Failed to fetch billing cycles');
      }
      
      const data = await response.json();
      setBillingCycles(data);
    } catch (error) {
      console.error('Error fetching billing cycles:', error);
      toast({
        title: "Error",
        description: "Failed to load billing cycles. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleAdd = async () => {
    try {
      // Validate required fields
      if (!newItem.name || newItem.multiplier <= 0) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields correctly.",
          variant: "destructive"
        });
        return;
      }
      
      // Call the API to create a new billing cycle
      const response = await fetch('/api/pricing/billing-cycle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newItem),
        credentials: 'include'
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create billing cycle');
      }
      
      const createdItem = await response.json();
      
      // Update the local state with the newly created item
      setBillingCycles([...billingCycles, createdItem]);
      
      // Reset form and close dialog
      setNewItem({
        name: '',
        multiplier: 1,
        discount: 0,
        isActive: true
      });
      setIsDialogOpen(false);
      
      toast({
        title: "Billing cycle added",
        description: "The new billing cycle has been saved successfully.",
      });
    } catch (error) {
      console.error('Error adding billing cycle:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add billing cycle",
        variant: "destructive"
      });
    }
  };
  
  const handleEdit = (item: any) => {
    setCurrentEditItem(item);
    setNewItem({
      name: item.name,
      multiplier: item.multiplier,
      discount: item.discount,
      isActive: item.isActive
    });
    setIsEditMode(true);
    setIsDialogOpen(true);
  };
  
  const handleEditSubmit = async () => {
    try {
      // Validate required fields
      if (!newItem.name || newItem.multiplier <= 0) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields correctly.",
          variant: "destructive"
        });
        return;
      }
      
      // Call the API to update the billing cycle
      const response = await fetch('/api/pricing/billing-cycle', {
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
        throw new Error(errorData.error || 'Failed to update billing cycle');
      }
      
      const updatedItem = await response.json();
      
      // Update the local state
      setBillingCycles(billingCycles.map(item => 
        item.id === currentEditItem.id ? updatedItem : item
      ));
      
      // Reset form and close dialog
      setNewItem({
        name: '',
        multiplier: 1,
        discount: 0,
        isActive: true
      });
      setIsEditMode(false);
      setCurrentEditItem(null);
      setIsDialogOpen(false);
      
      toast({
        title: "Billing cycle updated",
        description: "The billing cycle has been updated successfully.",
      });
    } catch (error) {
      console.error('Error updating billing cycle:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update billing cycle",
        variant: "destructive"
      });
    }
  };
  
  const toggleActive = async (id: string, currentStatus: boolean) => {
    try {
      // Call the API to update the billing cycle
      const response = await fetch('/api/pricing/billing-cycle', {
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
        throw new Error(errorData.error || 'Failed to update billing cycle');
      }
      
      const updatedItem = await response.json();
      
      // Update the local state
      setBillingCycles(billingCycles.map(item => 
        item.id === id ? updatedItem : item
      ));
      
      toast({
        title: "Status changed",
        description: `Billing cycle is now ${updatedItem.isActive ? 'active' : 'inactive'}.`,
      });
    } catch (error) {
      console.error('Error toggling billing cycle status:', error);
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
      // Call the API to delete the billing cycle
      const response = await fetch(`/api/pricing/billing-cycle?id=${itemToDelete}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete billing cycle');
      }
      
      // Update the local state
      setBillingCycles(billingCycles.filter(item => item.id !== itemToDelete));
      
      // Close dialog and reset state
      setIsDeleteDialogOpen(false);
      setItemToDelete(null);
      
      toast({
        title: "Billing cycle deleted",
        description: "The billing cycle has been removed successfully.",
      });
    } catch (error) {
      console.error('Error deleting billing cycle:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete billing cycle",
        variant: "destructive"
      });
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Billing Cycles</h2>
        <Button onClick={() => {
          setIsEditMode(false);
          setNewItem({
            name: '',
            multiplier: 1,
            discount: 0,
            isActive: true
          });
          setIsDialogOpen(true);
        }}>
          <Plus className="h-4 w-4 mr-2" />
          Add Billing Cycle
        </Button>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {billingCycles.map((cycle) => (
            <Card key={cycle.id} className={`border ${!cycle.isActive ? 'opacity-60' : ''}`}>
              <CardHeader className="pb-2">
                <CardTitle className="flex justify-between items-center">
                  <span>{cycle.name}</span>
                  <div className="flex flex-col items-center gap-1">
                    <Switch
                      checked={cycle.isActive}
                      onCheckedChange={() => toggleActive(cycle.id, cycle.isActive)}
                      className="data-[state=checked]:bg-green-600"
                    />
                    <span className={`text-[10px] font-medium ${cycle.isActive ? 'text-green-600' : 'text-muted-foreground'}`}>
                      {cycle.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Duration Multiplier:</span>
                    <span className="font-medium">{cycle.multiplier}x</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Discount:</span>
                    <span className="font-medium">{cycle.discount}%</span>
                  </div>
                  
                  <div className="flex justify-end gap-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(cycle)}
                      className="h-8"
                    >
                      <Edit className="h-3.5 w-3.5 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(cycle.id)}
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
          
          {billingCycles.length === 0 && (
            <div className="col-span-full text-center py-8 text-muted-foreground">
              No billing cycles found. Click "Add Billing Cycle" to create one.
            </div>
          )}
        </div>
      )}
      
      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditMode ? "Edit Billing Cycle" : "Add Billing Cycle"}</DialogTitle>
            <DialogDescription>
              {isEditMode 
                ? "Update the billing cycle details below." 
                : "Create a new billing cycle with duration and discount."}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="e.g., Monthly, Quarterly, Yearly"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="multiplier">Duration Multiplier</Label>
              <Input
                id="multiplier"
                type="number"
                min="1"
                step="1"
                placeholder="e.g., 1 for monthly, 12 for yearly"
                value={newItem.multiplier}
                onChange={(e) => setNewItem({ ...newItem, multiplier: Number(e.target.value) })}
              />
              <p className="text-xs text-muted-foreground">
                The number of months this billing cycle covers.
              </p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="discount">Discount Percentage</Label>
              <Input
                id="discount"
                type="number"
                min="0"
                max="100"
                step="1"
                placeholder="e.g., 10 for 10% discount"
                value={newItem.discount}
                onChange={(e) => setNewItem({ ...newItem, discount: Number(e.target.value) })}
              />
              <p className="text-xs text-muted-foreground">
                The discount percentage applied for this billing cycle.
              </p>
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
              {isEditMode ? "Save Changes" : "Add Billing Cycle"}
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
              Are you sure you want to delete this billing cycle? This action cannot be undone.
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

export default BillingCyclesManager; 