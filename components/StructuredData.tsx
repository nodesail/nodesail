import Script from 'next/script'

interface StructuredDataProps {
  data: any
}

export default function StructuredData({ data }: StructuredDataProps) {
  return (
    <Script
      id="structured-data"
      type="application/ld+json"
      strategy="beforeInteractive"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data)
      }}
    />
  )
}

// Pre-built structured data components
export function OrganizationStructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Nodesail",
    "url": "https://www.nodesail.com",
    "logo": "https://www.nodesail.com/icon.png",
    "description": "Cloud shipping services for deploying serverless applications with ease",
    "foundingDate": "2024",
    "sameAs": [
      "https://community.nodesail.com",
      "https://twitter.com/nodesail"
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "customer service",
      "url": "https://www.nodesail.com/report-an-issue"
    },
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "US"
    }
  }

  return <StructuredData data={data} />
}

export function WebsiteStructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Nodesail",
    "url": "https://www.nodesail.com",
    "description": "Deploy serverless applications with ease on our developer-friendly platform",
    "publisher": {
      "@type": "Organization",
      "name": "Nodesail"
    },
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://www.nodesail.com/search?q={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  }

  return <StructuredData data={data} />
}

export function ServiceStructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Cloud Hosting Services",
    "description": "Professional cloud hosting and serverless deployment services",
    "provider": {
      "@type": "Organization",
      "name": "Nodesail"
    },
    "serviceType": "Cloud Computing",
    "areaServed": "Worldwide",
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Hosting Plans",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Free Tier"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Premium Hosting"
          }
        }
      ]
    }
  }

  return <StructuredData data={data} />
}

export function SoftwareApplicationStructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Nodesail Platform",
    "description": "Developer-friendly cloud platform for deploying serverless applications",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "Web",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD",
      "availability": "https://schema.org/InStock"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "ratingCount": "150"
    }
  }

  return <StructuredData data={data} />
}

export function BreadcrumbStructuredData({ breadcrumbs }: { breadcrumbs: Array<{name: string, url: string}> }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbs.map((crumb, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": crumb.name,
      "item": crumb.url
    }))
  }

  return <StructuredData data={data} />
}

export function FAQStructuredData({ faqs }: { faqs: Array<{question: string, answer: string}> }) {
  const data = {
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

  return <StructuredData data={data} />
}

export function PricingStructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": "Nodesail Hosting Plans",
    "description": "Flexible hosting plans for developers and businesses",
    "brand": {
      "@type": "Brand",
      "name": "Nodesail"
    },
    "offers": [
      {
        "@type": "Offer",
        "name": "Free Tier",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock"
      },
      {
        "@type": "Offer",
        "name": "Premium Plans",
        "price": "9.99",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock"
      }
    ]
  }

  return <StructuredData data={data} />
}
