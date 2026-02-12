/**
 * Cache Control Headers Utility
 * Helps prevent CDN caching of dynamic API responses
 */

export const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
  'Pragma': 'no-cache',
  'Expires': '0',
  'Surrogate-Control': 'no-store',
  'CDN-Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
} as const;

export const SHORT_CACHE_HEADERS = {
  'Cache-Control': 'public, max-age=60, stale-while-revalidate=120',
  'CDN-Cache-Control': 'public, max-age=60',
} as const;

export const LONG_CACHE_HEADERS = {
  'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
  'CDN-Cache-Control': 'public, max-age=3600',
} as const;

/**
 * Add no-cache headers to a NextResponse
 */
export function addNoCacheHeaders(headers: Headers): void {
  Object.entries(NO_CACHE_HEADERS).forEach(([key, value]) => {
    headers.set(key, value);
  });
}

/**
 * Add short cache headers to a NextResponse (1 minute)
 */
export function addShortCacheHeaders(headers: Headers): void {
  Object.entries(SHORT_CACHE_HEADERS).forEach(([key, value]) => {
    headers.set(key, value);
  });
}

/**
 * Add long cache headers to a NextResponse (1 hour)
 */
export function addLongCacheHeaders(headers: Headers): void {
  Object.entries(LONG_CACHE_HEADERS).forEach(([key, value]) => {
    headers.set(key, value);
  });
}

/**
 * Create a NextResponse with no-cache headers
 */
export function createNoCacheResponse(data: any, status: number = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...NO_CACHE_HEADERS,
    },
  });
}
