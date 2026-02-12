/**
 * Simple in-memory cache for API requests to prevent duplicate calls
 * This helps optimize performance during development with hot reloading
 */

interface CacheEntry {
  data: any;
  timestamp: number;
  expiry: number; // milliseconds
}

class ApiCache {
  private cache = new Map<string, CacheEntry>();
  private pendingRequests = new Map<string, Promise<any>>();

  /**
   * Get cached data or make API request
   * @param url - API endpoint URL
   * @param ttl - Time to live in milliseconds (default: 30 seconds)
   */
  async get(url: string, ttl: number = 30000): Promise<any> {
    const now = Date.now();
    
    // Check if we have cached data that's still valid
    const cached = this.cache.get(url);
    if (cached && now < cached.timestamp + cached.expiry) {
      console.log(`ApiCache: Using cached data for ${url}`);
      return cached.data;
    }

    // Check if there's already a pending request for this URL
    if (this.pendingRequests.has(url)) {
      console.log(`ApiCache: Waiting for pending request for ${url}`);
      return this.pendingRequests.get(url);
    }

    // Make the API request
    console.log(`ApiCache: Making fresh request for ${url}`);
    const requestPromise = this.makeRequest(url);
    this.pendingRequests.set(url, requestPromise);

    try {
      const data = await requestPromise;
      
      // Cache the successful response
      this.cache.set(url, {
        data,
        timestamp: now,
        expiry: ttl
      });

      return data;
    } catch (error) {
      console.error(`ApiCache: Request failed for ${url}:`, error);
      throw error;
    } finally {
      // Remove from pending requests
      this.pendingRequests.delete(url);
    }
  }

  private async makeRequest(url: string): Promise<any> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }
    return response.json();
  }

  /**
   * Clear cache entry for specific URL
   */
  invalidate(url: string): void {
    this.cache.delete(url);
    this.pendingRequests.delete(url);
  }

  /**
   * Clear all cache entries
   */
  clear(): void {
    this.cache.clear();
    this.pendingRequests.clear();
  }

  /**
   * Get cache statistics for debugging
   */
  getStats(): { cacheSize: number; pendingRequests: number } {
    return {
      cacheSize: this.cache.size,
      pendingRequests: this.pendingRequests.size
    };
  }
}

// Export singleton instance
export const apiCache = new ApiCache();

// Helper hook for React components
export function useApiCache() {
  return apiCache;
}