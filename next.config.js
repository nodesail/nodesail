/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['@prisma/client', 'bcrypt', 'ioredis'],
  // Remove env section - Next.js automatically loads .env files
  // This was causing issues by setting empty strings instead of undefined
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 86400, // 24 hours cache for images
    qualities: [75, 85, 90],
  },
  // Enable compression
  compress: true,
  // Optimize production builds
  productionBrowserSourceMaps: false,
  // Power pack optimizations
  poweredByHeader: false,
  
  // Disable caching in development for better HMR
  ...(process.env.NODE_ENV === 'development' && {
    onDemandEntries: {
      // Keep pages in memory longer during development
      maxInactiveAge: 60 * 1000,
      pagesBufferLength: 5,
    },
  }),
  
  webpack(config, { isServer, dev }) {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      path: false,
      os: false, 
    };

    // Disable caching in development
    if (dev) {
      config.cache = false;
    }

    // Optimize bundle splitting for better caching
    if (!isServer) {
      config.optimization = {
        ...config.optimization,
        splitChunks: {
          ...config.optimization.splitChunks,
          cacheGroups: {
            ...config.optimization.splitChunks?.cacheGroups,
            // Separate vendor chunks for better caching
            vendor: {
              test: /[\\/]node_modules[\\/]/,
              name: 'vendors',
              chunks: 'all',
              priority: 10,
            },
            // Separate framer-motion into its own chunk (lazy load)
            framerMotion: {
              test: /[\\/]node_modules[\\/](framer-motion)[\\/]/,
              name: 'framer-motion',
              chunks: 'all',
              priority: 20,
            },
            // Separate radix-ui components
            radix: {
              test: /[\\/]node_modules[\\/]@radix-ui[\\/]/,
              name: 'radix-ui',
              chunks: 'all',
              priority: 20,
            },
          },
        },
      };
    }

    return config;
  },
  // For production builds with Docker
  output: 'standalone',
  typescript: {
    // Ignore TypeScript errors during build for now
    ignoreBuildErrors: true,
  },
  eslint: {
    // Ignore ESLint errors during build
    ignoreDuringBuilds: true,
  },
  experimental: {
    // Enable optimized package imports for better tree-shaking
    optimizePackageImports: ['lucide-react', 'framer-motion', '@radix-ui/react-icons'],
  },
  async redirects() {
    return [
      {
        source: '/pricing',
        destination: '/pricing-calculator',
        permanent: true,
      },
    ];
  },
  async headers() {
    const headerConfigs = [
      {
        // Apply cache control headers to all API routes
        source: '/api/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
          },
          {
            key: 'Pragma',
            value: 'no-cache',
          },
          {
            key: 'Expires',
            value: '0',
          },
          {
            key: 'Surrogate-Control',
            value: 'no-store',
          },
          {
            key: 'CDN-Cache-Control',
            value: 'no-store',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
        ],
      },
      {
        // Disable caching for pages in development
        source: '/:path*',
        headers: process.env.NODE_ENV === 'development' ? [
          {
            key: 'Cache-Control',
            value: 'no-store, must-revalidate',
          },
        ] : [],
      },
      {
        // Cache static assets differently based on environment
        // Development: No cache (HMR creates new chunks frequently)
        // Production: Long-term cache (build hash ensures uniqueness)
        source: '/_next/static/:path*',
        headers: process.env.NODE_ENV === 'development' ? [
          {
            key: 'Cache-Control',
            value: 'no-store, must-revalidate',
          },
        ] : [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        // Cache images differently based on environment
        // Development: Short cache for faster iteration
        // Production: Longer cache with revalidation
        source: '/_next/image/:path*',
        headers: process.env.NODE_ENV === 'development' ? [
          {
            key: 'Cache-Control',
            value: 'no-cache, must-revalidate',
          },
        ] : [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, stale-while-revalidate=86400',
          },
        ],
      },
    ];

    // Filter out routes with empty headers arrays (Next.js doesn't allow them)
    return headerConfigs.filter(config => config.headers.length > 0);
  },
};

module.exports = nextConfig;