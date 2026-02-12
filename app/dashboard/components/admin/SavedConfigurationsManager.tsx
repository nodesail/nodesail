'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { downloadConfigurationPDF as downloadConfigurationPDFReact } from '@/components/pricing/ConfigurationPDF';
import { useCurrency } from '@/lib/contexts/CurrencyContext';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from '@/components/ui/use-toast';
import {
  Download,
  Trash2,
  Search,
  Server,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-react';

interface SavedConfiguration {
  id: string;
  userId: string;
  serverType: string;
  totalPrice: number;
  createdAt: string;
  updatedAt: string;
  configurationData: any;
  user: {
    id: string;
    name: string;
    email: string;
  };
  serverConfig?: any;
  dedicatedServerConfig?: any;
  operatingSystem?: any;
  controlPanel?: any;
  application?: any;
  billingCycle?: any;
  serverLocation?: any;
}

const ITEMS_PER_PAGE = 10;

const SavedConfigurationsManager: React.FC = () => {
  const { data: session } = useSession();
  const { formatPrice } = useCurrency();
  const [configurations, setConfigurations] = useState<SavedConfiguration[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedConfigs, setSelectedConfigs] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch all saved configurations
  const fetchConfigurations = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/configurations');
      
      if (!response.ok) {
        throw new Error('Failed to fetch configurations');
      }

      const data = await response.json();
      setConfigurations(data.configurations || []);
    } catch (error) {
      console.error('Error fetching configurations:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch saved configurations',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  // Search for specific configuration by ID
  const searchConfiguration = async (configId: string) => {
    if (!configId.trim()) {
      fetchConfigurations();
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/configurations?id=${encodeURIComponent(configId)}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          toast({
            title: 'Not Found',
            description: 'Configuration not found',
            variant: 'destructive'
          });
          setConfigurations([]);
          return;
        }
        throw new Error('Failed to search configuration');
      }

      const data = await response.json();
      setConfigurations([data.configuration]);
    } catch (error) {
      console.error('Error searching configuration:', error);
      toast({
        title: 'Error',
        description: 'Failed to search configuration',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  // Toggle selection for a single configuration
  const toggleSelection = (configId: string) => {
    const newSelected = new Set(selectedConfigs);
    if (newSelected.has(configId)) {
      newSelected.delete(configId);
    } else {
      newSelected.add(configId);
    }
    setSelectedConfigs(newSelected);
  };

  // Toggle select all configurations on current page
  const toggleSelectAll = () => {
    const currentPageConfigs = filteredConfigurations.slice(
      (currentPage - 1) * ITEMS_PER_PAGE,
      currentPage * ITEMS_PER_PAGE
    );
    
    const allSelected = currentPageConfigs.every(config => selectedConfigs.has(config.id));
    const newSelected = new Set(selectedConfigs);
    
    if (allSelected) {
      // Deselect all on current page
      currentPageConfigs.forEach(config => newSelected.delete(config.id));
    } else {
      // Select all on current page
      currentPageConfigs.forEach(config => newSelected.add(config.id));
    }
    
    setSelectedConfigs(newSelected);
  };

  // Delete configuration
  const deleteConfiguration = async (configId: string) => {
    try {
      const response = await fetch(`/api/configurations/${configId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete configuration');
      }

      // Remove from local state
      setConfigurations(configurations.filter(config => config.id !== configId));
      
      // Remove from selection
      const newSelected = new Set(selectedConfigs);
      newSelected.delete(configId);
      setSelectedConfigs(newSelected);
      
      toast({
        title: 'Success',
        description: 'Configuration deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting configuration:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete configuration',
        variant: 'destructive'
      });
    }
  };

  // Bulk delete selected configurations
  const bulkDeleteConfigurations = async () => {
    if (selectedConfigs.size === 0) return;
    
    setIsDeleting(true);
    const configIds = Array.from(selectedConfigs);
    let successCount = 0;
    let failCount = 0;

    try {
      // Delete each configuration
      await Promise.all(
        configIds.map(async (configId) => {
          try {
            const response = await fetch(`/api/configurations/${configId}`, {
              method: 'DELETE'
            });
            if (response.ok) {
              successCount++;
            } else {
              failCount++;
            }
          } catch (error) {
            failCount++;
          }
        })
      );

      // Remove deleted configurations from local state
      setConfigurations(configurations.filter(config => !selectedConfigs.has(config.id)));
      setSelectedConfigs(new Set());

      toast({
        title: 'Bulk Delete Complete',
        description: `Successfully deleted ${successCount} configuration(s). ${failCount > 0 ? `Failed to delete ${failCount}.` : ''}`,
        variant: failCount > 0 ? 'destructive' : 'default'
      });
    } catch (error) {
      console.error('Error during bulk delete:', error);
      toast({
        title: 'Error',
        description: 'Failed to complete bulk delete operation',
        variant: 'destructive'
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Download configuration PDF with detailed layout using react-pdf
  const downloadConfigurationPDF = async (config: SavedConfiguration) => {
    try {
      // Parse configuration data
      let configData;
      try {
        configData = typeof config.configurationData === 'string' 
          ? JSON.parse(config.configurationData) 
          : config.configurationData;
      } catch (error) {
        console.error('Error parsing configuration data:', error);
        configData = {};
      }
      
      // Format configuration ID as NSC12digits for consistent formatting
      let formattedConfigId;
      if (config.id.startsWith('NSC') && config.id.length === 15) {
        // Already in the correct format
        formattedConfigId = config.id;
      } else {
        // Generate a new 12-digit random number since this is an existing config
        const randomId = Math.floor(Math.random() * 1000000000000).toString().padStart(12, '0');
        formattedConfigId = `NSC${randomId}`;
      }
      
      // Prepare the configuration data for the PDF
      const pdfConfigData = {
        ...configData,
        configId: formattedConfigId,
        configDate: new Date(config.createdAt).toLocaleDateString(),
        userDetails: {
          name: config.user?.name || 'Unknown User',
          email: config.user?.email || 'No email'
        }
      };
      
      // Use the react-pdf implementation to generate and download the PDF
      downloadConfigurationPDFReact(pdfConfigData, 'admin', formatPrice);
      
      toast({
        title: 'Success',
        description: 'Configuration PDF downloaded successfully',
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate PDF',
        variant: 'destructive'
      });
    }
  };

  useEffect(() => {
    fetchConfigurations();
  }, []);

  // Filter configurations based on search term
  const filteredConfigurationsAll = configurations.filter(config => 
    config.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (config.user?.name && config.user.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (config.user?.email && config.user.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  
  // Calculate total pages based on filtered configurations
  useEffect(() => {
    setTotalPages(Math.max(1, Math.ceil(filteredConfigurationsAll.length / ITEMS_PER_PAGE)));
    
    // Reset to first page when search changes
    if (currentPage > Math.max(1, Math.ceil(filteredConfigurationsAll.length / ITEMS_PER_PAGE))) {
      setCurrentPage(1);
    }
  }, [filteredConfigurationsAll.length, currentPage]);
  
  // Reset to first page when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);
  
  const filteredConfigurations = filteredConfigurationsAll
    .slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  // Pagination controls
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-5 w-5" />
            Saved Configurations
          </CardTitle>
          <CardDescription>
            Manage and view all saved server configurations from users
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search Section */}
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search by Configuration ID, User Name, or Email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Button
              onClick={() => searchConfiguration(searchTerm)}
              variant="outline"
            >
              Search
            </Button>
            <Button
              onClick={() => {
                setSearchTerm('');
                fetchConfigurations();
              }}
              variant="outline"
            >
              Reset
            </Button>
          </div>

          {/* Configurations Table */}
          {loading ? (
            <div className="text-center py-8">
              <p>Loading configurations...</p>
            </div>
          ) : filteredConfigurations.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No configurations found</p>
            </div>
          ) : (
            <>
              {/* Bulk Actions Bar */}
              {selectedConfigs.size > 0 && (
                <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg flex items-center justify-between">
                  <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
                    {selectedConfigs.size} configuration(s) selected
                  </span>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={bulkDeleteConfigurations}
                    disabled={isDeleting}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    {isDeleting ? 'Deleting...' : 'Delete Selected'}
                  </Button>
                </div>
              )}

              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox
                          checked={
                            filteredConfigurations.length > 0 &&
                            filteredConfigurations
                              .slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
                              .every(config => selectedConfigs.has(config.id))
                          }
                          onCheckedChange={toggleSelectAll}
                        />
                      </TableHead>
                      <TableHead>Configuration ID</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Server Type</TableHead>
                      <TableHead>Total Price</TableHead>
                      <TableHead>Created Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredConfigurations.map((config) => (
                      <TableRow key={config.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedConfigs.has(config.id)}
                            onCheckedChange={() => toggleSelection(config.id)}
                          />
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {config.id}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{config.user?.name || 'Unknown User'}</div>
                            <div className="text-sm text-gray-500">{config.user?.email || 'No email'}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {config.serverType.toUpperCase()}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          ${config.totalPrice.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          {new Date(config.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => downloadConfigurationPDF(config)}
                              title="Download Configuration"
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => deleteConfiguration(config.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              title="Delete Configuration"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              
              {/* Pagination - only show if there are configurations */}
              {filteredConfigurationsAll.length > 0 && (
                <div className="flex items-center justify-between space-x-6 mt-4">
                  <div className="text-sm text-muted-foreground">
                    Showing {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, filteredConfigurationsAll.length)} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredConfigurationsAll.length)} of {filteredConfigurationsAll.length} configurations
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(1)}
                      disabled={currentPage === 1}
                    >
                      <ChevronsLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    
                    <div className="flex items-center space-x-1">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        // Show pages around current page
                        let pageNum;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }
                        
                        return (
                          <Button
                            key={i}
                            variant={currentPage === pageNum ? "default" : "outline"}
                            size="sm"
                            onClick={() => handlePageChange(pageNum)}
                            className="w-9"
                          >
                            {pageNum}
                          </Button>
                        );
                      })}
                      
                      {totalPages > 5 && currentPage < totalPages - 2 && (
                        <span className="mx-1">...</span>
                      )}
                      
                      {totalPages > 5 && currentPage < totalPages - 2 && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePageChange(totalPages)}
                          className="w-9"
                        >
                          {totalPages}
                        </Button>
                      )}
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(totalPages)}
                      disabled={currentPage === totalPages}
                    >
                      <ChevronsRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SavedConfigurationsManager;