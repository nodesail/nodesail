import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  async function middleware(req) {
    const token = req.nextauth.token;
    const isAuth = !!token;
    const isAuthPage = req.nextUrl.pathname.startsWith('/auth');
    const isDashboard = req.nextUrl.pathname.startsWith('/dashboard');
    const isApiRoute = req.nextUrl.pathname.startsWith('/api');

    // Add cache control headers for API routes to prevent CDN caching
    if (isApiRoute) {
      const response = NextResponse.next();
      
      // Prevent CDN and browser caching for dynamic API routes
      response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0, s-maxage=0');
      response.headers.set('Pragma', 'no-cache');
      response.headers.set('Expires', '0');
      
      // Gcore CDN specific headers
      response.headers.set('Surrogate-Control', 'no-store');
      response.headers.set('CDN-Cache-Control', 'no-store');
      
      // Prevent transformation/optimization by CDN
      response.headers.set('X-Accel-Expires', '0');
      
      // Add Vary header to prevent caching variations
      response.headers.set('Vary', 'Accept-Encoding, Cookie, Authorization');
      
      return response;
    }

    // Check if user is suspended (stored in JWT token)
    if (isAuth && token && (token as any).suspended) {
      // User is suspended, force logout and redirect to login with error
      const response = NextResponse.redirect(
        new URL('/auth/login?error=ACCOUNT_SUSPENDED', req.url)
      );
      
      // Clear session cookies
      response.cookies.delete('next-auth.session-token');
      response.cookies.delete('__Secure-next-auth.session-token');
      
      return response;
    }

    // If user is authenticated and trying to access auth pages, redirect to dashboard
    // EXCEPT for SSO redirect pages (community-redirect, sso-redirect) which need authenticated users
    const isSSORedirect = req.nextUrl.pathname.startsWith('/auth/community-redirect') || 
                         req.nextUrl.pathname.startsWith('/auth/sso-redirect');
    
    if (isAuthPage && isAuth && !isSSORedirect) {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    // If user is not authenticated and trying to access dashboard, redirect to login
    // Free-tier is now public - authentication checked on submit
    if (isDashboard && !isAuth) {
      const callbackUrl = encodeURIComponent(req.nextUrl.pathname + req.nextUrl.search);
      return NextResponse.redirect(new URL(`/auth/login?callbackUrl=${callbackUrl}`, req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Allow access to auth pages without token
        if (req.nextUrl.pathname.startsWith('/auth')) {
          return true;
        }
        
        // Allow public API routes without token
        // These are needed for the public website to function
        const publicApiRoutes = [
          '/api/site-settings',
          '/api/pricing',
          '/api/locations',
          '/api/health',
          '/api/ping',
          '/api/free-tier/applications',
          '/api/free-tier/validity',
          '/api/chat',
          '/api/checkin-services',
        ];
        
        const isPublicApi = publicApiRoutes.some(route => 
          req.nextUrl.pathname.startsWith(route)
        );
        
        if (isPublicApi) {
          return true;
        }
        
        // Block suspended users
        if (token && (token as any).suspended) {
          return false;
        }
        
        // Require token for protected routes
        return !!token;
      },
    },
    pages: {
      signIn: '/auth/login',
    },
  }
);

// Protect these routes with authentication and add cache headers for API
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/auth/:path*',
    '/api/:path*', // Add API routes to middleware for cache control
    // /free-tier removed - now public, auth checked on submit
  ],
};
