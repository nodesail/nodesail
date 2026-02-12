import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { dataPreloadService } from '@/lib/data-preload-service';
import { preloadCriticalData } from '@/lib/db-query-optimizer';
import { invalidatePricingCaches } from '@/lib/db-performance';

/**
 * API endpoint for cache management and warming
 * Admin-only endpoint for performance optimization
 */
export async function POST(request: NextRequest) {
  try {
    // Check for admin authentication
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { action } = await request.json();
    
    switch (action) {
      case 'warm':
        // Warm up caches
        console.log('🔥 Warming up caches...');
        await preloadCriticalData();
        return NextResponse.json({ 
          success: true, 
          message: 'Cache warming completed',
          timestamp: new Date().toISOString()
        });
        
      case 'invalidate':
        // Invalidate all caches
        console.log('🗑️ Invalidating all caches...');
        await invalidatePricingCaches();
        return NextResponse.json({ 
          success: true, 
          message: 'Cache invalidation completed',
          timestamp: new Date().toISOString()
        });
        
      case 'refresh':
        // Invalidate and warm up caches
        console.log('🔄 Refreshing all caches...');
        await dataPreloadService.forcePreload();
        return NextResponse.json({ 
          success: true, 
          message: 'Cache refresh completed',
          timestamp: new Date().toISOString()
        });
        
      default:
        return NextResponse.json({ 
          error: 'Invalid action. Use: warm, invalidate, or refresh' 
        }, { status: 400 });
    }
    
  } catch (error) {
    console.error('Cache management error:', error);
    return NextResponse.json(
      { 
        error: 'Cache management failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

/**
 * Get cache status information
 */
export async function GET(request: NextRequest) {
  try {
    // Check for admin authentication
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Return cache status information
    return NextResponse.json({
      status: 'active',
      preloadService: 'running',
      lastCheck: new Date().toISOString(),
      endpoints: {
        criticalData: '/api/critical-data',
        bulkPricing: '/api/pricing/bulk',
        serverConfigs: '/api/pricing/server-config'
      },
      cacheKeys: {
        critical: 'critical:*',
        serverConfigs: 'server_configs*',
        pricingPlans: 'pricing_plans*',
        bulkPricing: 'bulk_pricing_data'
      }
    });
    
  } catch (error) {
    console.error('Cache status error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to get cache status',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}