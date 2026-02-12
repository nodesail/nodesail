"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

export default function CustomAppBannerHomeSkeleton() {
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsDark(document.documentElement.classList.contains('dark'));
    
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          setIsDark(document.documentElement.classList.contains('dark'));
        }
      });
    });
    
    observer.observe(document.documentElement, { attributes: true });
    
    return () => observer.disconnect();
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 py-8 md:py-12">
      <div className="relative overflow-hidden rounded-lg shadow-2xl animate-pulse">
        {/* Full Background Image Placeholder */}
        <Image
          src={isDark 
            ? "https://res.cloudinary.com/dyja9on0d/image/upload/v1769873357/application_banner_dark_ej8pd9.png"
            : "https://res.cloudinary.com/dyja9on0d/image/upload/v1769873358/application_banner_light_hyybiy.jpg"
          }
          alt="Custom Web Application Banner Loading"
          width={2000}
          height={600}
          className="w-full h-auto opacity-50"
          priority
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/60 to-black/70 dark:from-black/80 dark:via-black/70 dark:to-black/80" />

        {/* Content Skeleton */}
        <div className="absolute inset-0 flex items-center justify-between px-6 md:px-12 lg:px-16">
          {/* Title Skeleton */}
          <div className="h-8 md:h-10 lg:h-12 bg-white/30 dark:bg-white/20 rounded-lg w-64 md:w-80 lg:w-96"></div>

          {/* Button Skeleton - Transparent Style */}
          <div className="h-12 md:h-14 w-36 md:w-44 bg-white/10 dark:bg-white/5 border border-white/30 dark:border-white/20 rounded-xl backdrop-blur-md"></div>
        </div>
      </div>
    </div>
  );
}
