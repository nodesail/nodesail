import { exec } from 'child_process';
import { promisify } from 'util';
import dns from 'dns';

const execAsync = promisify(exec);
const dnsLookupAsync = promisify(dns.lookup);

export interface WhoisResult {
  domain: string;
  available: boolean;
  registrar?: string;
  creationDate?: string;
  expirationDate?: string;
  nameServers?: string[];
  status?: string[];
  error?: string;
}

export class WhoisService {
  private static instance: WhoisService;
  private cache = new Map<string, { result: WhoisResult; timestamp: number }>();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  static getInstance(): WhoisService {
    if (!WhoisService.instance) {
      WhoisService.instance = new WhoisService();
    }
    return WhoisService.instance;
  }

  /**
   * Check domain availability using multiple methods
   */
  async checkDomainAvailability(domain: string): Promise<WhoisResult> {
    const cacheKey = domain.toLowerCase();
    
    // Check cache first
    const cached = this.cache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp) < this.CACHE_TTL) {
      return cached.result;
    }

    try {
      // Method 1: Try DNS lookup first (fastest)
      const dnsResult = await this.checkDomainViaDNS(domain);
      if (dnsResult.available === false) {
        // If DNS shows domain exists, it's definitely not available
        this.cache.set(cacheKey, { result: dnsResult, timestamp: Date.now() });
        return dnsResult;
      }

      // Method 2: Use WHOIS for more detailed information
      const whoisResult = await this.checkDomainViaWhois(domain);
      
      // Cache the result
      this.cache.set(cacheKey, { result: whoisResult, timestamp: Date.now() });
      
      return whoisResult;
    } catch (error) {
      console.error(`Error checking domain ${domain}:`, error);
      return {
        domain,
        available: true, // Default to available on error
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Check domain via DNS lookup (fastest method)
   */
  private async checkDomainViaDNS(domain: string): Promise<WhoisResult> {
    try {
      await dnsLookupAsync(domain);
      // If DNS lookup succeeds, domain exists
      return {
        domain,
        available: false,
        status: ['DNS_RESOLVED']
      };
    } catch (error) {
      // If DNS lookup fails, domain might be available
      return {
        domain,
        available: true,
        status: ['DNS_NOT_FOUND']
      };
    }
  }

  /**
   * Check domain via WHOIS command
   */
  private async checkDomainViaWhois(domain: string): Promise<WhoisResult> {
    try {
      // Sanitize domain to prevent command injection
      const sanitizedDomain = domain.replace(/[^a-zA-Z0-9.-]/g, '');
      if (sanitizedDomain !== domain || !sanitizedDomain.includes('.')) {
        throw new Error('Invalid domain format');
      }
      // Use system whois command if available
      const { stdout, stderr } = await execAsync(`whois ${sanitizedDomain}`);
      
      if (stderr && stderr.includes('command not found')) {
        // Fallback to node-whois if system whois is not available
        return await this.checkDomainViaNodeWhois(domain);
      }

      return this.parseWhoisOutput(domain, stdout);
    } catch (error) {
      // Fallback to node-whois
      return await this.checkDomainViaNodeWhois(domain);
    }
  }

  /**
   * Check domain using node whois library as fallback
   */
  private async checkDomainViaNodeWhois(domain: string): Promise<WhoisResult> {
    try {
      // Dynamic import to avoid issues if package is not installed
      const whois = await import('whois');
      
      return new Promise((resolve) => {
        whois.lookup(domain, (err: any, data: string) => {
          if (err) {
            resolve({
              domain,
              available: true,
              error: err.message
            });
          } else {
            resolve(this.parseWhoisOutput(domain, data));
          }
        });
      });
    } catch (error) {
      // If whois package is not available, use HTTP-based WHOIS
      return await this.checkDomainViaHttpWhois(domain);
    }
  }

  /**
   * Check domain using HTTP-based WHOIS service
   */
  private async checkDomainViaHttpWhois(domain: string): Promise<WhoisResult> {
    try {
      // Use a free WHOIS API service
      const response = await fetch(`https://www.whoisxmlapi.com/whoisserver/WhoisService?domainName=${domain}&outputFormat=JSON`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; DomainChecker/1.0)'
        },
        timeout: 10000
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        domain,
        available: !data.WhoisRecord || data.WhoisRecord.dataError === 'MISSING',
        registrar: data.WhoisRecord?.registrarName,
        creationDate: data.WhoisRecord?.createdDate,
        expirationDate: data.WhoisRecord?.expiresDate,
        nameServers: data.WhoisRecord?.nameServers?.hostNames,
        status: data.WhoisRecord?.status ? [data.WhoisRecord.status] : undefined
      };
    } catch (error) {
      console.error(`HTTP WHOIS failed for ${domain}:`, error);
      
      // Final fallback - check if domain has common patterns of unavailable domains
      return this.heuristicDomainCheck(domain);
    }
  }

  /**
   * Parse WHOIS output to determine availability
   */
  private parseWhoisOutput(domain: string, whoisData: string): WhoisResult {
    const lowerData = whoisData.toLowerCase();
    
    // Common patterns that indicate domain is NOT available
    const unavailablePatterns = [
      'domain name:',
      'registrar:',
      'creation date:',
      'created:',
      'registered:',
      'domain status: active',
      'name server:',
      'nameserver:'
    ];

    // Common patterns that indicate domain IS available
    const availablePatterns = [
      'no match',
      'not found',
      'no entries found',
      'domain not found',
      'no data found',
      'status: available',
      'available for registration'
    ];

    // Check for availability patterns
    const hasAvailablePattern = availablePatterns.some(pattern => lowerData.includes(pattern));
    const hasUnavailablePattern = unavailablePatterns.some(pattern => lowerData.includes(pattern));

    let available = true;
    if (hasUnavailablePattern && !hasAvailablePattern) {
      available = false;
    }

    // Extract additional information
    const registrarMatch = whoisData.match(/registrar:\s*(.+)/i);
    const createdMatch = whoisData.match(/creat(?:ed|ion)\s*date:\s*(.+)/i);
    const expiresMatch = whoisData.match(/expir(?:es|ation)\s*date:\s*(.+)/i);
    const nameServerMatches = whoisData.match(/name\s*server:\s*(.+)/gi);
    const statusMatches = whoisData.match(/domain\s*status:\s*(.+)/gi);

    return {
      domain,
      available,
      registrar: registrarMatch?.[1]?.trim(),
      creationDate: createdMatch?.[1]?.trim(),
      expirationDate: expiresMatch?.[1]?.trim(),
      nameServers: nameServerMatches?.map(ns => ns.split(':')[1]?.trim()).filter(Boolean),
      status: statusMatches?.map(status => status.split(':')[1]?.trim()).filter(Boolean)
    };
  }

  /**
   * Heuristic domain check as final fallback
   */
  private heuristicDomainCheck(domain: string): WhoisResult {
    // Very basic heuristic - check for common patterns
    const commonDomains = [
      'google.com', 'facebook.com', 'youtube.com', 'amazon.com', 'wikipedia.org',
      'twitter.com', 'instagram.com', 'linkedin.com', 'reddit.com', 'netflix.com'
    ];

    const isCommonDomain = commonDomains.includes(domain.toLowerCase());
    
    return {
      domain,
      available: !isCommonDomain,
      status: ['HEURISTIC_CHECK'],
      error: 'Used heuristic check - results may not be accurate'
    };
  }

  /**
   * Clear the cache
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; entries: string[] } {
    return {
      size: this.cache.size,
      entries: Array.from(this.cache.keys())
    };
  }
}

// Export singleton instance
export const whoisService = WhoisService.getInstance();