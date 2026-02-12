import { Metadata } from 'next'

// Base URL for the site
export const BASE_URL = 'https://www.nodesail.com'

// Default SEO configuration
export const DEFAULT_SEO_CONFIG = {
  siteName: 'Nodesail',
  defaultTitle: 'Nodesail - Cloud Shipping Services',
  defaultDescription: 'Deploy serverless applications with ease on our developer-friendly platform. Get started with our free tier or use our pricing calculator to find the perfect plan for your needs.',
  defaultKeywords: 'cloud hosting, serverless, deployment, docker, kubernetes, developer tools, cloud services, hosting platform',
  defaultImage: 'https://www.nodesail.com/icon.png',
  twitterHandle: '@nodesail',
  locale: 'en_US',
}

// Generate canonical URL
export function getCanonicalUrl(path: string = ''): string {
  return `${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

// Generate Open Graph image URL
export function getOgImageUrl(imagePath?: string): string {
  if (imagePath) {
    return imagePath.startsWith('http') ? imagePath : `${BASE_URL}${imagePath}`
  }
  return DEFAULT_SEO_CONFIG.defaultImage
}

// Generate comprehensive metadata
export function generateSEOMetadata({
  title,
  description,
  keywords,
  canonical,
  ogImage,
  ogType = 'website',
  noindex = false,
  nofollow = false,
  structuredData,
  additionalMeta = {}
}: {
  title?: string
  description?: string
  keywords?: string
  canonical?: string
  ogImage?: string
  ogType?: string
  noindex?: boolean
  nofollow?: boolean
  structuredData?: any
  additionalMeta?: Record<string, any>
} = {}): Metadata {
  const fullTitle = title 
    ? (title.includes('Nodesail') ? title : `${title} | ${DEFAULT_SEO_CONFIG.siteName}`)
    : DEFAULT_SEO_CONFIG.defaultTitle

  const fullDescription = description || DEFAULT_SEO_CONFIG.defaultDescription
  const fullKeywords = keywords || DEFAULT_SEO_CONFIG.defaultKeywords
  const fullCanonical = getCanonicalUrl(canonical)
  const fullOgImage = getOgImageUrl(ogImage)

  const metaRobots = []
  if (noindex) metaRobots.push('noindex')
  if (nofollow) metaRobots.push('nofollow')
  if (metaRobots.length === 0) metaRobots.push('index', 'follow')

  return {
    title: fullTitle,
    description: fullDescription,
    keywords: fullKeywords,
    robots: metaRobots.join(', '),
    authors: [{ name: DEFAULT_SEO_CONFIG.siteName }],
    creator: DEFAULT_SEO_CONFIG.siteName,
    publisher: DEFAULT_SEO_CONFIG.siteName,
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    metadataBase: new URL(BASE_URL),
    alternates: {
      canonical: fullCanonical,
    },
    openGraph: {
      type: ogType,
      url: fullCanonical,
      title: fullTitle,
      description: fullDescription,
      siteName: DEFAULT_SEO_CONFIG.siteName,
      images: [
        {
          url: fullOgImage,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
      locale: DEFAULT_SEO_CONFIG.locale,
    },
    twitter: {
      card: 'summary_large_image',
      site: DEFAULT_SEO_CONFIG.twitterHandle,
      creator: DEFAULT_SEO_CONFIG.twitterHandle,
      title: fullTitle,
      description: fullDescription,
      images: [fullOgImage],
    },
    other: {
      'theme-color': '#1c75bc',
      'msapplication-TileColor': '#1c75bc',
      'apple-mobile-web-app-capable': 'yes',
      'apple-mobile-web-app-status-bar-style': 'black-translucent',
      'apple-mobile-web-app-title': DEFAULT_SEO_CONFIG.siteName,
      ...additionalMeta,
    },
  }
}

// Pre-defined metadata for common pages
export const HOME_PAGE_METADATA = generateSEOMetadata({
  title: 'Nodesail - Cloud Shipping Services',
  description: 'Deploy serverless applications with ease on our developer-friendly platform. Get started with our free tier or use our pricing calculator to find the perfect plan for your needs.',
  canonical: '/',
})

export const FREE_TIER_METADATA = generateSEOMetadata({
  title: 'Free Tier - Get Started with Nodesail',
  description: 'Start building with our free tier. Deploy your first application at no cost with generous limits and full access to our platform features.',
  keywords: 'free hosting, free tier, cloud hosting, serverless, deployment, docker, kubernetes, developer tools',
  canonical: '/free-tier',
})

export const PRICING_CALCULATOR_METADATA = generateSEOMetadata({
  title: 'Pricing Calculator - Find Your Perfect Plan',
  description: 'Calculate the perfect hosting plan for your needs. Compare features, pricing, and find the ideal solution for your applications.',
  keywords: 'pricing calculator, hosting costs, cloud pricing, server costs, hosting plans, cloud services',
  canonical: '/pricing-calculator',
})

export const LOGIN_METADATA = generateSEOMetadata({
  title: 'Login - Access Your Nodesail Account',
  description: 'Sign in to your Nodesail account to manage your applications, billing, and access your dashboard.',
  keywords: 'login, sign in, authentication, account, cloud hosting, nodesail',
  canonical: '/auth/login',
})

export const COMMUNITY_METADATA = generateSEOMetadata({
  title: 'Community - Connect with Developers',
  description: 'Join our community of developers, share knowledge, get support, and collaborate on projects.',
  canonical: 'https://community.nodesail.com/',
})

// SEO utility functions
export function generateBreadcrumbs(path: string): Array<{name: string, url: string}> {
  const segments = path.split('/').filter(Boolean)
  const breadcrumbs = [{ name: 'Home', url: BASE_URL }]
  
  let currentPath = ''
  segments.forEach(segment => {
    currentPath += `/${segment}`
    const name = segment.charAt(0).toUpperCase() + segment.slice(1).replace('-', ' ')
    breadcrumbs.push({ name, url: `${BASE_URL}${currentPath}` })
  })
  
  return breadcrumbs
}

export function generateFAQStructuredData(faqs: Array<{question: string, answer: string}>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  }
}

export function generateBreadcrumbStructuredData(breadcrumbs: Array<{name: string, url: string}>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbs.map((crumb, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": crumb.name,
      "item": crumb.url
    }))
  }
}
