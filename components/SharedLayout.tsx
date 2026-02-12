"use client"

import React, { useEffect } from 'react'
import Navbar from './Navbar'
import Footer from './Footer'
import BackgroundTexture from './BackgroundTexture'
import { useAuth } from '@/lib/auth/hooks'
import { useRouter, usePathname } from 'next/navigation'

interface SharedLayoutProps {
  children: React.ReactNode
}

const SharedLayout: React.FC<SharedLayoutProps> = ({ children }) => {
  const { isAuthenticated, isLoading, user, isEmailVerified } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  
  useEffect(() => {
    // Only check for verification if user is authenticated, not loading,
    // email is not verified, not already on verify page, and has an email
    if (
      isAuthenticated && 
      !isLoading && 
      !isEmailVerified && 
      !pathname.includes('/auth/verify') && 
      user?.email
    ) {
      console.log("Redirecting to email verification page");
      router.push(`/auth/verify?email=${encodeURIComponent(user.email)}`);
    }
  }, [isAuthenticated, isLoading, isEmailVerified, pathname, router, user]);
  
  return (
    <div className="min-h-screen flex flex-col">
      {/* Only animate the background texture, not the layout structure */}
      <BackgroundTexture intensity="medium" animated={false} />
      
      {/* Keep layout structure static for faster page loads */}
      <Navbar />
      <main className="flex-grow relative z-10" 
        style={{ 
          backgroundColor: 'rgb(var(--bg-color))'
        }}
      >
        {children}
      </main>
      <Footer />
    </div>
  )
}

export default SharedLayout 