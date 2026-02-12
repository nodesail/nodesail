"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/components/ui/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Plus, Edit, Trash2, Clock, Settings, Package, GripVertical } from 'lucide-react';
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

// Sortable Row Component
function SortableApplicationRow({ app, onEdit, onDelete }: any) {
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
        <TableRow ref={setNodeRef} style={style} className={isDragging ? 'relative z-50' : ''}>
            <TableCell>
                <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
                    <GripVertical className="h-5 w-5 text-gray-400" />
                </div>
            </TableCell>
            <TableCell>
                {app.icon ? (
                    <img src={app.icon} alt={app.name} className="w-8 h-8 rounded object-cover" onError={(e) => { e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"%3E%3Cpackage /%3E%3C/svg%3E'; }} />
                ) : (
                    <div className="w-8 h-8 rounded bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                        <Package className="h-4 w-4 text-gray-500" />
                    </div>
                )}
            </TableCell>
            <TableCell className="font-medium">{app.name}</TableCell>
            <TableCell>{app.description}</TableCell>
            <TableCell>
                <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                    {app.category || 'Uncategorized'}
                </span>
            </TableCell>
            <TableCell>
                <span className={`px-2 py-1 rounded text-xs ${app.isActive ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300'}`}>
                    {app.isActive ? 'Active' : 'Inactive'}
                </span>
            </TableCell>
            <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => onEdit(app)}><Edit className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => onDelete(app.id)} className="text-red-600 hover:text-red-700"><Trash2 className="h-4 w-4" /></Button>
                </div>
            </TableCell>
        </TableRow>
    );
}

export default function FreeTierManagement() {
    const [isLoading, setIsLoading] = useState(true);

    // Applications State
    const [applications, setApplications] = useState<any[]>([]);
    const [appDialog, setAppDialog] = useState(false);
    const [editingApp, setEditingApp] = useState<any>(null);
    const [appForm, setAppForm] = useState({ name: '', description: '', category: '', icon: '', isActive: true });

    // Drag and drop sensors
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    // Categories State
    const [categories, setCategories] = useState<any[]>([]);
    const [categoryDialog, setCategoryDialog] = useState(false);
    const [editingCategory, setEditingCategory] = useState<any>(null);
    const [categoryForm, setCategoryForm] = useState({ name: '', description: '', isActive: true });



    // Fetch all data on mount
    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        setIsLoading(true);
        try {
            const [appsRes, categoriesRes] = await Promise.all([
                fetch('/api/free-tier/applications'),
                fetch('/api/free-tier/categories'),
            ]);

            if (appsRes.ok) setApplications(await appsRes.json());
            if (categoriesRes.ok) setCategories(await categoriesRes.json());
        } catch (error) {
            console.error('Error fetching data:', error);
            toast({ title: 'Error', description: 'Failed to load data', variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };

    // Application Handlers
    const openAppDialog = async (app?: any) => {
        if (app) {
            setEditingApp(app);
            setAppForm({ name: app.name || '', description: app.description || '', category: app.category || '', icon: app.icon || '', isActive: app.isActive });
        } else {
            setEditingApp(null);
            setAppForm({ name: '', description: '', category: '', icon: '', isActive: true });
        }
        setAppDialog(true);
    };

    const saveApplication = async () => {
        if (!appForm.name.trim()) {
            toast({ title: 'Error', description: 'Application name is required', variant: 'destructive' });
            return;
        }
        try {
            const url = editingApp ? `/api/free-tier/applications/${editingApp.id}` : '/api/free-tier/applications';
            const method = editingApp ? 'PUT' : 'POST';
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(appForm),
            });
            if (!response.ok) throw new Error('Failed to save');
            toast({ title: 'Success', description: `Application ${editingApp ? 'updated' : 'added'} successfully` });
            fetchAllData();
            setAppDialog(false);
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to save application', variant: 'destructive' });
        }
    };

    const deleteApplication = async (id: string) => {
        if (!confirm('Are you sure you want to delete this application?')) return;
        try {
            const response = await fetch(`/api/free-tier/applications/${id}`, { method: 'DELETE' });
            if (!response.ok) throw new Error('Failed to delete');
            toast({ title: 'Success', description: 'Application deleted successfully' });
            fetchAllData();
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to delete application', variant: 'destructive' });
        }
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = applications.findIndex((app) => app.id === active.id);
            const newIndex = applications.findIndex((app) => app.id === over.id);

            const newOrder = arrayMove(applications, oldIndex, newIndex);
            setApplications(newOrder);

            // Save the new order to the backend
            try {
                const orderedIds = newOrder.map((app) => app.id);
                const response = await fetch('/api/free-tier/applications/reorder', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ orderedIds }),
                });
                if (!response.ok) throw new Error('Failed to save order');
                toast({ title: 'Success', description: 'Application order updated' });
            } catch (error) {
                toast({ title: 'Error', description: 'Failed to save order', variant: 'destructive' });
                fetchAllData(); // Revert on error
            }
        }
    };

    // Category Handlers
    const openCategoryDialog = (category?: any) => {
        if (category) {
            setEditingCategory(category);
            setCategoryForm({ name: category.name || '', description: category.description || '', isActive: category.isActive });
        } else {
            setEditingCategory(null);
            setCategoryForm({ name: '', description: '', isActive: true });
        }
        setCategoryDialog(true);
    };

    const saveCategory = async () => {
        if (!categoryForm.name.trim()) {
            toast({ title: 'Error', description: 'Category name is required', variant: 'destructive' });
            return;
        }
        try {
            const url = editingCategory ? `/api/free-tier/categories/${editingCategory.id}` : '/api/free-tier/categories';
            const method = editingCategory ? 'PUT' : 'POST';
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(categoryForm),
            });
            if (!response.ok) throw new Error('Failed to save');
            toast({ title: 'Success', description: `Category ${editingCategory ? 'updated' : 'added'} successfully` });
            fetchAllData();
            setCategoryDialog(false);
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to save category', variant: 'destructive' });
        }
    };

    const deleteCategory = async (id: string) => {
        if (!confirm('Are you sure you want to delete this category?')) return;
        try {
            const response = await fetch(`/api/free-tier/categories/${id}`, { method: 'DELETE' });
            if (!response.ok) throw new Error('Failed to delete');
            toast({ title: 'Success', description: 'Category deleted successfully' });
            fetchAllData();
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to delete category', variant: 'destructive' });
        }
    };



    return (
        <div className="space-y-6">
            <Tabs defaultValue="applications" className="w-full">
                <TabsList className="w-full !bg-transparent !border-none !rounded-none !p-0 mb-8 h-auto space-x-4 flex justify-center overflow-x-auto scrollbar-hide">
                    <TabsTrigger value="applications" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none px-4 pb-2 pt-1 font-medium">
                        <Package className="h-4 w-4 mr-2" />
                        Applications
                    </TabsTrigger>
                    <TabsTrigger value="categories" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none px-4 pb-2 pt-1 font-medium">
                        <Package className="h-4 w-4 mr-2" />
                        Categories
                    </TabsTrigger>
                </TabsList>

                {/* Applications Tab */}
                <TabsContent value="applications" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Free Tier Applications</CardTitle>
                                    <CardDescription>Manage applications available for free tier users</CardDescription>
                                </div>
                                <Button onClick={() => openAppDialog()}>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Application
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {applications.length === 0 ? (
                                <div className="text-center py-8 text-muted-foreground">No applications configured</div>
                            ) : (
                                <DndContext
                                    sensors={sensors}
                                    collisionDetection={closestCenter}
                                    onDragEnd={handleDragEnd}
                                >
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-12"></TableHead>
                                                <TableHead>Icon</TableHead>
                                                <TableHead>Name</TableHead>
                                                <TableHead>Description</TableHead>
                                                <TableHead>Category</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            <SortableContext
                                                items={applications.map((app) => app.id)}
                                                strategy={verticalListSortingStrategy}
                                            >
                                                {applications.map((app) => (
                                                    <SortableApplicationRow
                                                        key={app.id}
                                                        app={app}
                                                        onEdit={openAppDialog}
                                                        onDelete={deleteApplication}
                                                    />
                                                ))}
                                            </SortableContext>
                                        </TableBody>
                                    </Table>
                                </DndContext>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Categories Tab */}
                <TabsContent value="categories" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Application Categories</CardTitle>
                                    <CardDescription>Manage categories for organizing applications</CardDescription>
                                </div>
                                <Button onClick={() => openCategoryDialog()}>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Category
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {categories.length === 0 ? (
                                <div className="text-center py-8 text-muted-foreground">No categories defined</div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Description</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {categories.map((category) => (
                                            <TableRow key={category.id}>
                                                <TableCell className="font-medium">{category.name}</TableCell>
                                                <TableCell>{category.description}</TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 rounded text-xs ${category.isActive ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300'}`}>
                                                        {category.isActive ? 'Active' : 'Inactive'}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Button variant="ghost" size="sm" onClick={() => openCategoryDialog(category)}><Edit className="h-4 w-4" /></Button>
                                                        <Button variant="ghost" size="sm" onClick={() => deleteCategory(category.id)} className="text-red-600 hover:text-red-700"><Trash2 className="h-4 w-4" /></Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>


            </Tabs>

            {/* Application Dialog */}
            <Dialog open={appDialog} onOpenChange={setAppDialog}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{editingApp ? 'Edit Application' : 'Add Application'}</DialogTitle>
                        <DialogDescription>Configure an application with server options for free tier users</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-6">
                        {/* Application Details */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-semibold">Application Details</h3>
                            <div>
                                <Label htmlFor="appName">Application Name</Label>
                                <Input id="appName" value={appForm.name} onChange={(e) => setAppForm({ ...appForm, name: e.target.value })} placeholder="e.g., WordPress, Node.js" />
                            </div>
                            <div>
                                <Label htmlFor="appDescription">Description</Label>
                                <Input id="appDescription" value={appForm.description} onChange={(e) => setAppForm({ ...appForm, description: e.target.value })} placeholder="Brief description" />
                            </div>
                            <div>
                                <Label htmlFor="appCategory">Category</Label>
                                <select
                                    id="appCategory"
                                    value={appForm.category}
                                    onChange={(e) => setAppForm({ ...appForm, category: e.target.value })}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <option value="">Select a category</option>
                                    {categories.filter(c => c.isActive).map((cat) => (
                                        <option key={cat.id} value={cat.name}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <Label htmlFor="appIcon">Icon URL</Label>
                                <Input id="appIcon" value={appForm.icon} onChange={(e) => setAppForm({ ...appForm, icon: e.target.value })} placeholder="https://example.com/icon.png" />
                                {appForm.icon && (
                                    <div className="mt-2 flex items-center gap-2">
                                        <img src={appForm.icon} alt="Icon preview" className="w-8 h-8 rounded object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                                        <span className="text-xs text-muted-foreground">Icon preview</span>
                                    </div>
                                )}
                            </div>
                            <div className="flex items-center justify-between">
                                <Label htmlFor="appActive">Active</Label>
                                <Switch id="appActive" checked={appForm.isActive} onCheckedChange={(checked) => setAppForm({ ...appForm, isActive: checked })} />
                            </div>
                        </div>


                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setAppDialog(false)}>Cancel</Button>
                        <Button onClick={saveApplication}>{editingApp ? 'Update' : 'Add'}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Category Dialog */}
            <Dialog open={categoryDialog} onOpenChange={setCategoryDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingCategory ? 'Edit Category' : 'Add Category'}</DialogTitle>
                        <DialogDescription>Define a category for organizing applications</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="categoryName">Category Name</Label>
                            <Input id="categoryName" value={categoryForm.name} onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })} placeholder="e.g., CMS, Framework, Database" />
                        </div>
                        <div>
                            <Label htmlFor="categoryDescription">Description</Label>
                            <Input id="categoryDescription" value={categoryForm.description} onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })} placeholder="Brief description of the category" />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label htmlFor="categoryActive">Active</Label>
                            <Switch id="categoryActive" checked={categoryForm.isActive} onCheckedChange={(checked) => setCategoryForm({ ...categoryForm, isActive: checked })} />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setCategoryDialog(false)}>Cancel</Button>
                        <Button onClick={saveCategory}>{editingCategory ? 'Update' : 'Add'}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>


        </div>
    );
}
