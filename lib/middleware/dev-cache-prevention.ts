/**
 * Development Cache Prevention Middleware
 * 
 * Prevents aggressive caching in development mode to avoid:
 * - Stale component issues
 * - Webpack module federation errors
 * - Hydration mismatches
 * - HMR (Hot Module Replacement) problems
 */

import { NextRequest, NextResponse } from 'next/server';

/**
 * Add no-cache headers to development responses
 */
export function addDevCacheHeaders(response: NextResponse): NextResponse {
  if (process.env.NODE_ENV !== 'development') {
    return response;
  }

  // Aggressive no-cache headers for development
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
  response.headers.set('Pragma', 'no-cache');
  response.headers.set('Expires', '0');
  response.headers.set('Surrogate-Control', 'no-store');
  
  // Prevent CDN caching
  response.headers.set('CDN-Cache-Control', 'no-store');
  response.headers.set('Cloudflare-CDN-Cache-Control', 'no-store');
  response.headers.set('Vercel-CDN-Cache-Control', 'no-store');
  
  // Add ETag to help with change detection
  response.headers.set('ETag', `dev-${Date.now()}`);
  
  // Vary header to prevent caching variations
  response.headers.set('Vary', '*');

  return response;
}

/**
 * Middleware to prevent caching in development
 */
export function devCachePreventionMiddleware(request: NextRequest) {
  // Only apply in development
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.next();
  }

  const response = NextResponse.next();
  return addDevCacheHeaders(response);
}

/**
 * Check if request is for a static asset
 */
export function isStaticAsset(pathname: string): boolean {
  const staticExtensions = [
    '.js', '.css', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico',
    '.woff', '.woff2', '.ttf', '.eot', '.webp', '.avif', '.mp4', '.webm'
  ];
  
  return staticExtensions.some(ext => pathname.endsWith(ext));
}

/**
 * Check if request is for Next.js internal routes
 */
export function isNextInternalRoute(pathname: string): boolean {
  return pathname.startsWith('/_next/') || 
         pathname.startsWith('/__next') ||
         pathname.startsWith('/api/__next');
}

/**
 * Get cache-busting query parameter
 */
export function getCacheBuster(): string {
  return `_v=${Date.now()}`;
}

/**
 * Add cache buster to URL
 */
export function addCacheBusterToUrl(url: string): string {
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}${getCacheBuster()}`;
}
