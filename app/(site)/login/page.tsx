"use client";

import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react"; // Import Loader2 icon

// Component that uses useSearchParams
function LoginRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams?.get('from');

  useEffect(() => {
    // Redirect to the new auth login page, preserving the from parameter
    const redirectPath = from 
      ? `/auth/login?from=${encodeURIComponent(from)}`
      : "/auth/login";
    
    router.replace(redirectPath);
  }, [router, from]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <Loader2 className="h-12 w-12 animate-spin text-blue-500 mb-4" />
      <p className="text-lg font-medium">Redirecting to login...</p>
      <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Please wait while we securely redirect you.</p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginRedirect />
    </Suspense>
  );
}