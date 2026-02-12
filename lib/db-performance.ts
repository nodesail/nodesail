import { db } from './db';
import { cache } from './redis';

/**
 * Performance-optimized database queries with caching and selective field loading
 */

// Cache TTL constants (in seconds)
const CACHE_TTL = {
  SHORT: 60,      // 1 minute
  MEDIUM: 300,    // 5 minutes
  LONG: 1800,     // 30 minutes
  VERY_LONG: 3600 // 1 hour
};

/**
 * Get server configurations with optimized queries and caching
 */
export async function getServerConfigurationsOptimized(options: {
  serverType?: string;
  isActive?: boolean;
  maxPrice?: number;
} = {}) {
  const cacheKey = `server_configs:${JSON.stringify(options)}`;
  
  try {
    // Try to get from cache first
    const cached = await cache.get(cacheKey);
    if (cached) {
      return cached;
    }
  } catch (error) {
    console.warn('Redis cache read error:', error);
  }

  // Build optimized query with selective fields
  const whereClause: any = {};
  if (options.isActive !== undefined) whereClause.isActive = options.isActive;
  if (options.maxPrice) whereClause.price = { lte: options.maxPrice };

  const configs = await db.serverConfiguration.findMany({
    where: whereClause,
    select: {
      id: true,
      name: true,
      cpu: true,
      ram: true,
      storage: true,
      bandwidth: true,
      price: true,
      isActive: true,
      isFree: true,
      locationId: true,
      // Only include essential fields
    },
    orderBy: {
      price: 'asc'
    },
    take: 50 // Limit results to prevent large data loads
  });

  // Cache the result
  try {
    await cache.set(cacheKey, configs, CACHE_TTL.LONG);
  } catch (error) {
    console.warn('Redis cache write error:', error);
  }

  return configs;
}

/**
 * Get pricing plans with optimized includes and pagination
 */
export async function getPricingPlansOptimized(options: {
  userId?: string;
  serverType?: string;
  page?: number;
  limit?: number;
} = {}) {
  const { userId, serverType, page = 1, limit = 20 } = options;
  const skip = (page - 1) * limit;
  
  const cacheKey = `pricing_plans:${userId}:${serverType}:${page}:${limit}`;
  
  try {
    const cached = await cache.get(cacheKey);
    if (cached) {
      return cached;
    }
  } catch (error) {
    console.warn('Redis cache read error:', error);
  }

  const whereClause: any = {};
  if (userId) whereClause.userId = userId;
  if (serverType) whereClause.serverType = serverType;

  const [plans, total] = await Promise.all([
    db.pricingPlan.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        userId: true,
        serverType: true,
        totalPrice: true,
        currency: true,
        isFreeTier: true,
        createdAt: true,
        // Selectively include related data
        serverConfiguration: {
          select: {
            id: true,
            name: true,
            cpu: true,
            ram: true,
            storage: true,
            price: true
          }
        },
        operatingSystem: {
          select: {
            id: true,
            name: true,
            price: true
          }
        },
        billingCycle: {
          select: {
            id: true,
            name: true,
            multiplier: true,
            discount: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip,
      take: limit
    }),
    db.pricingPlan.count({ where: whereClause })
  ]);

  const result = {
    plans,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };

  // Cache for shorter time since pricing data changes frequently
  try {
    await cache.set(cacheKey, result, CACHE_TTL.MEDIUM);
  } catch (error) {
    console.warn('Redis cache write error:', error);
  }

  return result;
}

/**
 * Get operating systems with caching
 */
export async function getOperatingSystemsOptimized() {
  const cacheKey = 'operating_systems:active';
  
  try {
    const cached = await cache.get(cacheKey);
    if (cached) {
      return cached;
    }
  } catch (error) {
    console.warn('Redis cache read error:', error);
  }

  const operatingSystems = await db.operatingSystem.findMany({
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      description: true,
      logo: true,
      price: true,
      versions: {
        where: { isActive: true },
        select: {
          id: true,
          version: true,
          price: true
        },
        take: 10 // Limit versions
      }
    },
    orderBy: {
      name: 'asc'
    }
  });

  // Cache for longer time since OS data doesn't change frequently
  try {
    await cache.set(cacheKey, operatingSystems, CACHE_TTL.VERY_LONG);
  } catch (error) {
    console.warn('Redis cache write error:', error);
  }

  return operatingSystems;
}

/**
 * Bulk fetch essential configuration data for pricing calculator
 */
export async function getBulkPricingDataOptimized() {
  const cacheKey = 'bulk_pricing_data';
  
  try {
    const cached = await cache.get(cacheKey);
    if (cached) {
      return cached;
    }
  } catch (error) {
    console.warn('Redis cache read error:', error);
  }

  // Execute queries in parallel for faster loading
  const [
    serverConfigs,
    operatingSystems,
    controlPanels,
    billingCycles,
    serverLocations
  ] = await Promise.all([
    db.serverConfiguration.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        cpu: true,
        ram: true,
        storage: true,
        bandwidth: true,
        price: true,
        isFree: true
      },
      orderBy: { price: 'asc' },
      take: 20
    }),
    db.operatingSystem.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        logo: true,
        price: true
      },
      take: 15
    }),
    db.controlPanel.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        logo: true,
        price: true
      },
      take: 10
    }),
    db.billingCycle.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        multiplier: true,
        discount: true
      }
    }),
    db.serverLocation.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        country: true,
        city: true,
        price: true,
        flag: true
      },
      take: 20
    })
  ]);

  const result = {
    serverConfigs,
    operatingSystems,
    controlPanels,
    billingCycles,
    serverLocations,
    lastUpdated: new Date().toISOString()
  };

  // Cache for medium time
  try {
    await cache.set(cacheKey, result, CACHE_TTL.LONG);
  } catch (error) {
    console.warn('Redis cache write error:', error);
  }

  return result;
}

/**
 * Clear specific caches when data is updated
 */
export async function clearCacheByPattern(pattern: string) {
  try {
    const cleared = await cache.clearPattern(pattern);
    if (cleared > 0) {
      console.log(`Cleared ${cleared} cache keys matching pattern: ${pattern}`);
    }
  } catch (error) {
    console.warn('Error clearing cache:', error);
  }
}

/**
 * Invalidate caches when pricing data is updated
 */
export async function invalidatePricingCaches() {
  await Promise.all([
    clearCacheByPattern('server_configs:*'),
    clearCacheByPattern('pricing_plans:*'),
    clearCacheByPattern('bulk_pricing_data'),
    clearCacheByPattern('operating_systems:*')
  ]);
}
