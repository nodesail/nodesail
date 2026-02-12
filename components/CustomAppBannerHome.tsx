"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Image from "next/image";

export default function CustomAppBannerHome() {
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Check initial theme
    setIsDark(document.documentElement.classList.contains('dark'));
    
    // Listen for theme changes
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

  // Don't render until mounted to avoid hydration mismatch
  if (!mounted) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 py-10 md:py-16">
      <div className="max-w-7xl mx-auto">
        <div 
          className="relative overflow-hidden rounded-lg shadow-2xl group cursor-pointer"
        >
          {/* Full Background Image */}
          <Image
            src={isDark 
              ? "https://res.cloudinary.com/dyja9on0d/image/upload/v1769873357/application_banner_dark_ej8pd9.png"
              : "https://res.cloudinary.com/dyja9on0d/image/upload/v1769873358/application_banner_light_hyybiy.jpg"
            }
            alt="Custom Web Application Banner"
            width={2400}
            height={800}
            className="w-full h-auto relative z-0"
            priority
          />

          {/* Overlay for better text readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/65 to-black/75 dark:from-black/85 dark:via-black/75 dark:to-black/85 z-10" />

          {/* Content Overlay */}
          <div className="absolute inset-0 flex items-center justify-between px-8 md:px-16 lg:px-20 py-8 md:py-12 z-30">
            {/* Title */}
            <h2 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-white drop-shadow-lg transition-all duration-300 hover:scale-105 hover:text-blue-200 cursor-default">
              Build custom web app
            </h2>

            {/* CTA Button - Transparent Glass Style */}
            <Link href="/applications/custom-order">
              <Button 
                size="lg"
                className="relative overflow-hidden rounded-xl px-8 py-4 md:px-10 md:py-5 text-base md:text-lg font-semibold shadow-2xl hover:shadow-blue-500/50 transition-all duration-300 group border border-white/30 dark:border-white/20 bg-white/10 dark:bg-white/5 backdrop-blur-md text-white hover:bg-white/20 dark:hover:bg-white/10 hover:scale-105"
              >
                {/* Button Glow Effect */}
                <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-blue-400/20 to-indigo-400/20 blur-xl"></span>
                
                <span className="relative flex items-center gap-2">
                  Get Started
                  <ArrowRight className="h-5 w-5 md:h-6 md:w-6 group-hover:translate-x-1 transition-transform" />
                </span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Description below banner */}
        <div className="mt-6 text-center px-4">
          <p className="text-base md:text-lg text-gray-700 dark:text-gray-300 leading-relaxed max-w-4xl mx-auto">
            Transform your ideas into reality with our custom web application development services. Below check our ready to deployed web applications.
          </p>
        </div>
      </div>
    </div>
  );
}
