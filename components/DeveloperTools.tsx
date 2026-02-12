"use client"

import React, { useState, useEffect } from 'react'
import { ExternalLink, Code, Package, Database, Server, Sailboat, Terminal, Navigation, Cpu, Radar, BarChart, Github } from 'lucide-react'
import { Button } from './ui/button'
import { Skeleton } from './ui/skeleton'
import LogoCarousel, { PartnerLogo } from './LogoCarousel'
import DomainCheckerBanner from './DomainCheckerBanner'
import { apiCache } from '@/lib/api-cache'
import OptimizedImage from './OptimizedImage'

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
  tools: [] as Tool[], // Empty array - no hardcoded tools
  partnerLogos: [] as PartnerLogo[]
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

const DeveloperTools = () => {
  const [settings, setSettings] = useState(defaultSettings)
  const [isLoading, setIsLoading] = useState(true)
  const [loadingStage, setLoadingStage] = useState(0) // 0: initial, 1: structure, 2: content, 3: complete
  const [hasFetched, setHasFetched] = useState(false) // Prevent duplicate fetches
  const [showContent, setShowContent] = useState(false) // Control when to show actual content
  const [isDatabaseAvailable, setIsDatabaseAvailable] = useState(false) // Track database availability

  // Fetch settings function - this will be called on mount and on refresh events
  const fetchSettings = async () => {
    // Prevent duplicate API calls during development
    if (hasFetched) {
      console.log('DeveloperTools: Skipping duplicate fetch request')
      return
    }
    
    setHasFetched(true)
    
    try {
      console.log('DeveloperTools: Fetching settings from API');
      // Use API cache to prevent duplicate requests
      const devToolsData = await apiCache.get('/api/site-settings?category=developer-tools', 30000)
      let updatedSettings = {...defaultSettings}
      
      if (devToolsData.settings && devToolsData.settings.length > 0 && devToolsData.settings[0].value) {
        console.log('DeveloperTools: API data loaded successfully');
        setIsDatabaseAvailable(true); // Database is available and has data
        updatedSettings = {
          ...updatedSettings,
          ...devToolsData.settings[0].value
        }
      } else {
        console.warn('Developer tools settings not found in the expected format, database may be unavailable')
        setIsDatabaseAvailable(false); // Database is not available or has no data
      }
      
      // Fetch partner logos with cache-busting parameter to ensure we get fresh data
      try {
        const timestamp = new Date().getTime()
        const partnerLogosData = await apiCache.get(`/api/site-settings?category=partner-logos&_t=${timestamp}`, 30000)
        console.log('Fetched partner logos:', partnerLogosData)
        if (partnerLogosData.settings && partnerLogosData.settings.length > 0) {
          updatedSettings = {
            ...updatedSettings,
            partnerLogos: partnerLogosData.settings[0].value
          }
        }
      } catch (logoError) {
        console.error('Error fetching partner logos:', logoError)
      }
      
      setSettings(updatedSettings)
      console.log('DeveloperTools: Settings updated:', updatedSettings);
    } catch (error) {
      console.error('Error fetching settings:', error)
      setIsDatabaseAvailable(false); // Database connection failed
      // Keep loading state active to show skeleton until minimum time is met
      console.log('DeveloperTools: API error, will keep skeleton loading active');
      // Don't immediately set default settings - let the loading process complete
    }
  }

  // Progressive loading effect
  useEffect(() => {
    const progressiveLoad = async () => {
      // Stage 1: Show structure (300ms delay)
      setTimeout(() => setLoadingStage(1), 300)
      
      // Stage 2: Show content skeleton (800ms delay)
      setTimeout(() => setLoadingStage(2), 800)
      
      // Stage 3: Load actual data (1200ms delay to ensure skeleton is visible)
      setTimeout(async () => {
        await fetchSettings()
        // Only complete loading if database is available and we have valid data
        if (isDatabaseAvailable && settings.sectionTitle) {
          // Add a small delay to ensure smooth transition
          setTimeout(() => {
            setLoadingStage(3)
            setIsLoading(false)
            setShowContent(true)
          }, 200)
        }
        // If database unavailable, keep skeleton loading active
      }, 1200)
    }
    
    progressiveLoad()
  }, [])
  
  // Retry mechanism when database is not available
  useEffect(() => {
    if (!isDatabaseAvailable && isLoading) {
      const retryInterval = setInterval(async () => {
        console.log('DeveloperTools: Retrying database connection...')
        await fetchSettings()
        if (isDatabaseAvailable) {
          setIsLoading(false)
          setLoadingStage(3)
          setShowContent(true)
        }
      }, 10000) // Retry every 10 seconds
      
      return () => clearInterval(retryInterval)
    }
  }, [isDatabaseAvailable, isLoading])

  // Get the appropriate icon component
  const getToolIcon = (iconName: string) => {
    const IconComponent = iconMap[iconName as keyof typeof iconMap] || Code // Default to Code icon if not found
    return <IconComponent className="h-8 w-8" />
  }

  return (
    <section 
      id="tools"
      className="section relative py-6 sm:py-8 md:py-12" 
      style={{ 
        backgroundColor: 'rgb(var(--bg-color))'
      }}
      data-section="developer-tools"
    >
      {/* Coordinate grid background */}
      <div className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(var(--cloud-white), 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(var(--cloud-white), 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }}
      ></div>



      <div className="container relative z-10">
        {isLoading || loadingStage < 3 || !showContent ? (
          <div className="animate-in fade-in duration-500">
            {/* Progressive Skeleton Loading - Matches exact screenshot layout */}
            
            {/* Header Section - Title and Description */}
            <div className="text-center mb-12 sm:mb-16 md:mb-20">
              <div className="space-y-6">
                {/* Main Title Skeleton - "Our Opensource Applications" */}
                <div className={`transition-all duration-500 ${
                  loadingStage >= 0 ? 'opacity-100' : 'opacity-0'
                }`}>
                  <div className="text-4xl sm:text-5xl font-bold mb-6 flex justify-center">
                    <div className="animate-pulse">
                      {/* Simulating "Our " */}
                      <span className="inline-block w-16 h-12 bg-gradient-to-r from-blue-400/30 to-blue-500/30 rounded mr-3" />
                      {/* Simulating "Opensource " */}
                      <span className="inline-block w-48 h-12 bg-gradient-to-r from-blue-500/30 to-green-400/30 rounded mr-3" />
                      {/* Simulating "Applications" */}
                      <span className="inline-block w-44 h-12 bg-gradient-to-r from-green-400/30 to-green-500/30 rounded" />
                    </div>
                  </div>
                  
                  {/* Subtitle Skeleton */}
                  <div className="max-w-2xl mx-auto space-y-3">
                    <div className="h-6 bg-white/10 rounded animate-pulse" />
                    <div className="h-6 bg-white/8 rounded animate-pulse w-4/5 mx-auto" />
                  </div>
                </div>
              </div>
            </div>
            
            {/* Application Cards Grid - Exact match to screenshot */}
            <div className={`transition-all duration-700 delay-500 ${
              loadingStage >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                
                {/* Secure File Storage & Sharing Card */}
                <div className="group rounded-lg overflow-hidden border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.5)] backdrop-blur-sm transition-all duration-300"
                  style={{ 
                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.06)'
                  }}>
                  
                  {/* Detailed Application Preview - File Storage */}
                  <div className="relative w-full bg-slate-800 overflow-hidden" style={{ height: '280px' }}>
                    {/* Simulated App Header */}
                    <div className="bg-slate-900 px-4 py-3 flex items-center justify-between border-b border-slate-700">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 bg-blue-500/80 rounded animate-pulse" />
                        <div className="w-20 h-4 bg-slate-600 rounded animate-pulse" />
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-6 bg-blue-600/70 rounded animate-pulse" />
                        <div className="w-4 h-4 bg-slate-600 rounded-full animate-pulse" />
                      </div>
                    </div>
                    
                    {/* Main Content Area */}
                    <div className="p-6 space-y-6">
                      {/* Welcome Section */}
                      <div className="text-center space-y-3">
                        <div className="w-32 h-6 bg-white/20 rounded mx-auto animate-pulse" />
                        <div className="w-48 h-4 bg-white/15 rounded mx-auto animate-pulse" />
                      </div>
                      
                      {/* Form Section */}
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <div className="w-20 h-3 bg-white/20 rounded animate-pulse" />
                          <div className="w-full h-8 bg-slate-700/50 rounded animate-pulse" />
                        </div>
                        
                        <div className="space-y-2">
                          <div className="w-16 h-3 bg-white/20 rounded animate-pulse" />
                          <div className="w-full h-8 bg-slate-700/50 rounded animate-pulse" />
                        </div>
                        
                        <div className="w-28 h-10 bg-blue-600/60 rounded mt-4 animate-pulse" />
                      </div>
                      
                      {/* Feature Icons */}
                      <div className="grid grid-cols-2 gap-4 mt-6">
                        <div className="space-y-2">
                          <div className="w-8 h-8 bg-blue-500/40 rounded animate-pulse" />
                          <div className="w-24 h-3 bg-white/15 rounded animate-pulse" />
                          <div className="w-20 h-3 bg-white/10 rounded animate-pulse" />
                        </div>
                        <div className="space-y-2">
                          <div className="w-8 h-8 bg-green-500/40 rounded animate-pulse" />
                          <div className="w-20 h-3 bg-white/15 rounded animate-pulse" />
                          <div className="w-16 h-3 bg-white/10 rounded animate-pulse" />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Card Footer */}
                  <div className="p-6 bg-[rgba(var(--bg-color),0.7)] backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-40 h-6 bg-white/20 rounded animate-pulse" />
                      <div className="flex gap-2">
                        <div className="w-8 h-8 bg-primary/20 rounded-lg animate-pulse" />
                        <div className="w-8 h-8 bg-primary/20 rounded-lg animate-pulse" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="w-full h-4 bg-white/15 rounded animate-pulse" />
                      <div className="w-4/5 h-4 bg-white/12 rounded animate-pulse" />
                      <div className="w-3/5 h-4 bg-white/10 rounded animate-pulse" />
                    </div>
                  </div>
                </div>
                
                {/* Community Builders Card */}
                <div className="group rounded-lg overflow-hidden border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.5)] backdrop-blur-sm transition-all duration-300"
                  style={{ 
                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.06)'
                  }}>
                  
                  {/* Detailed Application Preview - Community */}
                  <div className="relative w-full bg-slate-800 overflow-hidden" style={{ height: '280px' }}>
                    {/* Simulated App Header */}
                    <div className="bg-slate-900 px-4 py-3 flex items-center justify-between border-b border-slate-700">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 bg-purple-500/80 rounded animate-pulse" />
                        <div className="w-24 h-4 bg-slate-600 rounded animate-pulse" />
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-green-500/60 rounded animate-pulse" />
                        <div className="w-6 h-6 bg-blue-500/60 rounded animate-pulse" />
                        <div className="w-24 h-6 bg-blue-600/70 rounded animate-pulse" />
                      </div>
                    </div>
                    
                    {/* Main Content Area */}
                    <div className="p-4 space-y-4">
                      {/* Welcome Section */}
                      <div className="space-y-2">
                        <div className="w-48 h-6 bg-white/25 rounded animate-pulse" />
                        <div className="w-36 h-4 bg-white/15 rounded animate-pulse" />
                      </div>
                      
                      {/* Categories Section */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 bg-blue-500/40 rounded animate-pulse" />
                          <div className="w-16 h-4 bg-white/20 rounded animate-pulse" />
                        </div>
                        
                        {/* Discussion Topics */}
                        <div className="space-y-2">
                          {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="flex items-center justify-between p-2 bg-slate-700/30 rounded">
                              <div className="flex items-center gap-3">
                                <div className="w-6 h-6 bg-slate-600/50 rounded-full animate-pulse" />
                                <div className="space-y-1">
                                  <div className="w-32 h-3 bg-white/20 rounded animate-pulse" />
                                  <div className="w-20 h-2 bg-white/15 rounded animate-pulse" />
                                </div>
                              </div>
                              <div className="w-8 h-4 bg-green-500/40 rounded animate-pulse" />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Card Footer */}
                  <div className="p-6 bg-[rgba(var(--bg-color),0.7)] backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-44 h-6 bg-white/20 rounded animate-pulse" />
                      <div className="flex gap-2">
                        <div className="w-8 h-8 bg-primary/20 rounded-lg animate-pulse" />
                        <div className="w-8 h-8 bg-primary/20 rounded-lg animate-pulse" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="w-full h-4 bg-white/15 rounded animate-pulse" />
                      <div className="w-5/6 h-4 bg-white/12 rounded animate-pulse" />
                      <div className="w-2/3 h-4 bg-white/10 rounded animate-pulse" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* View More Button Skeleton */}
            <div className={`text-center mt-12 transition-all duration-700 delay-1000 ${
              loadingStage >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}>
              <div className="inline-flex items-center gap-2 px-6 py-3 rounded-lg animate-pulse"
                style={{
                  background: 'linear-gradient(90deg, rgba(59, 130, 246, 0.4) 0%, rgba(34, 197, 94, 0.4) 100%)',
                  border: '1px solid rgba(59, 130, 246, 0.5)'
                }}>
                <div className="w-5 h-5 bg-white/30 rounded animate-pulse" />
                <div className="w-20 h-4 bg-white/40 rounded animate-pulse" />
              </div>
            </div>
            
            {/* Partner Logos Section Skeleton */}
            <div className={`mt-16 transition-all duration-700 delay-1200 ${
              loadingStage >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}>
              <div className="text-center space-y-4">
                <div className="h-6 w-64 mx-auto bg-primary/15 rounded animate-pulse" />
                <div className="h-4 w-80 mx-auto bg-primary/10 rounded animate-pulse" />
                <div className="flex justify-center gap-4 mt-6">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="h-12 w-20 bg-primary/8 rounded animate-pulse" />
                  ))}
                </div>
              </div>
            </div>
            
            {/* Domain Checker Banner Skeleton */}
            <div className={`mt-16 transition-all duration-700 delay-1400 ${
              loadingStage >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}>
              <div className="h-32 w-full rounded-lg animate-pulse"
                style={{
                  background: 'linear-gradient(135deg, rgba(var(--primary), 0.1) 0%, rgba(34, 197, 94, 0.1) 100%)',
                  border: '1px solid rgba(var(--primary), 0.2)'
                }}
              />
            </div>
            

          </div>
        ) : (
          <>
            {/* Only show content if we have actual API data with valid content */}
            {settings.sectionTitle && settings.sectionDescription ? (
              <>
                <div className="text-center mb-12 sm:mb-16 md:mb-20">
                  <h2 className="text-4xl sm:text-5xl font-bold mb-6 dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))]">
                    <span className="bg-gradient-text" style={{
                      background: 'linear-gradient(90deg, rgb(var(--primary)), rgb(34, 197, 94))',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      display: 'inline-block',
                      filter: 'drop-shadow(0 0 8px rgba(var(--primary), 0.15))'
                    }}>{settings.sectionTitle}</span>
                  </h2>
                  <p className="max-w-2xl mx-auto text-lg dark:text-[rgba(var(--cloud-white),0.8)] text-[rgba(var(--deep-sea),0.8)]">
                    {settings.sectionDescription}
                  </p>
                </div>
            
                {/* Only show tools if we have them from API */}
                {settings.tools && settings.tools.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
                    {settings.tools.slice(-2).map((tool, index) => (
                      <div
                        key={index}
                        className="group rounded-lg overflow-hidden border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.5)] backdrop-blur-sm hover:border-[rgba(var(--primary),0.3)] dark:hover:border-[rgba(var(--primary),0.4)] transition-all duration-300 hover:scale-[1.02]"
                        style={{ 
                          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.06)',
                          opacity: tool.isActive ? 1 : 0.75,
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.boxShadow = '0 0 50px rgba(59, 130, 246, 0.7), 0 0 80px rgba(59, 130, 246, 0.4), 0 0 120px rgba(59, 130, 246, 0.2), 0 10px 40px rgba(0, 0, 0, 0.1)';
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
                      No developer tools available at the moment.
                    </p>
                  </div>
                )}
                
                {/* Always show View More button when we have content */}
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
                
                <div className="mt-8 sm:mt-12 md:mt-16">
                  {settings.partnerLogos && settings.partnerLogos.length > 0 && (
                    <div>
                      <h3 className="text-center text-lg font-medium mb-2 dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">
                        Powered By Leading Technologies
                      </h3>
                      <p className="text-center text-sm dark:text-[rgba(var(--cloud-white),0.5)] text-[rgba(var(--deep-sea),0.5)] mb-4">
                        Leading platforms and technologies we leverage in our client solutions
                      </p>
                      <LogoCarousel logos={settings.partnerLogos} />
                    </div>
                  )}
                </div>
                
                {/* Domain Checker Banner */}
                <div className="mt-8 sm:mt-12 md:mt-16">
                  <DomainCheckerBanner />
                </div>
              </>
            ) : (
              /* If no API data available, continue showing skeleton */
              <div className="animate-in fade-in duration-500">
                {/* Progressive Skeleton Loading - Matches exact screenshot layout */}
                
                {/* Header Section - Title and Description */}
                <div className="text-center mb-12 sm:mb-16 md:mb-20">
                  <div className="space-y-6">
                    {/* Main Title Skeleton - "Our Opensource Applications" */}
                    <div className="text-4xl sm:text-5xl font-bold mb-6 flex justify-center">
                      <div className="animate-pulse">
                        {/* Simulating "Our " */}
                        <span className="inline-block w-16 h-12 bg-gradient-to-r from-blue-400/30 to-blue-500/30 rounded mr-3" />
                        {/* Simulating "Opensource " */}
                        <span className="inline-block w-48 h-12 bg-gradient-to-r from-blue-500/30 to-green-400/30 rounded mr-3" />
                        {/* Simulating "Applications" */}
                        <span className="inline-block w-44 h-12 bg-gradient-to-r from-green-400/30 to-green-500/30 rounded" />
                      </div>
                    </div>
                    
                    {/* Subtitle Skeleton */}
                    <div className="max-w-2xl mx-auto space-y-3">
                      <div className="h-6 bg-white/10 rounded animate-pulse" />
                      <div className="h-6 bg-white/8 rounded animate-pulse w-4/5 mx-auto" />
                    </div>
                  </div>
                </div>
                
                {/* Application Cards Grid - Exact match to screenshot */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                  
                  {/* Secure File Storage & Sharing Card */}
                  <div className="group rounded-lg overflow-hidden border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.5)] backdrop-blur-sm transition-all duration-300"
                    style={{ 
                      boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.06)'
                    }}>
                    
                    {/* Detailed Application Preview - File Storage */}
                    <div className="relative w-full bg-slate-800 overflow-hidden" style={{ height: '280px' }}>
                      {/* Simulated App Header */}
                      <div className="bg-slate-900 px-4 py-3 flex items-center justify-between border-b border-slate-700">
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 bg-blue-500/80 rounded animate-pulse" />
                          <div className="w-20 h-4 bg-slate-600 rounded animate-pulse" />
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-6 bg-blue-600/70 rounded animate-pulse" />
                          <div className="w-4 h-4 bg-slate-600 rounded-full animate-pulse" />
                        </div>
                      </div>
                      
                      {/* Main Content Area */}
                      <div className="p-6 space-y-6">
                        {/* Welcome Section */}
                        <div className="text-center space-y-3">
                          <div className="w-32 h-6 bg-white/20 rounded mx-auto animate-pulse" />
                          <div className="w-48 h-4 bg-white/15 rounded mx-auto animate-pulse" />
                        </div>
                        
                        {/* Form Section */}
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <div className="w-20 h-3 bg-white/20 rounded animate-pulse" />
                            <div className="w-full h-8 bg-slate-700/50 rounded animate-pulse" />
                          </div>
                          
                          <div className="space-y-2">
                            <div className="w-16 h-3 bg-white/20 rounded animate-pulse" />
                            <div className="w-full h-8 bg-slate-700/50 rounded animate-pulse" />
                          </div>
                          
                          <div className="w-28 h-10 bg-blue-600/60 rounded mt-4 animate-pulse" />
                        </div>
                        
                        {/* Feature Icons */}
                        <div className="grid grid-cols-2 gap-4 mt-6">
                          <div className="space-y-2">
                            <div className="w-8 h-8 bg-blue-500/40 rounded animate-pulse" />
                            <div className="w-24 h-3 bg-white/15 rounded animate-pulse" />
                            <div className="w-20 h-3 bg-white/10 rounded animate-pulse" />
                          </div>
                          <div className="space-y-2">
                            <div className="w-8 h-8 bg-green-500/40 rounded animate-pulse" />
                            <div className="w-20 h-3 bg-white/15 rounded animate-pulse" />
                            <div className="w-16 h-3 bg-white/10 rounded animate-pulse" />
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Card Footer */}
                    <div className="p-6 bg-[rgba(var(--bg-color),0.7)] backdrop-blur-sm">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-40 h-6 bg-white/20 rounded animate-pulse" />
                        <div className="flex gap-2">
                          <div className="w-8 h-8 bg-primary/20 rounded-lg animate-pulse" />
                          <div className="w-8 h-8 bg-primary/20 rounded-lg animate-pulse" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="w-full h-4 bg-white/15 rounded animate-pulse" />
                        <div className="w-4/5 h-4 bg-white/12 rounded animate-pulse" />
                        <div className="w-3/5 h-4 bg-white/10 rounded animate-pulse" />
                      </div>
                    </div>
                  </div>
                  
                  {/* Community Builders Card */}
                  <div className="group rounded-lg overflow-hidden border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.5)] backdrop-blur-sm transition-all duration-300"
                    style={{ 
                      boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.06)'
                    }}>
                    
                    {/* Detailed Application Preview - Community */}
                    <div className="relative w-full bg-slate-800 overflow-hidden" style={{ height: '280px' }}>
                      {/* Simulated App Header */}
                      <div className="bg-slate-900 px-4 py-3 flex items-center justify-between border-b border-slate-700">
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 bg-purple-500/80 rounded animate-pulse" />
                          <div className="w-24 h-4 bg-slate-600 rounded animate-pulse" />
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-green-500/60 rounded animate-pulse" />
                          <div className="w-6 h-6 bg-blue-500/60 rounded animate-pulse" />
                          <div className="w-24 h-6 bg-blue-600/70 rounded animate-pulse" />
                        </div>
                      </div>
                      
                      {/* Main Content Area */}
                      <div className="p-4 space-y-4">
                        {/* Welcome Section */}
                        <div className="space-y-2">
                          <div className="w-48 h-6 bg-white/25 rounded animate-pulse" />
                          <div className="w-36 h-4 bg-white/15 rounded animate-pulse" />
                        </div>
                        
                        {/* Categories Section */}
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-blue-500/40 rounded animate-pulse" />
                            <div className="w-16 h-4 bg-white/20 rounded animate-pulse" />
                          </div>
                          
                          {/* Discussion Topics */}
                          <div className="space-y-2">
                            {[1, 2, 3, 4].map((i) => (
                              <div key={i} className="flex items-center justify-between p-2 bg-slate-700/30 rounded">
                                <div className="flex items-center gap-3">
                                  <div className="w-6 h-6 bg-slate-600/50 rounded-full animate-pulse" />
                                  <div className="space-y-1">
                                    <div className="w-32 h-3 bg-white/20 rounded animate-pulse" />
                                    <div className="w-20 h-2 bg-white/15 rounded animate-pulse" />
                                  </div>
                                </div>
                                <div className="w-8 h-4 bg-green-500/40 rounded animate-pulse" />
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Card Footer */}
                    <div className="p-6 bg-[rgba(var(--bg-color),0.7)] backdrop-blur-sm">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-44 h-6 bg-white/20 rounded animate-pulse" />
                        <div className="flex gap-2">
                          <div className="w-8 h-8 bg-primary/20 rounded-lg animate-pulse" />
                          <div className="w-8 h-8 bg-primary/20 rounded-lg animate-pulse" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="w-full h-4 bg-white/15 rounded animate-pulse" />
                        <div className="w-5/6 h-4 bg-white/12 rounded animate-pulse" />
                        <div className="w-2/3 h-4 bg-white/10 rounded animate-pulse" />
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* View More Button Skeleton */}
                <div className="text-center mt-12">
                  <div className="inline-flex items-center gap-2 px-6 py-3 rounded-lg animate-pulse"
                    style={{
                      background: 'linear-gradient(90deg, rgba(59, 130, 246, 0.4) 0%, rgba(34, 197, 94, 0.4) 100%)',
                      border: '1px solid rgba(59, 130, 246, 0.5)'
                    }}>
                    <div className="w-5 h-5 bg-white/30 rounded animate-pulse" />
                    <div className="w-20 h-4 bg-white/40 rounded animate-pulse" />
                  </div>
                </div>
                
                {/* Partner Logos Section Skeleton */}
                <div className="mt-16">
                  <div className="text-center space-y-4">
                    <div className="h-6 w-64 mx-auto bg-primary/15 rounded animate-pulse" />
                    <div className="h-4 w-80 mx-auto bg-primary/10 rounded animate-pulse" />
                    <div className="flex justify-center gap-4 mt-6">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="h-12 w-20 bg-primary/8 rounded animate-pulse" />
                      ))}
                    </div>
                  </div>
                </div>
                
                {/* Domain Checker Banner Skeleton */}
                <div className="mt-16">
                  <div className="h-32 w-full rounded-lg animate-pulse"
                    style={{
                      background: 'linear-gradient(135deg, rgba(var(--primary), 0.1) 0%, rgba(34, 197, 94, 0.1) 100%)',
                      border: '1px solid rgba(var(--primary), 0.2)'
                    }}
                  />
                </div>
                

              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}

export default DeveloperTools 