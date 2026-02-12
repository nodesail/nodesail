import { NextRequest, NextResponse } from 'next/server';

/**
 * Security middleware to add security headers and basic protection
 */
export function withSecurityHeaders(response: NextResponse): NextResponse {
  // Security headers
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  
  // Content Security Policy (basic)
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // Note: unsafe-inline/eval should be removed in production
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    "connect-src 'self' https:",
    "frame-ancestors 'none'"
  ].join('; ');
  
  response.headers.set('Content-Security-Policy', csp);
  
  return response;
}

/**
 * Rate limiting configuration
 */
export const rateLimitConfig = {
  // Authentication endpoints - stricter limits
  '/api/auth/login': { limit: 5, window: 900 }, // 5 attempts per 15 minutes
  '/api/auth/register': { limit: 3, window: 3600 }, // 3 attempts per hour
  '/api/auth/forgot-password': { limit: 3, window: 3600 }, // 3 attempts per hour
  
  // General API endpoints
  '/api/': { limit: 100, window: 60 }, // 100 requests per minute
  
  // Public endpoints
  '/api/pricing': { limit: 200, window: 60 }, // 200 requests per minute
};

/**
 * Check if request is from a suspicious source
 */
export function isSuspiciousRequest(request: NextRequest): boolean {
  const userAgent = request.headers.get('user-agent') || '';
  const referer = request.headers.get('referer') || '';
  
  // Get client IP
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || 
             request.headers.get('x-real-ip') || 
             'unknown';
  
  // Whitelist localhost/internal IPs
  if (ip === '127.0.0.1' || ip === '::1' || ip === 'localhost' || ip.startsWith('10.') || ip.startsWith('172.') || ip.startsWith('192.168.')) {
    return false;
  }
  
  // Whitelist legitimate monitoring and service bots
  const legitimateBots = [
    'Better Stack Better Uptime Bot',
    'UptimeRobot',
    'Pingdom',
    'StatusCake',
    'Site24x7',
    'Googlebot',
    'Bingbot',
    'facebookexternalhit',
    'Twitterbot',
    'LinkedInBot',
    'WhatsApp',
    'Slackbot',
    '2ip bot' // IP lookup bot
  ];
  
  const isLegitimateBot = legitimateBots.some(bot => 
    userAgent.toLowerCase().includes(bot.toLowerCase())
  );
  
  // If it's a legitimate bot, don't flag as suspicious
  if (isLegitimateBot) {
    return false;
  }
  
  // Basic bot detection for potentially malicious bots
  const suspiciousUserAgents = [
    'python-requests', 'crawler', 'spider', 'scraper'
  ];
  
  const isSuspiciousUA = suspiciousUserAgents.some(agent => 
    userAgent.toLowerCase().includes(agent)
  );
  
  // Check for missing common headers
  const hasAccept = request.headers.has('accept');
  const hasAcceptLanguage = request.headers.has('accept-language');
  
  return isSuspiciousUA || (!hasAccept && !hasAcceptLanguage);
}

/**
 * Validate request origin for sensitive operations
 */
export function validateOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  
  if (!origin) {
    // Allow same-origin requests without origin header
    return true;
  }
  
  const allowedOrigins = [
    process.env.NEXT_PUBLIC_APP_URL,
    `https://${host}`,
    `http://${host}`,
    process.env.ECHO_SITE_URL
  ].filter(Boolean);
  
  return allowedOrigins.includes(origin);
}