'use client';

import { useState, useEffect, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MailCheck, RefreshCw } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth/hooks";
import axios from "axios";

export default function VerifyPage() {
  return (
    <Suspense fallback={<VerifyPageSkeleton />}>
      <VerifyContent />
    </Suspense>
  );
}

function VerifyPageSkeleton() {
  return (
    <div className="flex-grow flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="animate-pulse space-y-4">
          <div className="h-4 w-32 mx-auto bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-8 w-48 mx-auto bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
        </div>
      </div>
    </div>
  );
}

function VerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlEmail = searchParams?.get('email') || '';
  const { user } = useAuth();
  
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState(urlEmail);
  const [verificationCode, setVerificationCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendError, setResendError] = useState('');
  const [resendSuccess, setResendSuccess] = useState('');
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setMounted(true);
    const isDarkMode = document.documentElement.classList.contains('dark') ||
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDark(isDarkMode);
  }, []);
  
  useEffect(() => {
    if (!urlEmail && user?.email) {
      setEmail(user.email);
    }
  }, [urlEmail, user?.email]);
  
  const handleResendCode = async () => {
    setResendLoading(true);
    setResendError('');
    setResendSuccess('');

    try {
      await axios.post('/api/auth/resend-verification', { email });
      setResendSuccess('Verification code has been resent to your email.');
    } catch (error: any) {
      if (error.response?.data?.error && error.response.data.error.includes('Please wait')) {
        setResendError(error.response.data.error);
      } else {
        setResendError('Failed to resend verification code. Please try again.');
      }
    } finally {
      setResendLoading(false);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      setError("Email is missing. Please go back to the registration page.");
      return;
    }
    
    if (!verificationCode) {
      setError("Please enter the verification code from your email.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: verificationCode }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setSuccess(true);
        setTimeout(() => router.push('/dashboard'), 3000);
      } else {
        setError(data.error || "Invalid verification code");
      }
    } catch (error) {
      setError("An error occurred. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!mounted) {
    return <VerifyPageSkeleton />;
  }
  
  if (success) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="flex justify-center mb-6">
          <Link href="/" className="cursor-pointer group">
            <div className="relative transition-all duration-300 group-hover:scale-105">
              <svg viewBox="0 0 708.07 79.81" className="h-4 w-auto" aria-label="Nodesail Logo">
                <path fill={isDark ? "#ffffff" : "#326CE5"} d="m67.47,79.8v-41.89c0-9.11-4.64-13.59-13.91-13.59h-26.7v55.48H0V.01h54.2C80.42.01,94.17,13.92,94.17,38.06v41.73h-26.7Z" />
                <path fill={isDark ? "#ffffff" : "#326CE5"} d="m148.03,79.8c-24.43,0-42.23-16.08-42.23-39.89S123.6,0,148.03,0h11.54c24.31,0,42.11,16.08,42.11,39.89s-17.8,39.89-42.11,39.89h-11.54Zm13.01-20.62c11.17,0,19.27-7.86,19.27-19.27s-8.1-19.4-19.27-19.4h-14.48c-11.17,0-19.4,7.86-19.4,19.4s8.1,19.27,19.4,19.27h14.48Z" />
                <path fill={isDark ? "#ffffff" : "#326CE5"} d="m213.24,79.8V.01h45.91c24.3,0,42.1,16.08,42.1,39.9s-17.8,39.9-42.1,39.9h-45.91Zm47.38-20.62c11.17,0,19.15-7.86,19.15-19.27s-7.98-19.4-19.15-19.4h-25.9v38.67h25.9Z" />
                <polygon fill={isDark ? "#ffffff" : "#326CE5"} points="389.63 20.5 389.63 .01 312.91 0 312.91 79.8 389.63 79.8 389.63 59.17 334.4 59.17 334.4 48.14 378.14 48.14 378.14 31.18 334.4 31.18 334.4 20.51 389.63 20.5" />
                <path fill={isDark ? "#ffffff" : "#326CE5"} d="m401.3,79.8v-21.08h58.07c2.98,0,5.12-1.89,5.12-5.21s-2.14-5.33-5.12-5.33h-32.45c-14.9,0-25.62-9.81-25.62-24.02S412.02.01,426.92.01h60.59s0,21.07,0,21.07h-58.9c-3.04,0-5.11,1.82-5.11,5.21s2.07,5.33,5.11,5.33h33.33c14.92,0,25.55,9.85,25.55,23.96s-10.63,24.21-25.55,24.21h-60.64Z" />
                <path fill={isDark ? "#ffffff" : "#326CE5"} d="m604.73,79.81V.02h21.48v79.79h-21.48Z" />
                <path fill={isDark ? "#ffffff" : "#326CE5"} d="m637.86,79.81V.02h21.6v59.17h48.61v20.62h-70.22Z" />
                <polygon fill={isDark ? "#ffffff" : "#326CE5"} points="548.97 0 548.86 .04 531.56 .04 531.56 .04 487.51 79.81 511.21 79.81 540.53 25.49 554.05 50.47 563.13 67.54 569.76 79.81 593.08 79.81 548.97 0" />
              </svg>
            </div>
          </Link>
        </div>
        
        <h1 className="text-2xl font-light text-center text-gray-900/70 dark:text-white/70 mb-4">
          Email Verified!
        </h1>
        
        <div className="w-full max-w-md overflow-hidden shadow-2xl rounded-lg">
          <div className="w-full p-10 bg-[rgba(var(--bg-color),0.8)] backdrop-blur-sm border border-[rgba(var(--primary),0.1)] rounded-lg text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="bg-green-100 dark:bg-green-900/30 p-4 rounded-full">
                <MailCheck className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <p className="text-green-600 dark:text-green-400 mb-4">
              Your email has been successfully verified.
            </p>
            <p className="text-sm dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">
              Redirecting to your dashboard...
            </p>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex-grow flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="flex justify-center mb-6">
        <Link href="/" className="cursor-pointer group">
          <div className="relative transition-all duration-300 group-hover:scale-105">
            <svg viewBox="0 0 708.07 79.81" className="h-4 w-auto" aria-label="Nodesail Logo">
              <path fill={isDark ? "#ffffff" : "#326CE5"} d="m67.47,79.8v-41.89c0-9.11-4.64-13.59-13.91-13.59h-26.7v55.48H0V.01h54.2C80.42.01,94.17,13.92,94.17,38.06v41.73h-26.7Z" />
              <path fill={isDark ? "#ffffff" : "#326CE5"} d="m148.03,79.8c-24.43,0-42.23-16.08-42.23-39.89S123.6,0,148.03,0h11.54c24.31,0,42.11,16.08,42.11,39.89s-17.8,39.89-42.11,39.89h-11.54Zm13.01-20.62c11.17,0,19.27-7.86,19.27-19.27s-8.1-19.4-19.27-19.4h-14.48c-11.17,0-19.4,7.86-19.4,19.4s8.1,19.27,19.4,19.27h14.48Z" />
              <path fill={isDark ? "#ffffff" : "#326CE5"} d="m213.24,79.8V.01h45.91c24.3,0,42.1,16.08,42.1,39.9s-17.8,39.9-42.1,39.9h-45.91Zm47.38-20.62c11.17,0,19.15-7.86,19.15-19.27s-7.98-19.4-19.15-19.4h-25.9v38.67h25.9Z" />
              <polygon fill={isDark ? "#ffffff" : "#326CE5"} points="389.63 20.5 389.63 .01 312.91 0 312.91 79.8 389.63 79.8 389.63 59.17 334.4 59.17 334.4 48.14 378.14 48.14 378.14 31.18 334.4 31.18 334.4 20.51 389.63 20.5" />
              <path fill={isDark ? "#ffffff" : "#326CE5"} d="m401.3,79.8v-21.08h58.07c2.98,0,5.12-1.89,5.12-5.21s-2.14-5.33-5.12-5.33h-32.45c-14.9,0-25.62-9.81-25.62-24.02S412.02.01,426.92.01h60.59s0,21.07,0,21.07h-58.9c-3.04,0-5.11,1.82-5.11,5.21s2.07,5.33,5.11,5.33h33.33c14.92,0,25.55,9.85,25.55,23.96s-10.63,24.21-25.55,24.21h-60.64Z" />
              <path fill={isDark ? "#ffffff" : "#326CE5"} d="m604.73,79.81V.02h21.48v79.79h-21.48Z" />
              <path fill={isDark ? "#ffffff" : "#326CE5"} d="m637.86,79.81V.02h21.6v59.17h48.61v20.62h-70.22Z" />
              <polygon fill={isDark ? "#ffffff" : "#326CE5"} points="548.97 0 548.86 .04 531.56 .04 531.56 .04 487.51 79.81 511.21 79.81 540.53 25.49 554.05 50.47 563.13 67.54 569.76 79.81 593.08 79.81 548.97 0" />
            </svg>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-40 blur-[8px] bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-500 dark:from-blue-400 dark:via-indigo-300 dark:to-purple-400 rounded-md transition-all duration-300 -z-10"></div>
          </div>
        </Link>
      </div>
       
      <h1 className="text-2xl font-light text-center text-gray-900/70 dark:text-white/70 mb-4">
        Verify your email
      </h1>
      
      <div className="w-full max-w-md overflow-hidden shadow-2xl rounded-lg">
        <div className="w-full p-10 bg-[rgba(var(--bg-color),0.8)] backdrop-blur-sm border border-[rgba(var(--primary),0.1)] rounded-lg">
          <div className="space-y-6">
            <p className="text-sm text-center dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">
              {email ? (
                <>We've sent a 6-digit verification code to <strong className="text-gray-800 dark:text-gray-200">{email}</strong></>
              ) : 'Enter your verification code'}
            </p>
            
            {error && (
              <div className="text-red-600 dark:text-red-400 text-sm text-center py-2">
                {error}
              </div>
            )}
            
            {resendError && (
              <div className="text-red-600 dark:text-red-400 text-sm text-center py-2">
                {resendError}
              </div>
            )}
            
            {resendSuccess && (
              <p className="text-green-600 dark:text-green-400 text-sm text-center">
                {resendSuccess}
              </p>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code" className="sr-only">Verification Code</Label>
                <Input
                  id="code"
                  placeholder="Enter 6-digit code"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                  maxLength={6}
                  className="text-center py-6 text-2xl tracking-widest font-semibold bg-transparent border-[rgba(var(--primary),0.2)] focus:border-[rgb(var(--primary))]"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                />
              </div>
              
              <Button 
                type="submit" 
                className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-medium rounded-md transition-colors" 
                disabled={isLoading || verificationCode.length !== 6}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <RefreshCw className="h-4 w-4 animate-spin" /> Verifying...
                  </span>
                ) : (
                  "Verify Email"
                )}
              </Button>
            </form>
            
            <div className="text-center">
              <p className="text-sm dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">
                Didn't receive a code?{" "}
                <button 
                  type="button"
                  className="font-medium text-[rgb(var(--primary))] hover:underline disabled:opacity-50" 
                  onClick={handleResendCode}
                  disabled={resendLoading}
                >
                  {resendLoading ? "Sending..." : "Resend Code"}
                </button>
              </p>
              <p className="mt-2 text-xs dark:text-[rgba(var(--cloud-white),0.5)] text-[rgba(var(--deep-sea),0.5)]">
                Please check your spam or junk folder if you don't see the email in your inbox.
              </p>
            </div>
            
            <div className="mt-8 text-center">
              <p className="text-sm dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">
                <Link
                  href="/auth/login"
                  className="font-medium text-[rgb(var(--primary))] hover:underline"
                >
                  Back to Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Footer Links */}
      <div className="mt-6 text-center">
        <div className="flex items-center justify-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
          <a href="/terms" className="hover:text-blue-500 hover:underline transition-colors">
            Terms of Service
          </a>
          <span className="text-gray-300 dark:text-gray-600">•</span>
          <a href="/privacy" className="hover:text-blue-500 hover:underline transition-colors">
            Privacy Policy
          </a>
          <span className="text-gray-300 dark:text-gray-600">•</span>
          <a href="https://support.nodesail.com" target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 hover:underline transition-colors">
            Support
          </a>
        </div>
      </div>
    </div>
  );
}
