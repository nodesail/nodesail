"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/use-toast';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, Edit, Database, Code, Globe, Box, Layers, Package, Server } from 'lucide-react';

interface Application {
  id: string;
  name: string;
  description: string;
  category: string;
  logo: string | null;
  icon: string | null;
  isActive: boolean;
}

const AVAILABLE_ICONS = [
  { name: 'Database', component: Database },
  { name: 'Code', component: Code },
  { name: 'Globe', component: Globe },
  { name: 'Box', component: Box },
  { name: 'Layers', component: Layers },
  { name: 'Package', component: Package },
  { name: 'Server', component: Server },
];

export default function ApplicationIconManager() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/applications/all');
      if (response.ok) {
        const data = await response.json();
        setApplications(data);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast({
        title: 'Error',
        description: 'Failed to load applications',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditIcon = (app: Application) => {
    setSelectedApp(app);
    setSelectedIcon(app.icon || 'Server');
    setIsDialogOpen(true);
  };

  const handleSaveIcon = async () => {
    if (!selectedApp) return;

    setIsProcessing(true);

    try {
      const response = await fetch(`/api/applications/${selectedApp.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          icon: selectedIcon,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update icon');
      }

      toast({
        title: 'Success',
        description: 'Application icon updated successfully',
      });

      setIsDialogOpen(false);
      fetchApplications();
    } catch (error) {
      console.error('Error updating icon:', error);
      toast({
        title: 'Error',
        description: 'Failed to update icon',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const getIconComponent = (iconName: string | null) => {
    const icon = AVAILABLE_ICONS.find(i => i.name === iconName);
    return icon?.component || Server;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Application Icon Manager
          </CardTitle>
          <CardDescription>
            Manage icons for applications displayed in the free tier service
          </CardDescription>
        </CardHeader>
        <CardContent>
          {applications.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No applications found
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Icon</TableHead>
                  <TableHead>Application Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((app) => {
                  const IconComponent = getIconComponent(app.icon);
                  return (
                    <TableRow key={app.id}>
                      <TableCell>
                        <div className="p-2 rounded-full bg-muted w-fit">
                          <IconComponent className="h-5 w-5" />
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{app.name}</TableCell>
                      <TableCell>{app.category}</TableCell>
                      <TableCell>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          app.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {app.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditIcon(app)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Edit Icon Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Application Icon</DialogTitle>
            <DialogDescription>
              Choose an icon for {selectedApp?.name}
            </DialogDescription>
          </DialogHeader>

          {selectedApp && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="icon">Select Icon</Label>
                <Select value={selectedIcon} onValueChange={setSelectedIcon}>
                  <SelectTrigger id="icon">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AVAILABLE_ICONS.map((icon) => {
                      const IconComp = icon.component;
                      return (
                        <SelectItem key={icon.name} value={icon.name}>
                          <div className="flex items-center gap-2">
                            <IconComp className="h-4 w-4" />
                            {icon.name}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {/* Icon Preview */}
              <div className="border rounded-lg p-6">
                <Label className="text-muted-foreground mb-2 block">Preview</Label>
                <div className="flex flex-col items-center space-y-3">
                  <div className="p-4 rounded-full bg-primary text-primary-foreground">
                    {(() => {
                      const IconComp = getIconComponent(selectedIcon);
                      return <IconComp className="h-8 w-8" />;
                    })()}
                  </div>
                  <div className="text-center">
                    <h3 className="font-semibold text-lg">{selectedApp.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{selectedApp.category}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={isProcessing}>
              Cancel
            </Button>
            <Button onClick={handleSaveIcon} disabled={isProcessing}>
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
