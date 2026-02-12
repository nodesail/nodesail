import { NextResponse } from 'next/server'

export async function GET() {
  const robotsTxt = `User-agent: *
Allow: /

# Disallow admin and private areas
Disallow: /dashboard/admin/
Disallow: /api/
Disallow: /_next/
Disallow: /auth/verify
Disallow: /auth/verify-request
Disallow: /auth/reset-password
Disallow: /auth/forgot-password

# Allow important pages
Allow: /free-tier
Allow: /pricing-calculator
Allow: /auth/login
Allow: /auth/register

# Sitemap
Sitemap: https://www.nodesail.com/sitemap.xml

# Crawl delay
Crawl-delay: 1`

  return new NextResponse(robotsTxt, {
    headers: {
      'Content-Type': 'text/plain',
    },
  })
}
