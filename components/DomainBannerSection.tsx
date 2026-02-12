"use client"

import React from 'react'
import dynamic from 'next/dynamic'

// Lazy load the DomainCheckerBanner component
const DomainCheckerBanner = dynamic(() => import('./DomainCheckerBanner'), {
  loading: () => (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row items-center justify-between p-4 md:p-6 rounded-xl backdrop-blur-sm border border-[rgba(var(--primary),0.2)] animate-pulse"
        style={{ 
          backgroundColor: 'rgba(var(--bg-color), 0.6)',
        }}
      >
        <div className="mb-4 md:mb-0 md:mr-6 md:max-w-md text-center md:text-left">
          <div className="h-6 w-32 bg-gray-200 dark:bg-gray-700 rounded mb-2 mx-auto md:mx-0"></div>
          <div className="h-8 w-64 bg-gray-200 dark:bg-gray-700 rounded mb-2 mx-auto md:mx-0"></div>
          <div className="h-4 w-48 bg-gray-200 dark:bg-gray-700 rounded mb-3 mx-auto md:mx-0"></div>
          <div className="h-10 w-40 bg-gray-200 dark:bg-gray-700 rounded mx-auto md:mx-0"></div>
        </div>
        <div className="w-44 h-44 md:w-52 md:h-52 rounded-full bg-gray-200 dark:bg-gray-700"></div>
      </div>
    </div>
  ),
  ssr: false
})

interface DomainBannerSectionProps {
  // No props needed for now
}

const DomainBannerSection = ({}: DomainBannerSectionProps) => {
  return (
    <section 
      className="py-8 sm:py-12 md:py-16"
      style={{ backgroundColor: 'rgb(var(--bg-color))' }}
    >
      <div className="container">
        <DomainCheckerBanner />
      </div>
    </section>
  )
}

export default DomainBannerSection