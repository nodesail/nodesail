import { NextRequest, NextResponse } from 'next/server';
import { getBulkPricingDataOptimized } from '@/lib/db-performance';
import { getCriticalData, monitorQueryPerformance } from '@/lib/db-query-optimizer';
import { db } from '@/lib/db';
import { cache } from '@/lib/redis';

// Bulk API endpoint to fetch multiple pricing data types in one request
export async function GET(request: NextRequest) {
  try {
    // Skip database operations during build time
    if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: 'Service unavailable during build' },
        { status: 503 }
      );
    }
    
    const { searchParams } = new URL(request.url);
    const types = searchParams.get('types')?.split(',') || [];
    const serverType = searchParams.get('serverType') || 'virtual';
    const useOptimized = searchParams.get('optimized') === 'true';

    // Use optimized bulk loading if no specific types requested or optimized flag is set
    if (types.length === 0 || useOptimized) {
      try {
        // Try critical preloaded data first for ultra-fast response
        const criticalData = await getCriticalData();
        if (criticalData && criticalData.cached) {
          const response = NextResponse.json({
            ...criticalData,
            source: 'critical_cache',
            lastUpdated: new Date().toISOString()
          });
          response.headers.set('x-cache', 'CRITICAL');
          response.headers.set('cache-control', 'public, max-age=3600, stale-while-revalidate=7200');
          return response;
        }
        
        // Fallback to optimized bulk data
        const bulkData = await monitorQueryPerformance(
          'getBulkPricingDataOptimized',
          () => getBulkPricingDataOptimized()
        );
        const response = NextResponse.json(bulkData);
        response.headers.set('x-cache', 'OPTIMIZED');
        response.headers.set('cache-control', 'public, max-age=1800, stale-while-revalidate=3600');
        return response;
      } catch (error) {
        console.error('Optimized bulk fetch failed, falling back to standard method:', error);
      }
    }

    // Create cache key based on request parameters
    const cacheKey = `bulk-pricing:${types.sort().join(',')}:${serverType}`;
    
    // Try to get cached data first
    const cachedData = await cache.get(cacheKey);
    if (cachedData) {
      const response = NextResponse.json(cachedData);
      response.headers.set('x-cache', 'HIT');
      response.headers.set('cache-control', 'public, max-age=300, stale-while-revalidate=600');
      return response;
    }

    const results: Record<string, any> = {};

    // Optimized parallel database queries with selective fields
    const queries = [];

    if (types.includes('server-configs')) {
      queries.push(
        db.serverConfiguration.findMany({
          where: { isActive: true },
          orderBy: { price: 'asc' },
          select: {
            id: true,
            name: true,
            cpu: true,
            ram: true,
            storage: true,
            bandwidth: true,
            price: true,
            isFree: true,
            locationId: true,
            // Removed non-essential fields for faster loading
          },
          take: 50 // Limit results
        }).then(data => ({ key: 'server-configs', data }))
      );
    }

    if (types.includes('operating-systems')) {
      queries.push(
        db.operatingSystem.findMany({
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            logo: true,
            price: true,
            versions: {
              where: { isActive: true },
              select: {
                id: true,
                version: true,
                price: true,
              },
              take: 10 // Limit versions
            },
          },
          take: 20 // Limit OS options
        }).then(data => ({ key: 'operating-systems', data }))
      );
    }

    if (types.includes('billing-cycles')) {
      queries.push(
        db.billingCycle.findMany({
          where: { isActive: true },
          orderBy: { multiplier: 'asc' },
          select: {
            id: true,
            name: true,
            multiplier: true,
            discount: true,
          }
        }).then(data => ({ key: 'billing-cycles', data }))
      );
    }

    if (types.includes('additional-services')) {
      queries.push(
        db.additionalService.findMany({
          where: { 
            isActive: true,
            OR: [
              { serverType: serverType },
              { serverType: 'all' }
            ]
          },
          select: {
            id: true,
            name: true,
            description: true,
            price: true,
            serverType: true,
            // Removed non-essential fields
          },
          take: 30 // Limit additional services
        }).then(data => ({ key: 'additional-services', data }))
      );
    }

    // Execute all queries in parallel with timeout
    const queryResults = await Promise.allSettled(queries);

    // Build results object, handling failed queries gracefully
    queryResults.forEach((result) => {
      if (result.status === 'fulfilled') {
        const { key, data } = result.value;
        results[key] = data;
      } else {
        console.error('Query failed:', result.reason);
      }
    });

    // Cache the results for 10 minutes
    await cache.set(cacheKey, results, 600);

    // Add cache miss headers and HTTP caching
    const response = NextResponse.json(results);
    response.headers.set('x-cache', 'MISS');
    response.headers.set('cache-control', 'public, max-age=600, stale-while-revalidate=1200'); // Increased cache time
    return response;

  } catch (error) {
    console.error('Error in bulk pricing API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pricing data' },
      { status: 500 }
    );
  }
}