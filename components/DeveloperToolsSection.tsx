"use client"

import React, { useState, useEffect } from 'react'
import { Code } from 'lucide-react'

interface DeveloperToolsSectionProps {
  isFullPage?: boolean;
}

const DeveloperToolsSection = ({ isFullPage = false }: DeveloperToolsSectionProps) => {
  const [isLoading, setIsLoading] = useState(true)

  // Simplified loading effect for now - can be expanded with actual developer tools
  useEffect(() => {
    const loadData = async () => {
      // Add a minimum loading time to show the beautiful loading UI
      await new Promise(resolve => setTimeout(resolve, 2000))
      setIsLoading(false)
    }
    
    loadData()
  }, [])

  return (
    <section 
      id="developer-tools"
      className={`section relative ${isFullPage ? 'py-8 sm:py-12 md:py-16' : 'py-6 sm:py-8 md:py-12'}`}
      style={{ 
        backgroundColor: 'rgb(var(--bg-color))'
      }}
      data-section="developer-tools"
    >
      {/* Coordinate grid background - only show on homepage */}
      {!isFullPage && (
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `
              linear-gradient(rgba(var(--cloud-white), 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(var(--cloud-white), 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px'
          }}
        ></div>
      )}

      <div className="container relative z-10">
        {isLoading ? (
          <div className="flex items-center justify-center min-h-[60vh] relative">
            {/* Modern Loading UI */}
            <div className="text-center space-y-8">
              {/* Animated Logo/Icon */}
              <div className="relative">
                <div className="w-20 h-20 mx-auto relative">
                  {/* Outer rotating ring */}
                  <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500 border-r-green-400 animate-spin"></div>
                  
                  {/* Inner pulsing circle */}
                  <div className="absolute inset-2 rounded-full bg-gradient-to-br from-blue-500/20 to-green-400/20 animate-pulse"></div>
                  
                  {/* Center icon */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Code className="w-8 h-8 text-blue-500 animate-pulse" />
                  </div>
                </div>
                
                {/* Floating particles */}
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '0s'}}></div>
                </div>
                <div className="absolute top-4 right-4">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
                <div className="absolute bottom-4 left-4">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
                </div>
              </div>
              
              {/* Loading Text with Gradient */}
              <div className="space-y-3">
                <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-green-400 bg-clip-text text-transparent">
                  Loading Developer Tools
                </h3>
                <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
                  Preparing your development workspace with powerful tools and applications...
                </p>
              </div>
              
              {/* Progress Dots */}
              <div className="flex items-center justify-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse" style={{animationDelay: '0s'}}></div>
                <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" style={{animationDelay: '0.6s'}}></div>
              </div>
              
              {/* Loading Bar */}
              <div className="w-64 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mx-auto">
                <div className="h-full bg-gradient-to-r from-blue-500 to-green-400 rounded-full loading-bar"></div>
              </div>
            </div>
            
            {/* Ambient Background Effects */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-blue-500/5 rounded-full blur-xl animate-pulse"></div>
              <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-green-400/5 rounded-full blur-xl animate-pulse" style={{animationDelay: '1s'}}></div>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-purple-400/3 rounded-full blur-2xl animate-pulse" style={{animationDelay: '2s'}}></div>
            </div>
            
            {/* CSS Animations */}
            <style jsx>{`
              .loading-bar {
                width: 0%;
                animation: loadingProgress 3s ease-in-out infinite;
              }
              
              @keyframes loadingProgress {
                0% { width: 0%; }
                50% { width: 70%; }
                100% { width: 100%; }
              }
            `}</style>
          </div>
        ) : (
          <>
            {/* Show content with fade-in animation */}
            <div className="animate-in fade-in duration-1000">
              <div className="text-center py-12">
                <h2 className="text-4xl sm:text-5xl font-bold mb-6 dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))]">
                  <span className="bg-gradient-text" style={{
                    background: 'linear-gradient(90deg, rgb(var(--primary)), rgb(34, 197, 94))',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    display: 'inline-block',
                    filter: 'drop-shadow(0 0 8px rgba(var(--primary), 0.15))'
                  }}>Developer Tools</span>
                </h2>
                <p className="max-w-2xl mx-auto text-lg dark:text-[rgba(var(--cloud-white),0.8)] text-[rgba(var(--deep-sea),0.8)] mb-8">
                  Advanced tools and utilities for developers to enhance productivity and streamline workflows.
                </p>
                <p className="text-lg dark:text-[rgba(var(--cloud-white),0.6)] text-[rgba(var(--deep-sea),0.6)]">
                  Developer tools coming soon. Stay tuned for powerful development utilities.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export default DeveloperToolsSection