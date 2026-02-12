import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth/auth-options'
import { performLogoutCleanup, clearAllUserSessions } from '@/lib/auth/logout-utils'

async function performLogout(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const returnUrl = searchParams.get('returnUrl');
  
  // Get the current session
  const session = await getServerSession(authOptions);
  
  const cookiesToClear = [
    'next-auth.session-token',
    '__Secure-next-auth.session-token',
    'next-auth.csrf-token',
    '__Host-next-auth.csrf-token',
    'next-auth.callback-url',
    '__Secure-next-auth.callback-url',
    // SSO session cookies used by sub-apps (support, echo, community, etc.)
    'nodesail.session',
    'nodesail.sid'
  ];
  
  if (session?.user?.id) {
    const userId = session.user.id;
    console.log(`Processing global logout for user: ${userId}`);

    // Perform comprehensive logout cleanup
    try {
      await performLogoutCleanup(userId);
      await clearAllUserSessions(userId);
      console.log(`✅ Logout cleanup completed for user: ${userId}`);
    } catch (error) {
      console.error('Logout cleanup error:', error);
    }
  }
  
  return { cookiesToClear, returnUrl };
}

export async function POST(request: NextRequest) {
  try {
    const { cookiesToClear, returnUrl } = await performLogout(request);
    
    const response = NextResponse.json({ 
      success: true, 
      message: 'Logged out successfully',
      returnUrl: returnUrl || '/'
    });
    
    // Clear all cookies
    cookiesToClear.forEach(cookieName => {
      response.cookies.set(cookieName, '', {
        expires: new Date(0),
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      });
      
      if (process.env.NODE_ENV === 'production') {
        response.cookies.set(cookieName, '', {
          expires: new Date(0),
          path: '/',
          httpOnly: true,
          secure: true,
          sameSite: 'lax',
          domain: '.nodesail.com'
        });
      }
    });
    
    return response;
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Logout failed'
    }, { status: 500 });
  }
}

// Add GET handler for redirect-based global logout
export async function GET(request: NextRequest) {
  try {
    const { cookiesToClear, returnUrl } = await performLogout(request);
    
    // Create redirect response
    const redirectTarget = returnUrl || new URL('/auth/login', request.url).toString();
    const response = NextResponse.redirect(redirectTarget);
    
    // Clear all cookies
    cookiesToClear.forEach(cookieName => {
      response.cookies.set(cookieName, '', {
        expires: new Date(0),
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      });
      
      if (process.env.NODE_ENV === 'production') {
        response.cookies.set(cookieName, '', {
          expires: new Date(0),
          path: '/',
          httpOnly: true,
          secure: true,
          sameSite: 'lax',
          domain: '.nodesail.com'
        });
      }
    });
    
    console.log(`✅ Global logout completed, redirecting to: ${redirectTarget}`);
    
    return response;
  } catch (error) {
    console.error('Logout redirect error:', error);
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }
}