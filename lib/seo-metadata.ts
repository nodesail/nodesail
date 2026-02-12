import { Metadata } from 'next'

interface SEOConfig {
  title?: string
  description?: string
  keywords?: string
  canonical?: string
  ogImage?: string
  ogType?: string
  noindex?: boolean
  nofollow?: boolean
  structuredData?: any
}

export function generateMetadata({
  title = "Nodesail - Cloud Shipping Services",
  description = "Deploy serverless applications with ease on our developer-friendly platform. Get started with our free tier or use our pricing calculator to find the perfect plan for your needs.",
  keywords = "cloud hosting, serverless, deployment, docker, kubernetes, developer tools, cloud services, hosting platform",
  canonical,
  ogImage = "https://www.nodesail.com/icon.png",
  ogType = "website",
  noindex = false,
  nofollow = false,
  structuredData
}: SEOConfig = {}): Metadata {
  const baseUrl = "https://www.nodesail.com"
  const fullTitle = title.includes("Nodesail") ? title : `${title} | Nodesail`
  const fullCanonical = canonical ? `${baseUrl}${canonical}` : baseUrl

  const metaRobots = []
  if (noindex) metaRobots.push('noindex')
  if (nofollow) metaRobots.push('nofollow')
  if (metaRobots.length === 0) metaRobots.push('index', 'follow')

  return {
    title: fullTitle,
    description,
    keywords,
    robots: metaRobots.join(', '),
    authors: [{ name: 'Nodesail' }],
    creator: 'Nodesail',
    publisher: 'Nodesail',
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: fullCanonical,
    },
    openGraph: {
      type: ogType,
      url: fullCanonical,
      title: fullTitle,
      description,
      siteName: 'Nodesail',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      site: '@nodesail',
      creator: '@nodesail',
      title: fullTitle,
      description,
      images: [ogImage],
    },
    other: {
      'theme-color': '#1c75bc',
      'msapplication-TileColor': '#1c75bc',
      'apple-mobile-web-app-capable': 'yes',
      'apple-mobile-web-app-status-bar-style': 'black-translucent',
      'apple-mobile-web-app-title': 'Nodesail',
    },
    ...(structuredData && {
      other: {
        ...structuredData,
      },
    }),
  }
}

// Predefined metadata for common pages
export const homePageMetadata = generateMetadata({
  title: "Nodesail - Cloud Shipping Services",
  description: "Deploy serverless applications with ease on our developer-friendly platform. Get started with our free tier or use our pricing calculator to find the perfect plan for your needs.",
  canonical: "/",
  ogType: "website",
})

export const freeTierMetadata = generateMetadata({
  title: "Free Tier - Get Started with Nodesail",
  description: "Start building with our free tier. Deploy your first application at no cost with generous limits and full access to our platform features.",
  canonical: "/free-tier",
  ogType: "website",
})

export const pricingCalculatorMetadata = generateMetadata({
  title: "Pricing Calculator - Find Your Perfect Plan",
  description: "Calculate the perfect hosting plan for your needs. Compare features, pricing, and find the ideal solution for your applications.",
  canonical: "/pricing-calculator",
  ogType: "website",
})

export const loginMetadata = generateMetadata({
  title: "Login - Access Your Nodesail Account",
  description: "Sign in to your Nodesail account to manage your applications, billing, and access your dashboard.",
  canonical: "/auth/login",
  ogType: "website",
})

export const communityMetadata = generateMetadata({
  title: "Community - Connect with Developers",
  description: "Join our community of developers, share knowledge, get support, and collaborate on projects.",
  canonical: "https://community.nodesail.com/",
  ogType: "website",
})
