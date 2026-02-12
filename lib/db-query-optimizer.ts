import { db, businessDb } from './db';
import { cache } from './redis';

/**
 * Advanced database query optimization utilities
 * Focused on complex relational queries and financial data integrity
 */

// Cache configuration for different data types
const CACHE_CONFIG = {
  STATIC_DATA: 3600, // 1 hour for rarely changing data
  PRICING_DATA: 600, // 10 minutes for pricing data
  USER_DATA: 300,    // 5 minutes for user-specific data
  REALTIME_DATA: 60  // 1 minute for frequently changing data
};

/**
 * Optimized query for complex pricing calculations with all relationships
 */
export async function getPricingPlanWithFullContext(planId: string) {
  const cacheKey = `pricing_plan_full:${planId}`;
  
  const cached = await cache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const pricingPlan = await db.pricingPlan.findUnique({
    where: { id: planId },
    select: {
      id: true,
      name: true,
      userId: true,
      totalPrice: true,
      currency: true,
      serverType: true,
      isFreeTier: true,
      createdAt: true,
      // Only essential server config fields
      serverConfiguration: {
        select: {
          id: true,
          name: true,
          cpu: true,
          ram: true,
          storage: true,
          bandwidth: true,
          price: true,
          isFree: true
        }
      },
      // Operating system with limited versions
      operatingSystem: {
        select: {
          id: true,
          name: true,
          price: true,
          logo: true,
          versions: {
            where: { isActive: true },
            select: {
              id: true,
              version: true,
              price: true
            },
            take: 5 // Limit versions for performance
          }
        }
      },
      // Control panel info
      controlPanel: {
        select: {
          id: true,
          name: true,
          price: true,
          logo: true
        }
      },
      // Billing cycle
      billingCycle: {
        select: {
          id: true,
          name: true,
          multiplier: true,
          discount: true
        }
      },
      // Additional services (limited)
      additionalStorage: {
        select: {
          id: true,
          size: true,
          type: true,
          price: true
        }
      },
      additionalIpv4: {
        select: {
          id: true,
          quantity: true,
          price: true
        }
      }
    }
  });

  if (pricingPlan) {
    await cache.set(cacheKey, pricingPlan, CACHE_CONFIG.PRICING_DATA);
  }

  return pricingPlan;
}

/**
 * Optimized server configurations query with pagination and filtering
 */
export async function getServerConfigurationsOptimized(options: {
  page?: number;
  limit?: number;
  serverType?: string;
  maxPrice?: number;
  minCpu?: number;
  minRam?: number;
} = {}) {
  const { 
    page = 1, 
    limit = 20, 
    serverType, 
    maxPrice, 
    minCpu,
    minRam 
  } = options;
  
  const cacheKey = `server_configs_paginated:${JSON.stringify(options)}`;
  
  const cached = await cache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const skip = (page - 1) * limit;
  
  // Build where clause dynamically
  const whereClause: any = { isActive: true };
  if (maxPrice) whereClause.price = { lte: maxPrice };
  if (minCpu) whereClause.cpu = { gte: minCpu };
  if (minRam) whereClause.ram = { gte: minRam };

  const [configs, total] = await Promise.all([
    db.serverConfiguration.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        description: true,
        cpu: true,
        ram: true,
        storage: true,
        bandwidth: true,
        price: true,
        isFree: true,
        isActive: true,
        locationId: true,
        // Only include essential storage options
        storageOptions: {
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
          },
          take: 3 // Limit to top 3 storage options
        }
      },
      orderBy: [
        { isFree: 'desc' }, // Free options first
        { price: 'asc' }    // Then by price
      ],
      skip,
      take: limit
    }),
    db.serverConfiguration.count({ where: whereClause })
  ]);

  const result = {
    configs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1
    }
  };

  await cache.set(cacheKey, result, CACHE_CONFIG.PRICING_DATA);

  return result;
}

/**
 * Fast lookup for active services by user with minimal data
 */
export async function getUserServicesOptimized(userId: string) {
  // CACHE DISABLED - Always fetch fresh data to avoid sync issues
  console.log('[getUserServicesOptimized] Fetching services for userId:', userId);
  
  const services = await businessDb.service.findMany({
    where: { userId },
    select: {
      id: true,
      name: true,
      status: true,
      plan: true,
      icon: true, // Include service icon
      createdAt: true,
      expiresAt: true,
      userId: true, // Include userId for proper filtering
      resource: true, // Include resource to access serverConfigName
      serviceType: {
        select: {
          id: true,
          name: true,
          icon: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    },
    take: 50 // Limit to recent 50 services
  });

  console.log('[getUserServicesOptimized] Found', services.length, 'services');
  if (services.length > 0) {
    console.log('[getUserServicesOptimized] Sample service:', {
      id: services[0].id,
      name: services[0].name,
      userId: services[0].userId,
      icon: services[0].icon
    });
  }

  return services;
}

/**
 * Preload critical application data for faster initial load
 */
export async function preloadCriticalData() {
  console.log('🚀 Preloading critical application data...');
  
  const preloadTasks = [
    // Preload active server configurations
    db.serverConfiguration.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        cpu: true,
        ram: true,
        storage: true,
        price: true,
        isFree: true
      },
      orderBy: { price: 'asc' },
      take: 20
    }).then(data => cache.set('critical:server_configs', data, CACHE_CONFIG.STATIC_DATA)),

    // Preload operating systems
    db.operatingSystem.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        logo: true,
        price: true
      },
      take: 15
    }).then(data => cache.set('critical:operating_systems', data, CACHE_CONFIG.STATIC_DATA)),

    // Preload billing cycles
    db.billingCycle.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        multiplier: true,
        discount: true
      }
    }).then(data => cache.set('critical:billing_cycles', data, CACHE_CONFIG.STATIC_DATA)),

    // Preload control panels
    db.controlPanel.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        logo: true,
        price: true
      },
      take: 10
    }).then(data => cache.set('critical:control_panels', data, CACHE_CONFIG.STATIC_DATA))
  ];

  try {
    await Promise.allSettled(preloadTasks);
    console.log('✅ Critical data preloaded successfully');
  } catch (error) {
    console.error('❌ Error preloading critical data:', error);
  }
}

/**
 * Get preloaded critical data
 */
export async function getCriticalData() {
  try {
    const [serverConfigs, operatingSystems, billingCycles, controlPanels] = await Promise.all([
      cache.get('critical:server_configs'),
      cache.get('critical:operating_systems'),
      cache.get('critical:billing_cycles'),
      cache.get('critical:control_panels')
    ]);

    return {
      serverConfigs: serverConfigs || [],
      operatingSystems: operatingSystems || [],
      billingCycles: billingCycles || [],
      controlPanels: controlPanels || [],
      cached: true
    };
  } catch (error) {
    console.warn('Error getting critical data from cache:', error);
    return null;
  }
}

/**
 * Cache invalidation for data updates
 */
export async function invalidateRelatedCaches(modelName: string, id?: string) {
  const patterns = [];
  
  switch (modelName) {
    case 'serverConfiguration':
      patterns.push('server_configs*', 'critical:server_configs', 'bulk_pricing_data');
      break;
    case 'operatingSystem':
      patterns.push('operating_systems*', 'critical:operating_systems', 'bulk_pricing_data');
      break;
    case 'pricingPlan':
      patterns.push('pricing_plans*', 'user_services*');
      if (id) patterns.push(`pricing_plan_full:${id}`);
      break;
    case 'service':
      patterns.push('user_services*');
      break;
    default:
      patterns.push('bulk_pricing_data');
  }

  for (const pattern of patterns) {
    const cleared = await cache.clearPattern(pattern);
    if (cleared > 0) {
      console.log(`🗑️ Invalidated ${cleared} cache keys for pattern: ${pattern}`);
    }
  }
}

/**
 * Invalidate cache for a specific user's services
 */
export async function invalidateUserServicesCache(userId: string) {
  const cacheKey = `user_services:${userId}`;
  const cleared = await cache.del(cacheKey);
  if (cleared) {
    console.log(`🗑️ Invalidated cache for user services: ${userId}`);
  }
}

/**
 * Database query performance monitor
 */
export async function monitorQueryPerformance<T>(
  queryName: string,
  queryFn: () => Promise<T>
): Promise<T> {
  const startTime = Date.now();
  
  try {
    const result = await queryFn();
    const duration = Date.now() - startTime;
    
    if (duration > 1000) { // Log slow queries (>1s)
      console.warn(`🐌 Slow query detected: ${queryName} took ${duration}ms`);
    } else if (duration > 500) { // Warn for moderate delays (>500ms)
      console.info(`⚠️ Moderate query: ${queryName} took ${duration}ms`);
    }
    
    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`❌ Query failed: ${queryName} after ${duration}ms`, error);
    throw error;
  }
}