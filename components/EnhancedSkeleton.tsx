"use client"

import React, { useState, useEffect } from 'react'
import { Button } from './ui/button'
import { Skeleton } from './ui/skeleton'
import { Play, Pause, RotateCcw, Zap } from 'lucide-react'

interface EnhancedSkeletonProps {
  children: React.ReactNode
  simulateDelay?: boolean
  delayDuration?: number
  title?: string
}

export function EnhancedSkeleton({ 
  children, 
  simulateDelay = false, 
  delayDuration = 3000,
  title = "Enhanced Skeleton Loading Demo" 
}: EnhancedSkeletonProps) {
  const [isLoading, setIsLoading] = useState(simulateDelay)
  const [loadingStage, setLoadingStage] = useState(0)
  const [progress, setProgress] = useState(0)

  // Progressive loading stages with enhanced animations
  useEffect(() => {
    if (!isLoading) return

    const stages = [
      { stage: 1, delay: 0, description: "Initializing structure..." },
      { stage: 2, delay: 500, description: "Loading title elements..." },
      { stage: 3, delay: 1000, description: "Preparing content cards..." },
      { stage: 4, delay: 1500, description: "Loading interactive elements..." },
      { stage: 5, delay: 2000, description: "Finalizing layout..." }
    ]

    // Reset stages
    setLoadingStage(0)
    setProgress(0)

    stages.forEach(({ stage, delay }) => {
      setTimeout(() => {
        setLoadingStage(stage)
        setProgress((stage / stages.length) * 100)
      }, delay)
    })

    // Complete loading
    setTimeout(() => {
      setIsLoading(false)
      setProgress(100)
    }, delayDuration)

  }, [isLoading, delayDuration])

  const triggerSkeletonDemo = () => {
    setIsLoading(true)
  }

  const resetDemo = () => {
    setIsLoading(false)
    setLoadingStage(0)
    setProgress(0)
  }

  return (
    <div className="relative">
      {/* Demo Controls */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 p-4 bg-white/10 backdrop-blur-md rounded-lg border border-white/20">
        <div className="text-xs font-medium text-white/80 mb-2">{title}</div>
        
        {/* Progress bar */}
        <div className="w-40 h-2 bg-white/20 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-blue-500 to-green-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        
        <div className="flex gap-2">
          <Button 
            size="sm" 
            variant="outline" 
            onClick={triggerSkeletonDemo}
            disabled={isLoading}
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            <Play className="h-3 w-3 mr-1" />
            Demo
          </Button>
          <Button 
            size="sm" 
            variant="outline" 
            onClick={resetDemo}
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            <RotateCcw className="h-3 w-3 mr-1" />
            Reset
          </Button>
        </div>
        
        {isLoading && (
          <div className="text-xs text-white/60">
            Stage {loadingStage}/5 - {progress.toFixed(0)}%
          </div>
        )}
      </div>

      {/* Enhanced Skeleton Loading */}
      {isLoading ? (
        <div className="animate-in fade-in duration-500">
          {/* Advanced Shimmer Effects */}
          <style jsx>{`
            .enhanced-skeleton {
              background: linear-gradient(
                90deg,
                rgba(var(--primary), 0.1) 0%,
                rgba(var(--primary), 0.2) 25%,
                rgba(34, 197, 94, 0.2) 50%,
                rgba(var(--primary), 0.2) 75%,
                rgba(var(--primary), 0.1) 100%
              );
              background-size: 200% 100%;
              animation: shimmer 2s infinite linear;
            }
            
            @keyframes shimmer {
              0% { background-position: -200% 0; }
              100% { background-position: 200% 0; }
            }
            
            .pulse-gradient {
              background: linear-gradient(
                45deg,
                rgba(59, 130, 246, 0.3) 0%,
                rgba(34, 197, 94, 0.3) 50%,
                rgba(59, 130, 246, 0.3) 100%
              );
              background-size: 400% 400%;
              animation: gradientPulse 3s ease-in-out infinite;
            }
            
            @keyframes gradientPulse {
              0%, 100% { background-position: 0% 50%; }
              50% { background-position: 100% 50%; }
            }
          `}</style>

          {/* Progressive Skeleton Stages */}
          
          {/* Stage 1: Basic Structure */}
          <div className={`transition-all duration-700 ${
            loadingStage >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}>
            {/* Enhanced Title Skeleton */}
            <div className="text-center mb-12 sm:mb-16 md:mb-20">
              <div className="space-y-6">
                {/* Subtitle Badge */}
                <div className="inline-block mb-2 px-4 py-1.5 rounded-full enhanced-skeleton">
                  <span className="text-sm font-semibold tracking-wider text-transparent">
                    DEVELOPER TOOLS
                  </span>
                </div>
                
                {/* Main Title with Gradient Skeleton */}
                <div className="text-4xl sm:text-5xl font-bold mb-6 flex justify-center gap-3">
                  <div className="enhanced-skeleton h-12 w-16 rounded pulse-gradient" />
                  <div className="enhanced-skeleton h-12 w-48 rounded pulse-gradient" />
                  <div className="enhanced-skeleton h-12 w-44 rounded pulse-gradient" />
                </div>
                
                {/* Description Lines */}
                <div className="max-w-2xl mx-auto space-y-3">
                  <div className="enhanced-skeleton h-6 w-full rounded" />
                  <div className="enhanced-skeleton h-6 w-4/5 mx-auto rounded" />
                </div>
              </div>
            </div>
          </div>

          {/* Stage 2: Content Cards */}
          {loadingStage >= 2 && (
            <div className={`grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8 transition-all duration-700 ${
              loadingStage >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}>
              {[1, 2].map((index) => (
                <div
                  key={index}
                  className="group rounded-lg overflow-hidden border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.5)] backdrop-blur-sm transition-all duration-300"
                  style={{ 
                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.06)',
                    animationDelay: `${index * 200}ms`
                  }}
                >
                  {/* Enhanced Image Skeleton */}
                  <div className="relative aspect-video w-full overflow-hidden">
                    <div className="enhanced-skeleton w-full h-full pulse-gradient" />
                    {/* Floating elements to simulate screenshot content */}
                    <div className="absolute inset-4 space-y-2">
                      <div className="enhanced-skeleton h-3 w-1/3 rounded" />
                      <div className="enhanced-skeleton h-6 w-2/3 rounded" />
                      <div className="enhanced-skeleton h-2 w-1/2 rounded" />
                    </div>
                  </div>
                  
                  {/* Enhanced Content Skeleton */}
                  <div className="p-4 sm:p-5 lg:p-6 bg-[rgba(var(--bg-color),0.5)] backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-4">
                      <div className="enhanced-skeleton h-6 w-32 rounded pulse-gradient" />
                      <div className="flex items-center gap-2">
                        <div className="enhanced-skeleton h-8 w-8 rounded-lg pulse-gradient" />
                        <div className="enhanced-skeleton h-8 w-8 rounded-lg pulse-gradient" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="enhanced-skeleton h-4 w-full rounded" />
                      <div className="enhanced-skeleton h-4 w-3/4 rounded" />
                      <div className="enhanced-skeleton h-4 w-1/2 rounded" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Stage 3: Action Button */}
          {loadingStage >= 3 && (
            <div className={`text-center mt-12 transition-all duration-700 ${
              loadingStage >= 3 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}>
              <div className="inline-flex items-center gap-2 px-6 py-3 rounded-lg enhanced-skeleton pulse-gradient">
                <div className="w-5 h-5 rounded" />
                <div className="w-20 h-4 rounded" />
              </div>
            </div>
          )}

          {/* Stage 4: Partner Logos */}
          {loadingStage >= 4 && (
            <div className={`mt-16 transition-all duration-700 ${
              loadingStage >= 4 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}>
              <div className="text-center space-y-4">
                <div className="enhanced-skeleton h-6 w-64 mx-auto rounded pulse-gradient" />
                <div className="enhanced-skeleton h-4 w-80 mx-auto rounded" />
                <div className="flex justify-center gap-4 mt-6">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div 
                      key={i} 
                      className="enhanced-skeleton h-12 w-20 rounded pulse-gradient" 
                      style={{ animationDelay: `${i * 100}ms` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Stage 5: Domain Checker */}
          {loadingStage >= 5 && (
            <div className={`mt-16 transition-all duration-700 ${
              loadingStage >= 5 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}>
              <div className="enhanced-skeleton h-32 w-full rounded-lg pulse-gradient" />
            </div>
          )}
        </div>
      ) : (
        children
      )}
    </div>
  )
}

export default EnhancedSkeleton