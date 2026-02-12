"use client"

import React from 'react'
import Image from 'next/image'

interface OptimizedImageProps {
  src: string
  alt: string
  width?: number
  height?: number
  className?: string
  priority?: boolean
  quality?: number
  sizes?: string
  loading?: 'lazy' | 'eager'
  onError?: (e: React.SyntheticEvent<HTMLImageElement, Event>) => void
  cloudinaryTransforms?: {
    width?: number
    height?: number
    crop?: string
    quality?: string
    format?: string
  }
}

/**
 * OptimizedImage component with WebP optimization and automatic fallbacks
 * Supports both Cloudinary and regular images
 */
const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  width = 800,
  height = 450,
  className = '',
  priority = false,
  quality = 85,
  sizes = '(max-width: 768px) 95vw, (max-width: 1200px) 80vw, 800px',
  loading = 'lazy',
  onError,
  cloudinaryTransforms
}) => {
  // Check if this is a Cloudinary URL
  const isCloudinaryUrl = src.includes('res.cloudinary.com')
  
  // Generate optimized URLs for Cloudinary images
  const generateCloudinaryUrls = (originalSrc: string) => {
    const transforms = cloudinaryTransforms || {}
    const baseWidth = transforms.width || width
    const baseQuality = transforms.quality || 'auto:good'
    const baseCrop = transforms.crop || 'scale'
    
    // Extract the parts of the Cloudinary URL
    const urlParts = originalSrc.split('/upload/')
    if (urlParts.length !== 2) return { avif: originalSrc, webp: originalSrc, fallback: originalSrc }
    
    const [baseUrl, imagePath] = urlParts
    
    // Generate different format URLs
    const avifUrl = `${baseUrl}/upload/f_avif,q_${baseQuality},w_${baseWidth},c_${baseCrop}/${imagePath}`
    const webpUrl = `${baseUrl}/upload/f_webp,q_${baseQuality},w_${baseWidth},c_${baseCrop}/${imagePath}`
    const fallbackUrl = `${baseUrl}/upload/f_auto,q_${baseQuality},w_${baseWidth},c_${baseCrop}/${imagePath}`
    
    return { avif: avifUrl, webp: webpUrl, fallback: fallbackUrl }
  }
  
  // Generate blur placeholder
  const blurDataURL = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
  
  if (isCloudinaryUrl) {
    // Use optimized Cloudinary URLs with picture element
    const urls = generateCloudinaryUrls(src)
    
    return (
      <picture>
        {/* AVIF format for best compression */}
        <source 
          srcSet={urls.avif}
          type="image/avif"
          sizes={sizes}
        />
        {/* WebP format for good compression and compatibility */}
        <source 
          srcSet={urls.webp}
          type="image/webp"
          sizes={sizes}
        />
        {/* Fallback image */}
        <Image 
          src={urls.fallback}
          alt={alt}
          width={width}
          height={height}
          className={className}
          priority={priority}
          quality={quality}
          placeholder="blur"
          blurDataURL={blurDataURL}
          sizes={sizes}
          loading={loading}
          onError={onError}
        />
      </picture>
    )
  } else {
    // For non-Cloudinary images, use Next.js Image optimization
    return (
      <Image 
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={className}
        priority={priority}
        quality={quality}
        placeholder="blur"
        blurDataURL={blurDataURL}
        sizes={sizes}
        loading={loading}
        onError={onError}
      />
    )
  }
}

export default OptimizedImage