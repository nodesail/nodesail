'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Define currency types
export type Currency = 'USD' | 'BDT' | 'GBP' | 'EUR';

// Currency symbols
export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: '$',
  BDT: '৳',
  GBP: '£',
  EUR: '€'
};

// Currency context type
type CurrencyContextType = {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  formatPrice: (amount: number) => string;
  convertPrice: (amount: number) => number;
  isLoading: boolean;
  lastUpdated: Date | null;
  refreshRates: () => Promise<void>;
  hasError: boolean;
};

// Create context
const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

// Props for provider
type CurrencyProviderProps = {
  children: ReactNode;
};

// Provider component
export function CurrencyProvider({ children }: CurrencyProviderProps) {
  const [currency, setCurrency] = useState<Currency>('USD');
  const [exchangeRates, setExchangeRates] = useState<Record<Currency, number>>({
    USD: 1,
    BDT: 0,
    GBP: 0,
    EUR: 0
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [hasError, setHasError] = useState<boolean>(false);
  
  // Load saved currency preference from localStorage if available
  useEffect(() => {
    const abortController = new AbortController();
    
    const loadCurrencyPreference = async () => {
      if (abortController.signal.aborted) return; // Early exit if aborted
      
      const savedCurrency = localStorage.getItem('preferredCurrency');
      
      if (savedCurrency && ['USD', 'BDT', 'GBP', 'EUR'].includes(savedCurrency)) {
        // Use saved preference if it exists
        if (!abortController.signal.aborted) setCurrency(savedCurrency as Currency);
      } else {
        // Default to USD
        if (!abortController.signal.aborted) setCurrency('USD');
      }
      
      if (abortController.signal.aborted) return; // Check again after async operation
      
      // Load cached rates if they exist and are recent (less than 24 hours old)
      const cachedRates = localStorage.getItem('exchangeRates');
      const cachedTimestamp = localStorage.getItem('exchangeRatesTimestamp');
      
      if (cachedRates && cachedTimestamp) {
        const parsedRates = JSON.parse(cachedRates);
        const timestamp = new Date(cachedTimestamp);
        const now = new Date();
        const hoursSinceUpdate = (now.getTime() - timestamp.getTime()) / (1000 * 60 * 60);
        
        // Use cached rates if they're less than 24 hours old
        if (hoursSinceUpdate < 24) {
          // Filter to only include our supported currencies
          const filteredRates: Record<Currency, number> = {
            USD: parsedRates.USD || 1,
            BDT: parsedRates.BDT || 0,
            GBP: parsedRates.GBP || 0,
            EUR: parsedRates.EUR || 0
          };
          if (!abortController.signal.aborted) {
            setExchangeRates(filteredRates);
            setLastUpdated(timestamp);
            setIsLoading(false);
            setHasError(false);
          }
          return;
        }
      }
      
      // Fetch fresh rates if no cache or cache is outdated
      if (!abortController.signal.aborted) {
        await fetchExchangeRates(abortController.signal);
      }
    };
    
    loadCurrencyPreference();
    
    // Cleanup function
    return () => {
      abortController.abort(new Error('Component unmounted'));
    };
  }, []);
  
  // Fetch exchange rates from API
  const fetchExchangeRates = async (parentAbortSignal?: AbortSignal) => {
    setIsLoading(true);
    setHasError(false);
    
    // Create abort controller for this specific request
    const controller = new AbortController();
    let timeoutId: NodeJS.Timeout | null = null;
    
    // If parent component is unmounting, abort this request
    if (parentAbortSignal?.aborted) {
      return;
    }
    
    // Listen for parent abort signal
    const parentAbortHandler = () => {
      controller.abort();
    };
    parentAbortSignal?.addEventListener('abort', parentAbortHandler);
    
    try {
      // Set a timeout for the fetch request
      timeoutId = setTimeout(() => {
        if (controller) {
          controller.abort();
        }
      }, 10000); // 10 second timeout (increased from 5)
      
      // Using Exchange Rate API (free tier)
      const response = await fetch('https://open.er-api.com/v6/latest/USD', {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0' // Some APIs require a user agent
        }
      });
      
      // Clear timeout if request completes successfully
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      
      if (!response.ok) {
        throw new Error(`API responded with status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data && data.rates) {
        // Extract only the currencies we need
        const newRates: Record<Currency, number> = {
          USD: 1, // Base currency
          BDT: data.rates.BDT || 0,
          GBP: data.rates.GBP || 0,
          EUR: data.rates.EUR || 0
        };
        
        setExchangeRates(newRates);
        setLastUpdated(new Date());
        setHasError(false);
        
        // Cache the rates and timestamp
        localStorage.setItem('exchangeRates', JSON.stringify(newRates));
        localStorage.setItem('exchangeRatesTimestamp', new Date().toISOString());
      } else {
        throw new Error('Invalid response format from exchange rate API');
      }
    } catch (error) {
      // Clear timeout if it exists
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      
      // Don't log AbortError as it's expected behavior
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('Exchange rate fetch was aborted');
        return; // Exit early for aborted requests
      }
      
      console.error('Failed to fetch exchange rates:', error);
      
      // Try alternative exchange rate API if first one fails (and wasn't aborted)
      try {
        const fallbackController = new AbortController();
        let fallbackTimeoutId: NodeJS.Timeout | null = null;
        
        // Create timeout with proper cleanup
        fallbackTimeoutId = setTimeout(() => {
          if (fallbackController) {
            fallbackController.abort();
          }
        }, 8000); // 8 second timeout for fallback
        
        const fallbackResponse = await fetch('https://api.exchangerate.host/latest?base=USD', {
          signal: fallbackController.signal
        });
        
        // Clear timeout on successful response
        if (fallbackTimeoutId) {
          clearTimeout(fallbackTimeoutId);
          fallbackTimeoutId = null;
        }
        
        if (!fallbackResponse.ok) {
          throw new Error(`Fallback API responded with status: ${fallbackResponse.status}`);
        }
        
        const fallbackData = await fallbackResponse.json();
        
        if (fallbackData && fallbackData.rates) {
          // Extract only the currencies we need
          const newRates: Record<Currency, number> = {
            USD: 1, // Base currency
            BDT: fallbackData.rates.BDT || 0,
            GBP: fallbackData.rates.GBP || 0,
            EUR: fallbackData.rates.EUR || 0
          };
          
          setExchangeRates(newRates);
          setLastUpdated(new Date());
          setHasError(false);
          
          // Cache the rates and timestamp
          localStorage.setItem('exchangeRates', JSON.stringify(newRates));
          localStorage.setItem('exchangeRatesTimestamp', new Date().toISOString());
          
          console.log('Successfully fetched rates from fallback API');
          return;
        } else {
          throw new Error('Fallback API returned invalid response format');
        }
      } catch (fallbackError) {
        // Clean up fallback timeout if it exists
        // Note: fallbackTimeoutId is scoped to the try block, so we handle cleanup there
        
        // Don't log AbortError for fallback as it's expected behavior
        if (fallbackError instanceof Error && fallbackError.name === 'AbortError') {
          console.log('Fallback exchange rate fetch was aborted (likely due to timeout)');
        } else {
          console.error('Fallback exchange rate API failed:', fallbackError);
        }
        // Continue to cached rates fallback instead of throwing
      }
      
      // If both APIs fail, check if we have cached rates
      const cachedRates = localStorage.getItem('exchangeRates');
      const cachedTimestamp = localStorage.getItem('exchangeRatesTimestamp');
      
      if (cachedRates && cachedTimestamp) {
        const parsedRates = JSON.parse(cachedRates);
        console.log('Using cached exchange rates as fallback');
        
        // Filter to only include our supported currencies
        const filteredRates: Record<Currency, number> = {
          USD: parsedRates.USD || 1,
          BDT: parsedRates.BDT || 0,
          GBP: parsedRates.GBP || 0,
          EUR: parsedRates.EUR || 0
        };
        
        setExchangeRates(filteredRates);
        // Don't update lastUpdated here as we're using cached data
        setHasError(false);
      } else {
        // If no cached rates, set error state
        console.log('No exchange rates available');
        setExchangeRates({
          USD: 1,
          BDT: 0,
          GBP: 0,
          EUR: 0
        });
        setHasError(true);
      }
    } finally {
      // Clean up timeout and event listener
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      parentAbortSignal?.removeEventListener('abort', parentAbortHandler);
      setIsLoading(false);
    }
  };
  
  // Public function to manually refresh rates
  const refreshRates = async () => {
    await fetchExchangeRates();
  };
  
  // Save currency preference when it changes
  useEffect(() => {
    localStorage.setItem('preferredCurrency', currency);
  }, [currency]);
  
  // Convert price from USD to selected currency
  const convertPrice = (amount: number): number => {
    // If there's an error or the exchange rate is 0, return the original amount in USD
    if (hasError || !exchangeRates[currency] || exchangeRates[currency] === 0) {
      return currency === 'USD' ? amount : 0;
    }
    return amount * exchangeRates[currency];
  };
  
  // Format price with currency symbol and proper decimals
  const formatPrice = (amount: number): string => {
    // Ensure amount is properly rounded to avoid floating point errors
    const fixedAmount = parseFloat(amount.toFixed(4));
    
    // If there's an error and currency is not USD, show error message
    if (hasError && currency !== 'USD') {
      return 'Exchange rate unavailable';
    }
    
    const convertedAmount = convertPrice(fixedAmount);
    const symbol = CURRENCY_SYMBOLS[currency];
    
    // If conversion resulted in 0 due to missing exchange rate
    if (convertedAmount === 0 && currency !== 'USD') {
      return 'Try again later';
    }
    
    // Format with appropriate decimal places
    // Use 0 decimals for currencies like BDT, 2 for others
    const decimals = ['BDT'].includes(currency) ? 0 : 2;
    
    return `${symbol}${convertedAmount.toFixed(decimals)}`;
  };
  
  return (
    <CurrencyContext.Provider value={{ 
      currency, 
      setCurrency, 
      formatPrice, 
      convertPrice, 
      isLoading,
      lastUpdated,
      refreshRates,
      hasError
    }}>
      {children}
    </CurrencyContext.Provider>
  );
}

// Custom hook for using currency context
export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
} 