'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Check, X, ChevronDown, ShoppingCart, Loader2, Globe, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/lib/auth/hooks';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useCurrency } from '@/lib/contexts/CurrencyContext';

interface DomainResult {
  domain: string;
  extension: string;
  available: boolean;
  price: number;
  provider: string;
  registrationPrice?: number;
  renewalPrice?: number;
  transferPrice?: number;
}

interface DomainProvider {
  id: string;
  name: string;
  logo?: string;
}

const POPULAR_EXTENSIONS = [
  { ext: '.com', description: 'Most popular' },
  { ext: '.net', description: 'Network' },
  { ext: '.org', description: 'Organization' },
  { ext: '.io', description: 'Tech startups' },
  { ext: '.co', description: 'Company' },
  { ext: '.ai', description: 'AI & Tech' },
];

const ALL_EXTENSIONS = [
  '.com', '.net', '.org', '.io', '.co', '.ai', '.app', '.dev', '.tech', '.online',
  '.store', '.blog', '.news', '.info', '.biz', '.me', '.tv', '.cc', '.ws', '.name',
  '.pro', '.mobi', '.travel', '.jobs', '.tel', '.asia', '.eu', '.uk', '.de', '.fr',
  '.it', '.es', '.nl', '.be', '.ch', '.at', '.se', '.no', '.dk', '.fi', '.pl',
  '.cz', '.hu', '.ro', '.bg', '.hr', '.si', '.sk', '.lt', '.lv', '.ee', '.ru',
  '.ua', '.by', '.md', '.ge', '.am', '.az', '.kz', '.kg', '.tj', '.tm', '.uz',
];

const DOMAIN_PROVIDERS: DomainProvider[] = [
  { id: 'namecheap', name: 'Namecheap' },
  { id: 'godaddy', name: 'GoDaddy' },
  { id: 'hostinger', name: 'Hostinger' },
  { id: 'spaceship', name: 'Spaceship' }
];

export default function DomainChecker() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('namecheap');
  const [domainResults, setDomainResults] = useState<DomainResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [showAllExtensions, setShowAllExtensions] = useState(false);
  const [requestingDomains, setRequestingDomains] = useState<Set<string>>(new Set());
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMoreResults, setHasMoreResults] = useState(true);
  const [showRequestDialog, setShowRequestDialog] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState('');
  const [selectedDomainPrice, setSelectedDomainPrice] = useState(0);
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [requestId, setRequestId] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [domainLengthWarning, setDomainLengthWarning] = useState(false);
  const [domainValidationError, setDomainValidationError] = useState('');

  // Checkout form states
  const [accountType, setAccountType] = useState<'individual' | 'business'>('individual');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('');
  const [phone, setPhone] = useState('');
  const [registrationPeriod, setRegistrationPeriod] = useState(1);
  const [sslOption, setSslOption] = useState('none');

  // Form validation errors
  const [formErrors, setFormErrors] = useState<{
    firstName?: string;
    lastName?: string;
    businessName?: string;
    address?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
    phone?: string;
  }>({});

  const { toast } = useToast();
  const { isAuthenticated, user } = useAuth();
  const router = useRouter();
  const { formatPrice: formatCurrencyPrice, currency } = useCurrency();

  const resultsContainerRef = useRef<HTMLDivElement>(null);

  // Helper function to get provider name from ID
  const getProviderName = (providerId: string) => {
    const provider = DOMAIN_PROVIDERS.find(p => p.id === providerId);
    return provider ? provider.name : providerId;
  };

  // Helper function to format price with currency conversion
  const formatPrice = (price: number | undefined, defaultPrice?: number): string => {
    if (price === undefined && defaultPrice === undefined) return '—';
    const value = price !== undefined ? price : defaultPrice || 0;
    return formatCurrencyPrice(value);
  };

  const handleSearch = async () => {
    // Validate minimum length
    if (!searchTerm.trim() || searchTerm.trim().length < 3) {
      toast({
        title: "Invalid domain name",
        description: "Domain name must be at least 3 characters",
        variant: "destructive",
      });
      return;
    }

    // Validate for errors
    if (domainValidationError) {
      toast({
        title: "Invalid domain name",
        description: domainValidationError,
        variant: "destructive",
      });
      return;
    }

    // Close checkout form if open
    if (showCheckoutForm) {
      setShowCheckoutForm(false);
    }

    setIsSearching(true);
    setDomainResults([]);
    setHasMoreResults(true);
    setHasSearched(true);

    try {
      // Check if user included an extension in their search
      const cleanedSearch = searchTerm.toLowerCase().replace(/\s+/g, '');
      let domainToSearch = cleanedSearch;
      let userExtension = null;

      // Check if the search term includes a valid extension
      const extensionMatch = cleanedSearch.match(/(\.[a-z]{2,})$/i);
      if (extensionMatch) {
        userExtension = extensionMatch[1];
        domainToSearch = cleanedSearch.replace(extensionMatch[1], '');
      }

      // Build extensions list with user's extension first if provided
      let extensionsToSearch = POPULAR_EXTENSIONS.map(e => e.ext);
      if (userExtension && !extensionsToSearch.includes(userExtension)) {
        extensionsToSearch = [userExtension, ...extensionsToSearch];
      } else if (userExtension) {
        // Move user's extension to the front
        extensionsToSearch = [userExtension, ...extensionsToSearch.filter(e => e !== userExtension)];
      }

      const response = await fetch('/api/check-domain', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          domain: domainToSearch,
          providers: [selectedProvider],
          extensions: extensionsToSearch,
          limit: 10,
          includePricing: true, // Request additional pricing information
          fetchLiveData: true // Specifically request live data from providers
        }),
      });

      // Get response text first, regardless of status
      const responseText = await response.text();
      
      // Check if response is HTML (error page)
      if (responseText.includes('<!DOCTYPE') || responseText.includes('<html')) {
        console.error('Received HTML instead of JSON:', responseText.substring(0, 200));
        throw new Error('Server error occurred. Please try again later.');
      }

      // Try to parse as JSON
      let data: any = {};
      try {
        if (responseText) {
          data = JSON.parse(responseText);
        }
      } catch (parseError) {
        console.error('Failed to parse response:', parseError);
        console.error('Response text:', responseText.substring(0, 200));
        throw new Error('Invalid response from server. Please try again.');
      }

      // Check if the parsed response indicates an error
      if (!response.ok) {
        console.error('Domain check API error:', data);
        throw new Error(data.error || data.message || 'Failed to check domain availability');
      }

      // Format the pricing data to ensure consistent decimal places
      const formattedResults = data.results?.map((result: DomainResult) => ({
        ...result,
        price: result.price ? parseFloat(result.price.toString()) : undefined,
        registrationPrice: result.registrationPrice ? parseFloat(result.registrationPrice.toString()) : undefined,
        renewalPrice: result.renewalPrice ? parseFloat(result.renewalPrice.toString()) : undefined,
        transferPrice: result.transferPrice ? parseFloat(result.transferPrice.toString()) : undefined
      })) || [];

      setDomainResults(formattedResults);
    } catch (error) {
      console.error('Domain search error:', error);
      toast({
        title: "Search failed",
        description: "Unable to check domain availability. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const loadMoreResults = useCallback(async () => {
    if (loadingMore || !searchTerm.trim() || !hasMoreResults) return;

    setLoadingMore(true);

    try {
      const response = await fetch('/api/check-domain', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          domain: searchTerm.toLowerCase().replace(/\s+/g, ''),
          providers: [selectedProvider],
          extensions: ALL_EXTENSIONS.slice(0, 30),
          skip: domainResults.length,
          limit: 10,
          includePricing: true, // Request additional pricing information
          fetchLiveData: true // Specifically request live data from providers
        }),
      });

      // Get response text first, regardless of status
      const responseText = await response.text();
      
      // Check if response is HTML (error page)
      if (responseText.includes('<!DOCTYPE') || responseText.includes('<html')) {
        console.error('Received HTML instead of JSON:', responseText.substring(0, 200));
        throw new Error('Server error occurred. Please try again later.');
      }

      // Try to parse as JSON
      let data: any = {};
      try {
        if (responseText) {
          data = JSON.parse(responseText);
        }
      } catch (parseError) {
        console.error('Failed to parse response:', parseError);
        console.error('Response text:', responseText.substring(0, 200));
        throw new Error('Invalid response from server. Please try again.');
      }

      // Check if the parsed response indicates an error
      if (!response.ok) {
        console.error('Load more API error:', data);
        throw new Error(data.error || data.message || 'Failed to load more results');
      }

      if (data.results && data.results.length > 0) {
        // Format the pricing data to ensure consistent decimal places
        const formattedResults = data.results.map((result: DomainResult) => ({
          ...result,
          price: result.price ? parseFloat(result.price.toString()) : undefined,
          registrationPrice: result.registrationPrice ? parseFloat(result.registrationPrice.toString()) : undefined,
          renewalPrice: result.renewalPrice ? parseFloat(result.renewalPrice.toString()) : undefined,
          transferPrice: result.transferPrice ? parseFloat(result.transferPrice.toString()) : undefined
        }));

        setDomainResults(prev => [...prev, ...formattedResults]);

        // If we received fewer results than requested, there are no more to load
        if (data.results.length < 10) {
          setHasMoreResults(false);
        }
      } else {
        setHasMoreResults(false);
      }
    } catch (error) {
      console.error('Load more error:', error);
      toast({
        title: "Failed to load more results",
        description: "Unable to fetch additional domains. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoadingMore(false);
    }
  }, [domainResults.length, hasMoreResults, loadingMore, searchTerm, selectedProvider, toast]);

  // Removed infinite scroll observer - now using Load More button

  const handleDomainRequest = async (domain: string, price: number) => {
    // Check if currency is USD
    if (currency !== 'USD') {
      toast({
        title: "USD Currency Required",
        description: "Checkout is only available in USD. Please switch currency to USD to proceed with domain checkout.",
        variant: "destructive",
      });
      return;
    }

    // Show checkout form (no authentication required to view the form)
    setSelectedDomain(domain);
    setSelectedDomainPrice(price);
    setShowCheckoutForm(true);
    setDomainResults([]); // Hide results
  };

  const submitDomainRequest = async () => {
    if (!selectedDomain) return;

    // Check authentication before submitting
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to complete your domain checkout.",
        variant: "destructive",
      });
      router.push('/auth/login?from=' + encodeURIComponent('/domain-checker'));
      return;
    }

    // Validate required fields and collect errors
    const errors: typeof formErrors = {};

    if (accountType === 'individual') {
      if (!firstName.trim()) {
        errors.firstName = 'First name is required';
      }
      if (!lastName.trim()) {
        errors.lastName = 'Last name is required';
      }
    } else {
      if (!businessName.trim()) {
        errors.businessName = 'Business name is required';
      }
    }

    if (!address.trim()) {
      errors.address = 'Street address is required';
    }
    if (!city.trim()) {
      errors.city = 'City is required';
    }
    if (!state.trim()) {
      errors.state = 'State/Province is required';
    }
    if (!zipCode.trim()) {
      errors.zipCode = 'Zip/Postal code is required';
    }
    if (!country.trim()) {
      errors.country = 'Country is required';
    }
    if (!phone.trim()) {
      errors.phone = 'Phone number is required';
    }

    // If there are errors, set them and return
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    // Clear any previous errors
    setFormErrors({});
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const response = await fetch('/api/domain-checkout-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          domain: selectedDomain,
          provider: selectedProvider,
          userEmail: user?.email,
          registrationPeriod,
          sslOption,
          accountType,
          firstName,
          lastName,
          businessName,
          address,
          city,
          state,
          zipCode,
          country,
          phone,
          price: selectedDomainPrice * registrationPeriod + 1
        }),
      });

      // First get the response text
      const responseText = await response.text();

      // Try to parse as JSON
      let data: any = {};
      try {
        if (responseText) {
          data = JSON.parse(responseText);
        }
      } catch (parseError) {
        console.error('Failed to parse response:', parseError);
        // If response is HTML (server error), show a generic error
        if (responseText.includes('<!DOCTYPE') || responseText.includes('<html')) {
          if (!response.ok) {
            throw new Error('Server error occurred. Please try again later or contact support.');
          }
        }
      }

      if (!response.ok) {
        // Special handling for already existing domain request
        if (response.status === 409 || data.error?.includes('already exists')) {
          setErrorMessage('You already have a pending request for this domain. Please check your email for updates or contact support.');
          return;
        }

        throw new Error(data.error || data.message || 'Unable to process your request. Please try again later.');
      }

      // Create service in user dashboard
      try {
        // Extract first 8 digits from request ID (numbers only)
        const numericId = data.requestId.replace(/\D/g, '').substring(0, 8);
        const serviceName = `DOM${numericId}`;

        const serviceResponse = await fetch('/api/services/checkout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: serviceName,
            serviceTypeId: 'custom', // Use custom service type for domains
            plan: selectedDomain, // Use full domain name as plan/type
            typeDisplay: selectedDomain, // Display the actual domain name instead of "Custom"
            status: 'pending',
            price: selectedDomainPrice * registrationPeriod + 1, // Include ICANN fee
            billingCycle: 'yearly',
            icon: 'Globe', // Use Globe icon for domain services
            expiresAt: new Date(Date.now() + registrationPeriod * 365 * 24 * 60 * 60 * 1000).toISOString(),
            resource: {
              domain: selectedDomain,
              provider: selectedProvider,
              registrationPeriod,
              sslOption,
              accountType,
              firstName,
              lastName,
              businessName,
              address,
              city,
              state,
              zipCode,
              country,
              phone,
              requestId: data.requestId,
              price: selectedDomainPrice * registrationPeriod + 1, // Store price in resource
              totalPrice: selectedDomainPrice * registrationPeriod + 1
            }
          }),
        });

        if (!serviceResponse.ok) {
          const errorData = await serviceResponse.text();
          console.error('Failed to create service in dashboard:', errorData);
        } else {
          console.log('Service created successfully in dashboard');
        }
      } catch (serviceError) {
        console.error('Error creating service:', serviceError);
        // Don't fail the whole checkout if service creation fails
      }

      // Show success message in dialog
      setRequestId(data.requestId);
      setIsSuccess(true);

      // Show success toast
      toast({
        title: "Domain Checkout Successful!",
        description: `${selectedDomain} has been added to your services.`,
      });

      // Redirect to dashboard services after a short delay
      setTimeout(() => {
        // Use window.location for a full page reload to ensure fresh data
        window.location.href = '/dashboard?tab=services';
      }, 2000);

    } catch (error) {
      console.error('Domain request error:', error);

      // Show a more detailed error message
      const errorMessage = error instanceof Error ? error.message : "Unable to submit domain request. Please try again.";

      toast({
        title: "Request Failed",
        description: errorMessage,
        variant: "destructive",
        duration: 5000,
      });

      // Close dialog on error
      setShowRequestDialog(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset states when closing dialog
  const handleDialogChange = (open: boolean) => {
    if (!open) {
      setShowRequestDialog(false);
      setIsSuccess(false);
      setRequestId('');
      setErrorMessage('');
    }
  };

  // Automatic search disabled - users must click Search button

  return (
    <div>
      {/* Hero section */}
      <div
        className="bg-gradient-to-b from-[rgba(var(--primary-dark),0.05)] to-transparent py-8 md:py-12"
      >
        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto"
          >
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              Find your perfect domain name
            </h1>
          </motion.div>
        </div>
      </div>

      {/* Main content section */}
      <div className="container mx-auto pb-20 px-4 -mt-6">
        <Card className="max-w-6xl mx-auto bg-white dark:bg-[#121830]/95 backdrop-blur-sm shadow-xl border border-gray-200 dark:border-blue-500/20 dark:shadow-[0_0_40px_rgba(66,153,225,0.15)]">
          <CardContent className="space-y-6 p-4 md:p-6">
            {/* Search Section - Hide when checkout form is shown */}
            {!showCheckoutForm && (
              <div>
                {/* Search bar with button inside and provider dropdown after */}
                <div className="flex gap-3 items-stretch">
                  {/* Search input with button inside */}
                  <div className="flex-1">
                    <div className="relative">
                      <Input
                        type="text"
                        placeholder="Enter domain name (e.g., myawesome)"
                        value={searchTerm}
                        onChange={(e) => {
                          const value = e.target.value;
                          setSearchTerm(value);

                          // Validate domain name
                          if (value.length === 0) {
                            setDomainValidationError('');
                            setDomainLengthWarning(false);
                          } else if (value.trim().length < 3) {
                            setDomainValidationError('Domain name must be at least 3 characters');
                            setDomainLengthWarning(false);
                          } else if (value.length >= 63) {
                            setDomainLengthWarning(true);
                            setDomainValidationError('Maximum domain name length reached');
                          } else if (!/^[a-zA-Z0-9-.\s]+$/.test(value)) {
                            setDomainValidationError('Only letters, numbers, hyphens, dots, and spaces are allowed');
                            setDomainLengthWarning(false);
                          } else if (value.trim().startsWith('-') || value.trim().endsWith('-')) {
                            setDomainValidationError('Domain cannot start or end with a hyphen');
                            setDomainLengthWarning(false);
                          } else {
                            setDomainValidationError('');
                            setDomainLengthWarning(false);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !isSearching && searchTerm.trim().length >= 3 && !domainValidationError) {
                            handleSearch();
                          }
                        }}
                        maxLength={63}
                        className={`pr-28 md:pr-32 h-10 md:h-12 text-base md:text-lg bg-transparent border-0 border-b-2 ${domainValidationError ? 'border-b-red-500' : 'border-b-muted/50 focus:border-b-blue-500'} rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 transition-all outline-none dark:text-blue-100 w-full`}
                      />
                      <Button
                        onClick={handleSearch}
                        disabled={isSearching || searchTerm.trim().length < 3 || !!domainValidationError}
                        className="absolute right-0 top-0 h-10 md:h-12 px-6 md:px-8 bg-transparent text-blue-400 hover:text-blue-300 transition-colors font-medium text-base disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSearching ? (
                          <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            <span className="hidden sm:inline">Searching...</span>
                          </>
                        ) : (
                          <>
                            <Search className="h-5 w-5 sm:mr-2" />
                            <span className="hidden sm:inline">Search</span>
                          </>
                        )}
                      </Button>
                    </div>
                    {domainValidationError && (
                      <p className="text-sm text-red-500 dark:text-red-400 mt-1">
                        {domainValidationError}
                      </p>
                    )}
                    {domainLengthWarning && !domainValidationError && (
                      <p className="text-sm text-orange-500 dark:text-orange-400 mt-1">
                        Maximum domain name length is 63 characters
                      </p>
                    )}
                  </div>

                  {/* Provider dropdown */}
                  <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                    <SelectTrigger className="w-40 md:w-44 h-10 md:h-12 bg-white/50 dark:bg-gray-800/50 border border-gray-300 dark:border-blue-500/30 rounded-lg hover:border-blue-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all dark:text-blue-100 font-medium">
                      <SelectValue placeholder="Select provider" />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-gray-800 backdrop-blur-sm border border-gray-200 dark:border-blue-500/30 rounded-lg shadow-lg">
                      {DOMAIN_PROVIDERS.map((provider) => (
                        <SelectItem
                          key={provider.id}
                          value={provider.id}
                          className="focus:bg-blue-500/10 hover:bg-blue-500/10 focus:text-blue-600 dark:focus:text-blue-400 cursor-pointer transition-colors rounded-md"
                        >
                          {provider.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* Checkout Form */}
            {showCheckoutForm && (
              <div className="mt-8">
                <div className="bg-white dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-blue-500/30 p-6">
                  {/* Header with domain and price */}
                  <div className="mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold text-foreground">Domain Checkout</h3>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setShowCheckoutForm(false);
                          handleSearch(); // Reload results
                        }}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        ← Back to Results
                      </Button>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-2">
                        <span className="text-base sm:text-lg font-semibold text-foreground break-words overflow-wrap-anywhere">{selectedDomain}</span>
                        <span className="text-base sm:text-lg font-bold text-primary whitespace-nowrap">{formatPrice(selectedDomainPrice)}/year</span>
                      </div>
                      <div className="mt-3 flex flex-col md:flex-row md:items-start gap-4 md:gap-6">
                        <div className="flex-shrink-0 w-full md:w-auto">
                          <label className="text-sm font-medium text-foreground mb-2 block">Registration Period</label>
                          <Select value={registrationPeriod.toString()} onValueChange={(val) => setRegistrationPeriod(parseInt(val))}>
                            <SelectTrigger className="w-40 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:border-blue-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg">
                              {[1, 2, 3].map((year) => (
                                <SelectItem
                                  key={year}
                                  value={year.toString()}
                                  className="cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/20 focus:bg-blue-50 dark:focus:bg-blue-900/20 transition-colors"
                                >
                                  {year} {year === 1 ? 'Year' : 'Years'}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="flex-1 w-full">
                          <label className="text-sm font-medium text-foreground mb-2 block">SSL Certificate</label>
                          <Select value={sslOption} onValueChange={setSslOption}>
                            <SelectTrigger className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:border-blue-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-sm">
                              <SelectValue>
                                {sslOption === 'none' && 'No SSL Certificate'}
                                {sslOption === 'letsencrypt' && "Let's Encrypt (3m)"}
                                {sslOption === 'zerossl' && 'ZeroSSL (3m)'}
                                {sslOption === 'google-10' && 'Google Trust (10y)'}
                                {sslOption === 'google-15' && 'Google Trust (15y)'}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg">
                              <SelectItem
                                value="none"
                                className="cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/20 focus:bg-blue-50 dark:focus:bg-blue-900/20 transition-colors"
                              >
                                No SSL Certificate
                              </SelectItem>
                              <SelectItem
                                value="letsencrypt"
                                className="cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/20 focus:bg-blue-50 dark:focus:bg-blue-900/20 transition-colors"
                              >
                                <div className="flex items-center justify-between w-full gap-4">
                                  <span>Let's Encrypt (3 months)</span>
                                  <span className="text-green-600 dark:text-green-400 font-semibold text-xs">FREE</span>
                                </div>
                              </SelectItem>
                              <SelectItem
                                value="zerossl"
                                className="cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/20 focus:bg-blue-50 dark:focus:bg-blue-900/20 transition-colors"
                              >
                                <div className="flex items-center justify-between w-full gap-4">
                                  <span>ZeroSSL (3 months)</span>
                                  <span className="text-green-600 dark:text-green-400 font-semibold text-xs">FREE</span>
                                </div>
                              </SelectItem>
                              <SelectItem
                                value="google-10"
                                className="cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/20 focus:bg-blue-50 dark:focus:bg-blue-900/20 transition-colors"
                              >
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between w-full gap-1">
                                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                                    <span className="text-sm">Google Trust Service (10 years)</span>
                                    <span className="text-xs text-orange-600 dark:text-orange-400">(Requires Nodesail server)</span>
                                  </div>
                                  <span className="text-green-600 dark:text-green-400 font-semibold text-xs">FREE</span>
                                </div>
                              </SelectItem>
                              <SelectItem
                                value="google-15"
                                className="cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/20 focus:bg-blue-50 dark:focus:bg-blue-900/20 transition-colors"
                              >
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between w-full gap-1">
                                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                                    <span className="text-sm">Google Trust Service (15 years)</span>
                                    <span className="text-xs text-orange-600 dark:text-orange-400">(Requires Nodesail server)</span>
                                  </div>
                                  <span className="text-green-600 dark:text-green-400 font-semibold text-xs">FREE</span>
                                </div>
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Billing Information Form */}
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold text-foreground mb-4">Billing Information</h4>

                    {/* Account Type */}
                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">Account Type</label>
                      <div className="flex gap-4">
                        <label className="flex items-center cursor-pointer">
                          <input
                            type="radio"
                            value="individual"
                            checked={accountType === 'individual'}
                            onChange={(e) => setAccountType(e.target.value as 'individual')}
                            className="mr-2"
                          />
                          <span className="text-sm">Individual</span>
                        </label>
                        <label className="flex items-center cursor-pointer">
                          <input
                            type="radio"
                            value="business"
                            checked={accountType === 'business'}
                            onChange={(e) => setAccountType(e.target.value as 'business')}
                            className="mr-2"
                          />
                          <span className="text-sm">Business</span>
                        </label>
                      </div>
                    </div>

                    {/* Name Fields */}
                    {accountType === 'individual' ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">First Name *</label>
                          <Input
                            value={firstName}
                            onChange={(e) => {
                              setFirstName(e.target.value);
                              if (formErrors.firstName) {
                                setFormErrors(prev => ({ ...prev, firstName: undefined }));
                              }
                            }}
                            placeholder="John"
                            required
                            className={formErrors.firstName ? 'border-red-500 focus-visible:ring-red-500' : ''}
                          />
                          {formErrors.firstName && (
                            <p className="text-sm text-red-500 mt-1">{formErrors.firstName}</p>
                          )}
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">Last Name *</label>
                          <Input
                            value={lastName}
                            onChange={(e) => {
                              setLastName(e.target.value);
                              if (formErrors.lastName) {
                                setFormErrors(prev => ({ ...prev, lastName: undefined }));
                              }
                            }}
                            placeholder="Doe"
                            required
                            className={formErrors.lastName ? 'border-red-500 focus-visible:ring-red-500' : ''}
                          />
                          {formErrors.lastName && (
                            <p className="text-sm text-red-500 mt-1">{formErrors.lastName}</p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">Business Name *</label>
                        <Input
                          value={businessName}
                          onChange={(e) => {
                            setBusinessName(e.target.value);
                            if (formErrors.businessName) {
                              setFormErrors(prev => ({ ...prev, businessName: undefined }));
                            }
                          }}
                          placeholder="Company Inc."
                          required
                          className={formErrors.businessName ? 'border-red-500 focus-visible:ring-red-500' : ''}
                        />
                        {formErrors.businessName && (
                          <p className="text-sm text-red-500 mt-1">{formErrors.businessName}</p>
                        )}
                      </div>
                    )}

                    {/* Address */}
                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">Street Address *</label>
                      <Input
                        value={address}
                        onChange={(e) => {
                          setAddress(e.target.value);
                          if (formErrors.address) {
                            setFormErrors(prev => ({ ...prev, address: undefined }));
                          }
                        }}
                        placeholder="123 Main Street"
                        required
                        className={formErrors.address ? 'border-red-500 focus-visible:ring-red-500' : ''}
                      />
                      {formErrors.address && (
                        <p className="text-sm text-red-500 mt-1">{formErrors.address}</p>
                      )}
                    </div>

                    {/* City, State, Zip */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">City *</label>
                        <Input
                          value={city}
                          onChange={(e) => {
                            setCity(e.target.value);
                            if (formErrors.city) {
                              setFormErrors(prev => ({ ...prev, city: undefined }));
                            }
                          }}
                          placeholder="New York"
                          required
                          className={formErrors.city ? 'border-red-500 focus-visible:ring-red-500' : ''}
                        />
                        {formErrors.city && (
                          <p className="text-sm text-red-500 mt-1">{formErrors.city}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">State/Province *</label>
                        <Input
                          value={state}
                          onChange={(e) => {
                            setState(e.target.value);
                            if (formErrors.state) {
                              setFormErrors(prev => ({ ...prev, state: undefined }));
                            }
                          }}
                          placeholder="NY"
                          required
                          className={formErrors.state ? 'border-red-500 focus-visible:ring-red-500' : ''}
                        />
                        {formErrors.state && (
                          <p className="text-sm text-red-500 mt-1">{formErrors.state}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">Zip/Postal Code *</label>
                        <Input
                          value={zipCode}
                          onChange={(e) => {
                            setZipCode(e.target.value);
                            if (formErrors.zipCode) {
                              setFormErrors(prev => ({ ...prev, zipCode: undefined }));
                            }
                          }}
                          placeholder="10001"
                          required
                          className={formErrors.zipCode ? 'border-red-500 focus-visible:ring-red-500' : ''}
                        />
                        {formErrors.zipCode && (
                          <p className="text-sm text-red-500 mt-1">{formErrors.zipCode}</p>
                        )}
                      </div>
                    </div>

                    {/* Country */}
                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">Country *</label>
                      <Input
                        value={country}
                        onChange={(e) => {
                          setCountry(e.target.value);
                          if (formErrors.country) {
                            setFormErrors(prev => ({ ...prev, country: undefined }));
                          }
                        }}
                        placeholder="United States"
                        required
                        className={formErrors.country ? 'border-red-500 focus-visible:ring-red-500' : ''}
                      />
                      {formErrors.country && (
                        <p className="text-sm text-red-500 mt-1">{formErrors.country}</p>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">Phone Number *</label>
                      <Input
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (formErrors.phone) {
                            setFormErrors(prev => ({ ...prev, phone: undefined }));
                          }
                        }}
                        placeholder="+1 (555) 123-4567"
                        required
                        className={formErrors.phone ? 'border-red-500 focus-visible:ring-red-500' : ''}
                      />
                      {formErrors.phone && (
                        <p className="text-sm text-red-500 mt-1">{formErrors.phone}</p>
                      )}
                    </div>
                  </div>

                  {/* Price Summary */}
                  <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Domain ({registrationPeriod} {registrationPeriod === 1 ? 'year' : 'years'})</span>
                        <span className="font-medium">{formatPrice(selectedDomainPrice * registrationPeriod)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">ICANN Fee</span>
                        <span className="font-medium">{formatPrice(1)}</span>
                      </div>
                      <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200 dark:border-gray-700">
                        <span>Total</span>
                        <span className="text-primary">{formatPrice(selectedDomainPrice * registrationPeriod + 1)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Checkout Button */}
                  <Button
                    onClick={submitDomainRequest}
                    disabled={isSubmitting}
                    className="w-full mt-6 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 text-lg"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="mr-2 h-5 w-5" />
                        Checkout
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* Skeleton Loading */}
            {isSearching && (
              <div className="mt-8">
                <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
                  <table className="w-full min-w-[800px]">
                    <thead className="bg-muted/30 dark:bg-muted/10">
                      <tr>
                        <th className="text-left py-3 px-4 font-medium text-sm text-primary/80 dark:text-blue-300/80">Domain</th>
                        <th className="text-left py-3 px-4 font-medium text-sm text-primary/80 dark:text-blue-300/80">Status</th>
                        <th className="text-left py-3 px-4 font-medium text-sm text-primary/80 dark:text-blue-300/80">Provider</th>
                        <th className="text-right py-3 px-4 font-medium text-sm text-primary/80 dark:text-blue-300/80">Registration</th>
                        <th className="text-right py-3 px-4 font-medium text-sm text-primary/80 dark:text-blue-300/80">Renewal</th>
                        <th className="text-right py-3 px-4 font-medium text-sm text-primary/80 dark:text-blue-300/80">Transfer</th>
                        <th className="text-right py-3 px-4 font-medium text-sm text-primary/80 dark:text-blue-300/80">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...Array(6)].map((_, index) => (
                        <tr key={`skeleton-${index}`}>
                          <td className="py-3 px-4">
                            <div className="relative h-5 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded w-40 overflow-hidden">
                              <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/60 dark:via-white/10 to-transparent"></div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="relative h-5 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded w-20 overflow-hidden">
                              <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/60 dark:via-white/10 to-transparent"></div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="relative h-5 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded w-24 overflow-hidden">
                              <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/60 dark:via-white/10 to-transparent"></div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="relative h-5 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded w-24 ml-auto overflow-hidden">
                              <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/60 dark:via-white/10 to-transparent"></div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="relative h-5 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded w-24 ml-auto overflow-hidden">
                              <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/60 dark:via-white/10 to-transparent"></div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="relative h-5 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded w-28 ml-auto overflow-hidden">
                              <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/60 dark:via-white/10 to-transparent"></div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="relative h-8 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded w-24 ml-auto overflow-hidden">
                              <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/60 dark:via-white/10 to-transparent"></div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Results Section */}
            {!isSearching && domainResults.length > 0 && (
              <div className="mt-8">
                {currency !== 'USD' && (
                  <p className="text-sm text-orange-600 dark:text-orange-400 text-center mb-4">
                    <AlertCircle className="inline-block h-4 w-4 mr-1 mb-0.5" />
                    Checkout is only available in USD. Please switch currency to USD to proceed with domain checkout.
                  </p>
                )}
                <div ref={resultsContainerRef} className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
                  <table className="w-full border-collapse min-w-[800px]">
                    <thead className="bg-muted/30 dark:bg-muted/10 border-b-2 border-gray-200 dark:border-gray-700">
                      <tr>
                        <th className="text-left py-4 px-4 font-semibold text-sm text-primary/90 dark:text-blue-300/90 border-b border-gray-200 dark:border-gray-700">Domain</th>
                        <th className="text-center py-4 px-4 font-semibold text-sm text-primary/90 dark:text-blue-300/90 border-b border-gray-200 dark:border-gray-700">Status</th>
                        <th className="text-center py-4 px-4 font-semibold text-sm text-primary/90 dark:text-blue-300/90 border-b border-gray-200 dark:border-gray-700">Provider</th>
                        <th className="text-center py-4 px-4 font-semibold text-sm text-primary/90 dark:text-blue-300/90 border-b border-gray-200 dark:border-gray-700">Registration</th>
                        <th className="text-center py-4 px-4 font-semibold text-sm text-primary/90 dark:text-blue-300/90 border-b border-gray-200 dark:border-gray-700">Renewal</th>
                        <th className="text-center py-4 px-4 font-semibold text-sm text-primary/90 dark:text-blue-300/90 border-b border-gray-200 dark:border-gray-700">Transfer</th>
                        <th className="text-center py-4 px-4 font-semibold text-sm text-primary/90 dark:text-blue-300/90 border-b border-gray-200 dark:border-gray-700">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {domainResults.map((result, index) => (
                        <tr
                          key={`domain-result-${index}-${result.domain}`}
                          className={`transition-colors border-b border-gray-100 dark:border-gray-800 ${result.available ? 'hover:bg-blue-50/50 dark:hover:bg-blue-900/10' : 'hover:bg-red-50/50 dark:hover:bg-red-900/10'}`}
                        >
                          <td className="py-4 px-4 align-middle">
                            <div className="flex items-center gap-2">
                              <span className={`text-base font-semibold ${result.available ? 'text-foreground' : 'text-muted-foreground'}`}>
                                {result.domain}
                              </span>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-center align-middle">
                            {result.available ? (
                              <Badge className="font-normal border-0 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-3 py-1">
                                Available
                              </Badge>
                            ) : (
                              <Badge className="font-normal border-0 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-3 py-1">
                                Taken
                              </Badge>
                            )}
                          </td>
                          <td className="py-4 px-4 text-center align-middle">
                            {result.available ? (
                              <span className="text-sm text-foreground/80 font-medium">
                                {result.provider ? getProviderName(result.provider) : getProviderName(selectedProvider)}
                              </span>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-center align-middle">
                            {result.available ? (
                              <div className="text-base font-bold text-primary">
                                {formatPrice(result.registrationPrice, result.price)}/year
                              </div>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-center align-middle">
                            {result.available ? (
                              <div className="text-base font-bold text-primary">
                                {formatPrice(result.renewalPrice, result.price)}/year
                              </div>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-center align-middle">
                            {result.available ? (
                              <div className="text-base font-bold text-primary">
                                {formatPrice(result.transferPrice, result.price ? result.price * 0.8 : undefined)}/transfer
                              </div>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-center align-middle">
                            {result.available && (
                              <Button
                                onClick={() => handleDomainRequest(result.domain, result.registrationPrice || result.price)}
                                size="sm"
                                disabled={currency !== 'USD'}
                                className="whitespace-nowrap bg-blue-500 hover:bg-blue-600 text-white font-medium px-4 py-2 rounded-md transition-all duration-200 hover:shadow-lg hover:scale-105 inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none"
                              >
                                <CheckCircle className="h-4 w-4" />
                                Select
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Load More Button - No border or background */}
                  {hasMoreResults && (
                    <div className="flex justify-center py-6">
                      <Button
                        onClick={loadMoreResults}
                        disabled={loadingMore}
                        variant="ghost"
                        size="lg"
                        className="text-primary hover:bg-primary/5 hover:text-primary/80 focus:bg-primary/5 transition-colors"
                      >
                        {loadingMore ? (
                          <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            Loading more domains...
                          </>
                        ) : (
                          <>
                            <ChevronDown className="mr-2 h-5 w-5" />
                            Load More
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* No results state - only show after a search has been performed and not in checkout */}
            {!isSearching && !showCheckoutForm && hasSearched && domainResults.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-4 ring-1 ring-primary/20 dark:bg-red-900/20 dark:ring-red-500/20">
                  <AlertCircle className="h-7 w-7 text-primary/80 dark:text-red-400" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-foreground dark:text-blue-100">No domains found</h3>
                <p className="text-muted-foreground dark:text-blue-200/60 max-w-md">
                  Try searching with a different term or select another provider
                </p>
              </div>
            )}

            {/* Initial state before search */}
            {!hasSearched && !showCheckoutForm && domainResults.length === 0 && !isSearching && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-14 h-14 rounded-full bg-primary/15 flex items-center justify-center mb-4 ring-1 ring-blue-500/30 dark:bg-blue-900/20 dark:ring-blue-500/20">
                  <Globe className="h-7 w-7 text-primary dark:text-blue-400" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-foreground dark:text-blue-100">Enter a domain to search</h3>
                <p className="text-muted-foreground dark:text-blue-200/60 max-w-md">
                  Search for your perfect domain name across popular extensions
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Domain Request Dialog */}
      <Dialog open={showRequestDialog} onOpenChange={handleDialogChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Request Domain Checkout</DialogTitle>
            <DialogDescription>
              {isSuccess ? (
                <div className="space-y-3">
                  <div className="text-green-600 dark:text-green-400 font-semibold">
                    ✓ Order Submitted Successfully!
                  </div>
                  <div className="text-sm text-foreground">
                    <p className="mb-2"><strong>Request ID:</strong> {requestId}</p>
                    <p className="mb-2">Thank you for your domain order! We've sent confirmation emails to both you and our team.</p>
                    <p className="mb-2"><strong>Next Steps:</strong></p>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      <li>Our Nodesail team will review your order</li>
                      <li>You'll receive payment instructions via email</li>
                      <li>Please allow 1-2 business days for processing</li>
                    </ul>
                    <p className="mt-3 text-xs text-muted-foreground">The domain has been added to your dashboard services.</p>
                  </div>
                </div>
              ) : (
                <>
                  Submit a request for <span className="font-semibold">{selectedDomain}</span> through {getProviderName(selectedProvider)}
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {!isSuccess && (
            <>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <label htmlFor="description" className="text-sm font-medium">
                    Additional Notes (optional)
                  </label>
                  <Textarea
                    id="description"
                    placeholder="Any specific requirements or questions..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="resize-none"
                  />
                </div>

                {errorMessage && (
                  <div className="text-sm text-red-500">{errorMessage}</div>
                )}
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowRequestDialog(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  onClick={submitDomainRequest}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit Request'
                  )}
                </Button>
              </DialogFooter>
            </>
          )}

          {isSuccess && (
            <DialogFooter>
              <Button
                type="button"
                onClick={() => {
                  setShowRequestDialog(false);
                  setIsSuccess(false);
                }}
              >
                Close
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}