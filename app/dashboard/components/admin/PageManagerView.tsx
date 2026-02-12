"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/components/ui/use-toast';
import { PlusCircle, Trash, Loader2, Save, Eye, ArrowUpRight } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Link from 'next/link';
import dynamic from 'next/dynamic';

// Import markdown editor dynamically to avoid SSR issues
const MarkdownEditor = dynamic(() => import('@/components/ui/markdown-editor'), { 
  ssr: false,
  loading: () => <div className="h-64 w-full flex items-center justify-center bg-muted/20 rounded-md">Loading editor...</div>
});

type StaticPage = {
  id: string;
  slug: string;
  title: string;
  content: string;
  contentBn?: string; // Bangla content
  metaTitle: string;
  metaTitleBn?: string; // Bangla meta title
  metaDescription: string;
  metaDescriptionBn?: string; // Bangla meta description
  isActive: boolean;
  isSystem: boolean;
  lastUpdated: string;
  createdAt: string;
};

type NewPageFormData = {
  slug: string;
  title: string;
  content: string;
  contentBn: string; // Bangla content
  metaTitle: string;
  metaTitleBn: string; // Bangla meta title
  metaDescription: string;
  metaDescriptionBn: string; // Bangla meta description
  isActive: boolean;
};

const defaultPages: StaticPage[] = [];

const emptyPageTemplate = {
  slug: '',
  title: '',
  content: '# Page Title\n\nYour content here...',
  contentBn: '# পৃষ্ঠার শিরোনাম\n\nআপনার বিষয়বস্তু এখানে...',
  metaTitle: '',
  metaTitleBn: '',
  metaDescription: '',
  metaDescriptionBn: '',
  isActive: true
};

export default function PageManagerView() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [pages, setPages] = useState<StaticPage[]>(defaultPages);
  const [currentPage, setCurrentPage] = useState<StaticPage | null>(null);
  const [activeTab, setActiveTab] = useState('pages');
  const [showNewPageDialog, setShowNewPageDialog] = useState(false);
  const [newPageData, setNewPageData] = useState<NewPageFormData>({...emptyPageTemplate} as NewPageFormData);
  const [editorKey, setEditorKey] = useState(Date.now());
  const [contentLangTab, setContentLangTab] = useState('english');

  useEffect(() => {
    const fetchPages = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/site-settings?category=static-pages');
        
        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Fetched pages:', data);
        
        if (data.settings && data.settings.length > 0) {
          setPages(data.settings[0].value);
          setCurrentPage(data.settings[0].value[0]);
        } else {
          console.log('No pages found, using defaults');
          setPages(defaultPages);
          setCurrentPage(defaultPages[0]);
        }
      } catch (error) {
        console.error('Error fetching pages:', error);
        toast({
          title: 'Error',
          description: 'Failed to load pages',
          variant: 'destructive',
        });
        setPages(defaultPages);
        setCurrentPage(defaultPages[0]);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchPages();
  }, []);

  const savePages = async () => {
    setIsSaving(true);
    try {
      const response = await fetch('/api/site-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          key: 'static-pages',
          value: pages,
          category: 'static-pages',
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      toast({
        title: 'Success',
        description: 'Pages saved successfully',
      });
    } catch (error) {
      console.error('Error saving pages:', error);
      toast({
        title: 'Error',
        description: 'Failed to save pages',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePageSelect = (pageId: string) => {
    const page = pages.find(p => p.id === pageId);
    if (page) {
      setCurrentPage(page);
      setEditorKey(Date.now()); // Reset editor instance
    }
  };

  const handlePageContentChange = (content: string) => {
    if (currentPage) {
      const updatedPage = { ...currentPage, content, lastUpdated: new Date().toISOString() };
      setCurrentPage(updatedPage);
      setPages(pages.map(p => p.id === updatedPage.id ? updatedPage : p));
    }
  };

  const handlePageFieldChange = (field: keyof StaticPage, value: string | boolean) => {
    if (currentPage) {
      const updatedPage = { ...currentPage, [field]: value, lastUpdated: new Date().toISOString() };
      setCurrentPage(updatedPage);
      setPages(pages.map(p => p.id === updatedPage.id ? updatedPage : p));
    }
  };

  const handleNewPageFieldChange = (field: keyof NewPageFormData, value: string | boolean) => {
    setNewPageData({ ...newPageData, [field]: value });
  };

  const handleNewPageSubmit = () => {
    // Validate new page data
    if (!newPageData.slug || !newPageData.title || !newPageData.content) {
      toast({
        title: 'Validation Error',
        description: 'Slug, title and content are required',
        variant: 'destructive',
      });
      return;
    }

    // Create new page object
    const newPage: StaticPage = {
      id: `page-${Date.now()}`,
      slug: newPageData.slug.toLowerCase().replace(/\s+/g, '-'),
      title: newPageData.title,
      content: newPageData.content,
      contentBn: newPageData.contentBn,
      metaTitle: newPageData.metaTitle || newPageData.title,
      metaTitleBn: newPageData.metaTitleBn,
      metaDescription: newPageData.metaDescription || '',
      metaDescriptionBn: newPageData.metaDescriptionBn,
      isActive: newPageData.isActive,
      isSystem: false,
      lastUpdated: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    // Add page to pages array
    const updatedPages = [...pages, newPage];
    setPages(updatedPages);
    setCurrentPage(newPage);

    // Reset form and close dialog
    setNewPageData({...emptyPageTemplate} as NewPageFormData);
    setShowNewPageDialog(false);

    // Save to backend
    try {
      savePages();
      toast({
        title: 'Success',
        description: 'New page created successfully',
      });
    } catch (error) {
      console.error('Error creating page:', error);
    }
  };

  const handleDeletePage = (pageId: string) => {
    if (confirm('Are you sure you want to delete this page? This action cannot be undone.')) {
      const pageToDelete = pages.find(p => p.id === pageId);
      if (pageToDelete?.isSystem) {
        toast({
          title: 'Cannot Delete',
          description: 'System pages cannot be deleted',
          variant: 'destructive',
        });
        return;
      }

      const updatedPages = pages.filter(p => p.id !== pageId);
      setPages(updatedPages);
      setCurrentPage(updatedPages[0] || null);

      try {
        // Save updated pages array to backend
        savePages();
        toast({
          title: 'Success',
          description: 'Page deleted successfully',
        });
      } catch (error) {
        console.error('Error deleting page:', error);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid w-full max-w-md grid-cols-1">
        <TabsTrigger value="pages">Static Pages</TabsTrigger>
      </TabsList>
      
      <TabsContent value="pages" className="mt-6">
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <CardTitle>Manage Static Pages</CardTitle>
                <CardDescription>Edit your website's static pages including Privacy Policy and Terms of Service</CardDescription>
              </div>
              <Dialog open={showNewPageDialog} onOpenChange={setShowNewPageDialog}>
                <DialogTrigger asChild>
                  <Button className="w-full md:w-auto whitespace-nowrap">
                    <PlusCircle className="mr-2 h-4 w-4" /> Add New Page
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Create New Page</DialogTitle>
                    <DialogDescription>
                      Fill out the form below to create a new static page for your website.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4 py-4 pr-1">
                    <div className="grid grid-cols-1 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="newPageTitle">Page Title</Label>
                        <Input
                          id="newPageTitle"
                          value={newPageData.title}
                          onChange={(e) => handleNewPageFieldChange('title', e.target.value)}
                          placeholder="e.g. About Us"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="newPageSlug">URL Slug</Label>
                      <Input
                        id="newPageSlug"
                        value={newPageData.slug}
                        onChange={(e) => handleNewPageFieldChange('slug', e.target.value)}
                        placeholder="e.g. about-us"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Page Content</Label>
                      <Tabs defaultValue="english" className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                          <TabsTrigger value="english">English</TabsTrigger>
                          <TabsTrigger value="bangla">বাংলা</TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="english" className="pt-4">
                          <div className="rounded-md border">
                            <MarkdownEditor
                              initialValue={newPageData.content}
                              onChange={(content) => handleNewPageFieldChange('content', content)}
                              minHeight={250}
                            />
                          </div>
                        </TabsContent>
                        
                        <TabsContent value="bangla" className="pt-4">
                          <div className="rounded-md border">
                            <MarkdownEditor
                              initialValue={newPageData.contentBn}
                              onChange={(content) => handleNewPageFieldChange('contentBn', content)}
                              minHeight={250}
                            />
                          </div>
                        </TabsContent>
                      </Tabs>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="newPageMetaTitle">Meta Title (English)</Label>
                        <Input
                          id="newPageMetaTitle"
                          value={newPageData.metaTitle}
                          onChange={(e) => handleNewPageFieldChange('metaTitle', e.target.value)}
                          placeholder="e.g. About Us | Company Name"
                        />
                        </div>
                      <div className="space-y-2">
                        <Label htmlFor="newPageMetaTitleBn">Meta Title (বাংলা)</Label>
                        <Input
                          id="newPageMetaTitleBn"
                          value={newPageData.metaTitleBn}
                          onChange={(e) => handleNewPageFieldChange('metaTitleBn', e.target.value)}
                          placeholder="e.g. আমাদের সম্পর্কে | কোম্পানির নাম"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="newPageMetaDescription">Meta Description (English)</Label>
                      <Input
                          id="newPageMetaDescription"
                          value={newPageData.metaDescription}
                          onChange={(e) => handleNewPageFieldChange('metaDescription', e.target.value)}
                          placeholder="Brief description for search engines"
                      />
                    </div>
                      <div className="space-y-2">
                        <Label htmlFor="newPageMetaDescriptionBn">Meta Description (বাংলা)</Label>
                      <Input
                          id="newPageMetaDescriptionBn"
                          value={newPageData.metaDescriptionBn}
                          onChange={(e) => handleNewPageFieldChange('metaDescriptionBn', e.target.value)}
                          placeholder="সার্চ ইঞ্জিনের জন্য সংক্ষিপ্ত বিবরণ"
                      />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Status</Label>
                      <Select
                        value={newPageData.isActive ? 'active' : 'draft'}
                        onValueChange={(value) => handleNewPageFieldChange('isActive', value === 'active')}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="draft">Draft</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <DialogFooter className="sticky bottom-0 bg-background pt-2 pb-2">
                    <Button type="button" variant="outline" onClick={() => setShowNewPageDialog(false)}>Cancel</Button>
                    <Button type="submit" onClick={handleNewPageSubmit}>Create Page</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6">
              {/* Page List */}
              <div className="border rounded-md">
                <div className="bg-muted p-3 border-b">
                  <h3 className="font-medium">Pages</h3>
                </div>
                <div className="h-[600px] overflow-auto">
                  <div className="p-1">
                    {pages.map((page) => (
                      <button
                        key={page.id}
                        onClick={() => handlePageSelect(page.id)}
                        className={`w-full text-left p-3 rounded-md mb-1 hover:bg-muted/50 transition-colors flex items-center justify-between ${
                          currentPage?.id === page.id ? 'bg-muted' : ''
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="font-medium">{page.title}</span>
                          <div className="text-xs text-muted-foreground">/{page.slug}</div>
                        </div>
                        <div className="flex items-center gap-1">
                          {page.isSystem && <Badge variant="outline" className="text-xs">System</Badge>}
                          {!page.isActive && <Badge variant="outline" className="text-xs">Draft</Badge>}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Page Editor */}
              {currentPage && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h3 className="text-lg font-medium">
                        Editing {currentPage.isSystem && <span className="text-muted-foreground">(System)</span>}
                      </h3>
                      <div className="flex items-center gap-2">
                        <Badge variant={currentPage.isActive ? "default" : "outline"}>
                          {currentPage.isActive ? 'Active' : 'Draft'}
                        </Badge>
                        <p className="text-sm text-muted-foreground">
                          Last updated: {new Date(currentPage.lastUpdated).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={`/${currentPage.slug}`} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm">
                          <Eye className="mr-2 h-4 w-4" />
                          Preview
                          <ArrowUpRight className="ml-1 h-3 w-3" />
                        </Button>
                      </Link>
                      {!currentPage.isSystem && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDeletePage(currentPage.id)}
                        >
                          <Trash className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="pageTitle">Page Title</Label>
                        <Input
                          id="pageTitle"
                          value={currentPage.title}
                          onChange={(e) => handlePageFieldChange('title', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pageSlug">URL Slug</Label>
                        <div className="flex items-center border rounded-md overflow-hidden">
                          <div className="bg-muted px-3 py-2 text-sm text-muted-foreground border-r">
                            /
                          </div>
                          <Input
                            id="pageSlug"
                            value={currentPage.slug}
                            onChange={(e) => handlePageFieldChange('slug', e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                            className="border-0"
                            readOnly={currentPage.isSystem}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="pageMetaTitle">Meta Title (English)</Label>
                        <Input
                          id="pageMetaTitle"
                          value={currentPage.metaTitle}
                          onChange={(e) => handlePageFieldChange('metaTitle', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pageMetaTitleBn">Meta Title (বাংলা)</Label>
                        <Input
                          id="pageMetaTitleBn"
                          value={currentPage.metaTitleBn || ''}
                          onChange={(e) => handlePageFieldChange('metaTitleBn', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="pageMetaDescription">Meta Description (English)</Label>
                        <Input
                          id="pageMetaDescription"
                          value={currentPage.metaDescription}
                          onChange={(e) => handlePageFieldChange('metaDescription', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pageMetaDescriptionBn">Meta Description (বাংলা)</Label>
                        <Input
                          id="pageMetaDescriptionBn"
                          value={currentPage.metaDescriptionBn || ''}
                          onChange={(e) => handlePageFieldChange('metaDescriptionBn', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Page Content</Label>
                        <Select
                          value={currentPage.isActive ? 'active' : 'draft'}
                          onValueChange={(value) => handlePageFieldChange('isActive', value === 'active')}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue placeholder="Status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="draft">Draft</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <Tabs defaultValue="english" className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                          <TabsTrigger value="english">English</TabsTrigger>
                          <TabsTrigger value="bangla">বাংলা</TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="english" className="pt-4">
                      <div className="rounded-md border">
                        <MarkdownEditor
                              key={`${editorKey}-en`}
                          initialValue={currentPage.content}
                              onChange={(content) => handlePageFieldChange('content', content)}
                              minHeight={500}
                            />
                          </div>
                        </TabsContent>
                        
                        <TabsContent value="bangla" className="pt-4">
                          <div className="rounded-md border">
                            <MarkdownEditor
                              key={`${editorKey}-bn`}
                              initialValue={currentPage.contentBn || ''}
                              onChange={(content) => handlePageFieldChange('contentBn', content)}
                              minHeight={500}
                        />
                      </div>
                        </TabsContent>
                      </Tabs>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>

          <div className="flex items-center justify-end p-6 pt-0">
            <Button 
              onClick={savePages}
              disabled={isSaving}
            >
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </Card>
      </TabsContent>
    </Tabs>
  );
} 