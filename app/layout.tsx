import "@/app/globals.css"
import { Inter, Plus_Jakarta_Sans } from "next/font/google"
import { ThemeProvider } from "@/components/ThemeProvider"
import { AuthProvider } from "@/lib/auth/authProvider"
import { CurrencyProvider } from "@/lib/contexts/CurrencyContext"
import { LanguageProvider } from "@/contexts/LanguageContext"
import FloatingChatWrapper from "@/components/FloatingChatWrapper"
import ErrorBoundary from "@/components/ErrorBoundary"
import Script from "next/script"

const inter = Inter({ 
  subsets: ["latin"], 
  variable: "--font-sans",
  display: "swap",
  preload: true,
})

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  preload: true,
  weight: ["400", "500", "600", "700", "800"],
})

export const metadata = {
  title: "Nodesail - Cloud Shipping Services",
  description: "Deploy serverless applications with ease on our developer-friendly platform. Get started with our free tier or use our pricing calculator to find the perfect plan for your needs.",
  keywords: "cloud hosting, serverless, deployment, docker, kubernetes, developer tools, cloud services, hosting platform",
  authors: [{ name: 'Nodesail' }],
  creator: 'Nodesail',
  publisher: 'Nodesail',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    url: 'https://www.nodesail.com',
    title: 'Nodesail - Cloud Shipping Services',
    description: 'Deploy serverless applications with ease on our developer-friendly platform. Get started with our free tier or use our pricing calculator to find the perfect plan for your needs.',
    siteName: 'Nodesail',
    images: [
      {
        url: 'https://www.nodesail.com/icon.png',
        width: 1200,
        height: 630,
        alt: 'Nodesail - Cloud Shipping Services',
      },
    ],
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@nodesail',
    creator: '@nodesail',
    title: 'Nodesail - Cloud Shipping Services',
    description: 'Deploy serverless applications with ease on our developer-friendly platform. Get started with our free tier or use our pricing calculator to find the perfect plan for your needs.',
    images: ['https://www.nodesail.com/icon.png'],
  },
  other: {
    'theme-color': '#1c75bc',
    'msapplication-TileColor': '#1c75bc',
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-status-bar-style': 'black-translucent',
    'apple-mobile-web-app-title': 'Nodesail',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Preconnect to external domains for faster resource loading */}
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        
        {/* Preload critical hero section icons for faster LCP */}
        <link rel="preload" href="/icons/github-icon.svg" as="image" type="image/svg+xml" />
        
        {/* Inline SVG Favicon for immediate display */}
        <link rel="icon" href="data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 500 500'%3e%3cdefs%3e%3cstyle%3e.cls-1%7bfill:%23fff%7d.cls-2%7bfill:none%7d.cls-3%7bfill:%231c75bc%7d%3c/style%3e%3c/defs%3e%3cpath class='cls-1' d='m266.47,158.88h-125.47v184.68h62.18v-128.43h61.81c21.47,0,32.2,10.37,32.2,31.46v96.97h61.81v-96.6c0-55.89-31.83-88.08-92.53-88.08Z'/%3e%3cpath class='cls-3' d='m464.22,125.84L250,2.16,35.78,125.84v247.36l214.22,123.68,214.22-123.68V125.84Zm-106.15,215.93h-61.28v-96.14c0-20.92-10.64-31.19-31.92-31.19h-61.28v127.34h-61.65v-183.11h124.4c60.18,0,91.74,31.92,91.74,87.33v95.78Z'/%3e%3crect class='cls-2' width='500' height='500'/%3e%3c/svg%3e" />
        
        {/* Meta tag to prevent auto-scroll restoration */}
        <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
        
        {/* Standard favicon files with cache-busting */}
        <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=1" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=1" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=1" />
        <link rel="shortcut icon" href="/favicon.ico?v=1" />
        
        {/* Apple and mobile icons */}
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=1" />
        <link rel="icon" type="image/png" href="/icon.png?v=1" />
        
        {/* Structured Data - can load after interactive */}
        <Script id="structured-data" type="application/ld+json" strategy="afterInteractive">{`
          {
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
        `}</Script>
        
        {/* Google Analytics - lazyOnload for better LCP */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-FDD64E6G3S"
          strategy="lazyOnload"
        />
        <Script id="google-analytics" strategy="lazyOnload">{`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-FDD64E6G3S');
        `}</Script>
        
        {/* Scroll restoration - afterInteractive to not block LCP */}
        <Script id="scroll-restoration" strategy="afterInteractive">{`
          if ('scrollRestoration' in history) {
            history.scrollRestoration = 'manual';
          }
        `}</Script>
      </head>
      <body className={`${inter.variable} ${plusJakarta.variable} font-sans antialiased bg-texture bg-background flex flex-col min-h-screen`}>
        <ErrorBoundary>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            disableTransitionOnChange
          >
            <AuthProvider>
              <CurrencyProvider>
                <LanguageProvider>
                  {children}
                  <FloatingChatWrapper />

                </LanguageProvider>
              </CurrencyProvider>
            </AuthProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </body>
    </html>
  )
}
