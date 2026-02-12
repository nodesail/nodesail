"use client"

import React, { useState, useEffect } from 'react'
import { Button } from './ui/button'
import { Skeleton } from './ui/skeleton'
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Settings, 
  Zap, 
  Timer, 
  Layers,
  Sparkles 
} from 'lucide-react'

interface SkeletonVariant {
  id: string
  name: string
  description: string
  component: React.ReactNode
}

export function SkeletonPlayground() {
  const [currentVariant, setCurrentVariant] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [loadingSpeed, setLoadingSpeed] = useState(1) // 1 = normal, 0.5 = slow, 2 = fast
  const [progress, setProgress] = useState(0)

  // Define different skeleton variants
  const skeletonVariants: SkeletonVariant[] = [
    {
      id: 'basic',
      name: 'Basic Skeleton',
      description: 'Simple skeleton with standard animations',
      component: <BasicSkeletonVariant />
    },
    {
      id: 'shimmer',
      name: 'Shimmer Effect',
      description: 'Enhanced skeleton with shimmer animations',
      component: <ShimmerSkeletonVariant />
    },
    {
      id: 'progressive',
      name: 'Progressive Loading',
      description: 'Multi-stage progressive loading skeleton',
      component: <ProgressiveSkeletonVariant />
    },
    {
      id: 'pulsing',
      name: 'Pulsing Gradient',
      description: 'Gradient-based pulsing skeleton',
      component: <PulsingSkeletonVariant />
    },
    {
      id: 'wave',
      name: 'Wave Animation',
      description: 'Wave-like loading animation',
      component: <WaveSkeletonVariant />
    }
  ]

  const startDemo = () => {
    setIsLoading(true)
    setProgress(0)
    
    const duration = 3000 / loadingSpeed
    const interval = 50
    const increment = (100 * interval) / duration

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval)
          setTimeout(() => setIsLoading(false), 200)
          return 100
        }
        return prev + increment
      })
    }, interval)
  }

  const resetDemo = () => {
    setIsLoading(false)
    setProgress(0)
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Skeleton Loading Playground</h1>
        <p className="text-muted-foreground">
          Explore different skeleton loading animations and effects
        </p>
      </div>

      {/* Controls */}
      <div className="border rounded-lg p-6 space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Demo Controls
        </h2>
        
        {/* Variant Selection */}
        <div>
          <label className="text-sm font-medium mb-2 block">Skeleton Variant</label>
          <div className="flex flex-wrap gap-2">
            {skeletonVariants.map((variant, index) => (
              <Button
                key={variant.id}
                variant={currentVariant === index ? "default" : "outline"}
                size="sm"
                onClick={() => setCurrentVariant(index)}
              >
                {variant.name}
              </Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {skeletonVariants[currentVariant].description}
          </p>
        </div>

        {/* Speed Control */}
        <div>
          <label className="text-sm font-medium mb-2 block">Loading Speed</label>
          <div className="flex gap-2">
            <Button
              variant={loadingSpeed === 0.5 ? "default" : "outline"}
              size="sm"
              onClick={() => setLoadingSpeed(0.5)}
            >
              <Timer className="h-3 w-3 mr-1" />
              Slow
            </Button>
            <Button
              variant={loadingSpeed === 1 ? "default" : "outline"}
              size="sm"
              onClick={() => setLoadingSpeed(1)}
            >
              <Play className="h-3 w-3 mr-1" />
              Normal
            </Button>
            <Button
              variant={loadingSpeed === 2 ? "default" : "outline"}
              size="sm"
              onClick={() => setLoadingSpeed(2)}
            >
              <Zap className="h-3 w-3 mr-1" />
              Fast
            </Button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button 
            onClick={startDemo}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <Play className="h-4 w-4" />
            Start Demo
          </Button>
          <Button 
            variant="outline"
            onClick={resetDemo}
            className="flex items-center gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </div>

        {/* Progress */}
        {isLoading && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Loading Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Demo Area */}
      <div className="border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Layers className="h-5 w-5" />
            {skeletonVariants[currentVariant].name}
          </h2>
          <span className={`px-2 py-1 text-xs rounded ${
            isLoading 
              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' 
              : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
          }`}>
            {isLoading ? 'Loading' : 'Ready'}
          </span>
        </div>
        
        {isLoading ? (
          skeletonVariants[currentVariant].component
        ) : (
          <DemoContent />
        )}
      </div>
    </div>
  )
}

// Skeleton Variants
function BasicSkeletonVariant() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2].map((i) => (
          <div key={i} className="border rounded-lg p-4">
            <Skeleton className="h-32 w-full mb-4" />
            <Skeleton className="h-5 w-3/4 mb-2" />
            <Skeleton className="h-3 w-full mb-1" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        ))}
      </div>
    </div>
  )
}

function ShimmerSkeletonVariant() {
  return (
    <div className="space-y-6">
      <style jsx>{`
        .shimmer {
          background: linear-gradient(
            90deg,
            rgba(var(--primary), 0.1) 0%,
            rgba(var(--primary), 0.3) 50%,
            rgba(var(--primary), 0.1) 100%
          );
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }
        
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
      
      <div className="space-y-3">
        <div className="shimmer h-8 w-2/3 rounded" />
        <div className="shimmer h-4 w-full rounded" />
        <div className="shimmer h-4 w-4/5 rounded" />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2].map((i) => (
          <div key={i} className="border rounded-lg p-4">
            <div className="shimmer h-32 w-full mb-4 rounded" />
            <div className="shimmer h-5 w-3/4 mb-2 rounded" />
            <div className="shimmer h-3 w-full mb-1 rounded" />
            <div className="shimmer h-3 w-2/3 rounded" />
          </div>
        ))}
      </div>
    </div>
  )
}

function ProgressiveSkeletonVariant() {
  const [stage, setStage] = useState(0)
  
  useEffect(() => {
    const stages = [1, 2, 3]
    stages.forEach((s, i) => {
      setTimeout(() => setStage(s), i * 800)
    })
  }, [])

  return (
    <div className="space-y-6">
      <div className={`space-y-3 transition-all duration-700 ${
        stage >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}>
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
      </div>
      
      {stage >= 2 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 transition-all duration-700 opacity-0 animate-in fade-in">
          {[1, 2].map((i) => (
            <div key={i} className="border rounded-lg p-4">
              <Skeleton className="h-32 w-full mb-4" />
              <Skeleton className="h-5 w-3/4 mb-2" />
              <Skeleton className="h-3 w-full mb-1" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          ))}
        </div>
      )}
      
      {stage >= 3 && (
        <div className="flex justify-center transition-all duration-700 opacity-0 animate-in fade-in">
          <Skeleton className="h-10 w-32 rounded-lg" />
        </div>
      )}
    </div>
  )
}

function PulsingSkeletonVariant() {
  return (
    <div className="space-y-6">
      <style jsx>{`
        .pulse-gradient {
          background: linear-gradient(
            45deg,
            rgba(59, 130, 246, 0.3) 0%,
            rgba(34, 197, 94, 0.3) 50%,
            rgba(59, 130, 246, 0.3) 100%
          );
          background-size: 400% 400%;
          animation: gradientPulse 2s ease-in-out infinite;
        }
        
        @keyframes gradientPulse {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
      `}</style>
      
      <div className="space-y-3">
        <div className="pulse-gradient h-8 w-2/3 rounded" />
        <div className="pulse-gradient h-4 w-full rounded" />
        <div className="pulse-gradient h-4 w-4/5 rounded" />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2].map((i) => (
          <div key={i} className="border rounded-lg p-4">
            <div className="pulse-gradient h-32 w-full mb-4 rounded" />
            <div className="pulse-gradient h-5 w-3/4 mb-2 rounded" />
            <div className="pulse-gradient h-3 w-full mb-1 rounded" />
            <div className="pulse-gradient h-3 w-2/3 rounded" />
          </div>
        ))}
      </div>
    </div>
  )
}

function WaveSkeletonVariant() {
  return (
    <div className="space-y-6">
      <style jsx>{`
        .wave {
          background: linear-gradient(
            90deg,
            transparent,
            rgba(var(--primary), 0.4),
            transparent
          );
          background-size: 100px 100%;
          animation: wave 1.5s infinite;
        }
        
        @keyframes wave {
          0% { transform: translateX(-100px); }
          100% { transform: translateX(100%); }
        }
        
        .wave-container {
          position: relative;
          overflow: hidden;
          background: rgba(var(--primary), 0.1);
        }
      `}</style>
      
      <div className="space-y-3">
        <div className="wave-container h-8 w-2/3 rounded">
          <div className="wave h-full" />
        </div>
        <div className="wave-container h-4 w-full rounded">
          <div className="wave h-full" />
        </div>
        <div className="wave-container h-4 w-4/5 rounded">
          <div className="wave h-full" />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2].map((i) => (
          <div key={i} className="border rounded-lg p-4">
            <div className="wave-container h-32 w-full mb-4 rounded">
              <div className="wave h-full" />
            </div>
            <div className="wave-container h-5 w-3/4 mb-2 rounded">
              <div className="wave h-full" />
            </div>
            <div className="wave-container h-3 w-full mb-1 rounded">
              <div className="wave h-full" />
            </div>
            <div className="wave-container h-3 w-2/3 rounded">
              <div className="wave h-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function DemoContent() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h2 className="text-2xl font-bold">Sample Content Loaded</h2>
        <p className="text-muted-foreground">
          This is the actual content that appears after the skeleton loading completes.
        </p>
        <p className="text-sm">
          The skeleton loading provides visual feedback to users while content is being fetched or processed.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { title: "Feature 1", description: "This is a sample feature description that showcases loaded content." },
          { title: "Feature 2", description: "Another feature with its own description and details." }
        ].map((item, i) => (
          <div key={i} className="border rounded-lg p-4">
            <div className="h-32 w-full mb-4 bg-gradient-to-br from-blue-500/20 to-green-500/20 rounded flex items-center justify-center">
              <Sparkles className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
            <p className="text-sm text-muted-foreground">{item.description}</p>
          </div>
        ))}
      </div>
      
      <div className="flex justify-center">
        <Button className="flex items-center gap-2">
          <Sparkles className="h-4 w-4" />
          Content Loaded Successfully
        </Button>
      </div>
    </div>
  )
}

export default SkeletonPlayground