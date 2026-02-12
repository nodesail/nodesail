import { NextRequest, NextResponse } from 'next/server';
import { getCriticalData, monitorQueryPerformance } from '@/lib/db-query-optimizer';
import { getBulkPricingDataOptimized } from '@/lib/db-performance';

/**
 * Ultra-fast API endpoint for critical application data
 * Uses preloaded cache for immediate response
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const forceRefresh = searchParams.get('refresh') === 'true';
    
    // Skip database operations during build time
    if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: 'Service unavailable during build' },
        { status: 503 }
      );
    }
    
    if (forceRefresh) {
      // Force fresh data fetch
      const freshData = await monitorQueryPerformance(
        'getBulkPricingDataOptimized_fresh',
        () => getBulkPricingDataOptimized()
      );
      
      const response = NextResponse.json({
        ...freshData,
        source: 'database_fresh',
        cached: false
      });
      response.headers.set('x-cache', 'MISS');
      response.headers.set('cache-control', 'public, max-age=300, stale-while-revalidate=600');
      return response;
    }
    
    // Try to get critical cached data first
    const criticalData = await getCriticalData();
    
    if (criticalData && criticalData.cached) {
      const response = NextResponse.json({
        ...criticalData,
        source: 'critical_cache',
        loadTime: 'instant'
      });
      response.headers.set('x-cache', 'HIT_CRITICAL');
      response.headers.set('cache-control', 'public, max-age=3600, stale-while-revalidate=7200');
      return response;
    }
    
    // Fallback to optimized bulk data
    const bulkData = await monitorQueryPerformance(
      'getBulkPricingDataOptimized_fallback',
      () => getBulkPricingDataOptimized()
    );
    
    const response = NextResponse.json({
      ...bulkData,
      source: 'optimized_fallback',
      cached: false
    });
    response.headers.set('x-cache', 'MISS');
    response.headers.set('cache-control', 'public, max-age=600, stale-while-revalidate=1200');
    return response;
    
  } catch (error) {
    console.error('Critical data API error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch critical data',
        message: error instanceof Error ? error.message : 'Unknown error',
        source: 'error'
      },
      { status: 500 }
    );
  }
}