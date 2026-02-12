"use client"

import React, { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import BackgroundTexture from './BackgroundTexture'

// N8N Workflow Automation Section Component
const WorkflowAutomationSection = () => {
  const [mounted, setMounted] = useState(false)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0, angle: 0 })
  const [isHovering, setIsHovering] = useState(false)
  const bannerRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return
    
    const rect = containerRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    // Calculate angle from center to mouse position
    const centerX = rect.width / 2
    const centerY = rect.height / 2
    const angle = Math.atan2(y - centerY, x - centerX) * (180 / Math.PI)
    
    setMousePosition({ x, y, angle })
  }

  const handleMouseEnter = () => {
    setIsHovering(true)
  }

  const handleMouseLeave = () => {
    setIsHovering(false)
  }

  // Don't render until mounted to avoid hydration mismatch
  if (!mounted) {
    return null
  }
  
  return (
    <section 
      ref={sectionRef}
      className="relative py-0" 
      style={{ 
        backgroundColor: 'rgb(var(--bg-color))'
      }}
      aria-label="n8n Workflow Automation Section"
      data-theme-aware="true"
    >
      {/* Background Texture */}
      <BackgroundTexture intensity="medium" animated={false} />

      {/* Section Header */}
      <div className="container mx-auto px-4 sm:px-6 pt-12 sm:pt-16 md:pt-20 pb-2 sm:pb-3 md:pb-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold font-display dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))] mb-3 sm:mb-4">
            AI-Powered <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-orange-500 bg-clip-text text-transparent">Workflow</span>
          </h2>
        </div>
      </div>

      {/* Sticky scroll container */}
      <div className="relative">
        {/* Card 1 - Main Banner - Sticky */}
        <div className="sticky top-0 h-[80vh] flex items-start justify-center z-10 pt-8">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="max-w-6xl mx-auto">
              <div 
                ref={containerRef}
                onMouseMove={handleMouseMove}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                className="relative"
              >
                {/* Banner */}
                <div className="relative max-w-6xl mx-auto">
                  {/* Gradient glow effect container */}
                  <div className="relative p-1">
                    {/* Outer glow ring - Pink to Orange gradient */}
                    <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#EA4B71] via-[#9333EA] to-[#FF8C42] blur-sm opacity-60"></div>
                    {/* Inner glow ring */}
                    <div className="absolute inset-[2px] rounded-lg bg-gradient-to-r from-[#EA4B71]/40 via-[#9333EA]/40 to-[#FF8C42]/40 blur-[1px]"></div>
                    
                    {/* Content container with overflow hidden to contain spotlight */}
                    <div 
                      ref={bannerRef}
                      className="relative rounded-lg overflow-hidden" 
                      style={{ backgroundColor: 'rgb(var(--bg-color))' }}
                    >
                      {/* Mouse-tracking spotlight effect */}
                      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
                        {/* Red spotlight layer */}
                        <div 
                          className="absolute transition-opacity duration-400 ease-out"
                          style={{
                            opacity: isHovering ? 1 : 0,
                            left: `${mousePosition.x - 250}px`,
                            top: `${mousePosition.y - 250}px`,
                            width: '500px',
                            height: '500px',
                            background: `radial-gradient(circle at center, rgba(255, 80, 80, 0.3) 0%, rgba(255, 100, 100, 0.15) 50%, transparent 70%)`,
                            borderRadius: '50%',
                            filter: 'blur(60px)',
                            mixBlendMode: 'screen'
                          }}
                        />
                        
                        {/* Orange spotlight layer */}
                        <div 
                          className="absolute transition-opacity duration-500 ease-out"
                          style={{
                            opacity: isHovering ? 1 : 0,
                            left: `${mousePosition.x - 200}px`,
                            top: `${mousePosition.y - 300}px`,
                            width: '450px',
                            height: '450px',
                            background: `radial-gradient(circle at center, rgba(255, 140, 66, 0.35) 0%, rgba(255, 165, 80, 0.2) 50%, transparent 70%)`,
                            borderRadius: '50%',
                            filter: 'blur(55px)',
                            mixBlendMode: 'screen'
                          }}
                        />
                        
                        {/* Blue spotlight layer */}
                        <div 
                          className="absolute transition-opacity duration-450 ease-out"
                          style={{
                            opacity: isHovering ? 1 : 0,
                            left: `${mousePosition.x - 300}px`,
                            top: `${mousePosition.y - 200}px`,
                            width: '480px',
                            height: '480px',
                            background: `radial-gradient(circle at center, rgba(99, 102, 241, 0.3) 0%, rgba(129, 140, 248, 0.15) 50%, transparent 70%)`,
                            borderRadius: '50%',
                            filter: 'blur(58px)',
                            mixBlendMode: 'screen'
                          }}
                        />
                      </div>
                      
                      {/* Full card with multi-layer gradient background */}
                      <div className="relative z-10 overflow-hidden rounded-lg">
                        {/* Multi-layer vibrant gradient background */}
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-300/90 via-purple-500/90 to-orange-500/90 dark:from-purple-500/70 dark:via-purple-700/70 dark:to-orange-600/70"></div>
                        <div className="absolute inset-0 bg-gradient-to-tl from-orange-400/60 via-purple-600/60 to-purple-400/60 dark:from-orange-600/50 dark:via-purple-800/50 dark:to-purple-600/50 mix-blend-overlay"></div>
                        
                        {/* Ambient glow effect */}
                        <div className="absolute inset-0 opacity-60">
                          <div className="absolute top-0 left-0 w-1/2 h-1/2 bg-purple-400/40 dark:bg-purple-500/30 blur-3xl rounded-full"></div>
                          <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-orange-500/40 dark:bg-orange-600/30 blur-3xl rounded-full"></div>
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-purple-500/30 dark:bg-purple-600/20 blur-2xl rounded-full"></div>
                        </div>
                        
                        <div className="relative">
                          {/* Image section */}
                          <div className="relative h-[60vh] sm:h-[65vh]">
                            <Image 
                              src="https://res.cloudinary.com/dyja9on0d/image/upload/v1769877268/embed-automation_l1vwzk.webp"
                              alt="n8n Workflow Automation - Visual workflow builder"
                              width={1600}
                              height={1200}
                              className="w-full h-full object-contain object-top opacity-90 dark:opacity-100"
                              priority={false}
                              quality={85}
                              loading="lazy"
                            />
                          </div>
                          
                          {/* Text overlay at bottom */}
                          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 md:p-10 pt-28 sm:pt-32 md:pt-40 bg-gradient-to-t from-gray-900/95 via-gray-900/80 via-30% to-transparent text-center">
                            {/* Title */}
                            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold font-display text-white drop-shadow-2xl mb-3">
                              Automation for your customers
                            </h2>
                            
                            {/* Description */}
                            <p className="text-white text-sm sm:text-base max-w-3xl mx-auto drop-shadow-lg">
                              Empower your customers with n8n workflow automation featuring 500+ app integrations. Build custom workflows, automate repetitive tasks, and connect your favorite tools seamlessly with our white-labeled solution.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2 - Self Host - Sticky */}
        <div className="sticky top-0 h-[80vh] flex items-center justify-center z-20">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="max-w-6xl mx-auto">
              <div className="group relative overflow-hidden rounded-lg cursor-pointer border border-cyan-400/40 dark:border-cyan-500/40 h-[60vh] sm:h-[65vh] transition-all duration-700 bg-gray-900">
                {/* Multi-layer vibrant gradient background */}
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-300/90 via-blue-400/90 to-purple-500/90 dark:from-cyan-500/70 dark:via-blue-600/70 dark:to-purple-700/70"></div>
                <div className="absolute inset-0 bg-gradient-to-tl from-blue-400/60 via-indigo-500/60 to-cyan-400/60 dark:from-blue-600/50 dark:via-indigo-700/50 dark:to-cyan-600/50 mix-blend-overlay"></div>
                
                {/* Ambient glow effect */}
                <div className="absolute inset-0 opacity-60 group-hover:opacity-80 transition-opacity duration-500">
                  <div className="absolute top-0 left-0 w-1/2 h-1/2 bg-cyan-400/40 dark:bg-cyan-500/30 blur-3xl rounded-full"></div>
                  <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-purple-500/40 dark:bg-purple-600/30 blur-3xl rounded-full"></div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-blue-400/30 dark:bg-blue-500/20 blur-2xl rounded-full"></div>
                </div>
                
                {/* Enhanced neon glow effect on hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/50 via-blue-500/50 to-purple-600/50 blur-xl"></div>
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/40 via-blue-500/40 to-purple-600/40 blur-2xl animate-pulse"></div>
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-300/30 via-transparent to-purple-500/30 blur-3xl"></div>
                </div>
                
                {/* Enhanced border glow */}
                <div className="absolute inset-0 rounded-lg opacity-70 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="absolute inset-0 rounded-lg border-2 border-cyan-400/60 group-hover:border-cyan-400 transition-colors duration-500 shadow-lg shadow-cyan-400/50"></div>
                </div>
                
                <div className="relative h-full flex flex-col md:flex-row items-center">
                  {/* Text content on left */}
                  <div className="relative z-10 w-full md:w-1/2 p-6 sm:p-8 md:p-10 lg:p-12 flex flex-col justify-center">
                    <h3 className="text-white text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold drop-shadow-[0_0_10px_rgba(34,211,238,0.5)] mb-4">
                      Self-Hosted Solution
                    </h3>
                    <p className="text-white text-sm sm:text-base md:text-lg drop-shadow-lg">
                      Full control over your data and infrastructure with on-premise deployment
                    </p>
                  </div>
                  
                  {/* Image on right */}
                  <div className="relative w-full md:w-1/2 h-full">
                    <Image
                      src="https://res.cloudinary.com/dyja9on0d/image/upload/v1769875633/self_host_66e57951a8_syt7km.png"
                      alt="Self Host"
                      width={400}
                      height={267}
                      className="w-full h-full object-contain rounded-lg transform group-hover:scale-105 transition-transform duration-500 opacity-90 dark:opacity-100 drop-shadow-2xl p-4"
                      loading="lazy"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3 - Teams of Agent - Sticky */}
        <div className="sticky top-0 h-[80vh] flex items-center justify-center z-30">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="max-w-6xl mx-auto">
              <div className="group relative overflow-hidden rounded-lg cursor-pointer border border-pink-400/40 dark:border-pink-500/40 h-[60vh] sm:h-[65vh] transition-all duration-700 bg-gray-900">
                {/* Multi-layer vibrant gradient background */}
                <div className="absolute inset-0 bg-gradient-to-br from-pink-300/90 via-purple-400/90 to-orange-400/90 dark:from-pink-500/70 dark:via-purple-600/70 dark:to-orange-500/70"></div>
                <div className="absolute inset-0 bg-gradient-to-tl from-purple-400/60 via-fuchsia-500/60 to-pink-400/60 dark:from-purple-600/50 dark:via-fuchsia-700/50 dark:to-pink-600/50 mix-blend-overlay"></div>
                
                {/* Ambient glow effect */}
                <div className="absolute inset-0 opacity-60 group-hover:opacity-80 transition-opacity duration-500">
                  <div className="absolute top-0 left-0 w-1/2 h-1/2 bg-pink-400/40 dark:bg-pink-500/30 blur-3xl rounded-full"></div>
                  <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-orange-400/40 dark:bg-orange-500/30 blur-3xl rounded-full"></div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-purple-400/30 dark:bg-purple-500/20 blur-2xl rounded-full"></div>
                </div>
                
                {/* Enhanced neon glow effect on hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                  <div className="absolute inset-0 bg-gradient-to-r from-pink-400/50 via-purple-500/50 to-orange-500/50 blur-xl"></div>
                  <div className="absolute inset-0 bg-gradient-to-r from-pink-400/40 via-purple-500/40 to-orange-500/40 blur-2xl animate-pulse"></div>
                  <div className="absolute inset-0 bg-gradient-to-br from-pink-300/30 via-transparent to-orange-400/30 blur-3xl"></div>
                </div>
                
                {/* Enhanced border glow */}
                <div className="absolute inset-0 rounded-lg opacity-70 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="absolute inset-0 rounded-lg border-2 border-pink-400/60 group-hover:border-pink-400 transition-colors duration-500 shadow-lg shadow-pink-400/50"></div>
                </div>
                
                <div className="relative h-full flex flex-col md:flex-row items-center">
                  {/* Text content on left */}
                  <div className="relative z-10 w-full md:w-1/2 p-6 sm:p-8 md:p-10 lg:p-12 flex flex-col justify-center">
                    <h3 className="text-white text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold drop-shadow-[0_0_10px_rgba(236,72,153,0.5)] mb-4">
                      AI Chatbot Integration
                    </h3>
                    <p className="text-white text-sm sm:text-base md:text-lg drop-shadow-lg">
                      Intelligent conversational AI powered by advanced language models
                    </p>
                  </div>
                  
                  {/* Image on right */}
                  <div className="relative w-full md:w-1/2 h-full">
                    <Image
                      src="https://res.cloudinary.com/dyja9on0d/image/upload/v1769875618/teams_of_agent_e1f7b47c2f_zt63wz.png"
                      alt="Teams of Agent"
                      width={400}
                      height={267}
                      className="w-full h-full object-contain rounded-lg transform group-hover:scale-105 transition-transform duration-500 opacity-90 dark:opacity-100 drop-shadow-2xl p-4"
                      loading="lazy"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default WorkflowAutomationSection
