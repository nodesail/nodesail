"use client";

import { useState, useEffect } from "react";
import { useLogin } from "@/lib/auth/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { LogIn, AlertCircle, Eye, EyeOff, Ban } from "lucide-react";
import { SocialButtons } from "./SocialButtons";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

// Map error codes to user-friendly messages
const getErrorMessage = (errorCode: string): string => {
  const errorMessages: Record<string, string> = {
    CredentialsSignin: "Invalid email or password. Please try again.",
    ACCOUNT_SUSPENDED: "Your account has been suspended. Please contact support for assistance.",
    EmailSignin: "Error sending the login link. Try again later.",
    OAuthSignin: "Error in the OAuth signin process. Try again.",
    OAuthCallback: "Error in the OAuth callback process. Try again.",
    OAuthCreateAccount: "Error creating OAuth account. Try again later.",
    EmailCreateAccount: "Error creating your account. Try again later.",
    Callback: "Error during login callback. Try again later.",
    OAuthAccountNotLinked: "This email is already associated with another account.",
    default: "An error occurred during sign in. Please try again."
  };

  return errorMessages[errorCode] || errorMessages.default;
};

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const login = useLogin();
  
  // Get the 'from' parameter from the URL
  const fromPath = searchParams?.get('from') || "/dashboard";
  
  // Support app authentication flow parameters
  const isSupportAuth = searchParams?.get('support_auth') === 'true';
  const supportRedirect = searchParams?.get('support_redirect');
  const supportState = searchParams?.get('support_state');
  
  // Check for error in URL search params - used for NextAuth callbacks
  useEffect(() => {
    const errorParam = searchParams?.get('error');
    if (errorParam) {
      setError(getErrorMessage(errorParam));
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    // First check if user is suspended
    try {
      const suspensionCheck = await fetch('/api/auth/check-suspension', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      
      const { suspended } = await suspensionCheck.json();
      
      if (suspended) {
        setError("Your account has been suspended. Please contact support for assistance.");
        setIsLoading(false);
        return;
      }
    } catch (error) {
      console.error("Error checking suspension:", error);
      // Continue with login attempt even if check fails
    }

    // Determine the callback URL
    let callbackUrl = fromPath;
    if (isSupportAuth && supportRedirect && supportState) {
      // Construct the authorization URL with the support app parameters
      const authUrl = new URL('/api/auth/support/authorize', window.location.origin);
      authUrl.searchParams.set('redirect_uri', supportRedirect);
      authUrl.searchParams.set('state', supportState);
      callbackUrl = authUrl.toString();
    }

    const result = await login(email, password, callbackUrl);
    
    setIsLoading(false);
    
    if (!result.success) {
      setError(result.error ? getErrorMessage(result.error) : "Invalid email or password. Please try again.");
    }
    // Note: If successful, the login function handles the redirect
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };


  
  return (
    <div className="space-y-6 w-full max-w-xl mx-auto">
        
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="text-red-600 dark:text-red-400 text-sm text-center py-2">
            {error}
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="email" className="text-gray-700 dark:text-gray-300">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
            className="bg-transparent border-gray-300 dark:border-gray-700 focus:border-indigo-500 dark:focus:border-indigo-400"
            required
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-gray-700 dark:text-gray-300">Password</Label>
            <Button 
              variant="link" 
              className="px-0 font-normal h-auto text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300" 
              type="button"
              onClick={() => router.push('/auth/forgot-password')}
            >
              Forgot password?
            </Button>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              className="bg-transparent border-gray-300 dark:border-gray-700 focus:border-indigo-500 dark:focus:border-indigo-400 pr-10 [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
              style={{ WebkitTextSecurity: showPassword ? 'none' : undefined } as React.CSSProperties}
              required
            />
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              tabIndex={-1}
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
        <Button 
          type="submit" 
          className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-medium rounded-md transition-colors" 
          disabled={isLoading}
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span> Logging in...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <LogIn className="h-4 w-4" /> Login with Email
            </span>
          )}
        </Button>
      </form>
      
      {/* Divider */}
      <div className="flex items-center my-4">
        <div className="flex-1 h-px bg-gray-300 dark:bg-gray-600"></div>
        <div className="text-xs text-gray-500 dark:text-gray-400 font-medium px-4 uppercase">
          Or continue with
        </div>
        <div className="flex-1 h-px bg-gray-300 dark:bg-gray-600"></div>
      </div>
      
      {/* Social Login Buttons */}
      <SocialButtons 
        label="Login"
        callbackUrl={isSupportAuth && supportRedirect && supportState ? 
          (() => {
            const authUrl = new URL('/api/auth/support/authorize', window.location.origin);
            authUrl.searchParams.set('redirect_uri', supportRedirect);
            authUrl.searchParams.set('state', supportState);
            return authUrl.toString();
          })() : 
          fromPath
        }
      />
    </div>
  );
}