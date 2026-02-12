// Structured data schemas for SEO

export const organizationSchema = {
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

export const websiteSchema = {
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

export const serviceSchema = {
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

export const softwareApplicationSchema = {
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

export const breadcrumbSchema = (breadcrumbs: Array<{name: string, url: string}>) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": breadcrumbs.map((crumb, index) => ({
    "@type": "ListItem",
    "position": index + 1,
    "name": crumb.name,
    "item": crumb.url
  }))
})

export const faqSchema = (faqs: Array<{question: string, answer: string}>) => ({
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
})

export const pricingSchema = {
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
