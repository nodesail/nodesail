'use client';

import { signOut } from 'next-auth/react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLogout } from '@/lib/auth/hooks';

export default function SignOut() {
  const [isLoading, setIsLoading] = useState(false);
  const [autoLogout, setAutoLogout] = useState(false);
  const logout = useLogout();

  // Check if this is an automatic logout (from URL parameter)
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('auto') === 'true') {
      setAutoLogout(true);
      handleSignOut();
    }
  }, []);

  const handleSignOut = async () => {
    setIsLoading(true);
    try {
      // Use our comprehensive logout function
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
      // Fallback to basic signOut
      await signOut({ callbackUrl: '/' });
    }
  };

  if (autoLogout) {
    return (
      <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-lg dark:bg-gray-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h1 className="text-2xl font-bold mb-4">Signing Out</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Please wait while we sign you out...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-lg dark:bg-gray-800">
      <h1 className="text-2xl font-bold mb-6 text-center">Sign Out</h1>
      
      <p className="mb-6 text-center text-gray-600 dark:text-gray-400">
        Are you sure you want to sign out? This will clear all your session data and log you out completely.
      </p>
      
      <div className="flex space-x-4">
        <button
          onClick={handleSignOut}
          disabled={isLoading}
          className="flex-1 py-2 px-4 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Signing out...
            </div>
          ) : (
            'Sign Out'
          )}
        </button>
        
        <Link
          href="/dashboard"
          className="flex-1 py-2 px-4 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 text-center"
        >
          Cancel
        </Link>
      </div>
    </div>
  );
} 