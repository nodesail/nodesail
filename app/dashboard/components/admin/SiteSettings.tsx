"use client";

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/use-toast';
import { PlusCircle, Trash, Loader2, Save, RefreshCw, GripVertical, MoveVertical } from 'lucide-react';
import DeveloperToolsSettings from './DeveloperToolsSettings';
import PartnerLogosSettings from './PartnerLogosSettings';
import CloudNativeServicesSettings from './CloudNativeServicesSettings';
import PaymentCardLogosSettings from './PaymentCardLogosSettings';
import PageManagerView from './PageManagerView';
import FreeTierManagement from './FreeTierManagement';
import TeamMembersSettings from './TeamMembersSettings';

// Define types for footer data
type FooterLink = {
  label: string;
  url: string;
};

type SocialLink = {
  platform: string;
  url: string;
  customPlatform?: string;
};

type FooterSettings = {
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  companyDescription: string;
  socialLinks: SocialLink[];
  productLinks: FooterLink[];     // Developer Links
  productTitle: string;           // Developer section title
  companyLinks: FooterLink[];     // Services Links
  companyTitle: string;           // Services section title
  infoLinks: FooterLink[];        // Info Links
  infoTitle: string;              // Info section title
  legalLinks: FooterLink[];       // Legal Links
  legalTitle: string;             // Legal section title
  copyrightText: string;
  displayOptions?: {
    showSocialIcons: boolean;
    showCopyright: boolean;
  };
};

// Default footer settings
const defaultFooterSettings: FooterSettings = {
  contactEmail: '',
  contactPhone: '',
  contactAddress: '',
  companyDescription: '',
  socialLinks: [],
  productLinks: [],
  productTitle: 'Links1',
  companyLinks: [],
  companyTitle: 'Links2',
  infoLinks: [],
  infoTitle: 'Links3',
  legalLinks: [],
  legalTitle: 'Links4',
  copyrightText: '',
  displayOptions: {
    showSocialIcons: true,
    showCopyright: true
  }
};

export default function SiteSettings() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [footerSettings, setFooterSettings] = useState<FooterSettings>(defaultFooterSettings);
  const [activeTab, setActiveTab] = useState("footer");
  const [dragOverItem, setDragOverItem] = useState<string | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/site-settings?category=footer');

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();
        console.log('Fetched settings:', data);

        if (data.settings && data.settings.length > 0) {
          // Ensure we have all required fields by merging with defaults
          const loadedSettings = data.settings[0].value;
          // Make sure all required fields exist by merging with defaults
          setFooterSettings({
            ...defaultFooterSettings,
            ...loadedSettings,
            // Ensure social links and other arrays exist
            socialLinks: loadedSettings.socialLinks || defaultFooterSettings.socialLinks,
            productLinks: loadedSettings.productLinks || defaultFooterSettings.productLinks,
            companyLinks: loadedSettings.companyLinks || defaultFooterSettings.companyLinks,
            legalLinks: loadedSettings.legalLinks || defaultFooterSettings.legalLinks,
            // Ensure copyrightText is defined
            copyrightText: loadedSettings.copyrightText || defaultFooterSettings.copyrightText,
            // Ensure displayOptions are defined
            displayOptions: {
              showSocialIcons: loadedSettings.displayOptions?.showSocialIcons ?? defaultFooterSettings.displayOptions?.showSocialIcons ?? true,
              showCopyright: loadedSettings.displayOptions?.showCopyright ?? defaultFooterSettings.displayOptions?.showCopyright ?? true
            }
          });
        } else {
          console.log('No settings found, using defaults');
          // Use default settings if none found
          setFooterSettings(defaultFooterSettings);
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
        toast({
          title: 'Error',
          description: 'Failed to load settings',
          variant: 'destructive',
        });
        // Use default settings on error
        setFooterSettings(defaultFooterSettings);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();

    // Expose the fetchSettings function for reuse
    (window as any).fetchFooterSettings = fetchSettings;
  }, []);

  useEffect(() => {
    const styleTag = document.createElement('style');
    styleTag.innerHTML = `
      .drag-item {
        transition: transform 0.1s, box-shadow 0.1s;
      }
      .drag-item:hover {
        z-index: 10;
      }
      .drag-item.dragging {
        opacity: 0.5;
        background-color: rgba(var(--primary), 0.05);
        border: 1px dashed rgba(var(--primary), 0.3) !important;
      }
      .drag-item.drag-over {
        border: 1px dashed rgba(var(--primary), 0.5) !important;
        background-color: rgba(var(--primary), 0.02);
      }
    `;
    document.head.appendChild(styleTag);

    return () => {
      document.head.removeChild(styleTag);
    };
  }, []);

  const saveSettings = async () => {
    setIsSaving(true);
    try {
      console.log('Sending settings to API:', {
        key: 'footer',
        category: 'footer',
        value: footerSettings,
      });

      const response = await fetch('/api/site-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          key: 'footer',
          value: footerSettings,
          category: 'footer',
        }),
      });

      const responseData = await response.json();
      console.log('API response:', responseData);

      if (!response.ok) {
        throw new Error(`API error: ${response.status} - ${responseData.error || 'Unknown error'}`);
      }

      // Verify saved settings by checking various stores
      const verificationResults = {
        file: false,
        mock: false
      };

      // Check file store
      try {
        const fileStoreCheck = await fetch('/api/site-settings?file-store=true');
        const fileStoreData = await fileStoreCheck.json();
        console.log('File store data:', fileStoreData);

        // Check if our setting exists in the file store
        if (fileStoreData?.fileSettings?.['footer-footer']) {
          verificationResults.file = true;
        }
      } catch (error) {
        console.error('Error checking file store:', error);
      }

      // Check mock store
      try {
        const mockStoreCheck = await fetch('/api/site-settings?mock-store=true');
        const mockStoreData = await mockStoreCheck.json();
        console.log('Mock store data:', mockStoreData);

        // Check if our setting exists in the mock store
        if (mockStoreData?.mockSettingsStore?.['footer-footer']) {
          verificationResults.mock = true;
        }
      } catch (error) {
        console.error('Error checking mock store:', error);
      }

      // Determine where settings were saved
      const saveSource = responseData.setting?.source || 'unknown';
      let storageInfo = '';

      if (verificationResults.file) {
        storageInfo = 'Settings saved to file storage';
      } else if (verificationResults.mock) {
        storageInfo = 'Settings saved to in-memory storage';
      } else if (saveSource === 'database' || saveSource === 'database-alt-casing') {
        storageInfo = 'Settings saved to database';
      } else {
        storageInfo = 'Settings saved, but storage verification failed';
      }

      toast({
        title: 'Success',
        description: storageInfo,
      });

      // Force reload settings to confirm they're saved
      setTimeout(() => {
        // Use the exposed fetchSettings function
        if ((window as any).fetchFooterSettings) {
          (window as any).fetchFooterSettings();
        } else {
          // Fallback - reload the page
          window.location.reload();
        }
      }, 1000);
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save settings',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetSettings = () => {
    setFooterSettings(defaultFooterSettings);
    toast({
      title: 'Reset',
      description: 'Footer settings have been reset to defaults.',
    });
  };

  const addSocialLink = () => {
    setFooterSettings({
      ...footerSettings,
      socialLinks: [...footerSettings.socialLinks, { platform: 'github', url: 'https://github.com' }],
    });
  };

  const removeSocialLink = (index: number) => {
    setFooterSettings({
      ...footerSettings,
      socialLinks: footerSettings.socialLinks.filter((_, i) => i !== index),
    });
  };

  const updateSocialLink = (index: number, field: keyof SocialLink, value: string) => {
    const updatedLinks = [...footerSettings.socialLinks];
    updatedLinks[index] = { ...updatedLinks[index], [field]: value };

    setFooterSettings({
      ...footerSettings,
      socialLinks: updatedLinks,
    });
  };

  // Generic function to add a link to any section
  const addLink = (section: keyof Pick<FooterSettings, 'productLinks' | 'companyLinks' | 'infoLinks' | 'legalLinks'>) => {
    setFooterSettings({
      ...footerSettings,
      [section]: [...footerSettings[section], { label: 'New Link', url: '/' }],
    });
  };

  // Generic function to remove a link from any section
  const removeLink = (
    section: keyof Pick<FooterSettings, 'productLinks' | 'companyLinks' | 'infoLinks' | 'legalLinks'>,
    index: number
  ) => {
    setFooterSettings({
      ...footerSettings,
      [section]: footerSettings[section].filter((_, i) => i !== index),
    });
  };

  // Generic function to update a link in any section
  const updateLink = (
    section: keyof Pick<FooterSettings, 'productLinks' | 'companyLinks' | 'infoLinks' | 'legalLinks'>,
    index: number,
    field: keyof FooterLink,
    value: string
  ) => {
    const updatedLinks = [...footerSettings[section]];
    updatedLinks[index] = { ...updatedLinks[index], [field]: value };

    setFooterSettings({
      ...footerSettings,
      [section]: updatedLinks,
    });
  };

  // Add these functions after the updateLink function
  const moveLink = (
    section: keyof Pick<FooterSettings, 'productLinks' | 'companyLinks' | 'infoLinks' | 'legalLinks'>,
    fromIndex: number,
    toIndex: number
  ) => {
    if (fromIndex === toIndex) return;

    const updatedLinks = [...footerSettings[section]];
    const [movedItem] = updatedLinks.splice(fromIndex, 1);
    updatedLinks.splice(toIndex, 0, movedItem);

    setFooterSettings({
      ...footerSettings,
      [section]: updatedLinks
    });

    toast({
      description: "Link order updated",
    });
  };

  const handleDragStart = (
    e: React.DragEvent,
    section: keyof Pick<FooterSettings, 'productLinks' | 'companyLinks' | 'infoLinks' | 'legalLinks'>,
    index: number
  ) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ section, index }));
    e.dataTransfer.effectAllowed = 'move';

    // Add visual styling
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.classList.add('dragging');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    // Add visual indicator for drop target
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.classList.add('drag-over');
      setDragOverItem(`${e.currentTarget.dataset.section}-${e.currentTarget.dataset.index}`);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    // Remove visual indicator when leaving drop target
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.classList.remove('drag-over');
      setDragOverItem(null);
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    // Clean up styling
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.classList.remove('dragging');
    }

    // Remove all drag-over styling
    document.querySelectorAll('.drag-over').forEach(el => {
      el.classList.remove('drag-over');
    });

    setDragOverItem(null);
  };

  const handleDrop = (
    e: React.DragEvent,
    section: keyof Pick<FooterSettings, 'productLinks' | 'companyLinks' | 'infoLinks' | 'legalLinks'>,
    targetIndex: number
  ) => {
    e.preventDefault();

    try {
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      const { section: sourceSection, index: sourceIndex } = data;

      // Only allow reordering within the same section
      if (section === sourceSection) {
        moveLink(section, sourceIndex, targetIndex);
      }
    } catch (error) {
      console.error('Error handling drop:', error);
    }
  };

  // Render the save/reset buttons for the footer tab
  const renderFooterActions = () => (
    <div className="flex gap-3">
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
  );

  const renderHeader = () => {
    return (
      <div className="flex justify-end items-center mb-6">
        {activeTab === 'footer' && renderFooterActions()}
      </div>
    );
  };

  const renderFooterContent = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      );
    }

    return (
      <Tabs defaultValue="contact" className="w-full">
        <TabsList className="grid grid-cols-7 mb-6 bg-[rgba(var(--primary),0.05)] p-1 rounded-md">
          <TabsTrigger value="contact">Contact Info</TabsTrigger>
          <TabsTrigger value="product">Links1</TabsTrigger>
          <TabsTrigger value="company">Links2</TabsTrigger>
          <TabsTrigger value="info">Links3</TabsTrigger>
          <TabsTrigger value="legal">Links4</TabsTrigger>
          <TabsTrigger value="display">Footer Display</TabsTrigger>
        </TabsList>

        <TabsContent value="contact" className="space-y-4">
          <Card className="border-[rgba(var(--primary),0.15)] bg-transparent">
            <CardHeader className="pb-3">
              <CardTitle className="text-[rgba(var(--text-color),0.9)]">Contact Information</CardTitle>
              <CardDescription>
                These details will be displayed in the footer and contact pages
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4">
                <div>
                  <Label htmlFor="companyDescription">Company Description</Label>
                  <Textarea
                    id="companyDescription"
                    value={footerSettings.companyDescription}
                    onChange={(e) => setFooterSettings({
                      ...footerSettings,
                      companyDescription: e.target.value
                    })}
                    className="resize-none"
                    placeholder="Brief description of your company"
                  />
                </div>

                <div>
                  <Label htmlFor="contactEmail">Contact Email</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={footerSettings.contactEmail}
                    onChange={(e) => setFooterSettings({
                      ...footerSettings,
                      contactEmail: e.target.value
                    })}
                    placeholder="contact@example.com"
                  />
                </div>

                <div>
                  <Label htmlFor="contactPhone">Contact Phone</Label>
                  <Input
                    id="contactPhone"
                    value={footerSettings.contactPhone}
                    onChange={(e) => setFooterSettings({
                      ...footerSettings,
                      contactPhone: e.target.value
                    })}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>

                <div>
                  <Label htmlFor="contactAddress">Address</Label>
                  <Textarea
                    id="contactAddress"
                    value={footerSettings.contactAddress}
                    onChange={(e) => setFooterSettings({
                      ...footerSettings,
                      contactAddress: e.target.value
                    })}
                    className="resize-none"
                    placeholder="Company address"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-3">
                  <Label>Social Links</Label>
                  <Button size="sm" variant="outline" onClick={addSocialLink}>
                    <PlusCircle className="h-4 w-4 mr-1" />
                    Add Social Link
                  </Button>
                </div>

                {footerSettings.socialLinks.map((link, index) => (
                  <div
                    key={index}
                    className="flex gap-3 items-start mt-3 group"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', index.toString());
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const dragIndex = parseInt(e.dataTransfer.getData('text/plain'));
                      const dropIndex = index;

                      if (dragIndex === dropIndex) return;

                      const updatedLinks = [...footerSettings.socialLinks];
                      const [draggedItem] = updatedLinks.splice(dragIndex, 1);
                      updatedLinks.splice(dropIndex, 0, draggedItem);

                      setFooterSettings({
                        ...footerSettings,
                        socialLinks: updatedLinks,
                      });
                    }}
                  >
                    <div className="cursor-move mt-2 opacity-50 group-hover:opacity-100 transition-opacity">
                      <GripVertical className="h-5 w-5" />
                    </div>
                    <div className="grid grid-cols-2 gap-3 flex-1">
                      <div>
                        <Label htmlFor={`social-platform-${index}`} className="sr-only">
                          Platform
                        </Label>
                        <select
                          id={`social-platform-${index}`}
                          value={link.platform}
                          onChange={(e) => updateSocialLink(index, 'platform', e.target.value)}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          <option value="github">GitHub</option>
                          <option value="twitter">Twitter</option>
                          <option value="linkedin">LinkedIn</option>
                          <option value="facebook">Facebook</option>
                          <option value="instagram">Instagram</option>
                          <option value="youtube">YouTube</option>
                          <option value="discord">Discord</option>
                          <option value="twitch">Twitch</option>
                          <option value="tiktok">TikTok</option>
                          <option value="medium">Medium</option>
                          <option value="reddit">Reddit</option>
                          <option value="slack">Slack</option>
                          <option value="telegram">Telegram</option>
                          <option value="whatsapp">WhatsApp</option>
                          <option value="custom">Custom...</option>
                        </select>
                      </div>

                      {link.platform === 'custom' && (
                        <div className="mt-2 col-span-2">
                          <Label htmlFor={`social-custom-${index}`}>
                            Custom Platform Name
                          </Label>
                          <Input
                            id={`social-custom-${index}`}
                            value={link.customPlatform || ''}
                            onChange={(e) => {
                              const updatedLinks = [...footerSettings.socialLinks];
                              updatedLinks[index] = {
                                ...updatedLinks[index],
                                customPlatform: e.target.value
                              };
                              setFooterSettings({
                                ...footerSettings,
                                socialLinks: updatedLinks,
                              });
                            }}
                            placeholder="e.g. Pinterest, Dribbble, etc."
                          />
                        </div>
                      )}

                      <div>
                        <Label htmlFor={`social-url-${index}`} className="sr-only">
                          URL
                        </Label>
                        <Input
                          id={`social-url-${index}`}
                          value={link.url}
                          onChange={(e) => updateSocialLink(index, 'url', e.target.value)}
                          placeholder="https://example.com"
                        />
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant="ghost"
                      className="mt-1"
                      onClick={() => removeSocialLink(index)}
                    >
                      <Trash className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="product" className="space-y-4">
          <Card className="border-[rgba(var(--primary),0.15)] bg-transparent">
            <CardHeader className="pb-3">
              <CardTitle className="text-[rgba(var(--text-color),0.9)]">Links1</CardTitle>
              <CardDescription>
                Footer links in the Links1 section
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="mb-4 pb-4 border-b border-[rgba(var(--primary),0.1)]">
                  <Label htmlFor="product-section-title">Section Title</Label>
                  <Input
                    id="product-section-title"
                    className="mt-1"
                    value={footerSettings.productTitle}
                    onChange={(e) => setFooterSettings({
                      ...footerSettings,
                      productTitle: e.target.value
                    })}
                    placeholder="Links1"
                  />
                  <p className="text-xs text-muted-foreground mt-1">This title appears at the top of the column in the footer</p>
                </div>

                <div className="flex justify-end">
                  <Button size="sm" variant="outline" onClick={() => addLink('productLinks')}>
                    <PlusCircle className="h-4 w-4 mr-1" />
                    Add Link
                  </Button>
                </div>

                {footerSettings.productLinks.map((link, index) => (
                  <div
                    key={index}
                    className="flex gap-3 items-start p-2 border border-dashed border-transparent hover:border-slate-200 dark:hover:border-slate-700 rounded-md cursor-move transition-colors drag-item"
                    draggable="true"
                    data-section="productLinks"
                    data-index={index}
                    onDragStart={(e) => handleDragStart(e, 'productLinks', index)}
                    onDragOver={handleDragOver}
                    onDragEnd={handleDragEnd}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, 'productLinks', index)}
                  >
                    <div className="flex-shrink-0 mt-2">
                      <GripVertical className="h-5 w-5 text-slate-400" />
                    </div>
                    <div className="grid grid-cols-2 gap-3 flex-1">
                      <div>
                        <Label htmlFor={`product-label-${index}`} className="sr-only">
                          Label
                        </Label>
                        <Input
                          id={`product-label-${index}`}
                          value={link.label}
                          onChange={(e) => updateLink('productLinks', index, 'label', e.target.value)}
                          placeholder="Link Label"
                        />
                      </div>

                      <div>
                        <Label htmlFor={`product-url-${index}`} className="sr-only">
                          URL
                        </Label>
                        <Input
                          id={`product-url-${index}`}
                          value={link.url}
                          onChange={(e) => updateLink('productLinks', index, 'url', e.target.value)}
                          placeholder="/path-to-page"
                        />
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeLink('productLinks', index)}
                      className="flex-shrink-0 mt-1"
                    >
                      <Trash className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="company" className="space-y-4">
          <Card className="border-[rgba(var(--primary),0.15)] bg-transparent">
            <CardHeader className="pb-3">
              <CardTitle className="text-[rgba(var(--text-color),0.9)]">Links2</CardTitle>
              <CardDescription>
                Footer links in the Links2 section
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="mb-4 pb-4 border-b border-[rgba(var(--primary),0.1)]">
                  <Label htmlFor="company-section-title">Section Title</Label>
                  <Input
                    id="company-section-title"
                    className="mt-1"
                    value={footerSettings.companyTitle}
                    onChange={(e) => setFooterSettings({
                      ...footerSettings,
                      companyTitle: e.target.value
                    })}
                    placeholder="Links2"
                  />
                  <p className="text-xs text-muted-foreground mt-1">This title appears at the top of the column in the footer</p>
                </div>

                <div className="flex justify-end">
                  <Button size="sm" variant="outline" onClick={() => addLink('companyLinks')}>
                    <PlusCircle className="h-4 w-4 mr-1" />
                    Add Link
                  </Button>
                </div>

                {footerSettings.companyLinks.map((link, index) => (
                  <div
                    key={index}
                    className="flex gap-3 items-start p-2 border border-dashed border-transparent hover:border-slate-200 dark:hover:border-slate-700 rounded-md cursor-move transition-colors drag-item"
                    draggable="true"
                    data-section="companyLinks"
                    data-index={index}
                    onDragStart={(e) => handleDragStart(e, 'companyLinks', index)}
                    onDragOver={handleDragOver}
                    onDragEnd={handleDragEnd}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, 'companyLinks', index)}
                  >
                    <div className="flex-shrink-0 mt-2">
                      <GripVertical className="h-5 w-5 text-slate-400" />
                    </div>
                    <div className="grid grid-cols-2 gap-3 flex-1">
                      <div>
                        <Label htmlFor={`company-label-${index}`} className="sr-only">
                          Label
                        </Label>
                        <Input
                          id={`company-label-${index}`}
                          value={link.label}
                          onChange={(e) => updateLink('companyLinks', index, 'label', e.target.value)}
                          placeholder="Link Label"
                        />
                      </div>

                      <div>
                        <Label htmlFor={`company-url-${index}`} className="sr-only">
                          URL
                        </Label>
                        <Input
                          id={`company-url-${index}`}
                          value={link.url}
                          onChange={(e) => updateLink('companyLinks', index, 'url', e.target.value)}
                          placeholder="/path-to-page"
                        />
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeLink('companyLinks', index)}
                      className="flex-shrink-0 mt-1"
                    >
                      <Trash className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="info" className="space-y-4">
          <Card className="border-[rgba(var(--primary),0.15)] bg-transparent">
            <CardHeader className="pb-3">
              <CardTitle className="text-[rgba(var(--text-color),0.9)]">Links3</CardTitle>
              <CardDescription>
                Footer links in the Links3 section
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="mb-4 pb-4 border-b border-[rgba(var(--primary),0.1)]">
                  <Label htmlFor="info-section-title">Section Title</Label>
                  <Input
                    id="info-section-title"
                    className="mt-1"
                    value={footerSettings.infoTitle}
                    onChange={(e) => setFooterSettings({
                      ...footerSettings,
                      infoTitle: e.target.value
                    })}
                    placeholder="Links3"
                  />
                  <p className="text-xs text-muted-foreground mt-1">This title appears at the top of the column in the footer</p>
                </div>

                <div className="flex justify-end">
                  <Button size="sm" variant="outline" onClick={() => addLink('infoLinks')}>
                    <PlusCircle className="h-4 w-4 mr-1" />
                    Add Link
                  </Button>
                </div>

                {footerSettings.infoLinks.map((link, index) => (
                  <div
                    key={index}
                    className="flex gap-3 items-start p-2 border border-dashed border-transparent hover:border-slate-200 dark:hover:border-slate-700 rounded-md cursor-move transition-colors drag-item"
                    draggable="true"
                    data-section="infoLinks"
                    data-index={index}
                    onDragStart={(e) => handleDragStart(e, 'infoLinks', index)}
                    onDragOver={handleDragOver}
                    onDragEnd={handleDragEnd}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, 'infoLinks', index)}
                  >
                    <div className="flex-shrink-0 mt-2">
                      <GripVertical className="h-5 w-5 text-slate-400" />
                    </div>
                    <div className="grid grid-cols-2 gap-3 flex-1">
                      <div>
                        <Label htmlFor={`info-label-${index}`} className="sr-only">
                          Label
                        </Label>
                        <Input
                          id={`info-label-${index}`}
                          value={link.label}
                          onChange={(e) => updateLink('infoLinks', index, 'label', e.target.value)}
                          placeholder="Link Label"
                        />
                      </div>

                      <div>
                        <Label htmlFor={`info-url-${index}`} className="sr-only">
                          URL
                        </Label>
                        <Input
                          id={`info-url-${index}`}
                          value={link.url}
                          onChange={(e) => updateLink('infoLinks', index, 'url', e.target.value)}
                          placeholder="/path-to-page"
                        />
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeLink('infoLinks', index)}
                      className="flex-shrink-0 mt-1"
                    >
                      <Trash className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="legal" className="space-y-4">
          <Card className="border-[rgba(var(--primary),0.15)] bg-transparent">
            <CardHeader className="pb-3">
              <CardTitle className="text-[rgba(var(--text-color),0.9)]">Links4</CardTitle>
              <CardDescription>
                Footer links in the Links4 section
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="mb-4 pb-4 border-b border-[rgba(var(--primary),0.1)]">
                  <Label htmlFor="legal-section-title">Section Title</Label>
                  <Input
                    id="legal-section-title"
                    className="mt-1"
                    value={footerSettings.legalTitle}
                    onChange={(e) => setFooterSettings({
                      ...footerSettings,
                      legalTitle: e.target.value
                    })}
                    placeholder="Links4"
                  />
                  <p className="text-xs text-muted-foreground mt-1">This title appears at the top of the column in the footer</p>
                </div>

                <div className="flex justify-end">
                  <Button size="sm" variant="outline" onClick={() => addLink('legalLinks')}>
                    <PlusCircle className="h-4 w-4 mr-1" />
                    Add Link
                  </Button>
                </div>

                {footerSettings.legalLinks.map((link, index) => (
                  <div
                    key={index}
                    className="flex gap-3 items-start p-2 border border-dashed border-transparent hover:border-slate-200 dark:hover:border-slate-700 rounded-md cursor-move transition-colors drag-item"
                    draggable="true"
                    data-section="legalLinks"
                    data-index={index}
                    onDragStart={(e) => handleDragStart(e, 'legalLinks', index)}
                    onDragOver={handleDragOver}
                    onDragEnd={handleDragEnd}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, 'legalLinks', index)}
                  >
                    <div className="flex-shrink-0 mt-2">
                      <GripVertical className="h-5 w-5 text-slate-400" />
                    </div>
                    <div className="grid grid-cols-2 gap-3 flex-1">
                      <div>
                        <Label htmlFor={`legal-label-${index}`} className="sr-only">
                          Label
                        </Label>
                        <Input
                          id={`legal-label-${index}`}
                          value={link.label}
                          onChange={(e) => updateLink('legalLinks', index, 'label', e.target.value)}
                          placeholder="Link Label"
                        />
                      </div>

                      <div>
                        <Label htmlFor={`legal-url-${index}`} className="sr-only">
                          URL
                        </Label>
                        <Input
                          id={`legal-url-${index}`}
                          value={link.url}
                          onChange={(e) => updateLink('legalLinks', index, 'url', e.target.value)}
                          placeholder="/path-to-page"
                        />
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeLink('legalLinks', index)}
                      className="flex-shrink-0 mt-1"
                    >
                      <Trash className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="display" className="space-y-4">
          <Card className="border-[rgba(var(--primary),0.15)] bg-transparent">
            <CardHeader className="pb-3">
              <CardTitle className="text-[rgba(var(--text-color),0.9)]">Footer Display Settings</CardTitle>
              <CardDescription>
                Customize the appearance of your site footer
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-medium mb-3">Copyright Settings</h3>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="copyrightText">Company Name</Label>
                      <Input
                        id="copyrightText"
                        value={footerSettings.copyrightText || ''}
                        onChange={(e) => setFooterSettings({
                          ...footerSettings,
                          copyrightText: e.target.value
                        })}
                        placeholder="Company Name Ltd."
                        className="mt-1.5"
                      />
                      <p className="text-xs text-[rgba(var(--text-color),0.6)] mt-1.5">
                        You can include HTML links using: <code className="bg-[rgba(var(--primary),0.1)] px-1 py-0.5 rounded text-[rgba(var(--primary),1)]">&lt;a href="https://example.com" target="_blank"&gt;Link text&lt;/a&gt;</code>
                      </p>
                    </div>

                    <div className="flex flex-col space-y-1.5">
                      <Label className="text-sm">Preview</Label>
                      <div className="p-3 bg-[rgba(var(--primary),0.05)] border border-[rgba(var(--primary),0.1)] rounded-md text-sm text-[rgba(var(--text-color),0.7)]">
                        Copyright © {new Date().getFullYear()} <span dangerouslySetInnerHTML={{ __html: footerSettings.copyrightText || '' }} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4 border-[rgba(var(--primary),0.1)]">
                  <h3 className="text-sm font-medium mb-2">Layout Options</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="showSocialIcons"
                        className="rounded border-gray-300 text-primary focus:ring-primary"
                        checked={footerSettings.displayOptions?.showSocialIcons ?? true}
                        onChange={(e) => setFooterSettings({
                          ...footerSettings,
                          displayOptions: {
                            showSocialIcons: e.target.checked,
                            showCopyright: footerSettings.displayOptions?.showCopyright ?? true
                          }
                        })}
                      />
                      <Label htmlFor="showSocialIcons" className="text-sm font-normal">Show social media icons</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="showCopyright"
                        className="rounded border-gray-300 text-primary focus:ring-primary"
                        checked={footerSettings.displayOptions?.showCopyright ?? true}
                        onChange={(e) => setFooterSettings({
                          ...footerSettings,
                          displayOptions: {
                            showSocialIcons: footerSettings.displayOptions?.showSocialIcons ?? true,
                            showCopyright: e.target.checked
                          }
                        })}
                      />
                      <Label htmlFor="showCopyright" className="text-sm font-normal">Show copyright notice</Label>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    );
  };

  return (
    <div className="space-y-6">
      {renderHeader()}

      <Tabs
        defaultValue="footer"
        value={activeTab}
        onValueChange={setActiveTab}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-3 md:grid-cols-4 lg:grid-cols-7 mb-4">
          <TabsTrigger
            value="footer"
            className="data-[state=active]:bg-[rgba(var(--primary),0.15)] data-[state=active]:text-[rgba(var(--primary),1)]"
          >
            Footer
          </TabsTrigger>
          <TabsTrigger
            value="developer-tools"
            className="data-[state=active]:bg-[rgba(var(--primary),0.15)] data-[state=active]:text-[rgba(var(--primary),1)]"
          >
            Applications
          </TabsTrigger>
          <TabsTrigger
            value="partner-logos"
            className="data-[state=active]:bg-[rgba(var(--primary),0.15)] data-[state=active]:text-[rgba(var(--primary),1)]"
          >
            Partner Logos
          </TabsTrigger>
          <TabsTrigger
            value="cloud-services"
            className="data-[state=active]:bg-[rgba(var(--primary),0.15)] data-[state=active]:text-[rgba(var(--primary),1)]"
          >
            Cloud Services
          </TabsTrigger>
          <TabsTrigger
            value="payment-logos"
            className="data-[state=active]:bg-[rgba(var(--primary),0.15)] data-[state=active]:text-[rgba(var(--primary),1)]"
          >
            Payment Logos
          </TabsTrigger>
          <TabsTrigger
            value="pages"
            className="data-[state=active]:bg-[rgba(var(--primary),0.15)] data-[state=active]:text-[rgba(var(--primary),1)]"
          >
            Pages
          </TabsTrigger>
          <TabsTrigger
            value="team-members"
            className="data-[state=active]:bg-[rgba(var(--primary),0.15)] data-[state=active]:text-[rgba(var(--primary),1)]"
          >
            Team Members
          </TabsTrigger>
        </TabsList>

        <TabsContent value="footer">
          {renderFooterContent()}
        </TabsContent>

        <TabsContent value="developer-tools">
          <DeveloperToolsSettings />
        </TabsContent>

        <TabsContent value="partner-logos">
          <PartnerLogosSettings />
        </TabsContent>

        <TabsContent value="cloud-services">
          <CloudNativeServicesSettings />
        </TabsContent>

        <TabsContent value="payment-logos">
          <PaymentCardLogosSettings />
        </TabsContent>

        <TabsContent value="pages">
          <PageManagerView />
        </TabsContent>

        <TabsContent value="team-members">
          <TeamMembersSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
}