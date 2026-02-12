import { preloadCriticalData } from './db-query-optimizer';
import { invalidatePricingCaches } from './db-performance';

/**
 * Background service for data preloading and cache management
 * Runs periodically to ensure critical data is always cached
 */

class DataPreloadService {
  private preloadInterval: NodeJS.Timeout | null = null;
  private isPreloading = false;
  
  /**
   * Start the background preloading service
   */
  start() {
    console.log('🚀 Starting background data preload service...');
    
    // Initial preload
    this.performPreload();
    
    // Set up periodic preloading every 30 minutes
    this.preloadInterval = setInterval(() => {
      this.performPreload();
    }, 30 * 60 * 1000); // 30 minutes
    
    console.log('✅ Background data preload service started');
  }
  
  /**
   * Stop the background preloading service
   */
  stop() {
    if (this.preloadInterval) {
      clearInterval(this.preloadInterval);
      this.preloadInterval = null;
      console.log('🛑 Background data preload service stopped');
    }
  }
  
  /**
   * Perform the actual preloading
   */
  private async performPreload() {
    if (this.isPreloading) {
      console.log('⏩ Preload already in progress, skipping...');
      return;
    }
    
    this.isPreloading = true;
    
    try {
      const startTime = Date.now();
      await preloadCriticalData();
      const duration = Date.now() - startTime;
      console.log(`✅ Background preload completed in ${duration}ms`);
    } catch (error) {
      console.error('❌ Background preload failed:', error);
    } finally {
      this.isPreloading = false;
    }
  }
  
  /**
   * Force a fresh preload (useful after data updates)
   */
  async forcePreload() {
    console.log('🔄 Forcing fresh data preload...');
    await invalidatePricingCaches();
    await this.performPreload();
  }
}

// Export singleton instance
export const dataPreloadService = new DataPreloadService();

/**
 * Initialize the preload service
 * Call this in your application startup
 */
export function initializePreloadService() {
  // Only start in production or when explicitly enabled
  if (process.env.NODE_ENV === 'production' || process.env.ENABLE_PRELOAD === 'true') {
    dataPreloadService.start();
    
    // Graceful shutdown
    process.on('SIGINT', () => {
      console.log('🛑 Gracefully shutting down preload service...');
      dataPreloadService.stop();
    });
    
    process.on('SIGTERM', () => {
      console.log('🛑 Gracefully shutting down preload service...');
      dataPreloadService.stop();
    });
  }
}