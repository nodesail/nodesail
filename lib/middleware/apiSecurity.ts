import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth/auth-options';

/**
 * API Security middleware for protecting sensitive endpoints
 */
export function withApiSecurity(
  handler: (req: NextRequest, context?: any) => Promise<NextResponse>,
  options: {
    requireAuth?: boolean;
    requireAdmin?: boolean;
    validateOrigin?: boolean;
  } = {}
) {
  return async (req: NextRequest, context?: any) => {
    try {

      // Origin validation for non-GET requests
      if (options.validateOrigin && req.method !== 'GET') {
        const origin = req.headers.get('origin');
        const host = req.headers.get('host');
        
        if (origin && !isValidOrigin(origin, host)) {
          return NextResponse.json(
            { error: 'Invalid origin' },
            { status: 403 }
          );
        }
      }

      // Authentication check
      if (options.requireAuth || options.requireAdmin) {
        const session = await getServerSession(authOptions);
        
        if (!session?.user) {
          return NextResponse.json(
            { error: 'Authentication required' },
            { status: 401 }
          );
        }

        // Admin check
        if (options.requireAdmin && session.user.role !== 'admin') {
          return NextResponse.json(
            { error: 'Admin access required' },
            { status: 403 }
          );
        }
      }

      // Input validation
      if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
        const contentType = req.headers.get('content-type');
        
        if (contentType && contentType.includes('application/json')) {
          try {
            const body = await req.clone().json();
            
            // Basic XSS prevention
            if (containsSuspiciousContent(JSON.stringify(body))) {
              return NextResponse.json(
                { error: 'Invalid content detected' },
                { status: 400 }
              );
            }
          } catch (error) {
            return NextResponse.json(
              { error: 'Invalid JSON' },
              { status: 400 }
            );
          }
        }
      }

      // Call the original handler
      const response = await handler(req, context);
      
      // Add security headers to response
      response.headers.set('X-Content-Type-Options', 'nosniff');
      response.headers.set('X-Frame-Options', 'DENY');
      
      return response;
      
    } catch (error) {
      console.error('API Security middleware error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  };
}

/**
 * Check if origin is valid
 */
function isValidOrigin(origin: string, host: string | null): boolean {
  const allowedOrigins = [
    process.env.NEXT_PUBLIC_APP_URL,
    host ? `https://${host}` : null,
    host ? `http://${host}` : null
  ].filter(Boolean) as string[];
  
  return allowedOrigins.includes(origin);
}

/**
 * Basic XSS and injection detection
 */
function containsSuspiciousContent(content: string): boolean {
  const suspiciousPatterns = [
    /<script[^>]*>.*?<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /<iframe[^>]*>.*?<\/iframe>/gi,
    /eval\s*\(/gi,
    /expression\s*\(/gi,
    /vbscript:/gi,
    /data:text\/html/gi
  ];
  
  return suspiciousPatterns.some(pattern => pattern.test(content));
}

/**
 * Sanitize input data
 */
export function sanitizeInput(input: any): any {
  if (typeof input === 'string') {
    return input
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  }
  
  if (Array.isArray(input)) {
    return input.map(sanitizeInput);
  }
  
  if (typeof input === 'object' && input !== null) {
    const sanitized: any = {};
    for (const [key, value] of Object.entries(input)) {
      sanitized[key] = sanitizeInput(value);
    }
    return sanitized;
  }
  
  return input;
}