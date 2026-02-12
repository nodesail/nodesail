import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { cache } from '@/lib/redis';

export async function GET(req: NextRequest) {
  try {
    // Skip database operations during build time
    if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: 'Service unavailable during build' },
        { status: 503 }
      );
    }
    
    // Check for cached plans first - increased TTL to 1 hour
    const cacheKey = 'pricing:plans:all';
    const cachedPlans = await cache.get(cacheKey);
    
    if (cachedPlans) {
      const response = NextResponse.json(cachedPlans);
      response.headers.set('x-cache', 'HIT');
      response.headers.set('cache-control', 'public, max-age=3600, stale-while-revalidate=7200');
      return response;
    }
    
    // If not cached, get from database with optimized query
    const serverConfigurations = await db.serverConfiguration.findMany({
      where: {
        isActive: true
      },
      select: {
        id: true,
        name: true,
        description: true,
        cpu: true,
        ram: true,
        storage: true,
        bandwidth: true,
        bandwidthDescription: true,
        port: true,
        price: true,
        isActive: true,
        isFree: true,
        alternativeStorage: true,
        defaultStorageSize: true,
        dataTransferNote: true,
        locationId: true,
        locationPrice: true,
        createdAt: true,
        updatedAt: true,
        storageOptions: {
          where: {
            storageOption: {
              isActive: true
            }
          },
          select: {
            id: true,
            price: true,
            isDefault: true,
            storageOption: {
              select: {
                id: true,
                size: true,
                type: true,
                price: true
              }
            }
          }
        }
      },
      orderBy: {
        price: 'asc'
      }
    });
    
    // Cache the results for 1 hour
    await cache.set(cacheKey, serverConfigurations, 3600);
    
    const response = NextResponse.json(serverConfigurations);
    response.headers.set('x-cache', 'MISS');
    response.headers.set('cache-control', 'public, max-age=3600, stale-while-revalidate=7200');
    return response;
  } catch (error) {
    console.error('Error fetching pricing data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pricing data' }, 
      { status: 500 }
    );
  }
} 