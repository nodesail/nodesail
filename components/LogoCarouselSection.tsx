"use client"

import React, { useState, useEffect } from 'react'
import LogoCarousel, { PartnerLogo } from './LogoCarousel'
import { apiCache } from '@/lib/api-cache'

interface LogoCarouselSectionProps {
  // No props needed for now
}

const LogoCarouselSection = ({}: LogoCarouselSectionProps) => {
  const [partnerLogos, setPartnerLogos] = useState<PartnerLogo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [hasFetched, setHasFetched] = useState(false)

  // Fetch partner logos
  const fetchPartnerLogos = async () => {
    if (hasFetched) {
      console.log('LogoCarouselSection: Skipping duplicate fetch request')
      return
    }
    
    setHasFetched(true)
    
    try {
      const timestamp = new Date().getTime()
      const partnerLogosData = await apiCache.get(`/api/site-settings?category=partner-logos&_t=${timestamp}`, 30000)
      console.log('Fetched partner logos:', partnerLogosData)
      if (partnerLogosData.settings && partnerLogosData.settings.length > 0) {
        setPartnerLogos(partnerLogosData.settings[0].value)
      }
    } catch (logoError) {
      console.error('Error fetching partner logos:', logoError)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchPartnerLogos()
  }, [])

  if (isLoading || !partnerLogos || partnerLogos.length === 0) {
    return null // Don't render anything if no logos or still loading
  }

  return (
    <section 
      className="py-8 sm:py-12 md:py-16"
      style={{ backgroundColor: 'rgb(var(--bg-color))' }}
    >
      <div className="container">
        <LogoCarousel logos={partnerLogos} />
      </div>
    </section>
  )
}

export default LogoCarouselSection