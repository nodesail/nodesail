/**
 * Automatic Cache Invalidation Utilities
 * Automatically invalidates cache when data is modified
 */

import { AutoInvalidator } from '@/lib/cache-manager';

/**
 * Wrapper for API route handlers that auto-invalidates cache on POST/PUT/DELETE
 */
export function withAutoInvalidation(
  handler: Function,
  invalidationType: 'pricing' | 'siteSettings' | 'backupSchedule' | 'serviceTypes' | 'staticPages'
) {
  return async (...args: any[]) => {
    const request = args[0];
    const method = request.method;

    // Execute the original handler
    const response = await handler(...args);

    // Auto-invalidate cache on data modification methods
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      // Only invalidate if the response was successful
      if (response.status >= 200 && response.status < 300) {
        try {
          switch (invalidationType) {
            case 'pricing':
              await AutoInvalidator.pricing();
              break;
            case 'siteSettings':
              await AutoInvalidator.siteSettings();
              break;
            case 'backupSchedule':
              await AutoInvalidator.backupSchedule();
              break;
            case 'serviceTypes':
              await AutoInvalidator.serviceTypes();
              break;
            case 'staticPages':
              await AutoInvalidator.staticPages();
              break;
          }
        } catch (error) {
          console.error('Auto-invalidation failed:', error);
          // Don't fail the request if cache invalidation fails
        }
      }
    }

    return response;
  };
}

/**
 * Prisma middleware for automatic cache invalidation
 * Add this to your Prisma client initialization
 */
export function createPrismaCacheMiddleware() {
  return async (params: any, next: any) => {
    const result = await next(params);

    // Only invalidate on write operations
    if (['create', 'update', 'upsert', 'delete', 'createMany', 'updateMany', 'deleteMany'].includes(params.action)) {
      const model = params.model;

      try {
        // Map Prisma models to cache invalidation types
        switch (model) {
          case 'ServerConfiguration':
          case 'DedicatedServerConfiguration':
          case 'StorageServerConfiguration':
          case 'BareMetalServerConfiguration':
          case 'OperatingSystem':
          case 'OSVersion':
          case 'ControlPanel':
          case 'ControlPanelVersion':
          case 'Application':
          case 'ApplicationVersion':
          case 'AdditionalStorageOption':
          case 'AdditionalIPv4Option':
          case 'AdditionalIPv6Option':
          case 'AdditionalPortOption':
          case 'AdditionalBandwidthOption':
          case 'BackupSpaceOption':
          case 'AdditionalService':
          case 'BillingCycle':
          case 'ServerLocation':
          case 'ObjectStoragePlan':
          case 'CustomStorageSize':
            await AutoInvalidator.pricing();
            break;

          case 'SiteSettings':
            await AutoInvalidator.siteSettings();
            break;

          case 'ServiceType':
            await AutoInvalidator.serviceTypes();
            break;

          case 'PricingPlan':
            // Invalidate user-specific cache if userId is available
            if (params.args?.where?.userId || params.args?.data?.userId) {
              const userId = params.args.where?.userId || params.args.data?.userId;
              await AutoInvalidator.user(userId);
            }
            break;
        }
      } catch (error) {
        console.error('Prisma cache middleware error:', error);
        // Don't fail the database operation if cache invalidation fails
      }
    }

    return result;
  };
}

/**
 * Express/Next.js middleware for automatic cache headers
 */
export function getCacheHeaders(type: 'static' | 'dynamic' | 'no-cache' | 'api') {
  switch (type) {
    case 'static':
      return {
        'Cache-Control': 'public, max-age=31536000, immutable',
      };
    case 'dynamic':
      return {
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
      };
    case 'api':
      return {
        'Cache-Control': 'public, max-age=60, stale-while-revalidate=120',
      };
    case 'no-cache':
    default:
      return {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      };
  }
}
