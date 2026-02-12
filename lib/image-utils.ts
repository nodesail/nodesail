/**
 * Utility functions for image optimization
 */

/**
 * Generate optimized Cloudinary URLs for different formats
 * @param originalSrc - Original image URL
 * @param options - Optimization options
 * @returns Object with optimized URLs for different formats
 */
export function generateOptimizedUrls(
  originalSrc: string,
  options: {
    width?: number
    height?: number
    quality?: string
    crop?: string
    format?: 'auto' | 'webp' | 'avif' | 'png' | 'jpg'
  } = {}
) {
  const {
    width = 800,
    height,
    quality = 'auto:good',
    crop = 'scale',
    format = 'auto'
  } = options

  // Check if this is a Cloudinary URL
  const isCloudinaryUrl = originalSrc.includes('res.cloudinary.com')
  
  if (!isCloudinaryUrl) {
    return {
      avif: originalSrc,
      webp: originalSrc,
      original: originalSrc
    }
  }

  // Extract the parts of the Cloudinary URL
  const urlParts = originalSrc.split('/upload/')
  if (urlParts.length !== 2) {
    return {
      avif: originalSrc,
      webp: originalSrc,
      original: originalSrc
    }
  }

  const [baseUrl, imagePath] = urlParts
  
  // Build transformation string
  const heightParam = height ? `,h_${height}` : ''
  const transforms = `f_${format},q_${quality},w_${width}${heightParam},c_${crop}`
  
  return {
    avif: `${baseUrl}/upload/f_avif,q_${quality},w_${width}${heightParam},c_${crop}/${imagePath}`,
    webp: `${baseUrl}/upload/f_webp,q_${quality},w_${width}${heightParam},c_${crop}/${imagePath}`,
    original: `${baseUrl}/upload/${transforms}/${imagePath}`
  }
}

/**
 * Get responsive image sizes for different breakpoints
 * @param maxWidth - Maximum width of the image
 * @returns Sizes string for responsive images
 */
export function getResponsiveSizes(maxWidth: number = 800): string {
  return `(max-width: 640px) ${Math.min(maxWidth * 0.9, 600)}px, (max-width: 1024px) ${Math.min(maxWidth * 0.8, 700)}px, ${maxWidth}px`
}

/**
 * Generate a low-quality blur placeholder for images
 * @returns Base64 encoded blur placeholder
 */
export function getBlurPlaceholder(): string {
  return "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
}

/**
 * Check if an image URL is from Cloudinary
 * @param url - Image URL to check
 * @returns True if URL is from Cloudinary
 */
export function isCloudinaryUrl(url: string): boolean {
  return url.includes('res.cloudinary.com') || url.includes('cloudinary.com')
}

/**
 * Optimize an image URL for better performance
 * @param src - Original image URL
 * @param width - Desired width
 * @param quality - Image quality (default: auto:good)
 * @returns Optimized image URL
 */
export function optimizeImageUrl(
  src: string, 
  width: number = 800, 
  quality: string = 'auto:good'
): string {
  if (!isCloudinaryUrl(src)) {
    return src
  }

  const urlParts = src.split('/upload/')
  if (urlParts.length !== 2) return src

  const [baseUrl, imagePath] = urlParts
  return `${baseUrl}/upload/f_auto,q_${quality},w_${width}/${imagePath}`
}