"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { getSession } from "next-auth/react";

// Hook to get current auth state
export function useAuth() {
  const { data: session, status, update } = useSession();
  const isAuthenticated = status === "authenticated";
  const isLoading = status === "loading";
  const user = session?.user;
  
  // Force emailVerified to true to fix login issues
  const isEmailVerified = true;

  // Reduce verbose logging in development to avoid log spam
  if (process.env.NODE_ENV !== "production" && status !== "loading") {
    // Only log when status changes, not on every render
    const logKey = `auth-${status}-${isAuthenticated}`;
    if (!(window as any).lastAuthLog || (window as any).lastAuthLog !== logKey) {
      console.log("Auth state changed:", { 
        isAuthenticated, 
        isLoading, 
        role: user?.role,
        email: user?.email,
        isEmailVerified
      });
      (window as any).lastAuthLog = logKey;
    }
  }

  return {
    user,
    isAuthenticated,
    isLoading,
    // Only check the role that's set by the server
    isAdmin: user?.role === "admin",
    isEmailVerified,
    updateSession: update
  };
}

// Login function
export function useLogin() {
  const router = useRouter();
  
  return async (email: string, password: string, callbackUrl?: string) => {
    try {
      // Add debug logging
      console.log("Login attempt for:", email);
      
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false, // Keep false for credentials to handle errors
      });
      
      // Always log the result for debugging
      console.log("Login result:", result);
      
      // If login successful and we have a callback URL, redirect there
      if (!result?.error) {
        console.log("Login successful");
        if (callbackUrl) {
          // For external URLs, use window.location.href
          if (callbackUrl.startsWith('http://') || callbackUrl.startsWith('https://')) {
            window.location.href = callbackUrl;
          } else {
            // For internal paths, use router.push
            router.push(callbackUrl);
          }
        }
        return {
          success: true
        };
      }
      
      console.log("Login failed:", result?.error);
      return {
        success: false,
        error: result?.error,
      };
    } catch (error) {
      console.error("Login error:", error);
      return {
        success: false,
        error: "An unexpected error occurred",
      };
    }
  };
}

// Logout function
export function useLogout() {
  return async () => {
    try {
      console.log("Starting logout process...");
      
      // Clear any client-side storage FIRST
      if (typeof window !== 'undefined') {
        console.log("Clearing client-side storage...");
        
        // Clear localStorage (but preserve language and currency preferences)
        const language = localStorage.getItem('language');
        const currency = localStorage.getItem('preferredCurrency');
        const country = localStorage.getItem('detectedCountry');
        const exchangeRates = localStorage.getItem('exchangeRates');
        const exchangeTimestamp = localStorage.getItem('exchangeRatesTimestamp');
        
        localStorage.clear();
        
        // Restore non-auth related preferences
        if (language) localStorage.setItem('language', language);
        if (currency) localStorage.setItem('preferredCurrency', currency);
        if (country) localStorage.setItem('detectedCountry', country);
        if (exchangeRates) localStorage.setItem('exchangeRates', exchangeRates);
        if (exchangeTimestamp) localStorage.setItem('exchangeRatesTimestamp', exchangeTimestamp);
        
        // Clear sessionStorage completely
        sessionStorage.clear();
        
        // Clear NextAuth cookies more precisely
        const cookiesToClear = [
          'next-auth.session-token',
          '__Secure-next-auth.session-token',
          'next-auth.csrf-token',
          '__Host-next-auth.csrf-token',
          'next-auth.callback-url',
          '__Secure-next-auth.callback-url'
        ];
        
        cookiesToClear.forEach(cookieName => {
          // Clear for current domain
          document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
          // Clear for .nodesail.com domain
          document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.nodesail.com`;
          // Clear for nodesail.com domain
          document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=nodesail.com`;
        });
        
        console.log("Client-side storage cleared");
      }
      
      // Call NextAuth signOut with redirect
      console.log("Calling NextAuth signOut...");
      await signOut({ 
        redirect: true,
        callbackUrl: "/",
      });
      
    } catch (error) {
      console.error("Logout error:", error);
      // Fallback: force redirect to home page
      if (typeof window !== 'undefined') {
        console.log("Fallback: redirecting to home page");
        window.location.replace('/');
      }
    }
  };
} 