import { whoisService } from './whois-service';

export interface DomainPricing {
  registration: number;
  renewal: number;
  transfer: number;
  currency: string;
}

export interface DomainAvailabilityResult {
  domain: string;
  extension: string;
  available: boolean;
  provider: string;
  pricing?: DomainPricing;
  registrar?: string;
  expirationDate?: string;
  error?: string;
}

export interface ProviderConfig {
  name: string;
  apiKey?: string;
  apiSecret?: string;
  baseUrl: string;
  enabled: boolean;
}

export class DomainProviderService {
  private static instance: DomainProviderService;
  private cache = new Map<string, { result: DomainAvailabilityResult[]; timestamp: number }>();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  private providers: Record<string, ProviderConfig> = {
    namecheap: {
      name: 'Namecheap',
      apiKey: process.env.NAMECHEAP_API_KEY,
      apiSecret: process.env.NAMECHEAP_API_SECRET,
      baseUrl: 'https://api.namecheap.com/xml.response',
      enabled: !!(process.env.NAMECHEAP_API_KEY && process.env.NAMECHEAP_API_SECRET)
    },
    godaddy: {
      name: 'GoDaddy',
      apiKey: process.env.GODADDY_API_KEY,
      apiSecret: process.env.GODADDY_API_SECRET,
      baseUrl: process.env.GODADDY_OTE === 'true' 
        ? 'https://api.ote-godaddy.com/v1' 
        : 'https://api.godaddy.com/v1',
      enabled: !!(process.env.GODADDY_API_KEY && process.env.GODADDY_API_SECRET)
    },
    hostinger: {
      name: 'Hostinger',
      apiKey: process.env.HOSTINGER_API_KEY,
      baseUrl: 'https://api.hostinger.com/v1',
      enabled: !!process.env.HOSTINGER_API_KEY
    },
    spaceship: {
      name: 'Spaceship',
      apiKey: process.env.SPACESHIP_API_KEY,
      baseUrl: 'https://api.spaceship.com/v1',
      enabled: !!process.env.SPACESHIP_API_KEY
    }
  };

  static getInstance(): DomainProviderService {
    if (!DomainProviderService.instance) {
      DomainProviderService.instance = new DomainProviderService();
    }
    return DomainProviderService.instance;
  }

  /**
   * Get list of enabled providers
   */
  getEnabledProviders(): string[] {
    return Object.keys(this.providers).filter(key => this.providers[key].enabled);
  }

  /**
   * Check if a provider is configured
   */
  isProviderEnabled(provider: string): boolean {
    return this.providers[provider]?.enabled || false;
  }

  /**
   * Check domain availability and pricing across providers
   */
  async checkDomainAvailability(
    domain: string,
    extensions: string[],
    providers: string[] = ['namecheap'],
    includePricing: boolean = true
  ): Promise<DomainAvailabilityResult[]> {
    const cacheKey = `${domain}-${extensions.join(',')}-${providers.join(',')}-${includePricing}`;
    
    // Check cache first
    const cached = this.cache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp) < this.CACHE_TTL) {
      return cached.result;
    }

    const results: DomainAvailabilityResult[] = [];

    // Check each extension with each provider
    for (const extension of extensions) {
      const fullDomain = `${domain}${extension}`;
      
      // Use WHOIS service for accurate availability check
      const whoisResult = await whoisService.checkDomainAvailability(fullDomain);
      
      for (const provider of providers) {
        if (!this.isProviderEnabled(provider)) {
          results.push({
            domain: fullDomain,
            extension,
            available: whoisResult.available,
            provider,
            error: `Provider ${provider} is not configured`
          });
          continue;
        }

        try {
          let pricing: DomainPricing | undefined;
          
          if (includePricing) {
            pricing = await this.fetchPricingFromProvider(provider, extension);
          }

          results.push({
            domain: fullDomain,
            extension,
            available: whoisResult.available,
            provider,
            pricing,
            registrar: whoisResult.registrar,
            expirationDate: whoisResult.expirationDate
          });
        } catch (error) {
          console.error(`Error checking ${fullDomain} with ${provider}:`, error);
          results.push({
            domain: fullDomain,
            extension,
            available: whoisResult.available,
            provider,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }
    }

    // Cache the results
    this.cache.set(cacheKey, { result: results, timestamp: Date.now() });
    
    return results;
  }

  /**
   * Fetch pricing from specific provider
   */
  private async fetchPricingFromProvider(provider: string, extension: string): Promise<DomainPricing> {
    switch (provider) {
      case 'namecheap':
        return await this.fetchNamecheapPricing(extension);
      case 'godaddy':
        return await this.fetchGoDaddyPricing(extension);
      case 'hostinger':
        return await this.fetchHostingerPricing(extension);
      case 'spaceship':
        return await this.fetchSpaceshipPricing(extension);
      default:
        throw new Error(`Unsupported provider: ${provider}`);
    }
  }

  /**
   * Fetch Namecheap pricing
   */
  private async fetchNamecheapPricing(extension: string): Promise<DomainPricing> {
    const config = this.providers.namecheap;
    
    if (!config.enabled) {
      throw new Error('Namecheap API not configured');
    }

    try {
      // Namecheap API call for pricing
      const params = new URLSearchParams({
        ApiUser: config.apiKey!,
        ApiKey: config.apiSecret!,
        UserName: config.apiKey!,
        Command: 'namecheap.domains.getList',
        ClientIp: process.env.CLIENT_IP || '0.0.0.0', // Use environment variable or default
        TLD: extension.replace('.', '')
      });

      const response = await fetch(`${config.baseUrl}?${params}`, {
        method: 'GET',
        headers: {
          'User-Agent': 'DomainChecker/1.0'
        },
        timeout: 10000
      });

      if (!response.ok) {
        throw new Error(`Namecheap API error: ${response.status}`);
      }

      // Parse XML response (simplified - you'd need proper XML parsing)
      const data = await response.text();
      
      // For now, return fallback pricing
      return this.getFallbackPricing('namecheap', extension);
    } catch (error) {
      console.error('Namecheap API error:', error);
      return this.getFallbackPricing('namecheap', extension);
    }
  }

  /**
   * Fetch GoDaddy pricing
   */
  private async fetchGoDaddyPricing(extension: string): Promise<DomainPricing> {
    const config = this.providers.godaddy;
    
    if (!config.enabled) {
      throw new Error('GoDaddy API not configured');
    }

    try {
      const response = await fetch(`${config.baseUrl}/domains/tlds`, {
        method: 'GET',
        headers: {
          'Authorization': `sso-key ${config.apiKey}:${config.apiSecret}`,
          'Content-Type': 'application/json',
          'User-Agent': 'DomainChecker/1.0'
        },
        timeout: 10000
      });

      if (!response.ok) {
        // Handle specific error codes more gracefully
        if (response.status === 403) {
          console.warn(`GoDaddy API 403 Forbidden - using fallback pricing for ${extension}`);
          return this.getFallbackPricing('godaddy', extension);
        }
        throw new Error(`GoDaddy API error: ${response.status}`);
      }

      const tlds = await response.json();
      const tldInfo = tlds.find((tld: any) => tld.name === extension.replace('.', ''));
      
      if (tldInfo && tldInfo.prices) {
        return {
          registration: tldInfo.prices.registration / 1000000, // Convert from millicents
          renewal: tldInfo.prices.renewal / 1000000,
          transfer: tldInfo.prices.transfer / 1000000,
          currency: 'USD'
        };
      }

      return this.getFallbackPricing('godaddy', extension);
    } catch (error) {
      // Only log non-403 errors to reduce noise
      if (!(error instanceof Error && error.message.includes('403'))) {
        console.error('GoDaddy API error:', error);
      }
      return this.getFallbackPricing('godaddy', extension);
    }
  }

  /**
   * Fetch Hostinger pricing
   */
  private async fetchHostingerPricing(extension: string): Promise<DomainPricing> {
    const config = this.providers.hostinger;
    
    if (!config.enabled) {
      throw new Error('Hostinger API not configured');
    }

    try {
      // Hostinger API implementation would go here
      // For now, return fallback pricing
      return this.getFallbackPricing('hostinger', extension);
    } catch (error) {
      console.error('Hostinger API error:', error);
      return this.getFallbackPricing('hostinger', extension);
    }
  }

  /**
   * Fetch Spaceship pricing
   */
  private async fetchSpaceshipPricing(extension: string): Promise<DomainPricing> {
    const config = this.providers.spaceship;
    
    if (!config.enabled) {
      throw new Error('Spaceship API not configured');
    }

    try {
      // Spaceship API implementation would go here
      // For now, return fallback pricing
      return this.getFallbackPricing('spaceship', extension);
    } catch (error) {
      console.error('Spaceship API error:', error);
      return this.getFallbackPricing('spaceship', extension);
    }
  }

  /**
   * Get fallback pricing when API calls fail
   */
  private getFallbackPricing(provider: string, extension: string): DomainPricing {
    const fallbackPrices: Record<string, Record<string, DomainPricing>> = {
      namecheap: {
        '.com': { registration: 12.98, renewal: 13.98, transfer: 10.98, currency: 'USD' },
        '.net': { registration: 15.98, renewal: 17.98, transfer: 13.98, currency: 'USD' },
        '.org': { registration: 13.98, renewal: 14.98, transfer: 11.98, currency: 'USD' },
        '.io': { registration: 39.98, renewal: 42.98, transfer: 32.98, currency: 'USD' },
        '.co': { registration: 29.98, renewal: 32.98, transfer: 25.98, currency: 'USD' },
        '.ai': { registration: 99.98, renewal: 109.98, transfer: 89.98, currency: 'USD' },
      },
      godaddy: {
        '.com': { registration: 11.99, renewal: 18.99, transfer: 9.99, currency: 'USD' },
        '.net': { registration: 14.99, renewal: 19.99, transfer: 12.99, currency: 'USD' },
        '.org': { registration: 12.99, renewal: 17.99, transfer: 10.99, currency: 'USD' },
        '.io': { registration: 36.99, renewal: 39.99, transfer: 29.99, currency: 'USD' },
        '.co': { registration: 26.99, renewal: 29.99, transfer: 22.99, currency: 'USD' },
        '.ai': { registration: 89.99, renewal: 99.99, transfer: 79.99, currency: 'USD' },
      },
      hostinger: {
        '.com': { registration: 9.99, renewal: 15.99, transfer: 8.99, currency: 'USD' },
        '.net': { registration: 13.99, renewal: 16.99, transfer: 11.99, currency: 'USD' },
        '.org': { registration: 11.99, renewal: 15.99, transfer: 9.99, currency: 'USD' },
        '.io': { registration: 34.99, renewal: 37.99, transfer: 28.99, currency: 'USD' },
        '.co': { registration: 24.99, renewal: 27.99, transfer: 21.99, currency: 'USD' },
        '.ai': { registration: 84.99, renewal: 94.99, transfer: 74.99, currency: 'USD' },
      },
      spaceship: {
        '.com': { registration: 10.99, renewal: 16.99, transfer: 9.49, currency: 'USD' },
        '.net': { registration: 14.49, renewal: 17.99, transfer: 12.49, currency: 'USD' },
        '.org': { registration: 12.49, renewal: 16.49, transfer: 10.49, currency: 'USD' },
        '.io': { registration: 35.99, renewal: 38.99, transfer: 29.49, currency: 'USD' },
        '.co': { registration: 25.99, renewal: 28.99, transfer: 22.49, currency: 'USD' },
        '.ai': { registration: 86.99, renewal: 96.99, transfer: 76.99, currency: 'USD' },
      }
    };

    return fallbackPrices[provider]?.[extension] || {
      registration: 15.99,
      renewal: 18.99,
      transfer: 12.99,
      currency: 'USD'
    };
  }

  /**
   * Clear the cache
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get provider configuration
   */
  getProviderConfig(provider: string): ProviderConfig | null {
    return this.providers[provider] || null;
  }

  /**
   * Update provider configuration
   */
  updateProviderConfig(provider: string, config: Partial<ProviderConfig>): void {
    if (this.providers[provider]) {
      this.providers[provider] = { ...this.providers[provider], ...config };
    }
  }
}

// Export singleton instance
export const domainProviderService = DomainProviderService.getInstance();