"use client"

import React from 'react'
import { Globe, ChevronRight } from 'lucide-react'
import { Button } from './ui/button'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'

const DomainCheckerBanner = () => {
  const router = useRouter()

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row items-center justify-between p-4 md:p-6 rounded-xl backdrop-blur-sm border border-[rgba(var(--primary),0.2)]"
        style={{ 
          backgroundColor: 'rgba(var(--bg-color), 0.6)',
          boxShadow: '0 6px 20px rgba(var(--primary-dark), 0.08)'
        }}
      >
        {/* Left side - Content */}
        <div className="mb-4 md:mb-0 md:mr-6 md:max-w-md text-center md:text-left">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center justify-center px-2 py-0.5 mb-2 text-xs font-medium rounded-full bg-[rgba(var(--primary),0.1)] text-[rgb(var(--primary))] border border-[rgba(var(--primary),0.2)]">
              <Globe className="h-3 w-3 mr-1" />
              <span>DOMAIN CHECKER</span>
            </div>

            <h2 className="text-xl md:text-2xl font-bold mb-2">
              Find your perfect domain name
            </h2>

            <p className="text-sm text-muted-foreground mb-3">
              Check availability across multiple providers in one place.
            </p>

            <Button 
              variant="ghost"
              size="sm"
              className="group relative overflow-hidden rounded-lg px-6 py-2.5 transition-all duration-300 border-2 border-white/30 dark:border-white/20 !bg-transparent backdrop-blur-md hover:!bg-white/10 dark:hover:!bg-white/5 hover:border-white/50 dark:hover:border-white/30 hover:shadow-[0_0_20px_rgba(147,197,253,0.3)] dark:hover:shadow-[0_0_20px_rgba(191,219,254,0.25)] hover:scale-105"
              onClick={() => router.push('/domain-checker')}
            >
              {/* Gradient overlay on hover */}
              <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-green-500/20"></span>
              
              <span className="relative z-10 flex items-center justify-center font-semibold text-white">
                Check Domain Availability
                <ChevronRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Button>
          </motion.div>
        </div>

        {/* Right side - Illustration */}
        <div className="flex-shrink-0">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="w-44 h-44 md:w-52 md:h-52 rounded-full flex items-center justify-center" 
              style={{ 
                background: 'conic-gradient(from 180deg, rgba(var(--primary), 0.8), rgba(var(--accent), 0.8))',
                boxShadow: '0 8px 25px rgba(var(--primary), 0.15)'
              }}
            >
              <div className="absolute inset-2 rounded-full bg-white dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                  <div className="flex justify-center">
                    <Globe className="h-10 w-10 text-primary mb-2" />
                  </div>
                  <div className="font-mono text-sm mb-0.5">
                    yourname<span className="text-[rgb(var(--accent))]">.com</span>
                  </div>
                  <div className="font-mono text-xs text-muted-foreground">
                    example<span className="text-[rgb(var(--container-orange))]">.io</span>
                  </div>
                  <div className="font-mono text-xs text-muted-foreground">
                    project<span className="text-[rgb(var(--secondary))]">.dev</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default DomainCheckerBanner 