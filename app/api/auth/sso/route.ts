import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options';
// Dynamic import to avoid build-time errors
const getAuthHelpers = () => {
  // Always use mock implementation to avoid build-time module resolution issues
  console.warn('Using mock auth helpers implementation');
  return {
    APPS: {
      payment: 'Payment App',
      echo: 'Echo App',
      community: 'Community App'
    },
    generateSSORedirectUrl: async (targetApp: string, userId: string, email: string, name: string, role: string, redirectPath?: string) => {
      // Generate a mock SSO URL
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      const ssoUrl = new URL('/api/auth/sso-callback', baseUrl);
      ssoUrl.searchParams.set('token', 'mock-token');
      ssoUrl.searchParams.set('userId', userId);
      ssoUrl.searchParams.set('email', email);
      ssoUrl.searchParams.set('name', name);
      ssoUrl.searchParams.set('role', role);
      if (redirectPath) {
        ssoUrl.searchParams.set('redirect', redirectPath);
      }
      return ssoUrl.toString();
    }
  };
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const targetApp = searchParams.get('app');
    const redirectPath = searchParams.get('redirect');

    const { APPS } = getAuthHelpers();
    if (!targetApp || !APPS[targetApp]) {
      return NextResponse.json({ error: 'Invalid target application' }, { status: 400 });
    }

    // Get current session
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      // Redirect to login with return URL
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('callbackUrl', request.url);
      return NextResponse.redirect(loginUrl);
    }

    // Generate SSO redirect URL
    const { generateSSORedirectUrl } = getAuthHelpers();
    const ssoUrl = await generateSSORedirectUrl(
      targetApp,
      session.user.id,
      session.user.email!,
      session.user.name || 'User',
      session.user.role || 'user',
      redirectPath || undefined
    );

    return NextResponse.redirect(ssoUrl);
  } catch (error) {
    console.error('SSO redirect error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { targetApp, redirectPath } = body;

    const { APPS } = getAuthHelpers();
    if (!targetApp || !APPS[targetApp]) {
      return NextResponse.json({ error: 'Invalid target application' }, { status: 400 });
    }

    // Get current session
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    // Generate SSO redirect URL
    const { generateSSORedirectUrl } = getAuthHelpers();
    const ssoUrl = await generateSSORedirectUrl(
      targetApp,
      session.user.id,
      session.user.email!,
      session.user.name || 'User',
      session.user.role || 'user',
      redirectPath
    );

    return NextResponse.json({ redirectUrl: ssoUrl });
  } catch (error) {
    console.error('SSO API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}