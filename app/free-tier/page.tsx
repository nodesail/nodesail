"use client";

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

import { Package, AlertCircle, Loader2 } from 'lucide-react';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Checkbox } from '@/components/ui/checkbox';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import SharedLayout from '@/components/SharedLayout';

interface Application {
  id: string;
  name: string;
  description: string;
  category: string;
  logo: string | null;
  icon: string | null;
  isActive: boolean;
}

interface ServerConfiguration {
  id: string;
  name: string;
  description: string | null;
  cpu: number;
  ram: number;
  storage: number;
  bandwidth: number;
  price: number;
  isFree: boolean;
}

function FreeTierPageContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Form state
  const [selectedApplication, setSelectedApplication] = useState<string>('');
  const [selectedServerConfig, setSelectedServerConfig] = useState<string>('');
  const [agreedToTerms, setAgreedToTerms] = useState<boolean>(false);
  const [existingRequestsCount, setExistingRequestsCount] = useState<number>(0);
  const [showConfirmDialog, setShowConfirmDialog] = useState<boolean>(false);
  const [availableServerConfigs, setAvailableServerConfigs] = useState<ServerConfiguration[]>([]);
  const [errorDialog, setErrorDialog] = useState<{ show: boolean; title: string; message: string; action?: () => void }>({
    show: false,
    title: '',
    message: '',
  });
  const MAX_REQUESTS = 5;

  // No redirect - allow users to browse without authentication
  // Authentication will be checked when submitting the request

  // Fetch applications and server configurations
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadingData(true);

        // Fetch applications from free tier management
        const appsResponse = await fetch('/api/free-tier/applications');
        if (appsResponse.ok) {
          const appsData = await appsResponse.json();
          // Map to match the Application interface
          const mappedApps = appsData.filter((app: any) => app.isActive).map((app: any) => ({
            id: app.id,
            name: app.name,
            description: app.description,
            category: app.category || 'Application',
            logo: app.icon || null,
            icon: app.icon || null,
            isActive: app.isActive,
          }));
          setApplications(mappedApps);
        }

        // Check existing free tier requests count (only for authenticated users)
        if (status === 'authenticated') {
          const servicesResponse = await fetch('/api/services');
          if (servicesResponse.ok) {
            const servicesData = await servicesResponse.json();
            // Count pending and running free tier services
            const freeTierCount = servicesData.filter((service: any) => 
              service.plan === 'free' && (service.status === 'pending' || service.status === 'running')
            ).length;
            setExistingRequestsCount(freeTierCount);
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoadingData(false);
      }
    };

    // Fetch data for everyone, not just authenticated users
    // Authentication is only required when submitting
    if (status !== 'loading') {
      fetchData();
    }
  }, [status]);

  // Fetch server configs when application is selected
  useEffect(() => {
    const fetchServerConfigs = async () => {
      if (!selectedApplication) {
        setAvailableServerConfigs([]);
        setSelectedServerConfig('');
        return;
      }

      try {
        const response = await fetch(`/api/free-tier/applications/${selectedApplication}/server-configs`);
        if (response.ok) {
          const configs = await response.json();
          console.log('Raw server configs:', configs);
          // Filter by isActive if the field exists, otherwise include all
          const mappedConfigs = configs
            .filter((config: any) => config.isActive !== false)
            .map((config: any) => ({
              id: config.id,
              name: config.name,
              description: `${config.cpu} CPU • ${config.ram} RAM • ${config.storage} Storage`,
              cpu: config.cpu,
              ram: config.ram,
              storage: config.storage,
              price: 0,
              isFree: true,
            }));
          console.log('Mapped server configs:', mappedConfigs);
          
          // If no configs exist, create a default one
          if (mappedConfigs.length === 0) {
            const defaultConfig: ServerConfiguration = {
              id: 'default-free-tier',
              name: 'Docker Container',
              description: '1 vCPU • 1GB RAM • 10GB Storage',
              cpu: 1,
              ram: 1,
              storage: 10,
              bandwidth: 1000,
              price: 0,
              isFree: true,
            };
            setAvailableServerConfigs([defaultConfig]);
            setSelectedServerConfig(defaultConfig.id);
          } else {
            setAvailableServerConfigs(mappedConfigs);
            setSelectedServerConfig(mappedConfigs[0].id);
          }
        }
      } catch (error) {
        console.error('Error fetching server configs:', error);
        // Use default config on error
        const defaultConfig: ServerConfiguration = {
          id: 'default-free-tier',
          name: 'Docker Container',
          description: '1 vCPU • 1GB RAM • 10GB Storage',
          cpu: 1,
          ram: 1,
          storage: 10,
          bandwidth: 1000,
          price: 0,
          isFree: true,
        };
        setAvailableServerConfigs([defaultConfig]);
        setSelectedServerConfig(defaultConfig.id);
      }
    };

    fetchServerConfigs();
  }, [selectedApplication]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check authentication before submitting
    if (status !== 'authenticated' || !session) {
      router.push('/auth/login?from=/free-tier');
      return;
    }

    if (!selectedApplication) {
      return;
    }

    // Show confirmation dialog if user already has active/pending free tier services
    if (existingRequestsCount > 0) {
      setShowConfirmDialog(true);
      return;
    }

    // If no existing requests, proceed directly
    await submitRequest();
  };

  const submitRequest = async () => {
    setIsLoading(true);

    try {
      const application = applications.find(app => app.id === selectedApplication);
      // Use first available server config or selected one
      const serverConfig = availableServerConfigs.length > 0 ? availableServerConfigs[0] : null;
      const configId = selectedServerConfig || serverConfig?.id;

      // Validate required fields before submitting
      console.log('Submit data:', { 
        selectedApplication, 
        configId, 
        selectedServerConfig,
        availableServerConfigs: availableServerConfigs.length,
        applicationName: application?.name 
      });
      
      if (!selectedApplication || !configId) {
        console.error('Missing required fields:', { selectedApplication, configId });
        alert('Please select an application with available server configuration.');
        setIsLoading(false);
        return;
      }

      // Create the free tier service request
      const response = await fetch('/api/free-tier-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          applicationId: selectedApplication,
          applicationName: application?.name || 'Unknown',
          validityDays: 30,
          serverConfigurationId: configId,
          serverConfigName: serverConfig?.name || 'Default',
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        const errorMessage = error.error || 'Failed to submit request';
        
        // Handle specific error cases
        if (response.status === 404 || errorMessage.includes('user account could not be found')) {
          // User not found - session is stale
          setErrorDialog({
            show: true,
            title: 'Session Expired',
            message: 'Your session has expired or your account could not be found. Please log out and log back in to continue.',
            action: () => {
              window.location.href = '/api/auth/signout?callbackUrl=/auth/login?from=/free-tier';
            }
          });
          return;
        } else if (response.status === 401) {
          // Unauthorized - redirect to login
          router.push('/auth/login?from=/free-tier');
          return;
        } else if (errorMessage.includes('maximum limit')) {
          // Max limit reached
          setErrorDialog({
            show: true,
            title: 'Maximum Limit Reached',
            message: errorMessage,
            action: () => {
              window.location.reload();
            }
          });
          return;
        }
        
        throw new Error(errorMessage);
      }

      const result = await response.json();
      console.log('Free tier request created:', result);

      // Show success message
      setErrorDialog({
        show: true,
        title: 'Success!',
        message: 'Free tier request submitted successfully! Redirecting to dashboard...',
        action: () => {
          window.location.href = '/dashboard?tab=services';
        }
      });

      // Auto redirect after 2 seconds
      setTimeout(() => {
        window.location.href = '/dashboard?tab=services';
      }, 2000);
    } catch (error: any) {
      console.error('Error submitting request:', error);
      
      // Show user-friendly error message
      const errorMessage = error.message || 'Failed to submit request. Please try again.';
      setErrorDialog({
        show: true,
        title: 'Error',
        message: errorMessage
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (loadingData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size={80} />
      </div>
    );
  }

  return (
    <SharedLayout>
      <div className="min-h-screen pb-20" style={{ backgroundColor: 'rgb(var(--bg-color))' }}>
        {/* Confirmation Dialog */}
        <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-amber-500" />
                Multiple Free Tier Requests
              </AlertDialogTitle>
              <AlertDialogDescription asChild>
                <div className="text-left space-y-3">
                  <p className="text-slate-700 dark:text-slate-300">
                    You already have <strong>{existingRequestsCount}</strong> active or pending free tier {existingRequestsCount === 1 ? 'request' : 'requests'}.
                  </p>
                  <p className="text-slate-700 dark:text-slate-300">
                    Are you sure you want to submit another free tier service request?
                  </p>
                  <p className="text-xs text-amber-800 dark:text-amber-300 mt-3">
                    ⚠️ Warning: Multiple unusual requests may be flagged for review and could result in account suspension. Please only request services you genuinely need.
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Note: You can have a maximum of {MAX_REQUESTS} pending/running free tier services at a time.
                  </p>
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  setShowConfirmDialog(false);
                  submitRequest();
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white dark:text-white"
              >
                Yes, Submit Request
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Error/Success Dialog */}
        <AlertDialog open={errorDialog.show} onOpenChange={(open) => setErrorDialog({ ...errorDialog, show: open })}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                {errorDialog.title === 'Success!' ? (
                  <span className="text-green-600 dark:text-green-400">✓</span>
                ) : errorDialog.title === 'Session Expired' ? (
                  <AlertCircle className="h-5 w-5 text-amber-500" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-red-500" />
                )}
                {errorDialog.title}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-left text-slate-700 dark:text-slate-300 whitespace-pre-line">
                {errorDialog.message}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              {errorDialog.action ? (
                <>
                  <AlertDialogCancel onClick={() => setErrorDialog({ show: false, title: '', message: '' })}>
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      setErrorDialog({ show: false, title: '', message: '' });
                      errorDialog.action?.();
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white dark:text-white"
                  >
                    {errorDialog.title === 'Session Expired' ? 'Log Out' : 'OK'}
                  </AlertDialogAction>
                </>
              ) : (
                <AlertDialogAction
                  onClick={() => setErrorDialog({ show: false, title: '', message: '' })}
                  className="bg-blue-600 hover:bg-blue-700 text-white dark:text-white"
                >
                  OK
                </AlertDialogAction>
              )}
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <div className="container mx-auto px-4 py-12 max-w-6xl">
          {/* Header Section */}
          <div className="mb-10 text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-4 text-slate-900 dark:text-white">
              Request for Free Tier Service
            </h1>
            
            {/* Warning for max requests */}
            {existingRequestsCount >= MAX_REQUESTS && (
              <div className="mt-6 max-w-2xl mx-auto text-center">
                <p className="text-sm text-red-600 dark:text-red-400">
                  <AlertCircle className="inline h-4 w-4 mr-1 mb-0.5" />
                  <strong>Maximum Requests Reached:</strong> You have reached the maximum limit of {MAX_REQUESTS} pending/running free tier requests. To submit a new request, please contact admin support to deactivate or remove one of your existing services first.
                </p>
              </div>
            )}
            
            {existingRequestsCount > 0 && existingRequestsCount < MAX_REQUESTS && (
              <p className="mt-6 text-xs text-blue-600 dark:text-blue-400">
                You have <strong>{existingRequestsCount}</strong> of {MAX_REQUESTS} free tier requests (pending/running). You can submit <strong>{MAX_REQUESTS - existingRequestsCount}</strong> more.
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-lg shadow-xl border-2 border-slate-300 dark:border-slate-700 overflow-hidden text-slate-800 dark:text-slate-200">
            {/* Application Table Section */}
            <div className="bg-slate-50/50 dark:bg-slate-900/50">
              {applications.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">No applications available</p>
              ) : (
                <div>
                  {/* Fixed Header */}
                  <div className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                    <div className="grid grid-cols-[minmax(200px,1.2fr)_160px_minmax(200px,1fr)] items-center">
                      <div className="py-3.5 px-5 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Application</div>
                      <div className="py-3.5 px-8 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Category</div>
                      <div className="py-3.5 px-8 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Docker Image</div>
                    </div>
                  </div>
                  {/* Scrollable Body */}
                  <div className="overflow-y-auto max-h-[480px] scrollbar-minimal">
                    <div className="divide-y divide-slate-200/60 dark:divide-slate-700/60">
                      {applications.map((app) => {
                        const isSelected = selectedApplication === app.id;

                        return (
                          <div
                            key={app.id}
                            className={`grid grid-cols-[minmax(200px,1.2fr)_160px_minmax(200px,1fr)] items-center group cursor-pointer transition-all duration-200 border-l-3 ${isSelected
                              ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border-l-emerald-500'
                              : 'bg-white dark:bg-slate-900 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 border-l-transparent hover:border-l-slate-300 dark:hover:border-l-slate-600'
                              }`}
                            onClick={() => setSelectedApplication(app.id)}
                          >
                            <div className="py-4 px-5">
                              <div className="flex items-center gap-4">
                                <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center">
                                  {app.icon && app.icon.startsWith('http') ? (
                                    <>
                                      <img src={app.icon} alt={app.name} className="h-6 w-6 object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling?.classList.remove('hidden'); }} />
                                      <Package className={`h-6 w-6 hidden ${isSelected ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`} />
                                    </>
                                  ) : (
                                    <Package className={`h-6 w-6 ${isSelected ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`} />
                                  )}
                                </div>
                                <span className={`font-semibold text-sm transition-colors ${isSelected ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-800 dark:text-slate-100 group-hover:text-slate-900 dark:group-hover:text-white'}`}>
                                  {app.name}
                                </span>
                              </div>
                            </div>
                            <div className="py-4 px-8">
                              <span className={`text-sm font-medium transition-colors ${isSelected ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300'}`}>
                                {app.category}
                              </span>
                            </div>
                            <div className="py-4 px-8">
                              <span className={`text-sm transition-colors ${isSelected ? 'text-slate-700 dark:text-slate-200' : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`}>
                                {app.description || 'Application for deployment'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Terms and Submit Section */}
            <div className="p-6 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                {/* Terms Checkbox - Left Column */}
                <div className="flex items-start gap-2 flex-1">
                  <Checkbox
                    id="terms"
                    checked={agreedToTerms}
                    onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)}
                    className="mt-0.5"
                  />
                  <label
                    htmlFor="terms"
                    className="text-xs text-slate-600 dark:text-slate-400 cursor-pointer leading-relaxed"
                  >
                    I understand that free tier services are intended for <strong>development and testing purposes only</strong>. These services may experience downtime without notice and are not suitable for production workloads. For guaranteed uptime, enhanced performance, and production-ready infrastructure, please explore our{' '}
                    <a href="/pricing-calculator" className="text-blue-600 dark:text-blue-400 underline hover:text-blue-700 dark:hover:text-blue-300 font-medium">
                      pricing calculator
                    </a>.
                  </label>
                </div>
                {/* Submit Button - Right Column */}
                <div className="flex-shrink-0">
                  <Button
                    type="submit"
                    disabled={isLoading || !agreedToTerms || !selectedApplication || !selectedServerConfig || existingRequestsCount >= MAX_REQUESTS}
                    className="min-w-[180px] h-11 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? 'Submitting...' : 'Submit Request'}
                  </Button>
                </div>
              </div>
            </div>
          </form>


        </div>
      </div>
    </SharedLayout>
  );
}

export default function FreeTierPage() {
  return <FreeTierPageContent />;
}
