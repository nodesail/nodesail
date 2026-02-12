"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function AuthSkeleton() {
  return (
    <div className="flex-grow flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Logo skeleton */}
      <div className="flex justify-center mb-6">
        <Skeleton className="h-4 w-32 bg-gray-200 dark:bg-gray-700" />
      </div>
       
      {/* Heading skeleton */}
      <Skeleton className="h-8 w-20 mb-4 bg-gray-200 dark:bg-gray-700" />
      
      <div className="w-full max-w-md overflow-hidden shadow-lg">
        {/* Form container skeleton */}
        <div className="w-full p-10 bg-[rgba(var(--bg-color),0.8)] backdrop-blur-sm border border-[rgba(var(--primary),0.1)]">
          <div className="space-y-6 w-full max-w-xl mx-auto">
            {/* Form fields skeleton */}
            <div className="space-y-4">
              {/* Error/success message skeleton (optional) */}
              <Skeleton className="h-4 w-full bg-gray-200 dark:bg-gray-700 opacity-0" />
              
              {/* Email field skeleton */}
              <div className="space-y-2">
                <Skeleton className="h-4 w-12 bg-gray-200 dark:bg-gray-700" />
                <Skeleton className="h-11 w-full bg-gray-200 dark:bg-gray-700" />
              </div>
              
              {/* Password field skeleton */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-16 bg-gray-200 dark:bg-gray-700" />
                  <Skeleton className="h-4 w-24 bg-gray-200 dark:bg-gray-700" />
                </div>
                <Skeleton className="h-11 w-full bg-gray-200 dark:bg-gray-700" />
              </div>
              
              {/* Submit button skeleton */}
              <Skeleton className="h-11 w-full bg-gray-200 dark:bg-gray-700" />
            </div>
            
            {/* Divider skeleton */}
            <div className="flex items-center my-4">
              <Skeleton className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
              <Skeleton className="h-4 w-32 mx-4 bg-gray-200 dark:bg-gray-700" />
              <Skeleton className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
            </div>
            
            {/* Social buttons skeleton */}
            <div className="space-y-3">
              <Skeleton className="h-11 w-full bg-gray-200 dark:bg-gray-700" />
              <Skeleton className="h-11 w-full bg-gray-200 dark:bg-gray-700" />
            </div>
          </div>
          
          {/* Sign up/in link skeleton */}
          <div className="mt-8 text-center">
            <Skeleton className="h-4 w-48 mx-auto bg-gray-200 dark:bg-gray-700" />
          </div>
        </div>
      </div>
      
      {/* Footer Links skeleton */}
      <div className="mt-6 text-center">
        <div className="flex items-center justify-center space-x-4">
          <Skeleton className="h-3 w-20 bg-gray-200 dark:bg-gray-700" />
          <Skeleton className="h-3 w-1 bg-gray-200 dark:bg-gray-700" />
          <Skeleton className="h-3 w-16 bg-gray-200 dark:bg-gray-700" />
          <Skeleton className="h-3 w-1 bg-gray-200 dark:bg-gray-700" />
          <Skeleton className="h-3 w-12 bg-gray-200 dark:bg-gray-700" />
        </div>
      </div>
    </div>
  );
}

export function RegisterSkeleton() {
  return (
    <div className="flex-grow flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Logo skeleton */}
      <div className="flex justify-center mb-6">
        <Skeleton className="h-4 w-32 bg-gray-200 dark:bg-gray-700" />
      </div>
      
      {/* Heading skeleton */}
      <Skeleton className="h-8 w-24 mb-4 bg-gray-200 dark:bg-gray-700" />
      
      <div className="w-full max-w-md overflow-hidden shadow-lg">
        {/* Form container skeleton */}
        <div className="w-full p-10 bg-[rgba(var(--bg-color),0.8)] backdrop-blur-sm border border-[rgba(var(--primary),0.1)]">
          <div className="space-y-4 w-full max-w-xl mx-auto">
            {/* Error/success message skeleton (optional) */}
            <Skeleton className="h-4 w-full bg-gray-200 dark:bg-gray-700 opacity-0" />
            
            {/* Form fields skeleton */}
            <div className="space-y-4">
              {/* Full name field skeleton */}
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-16 bg-gray-200 dark:bg-gray-700" />
                <Skeleton className="h-11 w-full bg-gray-200 dark:bg-gray-700" />
              </div>
              
              {/* Email field skeleton */}
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-12 bg-gray-200 dark:bg-gray-700" />
                <Skeleton className="h-11 w-full bg-gray-200 dark:bg-gray-700" />
              </div>
              
              {/* Password field skeleton */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-16 bg-gray-200 dark:bg-gray-700" />
                  <Skeleton className="h-4 w-16 bg-gray-200 dark:bg-gray-700" />
                </div>
                <Skeleton className="h-11 w-full bg-gray-200 dark:bg-gray-700" />
              </div>
              
              {/* Submit button skeleton */}
              <Skeleton className="h-11 w-full bg-gray-200 dark:bg-gray-700" />
            </div>
            
            {/* Simple divider skeleton */}
            <div className="flex items-center my-3">
              <Skeleton className="h-px w-24 bg-gray-200 dark:bg-gray-700" />
              <Skeleton className="h-3 w-32 mx-3 bg-gray-200 dark:bg-gray-700" />
              <Skeleton className="h-px w-24 bg-gray-200 dark:bg-gray-700" />
            </div>
            
            {/* Social buttons skeleton */}
            <div className="space-y-3">
              <Skeleton className="h-11 w-full bg-gray-200 dark:bg-gray-700" />
              <Skeleton className="h-11 w-full bg-gray-200 dark:bg-gray-700" />
            </div>
          </div>
          
          {/* Sign in link skeleton */}
          <div className="mt-8 text-center">
            <Skeleton className="h-4 w-52 mx-auto bg-gray-200 dark:bg-gray-700" />
          </div>
        </div>
      </div>
      
      {/* Footer Links skeleton */}
      <div className="mt-6 text-center">
        <div className="flex items-center justify-center space-x-4">
          <Skeleton className="h-3 w-20 bg-gray-200 dark:bg-gray-700" />
          <Skeleton className="h-3 w-1 bg-gray-200 dark:bg-gray-700" />
          <Skeleton className="h-3 w-16 bg-gray-200 dark:bg-gray-700" />
          <Skeleton className="h-3 w-1 bg-gray-200 dark:bg-gray-700" />
          <Skeleton className="h-3 w-12 bg-gray-200 dark:bg-gray-700" />
        </div>
      </div>
    </div>
  );
}