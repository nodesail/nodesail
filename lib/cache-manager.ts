/**
 * Cache Manager Service
 * Centralized cache management for the application
 */

export class CacheManager {
  private static instance: CacheManager;
  private cacheVersion: string;

  private constructor() {
    this.cacheVersion = Date.now().toString();
  }

  static getInstance(): CacheManager {
    if (!CacheManager.instance) {
      CacheManager.instance = new CacheManager();
    }
    return CacheManager.instance;
  }

  /**
   * Get current cache version for cache busting
   */
  getCacheVersion(): string {
    return this.cacheVersion;
  }

  /**
   * Invalidate all caches
   */
  async invalidateAll(): Promise<void> {
    this.cacheVersion = Date.now().toString();
    
    if (typeof window !== 'undefined') {
      // Clear browser caches
      try {
        // Clear localStorage
        localStorage.clear();
        
        // Clear sessionStorage
        sessionStorage.clear();
        
        // Clear service worker caches
        if ('caches' in window) {
          const cacheNames = await caches.keys();
          await Promise.all(cacheNames.map(name => caches.delete(name)));
        }
        
        console.log('✅ All browser caches cleared');
      } catch (error) {
        console.error('❌ Error clearing browser caches:', error);
      }
    }
  }

  /**
   * Add cache-busting parameter to URL
   */
  addCacheBuster(url: string): string {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}_v=${this.cacheVersion}`;
  }

  /**
   * Check if cache is stale
   */
  isCacheStale(): boolean {
    if (typeof window === 'undefined') return false;
    
    const storedVersion = localStorage.getItem('cacheVersion');
    if (!storedVersion || storedVersion !== this.cacheVersion) {
      localStorage.setItem('cacheVersion', this.cacheVersion);
      return true;
    }
    return false;
  }

  /**
   * Force reload the page with cache clearing
   */
  forceReload(): void {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  }
}

export const cacheManager = CacheManager.getInstance();
