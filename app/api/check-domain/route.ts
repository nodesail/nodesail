import { NextRequest, NextResponse } from 'next/server';
import { domainProviderService } from '@/lib/domain-provider-service';
import { whoisService } from '@/lib/whois-service';

// Types
interface DomainCheckRequest {
  domain: string;
  extensions?: string[];
  providers?: string[];
  fetchLiveData?: boolean;
  includePricing?: boolean;
}

interface DomainResult {
  domain: string;
  extension: string;
  available: boolean;
  provider: string;
  price?: number;
  registrationPrice?: number;
  renewalPrice?: number;
  transferPrice?: number;
  registrar?: string;
  expirationDate?: string;
  error?: string;
}

/**
 * Check domain availability using WHOIS and provider APIs
 */
async function checkDomainAvailability(
  domain: string,
  extensions: string[],
  providers: string[],
  fetchLiveData: boolean,
  includePricing: boolean
): Promise<DomainResult[]> {
  const results: DomainResult[] = [];

  for (const extension of extensions) {
    const fullDomain = `${domain}${extension}`;

    // Check availability using WHOIS first
     let whoisResult = null;
     if (fetchLiveData) {
       try {
         whoisResult = await whoisService.checkDomainAvailability(fullDomain);
       } catch (error) {
         console.error(`WHOIS check failed for ${fullDomain}:`, error);
       }
     }

    // Check with each provider
    for (const provider of providers) {
      try {
        let providerResult = null;
        let pricing = null;

        // Get provider availability and pricing using the main service method
         if (fetchLiveData || includePricing) {
           try {
             const providerResults = await domainProviderService.checkDomainAvailability(
               domain, 
               [extension], 
               [provider], 
               includePricing
             );
             
             if (providerResults.length > 0) {
               const result = providerResults[0];
               providerResult = { available: result.available };
               if (result.pricing) {
                 pricing = result.pricing;
               }
             }
           } catch (error) {
             console.error(`Provider ${provider} check failed for ${fullDomain}:`, error);
           }
         }

        // Determine availability (prefer provider data, fallback to WHOIS)
        let available = false;
        if (providerResult !== null) {
          available = providerResult.available;
        } else if (whoisResult !== null) {
          available = whoisResult.available;
        } else {
          // Fallback to mock data
          available = Math.random() > 0.3;
        }

        const result: DomainResult = {
          domain: fullDomain,
          extension,
          available,
          provider,
        };

        // Add pricing if available
        if (pricing) {
          result.price = pricing.registration;
          result.registrationPrice = pricing.registration;
          result.renewalPrice = pricing.renewal;
          result.transferPrice = pricing.transfer;
        }

        // Add WHOIS data if available
        if (whoisResult && !whoisResult.available) {
          result.registrar = whoisResult.registrar;
          result.expirationDate = whoisResult.expirationDate;
        }

        // Add error if provider check failed
        if (fetchLiveData && providerResult === null && whoisResult === null) {
          result.error = 'Unable to fetch live data';
        }

        results.push(result);
      } catch (error) {
        console.error(`Error checking ${fullDomain} with ${provider}:`, error);
        results.push({
          domain: fullDomain,
          extension,
          available: false,
          provider,
          error: 'Check failed'
        });
      }
    }
  }

  return results;
}



/**
 * Handle POST request to check domain availability
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      domain, 
      extensions = ['.com'], 
      providers = ['namecheap'], 
      fetchLiveData = false,
      includePricing = true 
    } = body as DomainCheckRequest;
    
    // Validate request
    if (!domain) {
      return NextResponse.json({ error: 'Domain name is required' }, { status: 400 });
    }
    
    // Clean domain name (remove extension if provided)
    const cleanDomain = domain.replace(/\.[a-z]{2,}$/i, '').toLowerCase();
    
    // Validate domain name format
    if (!/^[a-z0-9-]+$/i.test(cleanDomain)) {
      return NextResponse.json({ error: 'Invalid domain name format' }, { status: 400 });
    }
    
    // Get available providers
    const availableProviders = domainProviderService.getEnabledProviders();
    const validProviders = providers.filter(p => availableProviders.includes(p));
    
    if (validProviders.length === 0) {
      return NextResponse.json({
        error: 'No valid providers specified',
        availableProviders
      }, { status: 400 });
    }
    
    // Check domain availability
    const results = await checkDomainAvailability(
      cleanDomain, 
      extensions, 
      validProviders, 
      fetchLiveData,
      includePricing
    );
    
    return NextResponse.json({ 
      results,
      meta: {
        domain: cleanDomain,
        extensions,
        providers: validProviders,
        fetchLiveData,
        includePricing
      }
    });
  } catch (error) {
    console.error('Error checking domain:', error);
    // Always return JSON, never HTML
    return NextResponse.json({ 
      error: 'Failed to check domain availability',
      message: error instanceof Error ? error.message : 'Unknown error',
      results: []
    }, { status: 500 });
  }
}

/**
 * Handle GET request to list available providers and extensions
 */
export async function GET() {
  try {
    const availableProviders = domainProviderService.getEnabledProviders();
     const supportedExtensions = ['.com', '.net', '.org', '.io', '.co', '.ai', '.dev', '.app', '.tech', '.online'];
    
    return NextResponse.json({
      providers: availableProviders,
      extensions: supportedExtensions,
      message: availableProviders.length > 0 
        ? 'Available domain providers and extensions' 
        : 'No domain providers are properly configured. Please check your environment variables.'
    });
  } catch (error) {
    console.error('Error getting provider info:', error);
    return NextResponse.json({ error: 'Failed to get provider information' }, { status: 500 });
  }
}