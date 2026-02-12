"use client";

import { Button } from "@/components/ui/button";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { useSearchParams } from "next/navigation";

// Google Icon SVG Component (monochrome)
const GoogleIcon = () => (
  <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="currentColor"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="currentColor"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="currentColor"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="currentColor"
    />
  </svg>
);

// GitHub Icon SVG Component
const GitHubIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z"
      fill="#181717"
      className="dark:fill-white"
    />
  </svg>
);

interface SocialButtonsProps {
  callbackUrl?: string;
  onSuccess?: () => void;
  label?: string;
}

export function SocialButtons({
  callbackUrl = "/",
  onSuccess,
  label = "Sign in"
}: SocialButtonsProps) {
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const searchParams = useSearchParams();
  
  // Support app authentication flow parameters
  const isSupportAuth = searchParams?.get('support_auth') === 'true';
  const supportRedirect = searchParams?.get('support_redirect');
  const supportState = searchParams?.get('support_state');

  const handleSocialLogin = async (provider: string) => {
    try {
      setIsLoading(provider);
      console.log(`Starting ${provider} authentication flow`);
      
      // Handle support authentication flow
      if (isSupportAuth && supportRedirect && supportState) {
        console.log(`Support auth flow detected for ${provider} login`);
        
        // Create a callback URL to the authorize endpoint with the support parameters
        const authCallbackUrl = new URL('/api/auth/support/authorize', window.location.origin);
        authCallbackUrl.searchParams.set('redirect_uri', supportRedirect);
        authCallbackUrl.searchParams.set('state', supportState);
        
        await signIn(provider, {
          callbackUrl: authCallbackUrl.toString(),
          redirect: true // Use direct redirect for support auth flow
        });
        return;
      }
      
      // Standard authentication flow
      // Use callbackUrl and let NextAuth handle the redirect automatically
      const cleanCallbackUrl = callbackUrl.startsWith('/') 
        ? callbackUrl 
        : `/${callbackUrl}`;
      
      console.log(`Authentication provider: ${provider}, redirecting to: ${cleanCallbackUrl}`);
      
      // Let NextAuth handle the redirect automatically
      await signIn(provider, {
        callbackUrl: cleanCallbackUrl,
        redirect: true, // Let NextAuth handle the redirect
      });
    } catch (error) {
      console.error(`Error during ${provider} sign in:`, error);
    } finally {
      setIsLoading(null);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="flex gap-4 w-full">
        <Button
          type="button"
          className="flex-1 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 py-2 h-11 rounded-lg transition-all duration-200 hover:shadow-md hover:scale-[1.02] active:scale-[0.98]"
          onClick={() => handleSocialLogin("google")}
          disabled={isLoading !== null}
        >
          {isLoading === "google" ? (
            <span className="flex items-center justify-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              <span>Signing in...</span>
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <GoogleIcon />
              <span className="font-medium">Google</span>
            </span>
          )}
        </Button>
        
        <Button
          type="button"
          className="flex-1 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 py-2 h-11 rounded-lg transition-all duration-200 hover:shadow-md hover:scale-[1.02] active:scale-[0.98]"
          onClick={() => handleSocialLogin("github")}
          disabled={isLoading !== null}
        >
          {isLoading === "github" ? (
            <span className="flex items-center justify-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              <span>Signing in...</span>
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <GitHubIcon />
              <span className="font-medium">GitHub</span>
            </span>
          )}
        </Button>
      </div>
    </div>
  );
} 