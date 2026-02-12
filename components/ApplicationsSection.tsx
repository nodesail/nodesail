"use client"

import React, { useState, useEffect, Suspense } from 'react'
import { ExternalLink, Code, Package, Database, Server, Sailboat, Terminal, Navigation, Cpu, Radar, BarChart, Github } from 'lucide-react'
import { Button } from './ui/button'
import { apiCache } from '@/lib/api-cache'
import OptimizedImage from './OptimizedImage'
import CustomAppBannerHome from './CustomAppBannerHome'
import CustomAppBannerHomeSkeleton from './CustomAppBannerHomeSkeleton'

// Define the Tool interface
interface Tool {
  name: string;
  description: string;
  tags: string[];
  github: string;
  visitLink?: string;
  icon: string;
  image: string;
  version: string;
  isActive: boolean;
}

// Minimal empty settings structure - no hardcoded content
const defaultSettings = {
  sectionTitle: "",
  sectionSubtitle: "", 
  sectionDescription: "",
  githubLink: "",
  tools: [] as Tool[]
}

// Map icon names to components
const iconMap = {
  'Terminal': Terminal,
  'Package': Package,
  'Database': Database,
  'Server': Server,
  'Sailboat': Sailboat,
  'Code': Code,
  'Github': Github,
  'ExternalLink': ExternalLink,
  'Cpu': Cpu,
  'Radar': Radar,
  'BarChart': BarChart,
  'Navigation': Navigation
}

interface ApplicationsSectionProps {
  isFullPage?: boolean; // To determine if showing full page or homepage section
}

const ApplicationsSection = ({ isFullPage = false }: ApplicationsSectionProps) => {
  const [settings, setSettings] = useState(defaultSettings)
  const [isLoading, setIsLoading] = useState(true)
  const [loadingStage, setLoadingStage] = useState(0) // 0: initial, 1: structure, 2: content, 3: complete
  const [hasFetched, setHasFetched] = useState(false) // Prevent duplicate fetches
  const [showContent, setShowContent] = useState(false) // Control when to show actual content
  const [isDatabaseAvailable, setIsDatabaseAvailable] = useState(false) // Track database availability

  // Fetch settings function
  const fetchSettings = async () => {
    // Prevent duplicate API calls during development
    if (hasFetched) {
      console.log('ApplicationsSection: Skipping duplicate fetch request')
      return
    }
    
    setHasFetched(true)
    
    try {
      console.log('ApplicationsSection: Fetching settings from API');
      // Use API cache to prevent duplicate requests
      const devToolsData = await apiCache.get('/api/site-settings?category=developer-tools', 30000)
      let updatedSettings = {...defaultSettings}
      let hasValidData = false
      
      if (devToolsData.settings && devToolsData.settings.length > 0 && devToolsData.settings[0].value) {
        console.log('ApplicationsSection: API data loaded successfully');
        setIsDatabaseAvailable(true) // Database is available and has data
        hasValidData = true
        updatedSettings = {
          ...updatedSettings,
          ...devToolsData.settings[0].value
        }
      } else {
        console.warn('Applications settings not found in the expected format, database may be unavailable')
        setIsDatabaseAvailable(false) // Database is not available or has no data
      }
      
      setSettings(updatedSettings)
      console.log('ApplicationsSection: Settings updated:', updatedSettings);
      
      // Only complete loading if we have valid data from database
      if (hasValidData && updatedSettings.sectionTitle && updatedSettings.sectionDescription) {
        setTimeout(() => {
          setIsLoading(false)
          setShowContent(true)
        }, 300)
      }
      // If no valid data or database unavailable, keep skeleton loading running
    } catch (error) {
      console.error('Error fetching settings, database may be unavailable:', error)
      setIsDatabaseAvailable(false) // Database connection failed
      // Keep skeleton loading running when database is unavailable
    }
  }

  // Progressive loading effect
  useEffect(() => {
    const progressiveLoad = async () => {
      // Stage 1: Show structure (500ms delay)
      setTimeout(() => setLoadingStage(1), 500)
      
      // Stage 2: Show content skeleton (1000ms delay)
      setTimeout(() => setLoadingStage(2), 1000)
      
      // Stage 3: Load actual data (1200ms delay to ensure skeleton is visible)
      setTimeout(async () => {
        await fetchSettings()
        // Add a small delay to ensure smooth transition
        setTimeout(() => setLoadingStage(3), 200)
      }, 1200)
    }
    
    progressiveLoad()
  }, [])
  
  // Retry mechanism for homepage when database is not available
  useEffect(() => {
    if (!isFullPage && !isDatabaseAvailable && !showContent) {
      const retryInterval = setInterval(async () => {
        console.log('ApplicationsSection: Retrying database connection...')
        await fetchSettings()
      }, 10000) // Retry every 10 seconds
      
      return () => clearInterval(retryInterval)
    }
  }, [isDatabaseAvailable, showContent, isFullPage])

  return (
    <section 
      id="applications"
      className={`section relative ${isFullPage ? 'py-8 sm:py-12 md:py-16' : 'py-0'}`}
      style={{ 
        backgroundColor: 'rgb(var(--bg-color))'
      }}
      data-section="applications"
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
          <>
            {/* Enhanced Skeleton Styles */}
            <style jsx>{`
              @keyframes skeletonShimmer {
                0% { 
                  transform: translateX(-100%);
                  opacity: 0;
                }
                50% {
                  opacity: 0.8;
                }
                100% { 
                  transform: translateX(200%);
                  opacity: 0;
                }
              }
              
              @keyframes skeletonPulse {
                0%, 100% { 
                  opacity: 0.5;
                }
                50% { 
                  opacity: 0.8;
                }
              }
              
              .skeleton-shimmer-box {
                position: relative;
                overflow: hidden;
                background: linear-gradient(
                  90deg,
                  rgba(var(--primary), 0.08) 0%,
                  rgba(var(--primary), 0.12) 50%,
                  rgba(var(--primary), 0.08) 100%
                );
                animation: skeletonPulse 2s ease-in-out infinite;
              }
              
              .skeleton-shimmer-box::after {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: linear-gradient(
                  90deg,
                  transparent 0%,
                  rgba(255, 255, 255, 0.3) 50%,
                  transparent 100%
                );
                animation: skeletonShimmer 2.5s infinite;
              }
              
              .dark .skeleton-shimmer-box::after {
                background: linear-gradient(
                  90deg,
                  transparent 0%,
                  rgba(255, 255, 255, 0.15) 50%,
                  transparent 100%
                );
              }
            `}</style>
            
            {/* Progressive Skeleton Loading */}
            {loadingStage >= 0 && (
              <>
                {/* Title and Description Skeleton */}
                <div className="text-center mb-12 sm:mb-16 md:mb-20">
                  <div className="space-y-6">
                    {/* Subtitle Badge Skeleton */}
                    <div className="inline-block mb-2 px-6 py-2 rounded-full skeleton-shimmer-box">
                      <span className="text-sm font-semibold tracking-wider text-transparent">
                        APPLICATIONS
                      </span>
                    </div>
                    
                    {/* Main Title Skeleton */}
                    <div className="flex justify-center gap-3 mb-6">
                      <div className="skeleton-shimmer-box h-12 w-32 rounded"></div>
                      <div className="skeleton-shimmer-box h-12 w-48 rounded"></div>
                      <div className="skeleton-shimmer-box h-12 w-40 rounded"></div>
                    </div>
                    
                    {/* Description Lines Skeleton */}
                    <div className="max-w-2xl mx-auto space-y-3">
                      <div className="skeleton-shimmer-box h-6 w-full rounded"></div>
                      <div className="skeleton-shimmer-box h-6 w-4/5 mx-auto rounded"></div>
                    </div>
                  </div>
                </div>
              </>
            )}
            
            {/* Application Cards Skeleton - Show at Stage 1 (500ms) */}
            {loadingStage >= 1 && (
              <div className={`grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8 ${!isFullPage ? 'mb-12' : ''}`}>
                {/* First Application Card Skeleton */}
                <div className="rounded-lg overflow-hidden border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.5)] backdrop-blur-sm shadow-lg">
                  {/* Preview Image Area with Simulated UI */}
                  <div className="relative aspect-video w-full bg-gradient-to-br from-primary/10 to-primary/5 overflow-hidden">
                    {/* Simulated UI elements for Cloud Bucket interface */}
                    <div className="absolute inset-0 p-4">
                      {/* Top navigation bar */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="h-3 w-20 bg-white/30 rounded animate-pulse" style={{animationDelay: '600ms'}}></div>
                        <div className="flex gap-2">
                          <div className="h-3 w-3 bg-white/30 rounded-full animate-pulse" style={{animationDelay: '700ms'}}></div>
                          <div className="h-3 w-3 bg-white/30 rounded-full animate-pulse" style={{animationDelay: '800ms'}}></div>
                        </div>
                      </div>
                      
                      {/* File grid simulation */}
                      <div className="grid grid-cols-3 gap-2">
                        {[...Array(6)].map((_, i) => (
                          <div key={i} className="aspect-square bg-white/20 rounded animate-pulse" style={{animationDelay: `${900 + i * 100}ms`}}></div>
                        ))}
                      </div>
                      
                      {/* Bottom action bar */}
                      <div className="absolute bottom-4 left-4 right-4 flex justify-between">
                        <div className="h-3 w-16 bg-white/30 rounded animate-pulse" style={{animationDelay: '1500ms'}}></div>
                        <div className="h-3 w-12 bg-white/30 rounded animate-pulse" style={{animationDelay: '1600ms'}}></div>
                      </div>
                    </div>
                    
                    {/* Shimmer effect overlay */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 transform translate-x-full animate-shimmer"></div>
                  </div>
                  
                  {/* Card Content */}
                  <div className="p-4 sm:p-5 lg:p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-6 w-32 bg-primary/20 rounded animate-pulse" style={{animationDelay: '1700ms'}}></div>
                      <div className="flex gap-2">
                        <div className="h-8 w-8 bg-primary/15 rounded-lg animate-pulse" style={{animationDelay: '1800ms'}}></div>
                        <div className="h-8 w-8 bg-primary/15 rounded-lg animate-pulse" style={{animationDelay: '1900ms'}}></div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-4 w-full bg-primary/10 rounded animate-pulse" style={{animationDelay: '2000ms'}}></div>
                      <div className="h-4 w-3/4 bg-primary/10 rounded animate-pulse" style={{animationDelay: '2100ms'}}></div>
                    </div>
                  </div>
                </div>
                
                {/* Second Application Card Skeleton */}
                <div className="rounded-lg overflow-hidden border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.5)] backdrop-blur-sm animate-pulse">
                  {/* Preview Image Area with Simulated UI */}
                  <div className="relative aspect-video w-full bg-gradient-to-br from-green-500/10 to-green-600/5 overflow-hidden">
                    {/* Simulated UI elements for Community Builders forum */}
                    <div className="absolute inset-0 p-4">
                      {/* Forum header */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="h-4 w-24 bg-white/30 rounded animate-pulse" style={{animationDelay: '2200ms'}}></div>
                        <div className="h-3 w-16 bg-white/30 rounded animate-pulse" style={{animationDelay: '2300ms'}}></div>
                      </div>
                      
                      {/* Category list simulation */}
                      <div className="space-y-3">
                        {[...Array(4)].map((_, i) => (
                          <div key={i} className="flex items-center gap-3">
                            <div className="h-8 w-8 bg-white/25 rounded-full animate-pulse" style={{animationDelay: `${2400 + i * 100}ms`}}></div>
                            <div className="flex-1">
                              <div className="h-3 w-20 bg-white/30 rounded animate-pulse mb-1" style={{animationDelay: `${2500 + i * 100}ms`}}></div>
                              <div className="h-2 w-32 bg-white/20 rounded animate-pulse" style={{animationDelay: `${2600 + i * 100}ms`}}></div>
                            </div>
                            <div className="h-3 w-8 bg-white/25 rounded animate-pulse" style={{animationDelay: `${2700 + i * 100}ms`}}></div>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Shimmer effect overlay */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 transform translate-x-full animate-shimmer" style={{animationDelay: '500ms'}}></div>
                  </div>
                  
                  {/* Card Content */}
                  <div className="p-4 sm:p-5 lg:p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-6 w-36 bg-primary/20 rounded animate-pulse" style={{animationDelay: '3100ms'}}></div>
                      <div className="flex gap-2">
                        <div className="h-8 w-8 bg-primary/15 rounded-lg animate-pulse" style={{animationDelay: '3200ms'}}></div>
                        <div className="h-8 w-8 bg-primary/15 rounded-lg animate-pulse" style={{animationDelay: '3300ms'}}></div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-4 w-full bg-primary/10 rounded animate-pulse" style={{animationDelay: '3400ms'}}></div>
                      <div className="h-4 w-4/5 bg-primary/10 rounded animate-pulse" style={{animationDelay: '3500ms'}}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            

            
            {/* Custom CSS for shimmer effect */}
            <style jsx>{`
              @keyframes shimmer {
                0% { transform: translateX(-100%) skewX(-12deg); }
                100% { transform: translateX(200%) skewX(-12deg); }
              }
              
              .animate-shimmer {
                animation: shimmer 2s infinite;
              }
            `}</style>
          </>
        ) : (
          <>
            {/* Only show content if we have actual API data with valid content */}
            {showContent && settings.sectionTitle && settings.sectionDescription ? (
                <>
                  {/* Only show title and description on homepage, not on full applications page */}
                  {!isFullPage && (
                    <>
                      {/* Custom Application CTA Banner - Only on homepage */}
                      <Suspense fallback={<CustomAppBannerHomeSkeleton />}>
                        <CustomAppBannerHome />
                      </Suspense>
                    </>
                  )}
              
                  {/* Only show tools if we have them from API */}
                  {settings.tools && settings.tools.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
                      {(isFullPage ? settings.tools : settings.tools.slice(-2)).map((tool, index) => (
                        <div
                          key={index}
                          className="group rounded-lg overflow-hidden border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.5)] backdrop-blur-sm hover:border-[rgba(var(--primary),0.3)] dark:hover:border-[rgba(var(--primary),0.4)] transition-all duration-300 hover:scale-[1.02]"
                          style={{ 
                            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.06)',
                            opacity: tool.isActive ? 1 : 0.75,
                            transition: 'all 0.3s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.boxShadow = '0 0 15px rgba(147, 197, 253, 0.08), 0 0 25px rgba(191, 219, 254, 0.04)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.boxShadow = '0 10px 40px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.06)';
                          }}
                        >
                          <div className="relative aspect-video w-full overflow-hidden">
                            <OptimizedImage 
                              src={tool.image} 
                              alt={`${tool.name} screenshot`}
                              width={800}
                              height={450}
                              className="w-full h-full object-cover object-center"
                              cloudinaryTransforms={{
                                width: 800,
                                height: 450,
                                crop: 'fill',
                                quality: 'auto:good'
                              }}
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          </div>
                          
                          <div className="p-4 sm:p-5 lg:p-6 bg-[rgba(var(--bg-color),0.5)] backdrop-blur-sm">
                            <div className="flex items-center justify-between mb-4">
                              <h3 className="text-lg sm:text-xl font-bold dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))]">
                                {tool.name}
                              </h3>
                              <div className="flex items-center gap-2">
                                <button 
                                  onClick={() => window.open(tool.github, '_blank')}
                                  className="p-2 rounded-lg bg-[rgba(var(--bg-color),0.9)] backdrop-blur-sm border border-[rgba(var(--primary),0.2)] hover:bg-[rgba(var(--bg-color),1)] hover:scale-105 transition-all duration-200 shadow-lg"
                                  style={{ color: 'rgb(var(--primary))' }}
                                >
                                  <Github className="h-4 w-4" />
                                </button>
                                {tool.visitLink && (
                                  <button 
                                    onClick={() => window.open(tool.visitLink, '_blank')}
                                    className="p-2 rounded-lg bg-[rgba(var(--bg-color),0.9)] backdrop-blur-sm border border-[rgba(var(--primary),0.2)] hover:bg-[rgba(var(--bg-color),1)] hover:scale-105 transition-all duration-200 shadow-lg"
                                    style={{ color: 'rgb(var(--primary))' }}
                                  >
                                    <ExternalLink className="h-4 w-4" />
                                  </button>
                                )}
                              </div>
                            </div>
                            <p className="mb-4 sm:mb-5 lg:mb-6 text-sm sm:text-base dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)] leading-relaxed">
                              {tool.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-lg dark:text-[rgba(var(--cloud-white),0.6)] text-[rgba(var(--deep-sea),0.6)]">
                        No applications available at the moment.
                      </p>
                    </div>
                  )}
                  
                  {/* Always show View More button when we have content and not full page */}
                  {!isFullPage && (
                    <div className="text-center mt-12">
                      <Button 
                        variant="ghost" 
                        className="relative overflow-hidden rounded-xl py-4 sm:py-5 px-8 sm:px-12 w-auto min-w-[240px] max-w-[280px] text-base sm:text-lg transition-all duration-300 group border-2 border-white/30 dark:border-white/20 !bg-transparent backdrop-blur-md hover:!bg-white/10 dark:hover:!bg-white/5 hover:border-white/50 dark:hover:border-white/30 hover:shadow-[0_0_20px_rgba(147,197,253,0.3)] dark:hover:shadow-[0_0_20px_rgba(191,219,254,0.25)] hover:scale-105"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          window.location.href = '/applications';
                        }}
                        type="button"
                      >
                        {/* Gradient overlay on hover */}
                        <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-green-500/20"></span>
                        
                        <span 
                          className="relative z-10 flex items-center justify-center font-bold text-white"
                        >
                          <span>View More</span>
                        </span>
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                /* If no API data available, show message */
                <div className="text-center py-12">
                  <p className="text-lg dark:text-[rgba(var(--cloud-white),0.6)] text-[rgba(var(--deep-sea),0.6)]">
                    No applications available at the moment.
                  </p>
                </div>
              )}
          </>
        )}
      </div>
    </section>
  )
}

export default ApplicationsSection