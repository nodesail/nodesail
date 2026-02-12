import Head from 'next/head'

interface SEOProps {
  title?: string
  description?: string
  keywords?: string
  canonical?: string
  ogImage?: string
  ogType?: string
  twitterCard?: string
  structuredData?: any
  noindex?: boolean
  nofollow?: boolean
}

export default function SEO({
  title = "Nodesail - Cloud Shipping Services",
  description = "Deploy serverless applications with ease on our developer-friendly platform. Get started with our free tier or use our pricing calculator to find the perfect plan for your needs.",
  keywords = "cloud hosting, serverless, deployment, docker, kubernetes, developer tools, cloud services, hosting platform",
  canonical,
  ogImage = "https://www.nodesail.com/icon.png",
  ogType = "website",
  twitterCard = "summary_large_image",
  structuredData,
  noindex = false,
  nofollow = false
}: SEOProps) {
  const baseUrl = "https://www.nodesail.com"
  const fullTitle = title.includes("Nodesail") ? title : `${title} | Nodesail`
  const fullCanonical = canonical ? `${baseUrl}${canonical}` : undefined

  const metaRobots = []
  if (noindex) metaRobots.push('noindex')
  if (nofollow) metaRobots.push('nofollow')
  if (metaRobots.length === 0) metaRobots.push('index', 'follow')

  return (
    <Head>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="robots" content={metaRobots.join(', ')} />
      <meta name="author" content="Nodesail" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      
      {/* Canonical URL */}
      {fullCanonical && <link rel="canonical" href={fullCanonical} />}
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={fullCanonical || baseUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:site_name" content="Nodesail" />
      <meta property="og:locale" content="en_US" />
      
      {/* Twitter */}
      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:url" content={fullCanonical || baseUrl} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:site" content="@nodesail" />
      <meta name="twitter:creator" content="@nodesail" />
      
      {/* Additional SEO Meta Tags */}
      <meta name="theme-color" content="#1c75bc" />
      <meta name="msapplication-TileColor" content="#1c75bc" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      <meta name="apple-mobile-web-app-title" content="Nodesail" />
      
      {/* Structured Data */}
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData)
          }}
        />
      )}
    </Head>
  )
}
