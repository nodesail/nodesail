"use client"

import React, { useState, useEffect } from 'react'
import { ExternalLink, Code, Package, Database, Server, Sailboat, Terminal, Navigation, Cpu, Radar, BarChart, Github } from 'lucide-react'
import { Button } from './ui/button'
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

interface DeveloperProps {
  isFullPage?: boolean; // To determine if showing full page or homepage section
}

const Developer = ({ isFullPage = false }: DeveloperProps) => {
  const [settings, setSettings] = useState(defaultSettings)
  const [isLoading, setIsLoading] = useState(true)
  const [hasFetched, setHasFetched] = useState(false) // Prevent duplicate fetches

  // Fetch settings function
  const fetchSettings = async () => {
    // Prevent duplicate API calls during development
    if (hasFetched) {
      console.log('Developer: Skipping duplicate fetch request')
      return
    }
    
    setHasFetched(true)
    
    try {
      console.log('Developer: Fetching settings from API');
      // Use API cache to prevent duplicate requests
      const devToolsData = await apiCache.get('/api/site-settings?category=developer-tools', 30000)
      let updatedSettings = {...defaultSettings}
      
      if (devToolsData.settings && devToolsData.settings.length > 0 && devToolsData.settings[0].value) {
        console.log('Developer: API data loaded successfully');
        updatedSettings = {
          ...updatedSettings,
          ...devToolsData.settings[0].value
        }
      } else {
        console.warn('Developer tools settings not found in the expected format, using defaults')
      }
      
      // Fetch partner logos only for homepage (not full page)
      if (!isFullPage) {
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
      }
      
      setSettings(updatedSettings)
      console.log('Developer: Settings updated:', updatedSettings);
    } catch (error) {
      console.error('Error fetching settings:', error)
    } finally {
      // Complete loading after data fetch
      setTimeout(() => setIsLoading(false), 200)
    }
  }

  // Simplified loading effect
  useEffect(() => {
    const loadData = async () => {
      // Add a minimum loading time to show the beautiful loading UI
      await new Promise(resolve => setTimeout(resolve, 2000))
      await fetchSettings()
    }
    
    loadData()
  }, [])

  // Get the appropriate icon component
  const getToolIcon = (iconName: string) => {
    const IconComponent = iconMap[iconName as keyof typeof iconMap] || Code // Default to Code icon if not found
    return <IconComponent className="h-8 w-8" />
  }

  return (
    <section 
      id="tools"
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
              
              @keyframes float {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-10px); }
              }
              
              .float-animation {
                animation: float 3s ease-in-out infinite;
              }
            `}</style>
          </div>
        ) : (
          <>
            {/* Show content with fade-in animation */}
            <div className="animate-in fade-in duration-1000">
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
                    {(isFullPage ? settings.tools : settings.tools.slice(-2)).map((tool, index) => (
                      <div
                        key={index}
                        className="group rounded-lg overflow-hidden border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.5)] backdrop-blur-sm hover:border-[rgba(var(--primary),0.3)] dark:hover:border-[rgba(var(--primary),0.4)] transition-all duration-300 hover:shadow-xl hover:shadow-[rgba(var(--primary),0.1)]"
                        style={{ 
                          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.06)',
                          opacity: tool.isActive ? 1 : 0.75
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
                
                {/* Partner Logos and Domain Checker Banner - Only show on homepage */}
                {!isFullPage && (
                  <>
                    <div className="mt-8 sm:mt-12 md:mt-16">
                      <LogoCarousel logos={settings.partnerLogos} />
                    </div>
                    
                    <div className="mt-8 sm:mt-12 md:mt-16">
                      <DomainCheckerBanner />
                    </div>
                  </>
                )}
              </>
            ) : (
              /* If no API data available, show message */
              <div className="text-center py-12">
                <p className="text-lg dark:text-[rgba(var(--cloud-white),0.6)] text-[rgba(var(--deep-sea),0.6)]">
                  No developer tools available at the moment.
                </p>
              </div>
            )}
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export default Developer

// Backward compatibility exports
export { Developer as DeveloperTools }
export { Developer as ApplicationsSection }