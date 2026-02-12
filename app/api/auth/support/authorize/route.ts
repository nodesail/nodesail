import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { generateOAuthState, storeOAuthState } from "@/lib/auth/oauth-support";
import { authOptions } from "@/lib/auth/auth-options";

/**
 * GET /api/auth/support/authorize
 * OAuth 2.0 authorization endpoint for the support app
 */
export async function GET(request: NextRequest) {
  try {
    // Get current session - if not logged in, redirect to login
    const session = await getServerSession(authOptions);
    
    // Get redirect_uri from query string
    const searchParams = request.nextUrl.searchParams;
    const redirectUri = searchParams.get('redirect_uri');
    const stateParam = searchParams.get('state');
    
    if (!redirectUri) {
      return NextResponse.json({ error: "Missing redirect_uri parameter" }, { status: 400 });
    }
    
    if (!session || !session.user) {
      console.log("No session found, redirecting to login with callback");
      
      // Store the state and redirect_uri for after login if provided
      let state = stateParam;
      if (!state) {
        // Generate a new state if one wasn't provided
        state = generateOAuthState();
        await storeOAuthState(state, redirectUri);
      } else {
        // Ensure the existing state is stored
        await storeOAuthState(state, redirectUri);
      }
      
      // Use the proper app URL from environment variables instead of request.nextUrl.origin
      // This prevents issues with Docker's 0.0.0.0 hostname binding
      const appUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL;
      
      if (!appUrl) {
        console.error("NEXTAUTH_URL and NEXT_PUBLIC_APP_URL are not set. This will cause redirect issues in production.");
        return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
      }
      
      const loginRedirectUrl = new URL(`/auth/login`, appUrl);
      
      // Add special parameter to indicate this is a support app auth flow
      loginRedirectUrl.searchParams.set('support_auth', 'true');
      loginRedirectUrl.searchParams.set('support_redirect', redirectUri);
      loginRedirectUrl.searchParams.set('support_state', state);
      
      // Redirect to login page with our special parameters
      return NextResponse.redirect(loginRedirectUrl);
    }
    
    // User is authenticated, continue with standard flow
    
    // Generate and store state parameter if not provided
    const state = stateParam || generateOAuthState();
    await storeOAuthState(state, redirectUri);
    
    // User is authenticated, prepare redirect with user info
    const user = session.user;
    
    // Build the redirect URL with user info and state for CSRF protection
    const redirectUrl = new URL(redirectUri);
    redirectUrl.searchParams.append('state', state);
    redirectUrl.searchParams.append('user_id', user.id as string);
    redirectUrl.searchParams.append('email', user.email as string);
    redirectUrl.searchParams.append('name', user.name as string);
    redirectUrl.searchParams.append('role', user.role as string);
    
    console.log(`Redirecting authenticated user to support app: ${redirectUrl.toString()}`);
    
    // Redirect to the client application
    return NextResponse.redirect(redirectUrl);
    
  } catch (error) {
    console.error("Error in OAuth authorization:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
} 