"use client"

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useTheme } from 'next-themes'
import { Github, Twitter, Linkedin, MapPin, Mail, Phone, Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'
import ThemeToggle from './ThemeToggle'
import { apiCache } from '@/lib/api-cache'

// Define types for footer data
type FooterLink = {
  label: string;
  url: string;
};

type SocialLink = {
  platform: string;
  url: string;
  customPlatform?: string;
};

type PaymentCardLogo = {
  id: string;
  name: string;
  imageUrl: string;
};

type FooterSettings = {
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  companyDescription: string;
  socialLinks: SocialLink[];
  productLinks: FooterLink[];
  productTitle: string;
  companyLinks: FooterLink[];
  companyTitle: string;
  infoLinks: FooterLink[];
  infoTitle: string;
  legalLinks: FooterLink[];
  legalTitle: string;
  copyrightText: string;
  displayOptions?: {
    showSocialIcons: boolean;
    showCopyright: boolean;
  };
};

// Default footer settings
const defaultFooterSettings: FooterSettings = {
  contactEmail: '',
  contactPhone: '',
  contactAddress: '',
  companyDescription: '',
  socialLinks: [],
  productLinks: [],
  productTitle: 'Developer',
  companyLinks: [],
  companyTitle: 'Services',
  infoLinks: [],
  infoTitle: 'Info',
  legalLinks: [],
  legalTitle: 'Legal',
  copyrightText: '',
  displayOptions: {
    showSocialIcons: true,
    showCopyright: true
  }
};

const Footer = () => {
  const { theme, resolvedTheme } = useTheme()
  const isDark = theme === 'dark' || resolvedTheme === 'dark'
  const [mounted, setMounted] = useState(false)
  const [footerSettings, setFooterSettings] = useState<FooterSettings>(defaultFooterSettings)
  const [isLoading, setIsLoading] = useState(true)
  const [loadingStage, setLoadingStage] = useState(0) // 0: initial, 1: structure, 2: content, 3: complete
  const [paymentCardLogos, setPaymentCardLogos] = useState<PaymentCardLogo[]>([])
  const [isDatabaseAvailable, setIsDatabaseAvailable] = useState(false) // Track database availability
  
  // Progressive loading effect
  useEffect(() => {
    const progressiveLoad = async () => {
      // Stage 0: Show initial structure (0ms)
      setLoadingStage(0)
      
      // Stage 1: Show main sections (500ms delay)
      setTimeout(() => setLoadingStage(1), 500)
      
      // Stage 2: Show content skeleton (1000ms delay)
      setTimeout(() => setLoadingStage(2), 1000)
      
      // Stage 3: Load actual data (1200ms delay to ensure skeleton is visible)
      setTimeout(async () => {
        await fetchFooterSettings()
        // Note: Loading completion will be handled by useEffect watching footerSettings and isDatabaseAvailable
      }, 1200)
    }
    
    progressiveLoad()
  }, [])
  
  // Effect to handle loading completion when data is available
  useEffect(() => {
    if (isDatabaseAvailable && footerSettings.contactEmail && isLoading) {
      // Add a small delay to ensure smooth transition
      setTimeout(() => {
        setLoadingStage(3)
        setIsLoading(false)
      }, 200)
    }
  }, [isDatabaseAvailable, footerSettings.contactEmail, isLoading])
  
  // Retry mechanism when database is not available
  useEffect(() => {
    if (!isDatabaseAvailable && isLoading) {
      const retryInterval = setInterval(async () => {
        console.log('Footer: Retrying database connection...')
        await fetchFooterSettings()
        // Loading completion will be handled by the useEffect watching footerSettings
      }, 10000) // Retry every 10 seconds
      
      return () => clearInterval(retryInterval)
    }
  }, [isDatabaseAvailable, isLoading])
  
  // Fetch footer settings from API
  const fetchFooterSettings = async () => {
    try {
      // Use API cache to prevent duplicate requests
      const data = await apiCache.get('/api/site-settings?category=footer', 30000);
      console.log('Footer settings from API:', data);
      
      if (data.settings && data.settings.length > 0 && data.settings[0].value) {
        // Database is available and has data
        setIsDatabaseAvailable(true);
        
        // Merge received settings with defaults to ensure all required properties exist
        const receivedSettings = data.settings[0].value;
        
        // Handle migration from old structure to new structure
        let infoLinks = receivedSettings.infoLinks || [];
        
        // If infoLinks is empty but we have data in companyLinks,
        // this might be an older format where info links were part of company links
        if (infoLinks.length === 0 && receivedSettings.companyLinks && receivedSettings.companyLinks.length > 0) {
          // Identify Info links by URL patterns (typically about, contact, support pages)
          const infoLinkPatterns = ['/about', '/contact', '/support', '/faq', '/help'];
          
          // Split companyLinks into real company links and info links
          const newCompanyLinks: FooterLink[] = [];
          const migratedInfoLinks: FooterLink[] = [];
          
          receivedSettings.companyLinks.forEach((link: FooterLink) => {
            // Simple heuristic: If the link URL matches common info page patterns, put it in infoLinks
            const isInfoLink = infoLinkPatterns.some(pattern => link.url.toLowerCase().includes(pattern));
            
            if (isInfoLink) {
              migratedInfoLinks.push(link);
            } else {
              newCompanyLinks.push(link);
            }
          });
          
          // Use migrated links if we found any
          if (migratedInfoLinks.length > 0) {
            infoLinks = migratedInfoLinks;
            receivedSettings.companyLinks = newCompanyLinks;
          }
        }
        
        setFooterSettings({
          ...defaultFooterSettings,
          ...receivedSettings,
          // Explicitly ensure these new fields exist with fallbacks
          productTitle: receivedSettings.productTitle || defaultFooterSettings.productTitle,
          companyTitle: receivedSettings.companyTitle || defaultFooterSettings.companyTitle,
          infoTitle: receivedSettings.infoTitle || defaultFooterSettings.infoTitle,
          legalTitle: receivedSettings.legalTitle || defaultFooterSettings.legalTitle,
          // Ensure arrays exist and use migrated info links if available
          infoLinks: infoLinks,
          productLinks: receivedSettings.productLinks || [],
          companyLinks: receivedSettings.companyLinks || [],
          legalLinks: receivedSettings.legalLinks || [],
        });
      } else {
        // Database may be unavailable or has no data
        console.warn('Footer settings not found in the expected format, database may be unavailable');
        setIsDatabaseAvailable(false);
        // Don't set default settings when database is unavailable - keep skeleton loading
      }
    } catch (error) {
      console.error('Error fetching footer settings:', error);
      setIsDatabaseAvailable(false);
      // Don't set default settings when database is unavailable - keep skeleton loading
    }
  
    // Fetch payment card logos
    try {
      // Use API cache to prevent duplicate requests
      const data = await apiCache.get('/api/site-settings?category=payment-card-logos', 30000);
      console.log('Payment card logos from API:', data);
      
      if (data.settings && data.settings.length > 0 && data.settings[0].value) {
        setPaymentCardLogos(data.settings[0].value as PaymentCardLogo[]);
      } else {
        console.warn('Payment card logos not found, using empty array');
        setPaymentCardLogos([]);
      }
    } catch (error) {
      console.error('Error fetching payment card logos:', error);
      setPaymentCardLogos([]);
    }
  };
  
  // Only show theme-dependent content after hydration to avoid mismatch
  useEffect(() => {
    setMounted(true)
  }, [])
  
  // Add CSS variable for theme-aware filtering (similar to partner logos)
  useEffect(() => {
    // Set the CSS variable for logo filtering based on theme
    const root = document.documentElement;
    const isDarkMode = document.documentElement.classList.contains('dark');
    
    if (isDarkMode) {
      // In dark mode: use white logos (invert to make black logos white)
      root.style.setProperty('--logo-filter', 'brightness(0) invert(1)');
      // Light blue hover effect for dark mode - more saturated to show against dark background
      root.style.setProperty('--logo-hover-filter', 'brightness(0) invert(0.8) sepia(1) hue-rotate(180deg) saturate(8)');
    } else {
      // In light mode: use black logos
      root.style.setProperty('--logo-filter', 'brightness(0)');
      // Light blue hover effect for light mode
      root.style.setProperty('--logo-hover-filter', 'brightness(0.4) sepia(1) hue-rotate(170deg) saturate(6)');
    }
    
    // Update on theme change
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          const isDark = document.documentElement.classList.contains('dark');
          if (isDark) {
            root.style.setProperty('--logo-filter', 'brightness(0) invert(1)');
            root.style.setProperty('--logo-hover-filter', 'brightness(0) invert(0.8) sepia(1) hue-rotate(180deg) saturate(8)');
          } else {
            root.style.setProperty('--logo-filter', 'brightness(0)');
            root.style.setProperty('--logo-hover-filter', 'brightness(0.4) sepia(1) hue-rotate(170deg) saturate(6)');
          }
        }
      });
    });
    
    observer.observe(document.documentElement, { attributes: true });
    
    return () => {
      observer.disconnect();
    };
  }, [])

  // Add copyright links styling
  useEffect(() => {
    const styleTag = document.createElement('style');
    styleTag.innerHTML = `
      .copyright-links a {
        color: rgba(var(--primary), 0.9);
        text-decoration: none;
        transition: all 0.2s ease;
      }
      .copyright-links a:hover {
        color: rgba(var(--primary), 1);
        text-decoration: underline;
      }
      .dark .copyright-links a {
        color: rgba(var(--primary), 0.8);
      }
      .dark .copyright-links a:hover {
        color: rgba(var(--primary), 1);
      }
    `;
    document.head.appendChild(styleTag);

    return () => {
      document.head.removeChild(styleTag);
    };
  }, []);

  // Social icons map
  const getSocialIcon = (platform: string, customPlatform?: string) => {
    switch (platform.toLowerCase()) {
      case 'github':
        return (
          <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10,0 C15.523,0 20,4.59 20,10.253 C20,14.782 17.138,18.624 13.167,19.981 C12.66,20.082 12.48,19.762 12.48,19.489 C12.48,19.151 12.492,18.047 12.492,16.675 C12.492,15.719 12.172,15.095 11.813,14.777 C14.04,14.523 16.38,13.656 16.38,9.718 C16.38,8.598 15.992,7.684 15.35,6.966 C15.454,6.707 15.797,5.664 15.252,4.252 C15.252,4.252 14.414,3.977 12.505,5.303 C11.706,5.076 10.85,4.962 10,4.958 C9.15,4.962 8.295,5.076 7.497,5.303 C5.586,3.977 4.746,4.252 4.746,4.252 C4.203,5.664 4.546,6.707 4.649,6.966 C4.01,7.684 3.619,8.598 3.619,9.718 C3.619,13.646 5.954,14.526 8.175,14.785 C7.889,15.041 7.63,15.493 7.54,16.156 C6.97,16.418 5.522,16.871 4.63,15.304 C4.63,15.304 4.101,14.319 3.097,14.247 C3.097,14.247 2.122,14.234 3.029,14.87 C3.029,14.87 3.684,15.185 4.139,16.37 C4.139,16.37 4.726,18.2 7.508,17.58 C7.513,18.437 7.522,19.245 7.522,19.489 C7.522,19.76 7.338,20.077 6.839,19.982 C2.865,18.627 0,14.783 0,10.253 C0,4.59 4.478,0 10,0" />
          </svg>
        );
      case 'twitter':
        return <Twitter className="h-5 w-5" />;
      case 'linkedin':
        return (
          <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="-143 145 512 512">
            <path d="M113,145c-141.4,0-256,114.6-256,256s114.6,256,256,256s256-114.6,256-256S254.4,145,113,145z M41.4,508.1H-8.5V348.4h49.9V508.1z M15.1,328.4h-0.4c-18.1,0-29.8-12.2-29.8-27.7c0-15.8,12.1-27.7,30.5-27.7c18.4,0,29.7,11.9,30.1,27.7C45.6,316.1,33.9,328.4,15.1,328.4z M241,508.1h-56.6v-82.6c0-21.6-8.8-36.4-28.3-36.4c-14.9,0-23.2,10-27,19.6c-1.4,3.4-1.2,8.2-1.2,13.1v86.3H71.8c0,0,0.7-146.4,0-159.7h56.1v25.1c3.3-11,21.2-26.6,49.8-26.6c35.5,0,63.3,23,63.3,72.4V508.1z" />
          </svg>
        );
      case 'facebook':
        return (
          <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 32 32">
            <path d="M30.996 16.091c-0.001-8.281-6.714-14.994-14.996-14.994s-14.996 6.714-14.996 14.996c0 7.455 5.44 13.639 12.566 14.8l0.086 0.012v-10.478h-3.808v-4.336h3.808v-3.302c-0.019-0.167-0.029-0.361-0.029-0.557 0-2.923 2.37-5.293 5.293-5.293 0.141 0 0.281 0.006 0.42 0.016l-0.018-0.001c1.199 0.017 2.359 0.123 3.491 0.312l-0.134-0.019v3.69h-1.892c-0.086-0.012-0.185-0.019-0.285-0.019-1.197 0-2.168 0.97-2.168 2.168 0 0.068 0.003 0.135 0.009 0.202l-0.001-0.009v2.812h4.159l-0.665 4.336h-3.494v10.478c7.213-1.174 12.653-7.359 12.654-14.814v-0z" />
          </svg>
        );
      case 'instagram':
        return (
          <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="-143 145 512 512">
            <g>
              <path d="M113,446c24.8,0,45.1-20.2,45.1-45.1c0-9.8-3.2-18.9-8.5-26.3c-8.2-11.3-21.5-18.8-36.5-18.8s-28.3,7.4-36.5,18.8c-5.3,7.4-8.5,16.5-8.5,26.3C68,425.8,88.2,446,113,446z"/>
              <polygon points="211.4,345.9 211.4,308.1 211.4,302.5 205.8,302.5 168,302.6 168.2,346"/>
              <path d="M183,401c0,38.6-31.4,70-70,70c-38.6,0-70-31.4-70-70c0-9.3,1.9-18.2,5.2-26.3H10v104.8C10,493,21,504,34.5,504h157c13.5,0,24.5-11,24.5-24.5V374.7h-38.2C181.2,382.8,183,391.7,183,401z"/>
              <path d="M113,145c-141.4,0-256,114.6-256,256s114.6,256,256,256s256-114.6,256-256S254.4,145,113,145z M241,374.7v104.8c0,27.3-22.2,49.5-49.5,49.5h-157C7.2,529-15,506.8-15,479.5V374.7v-52.3c0-27.3,22.2-49.5,49.5-49.5h157c27.3,0,49.5,22.2,49.5,49.5V374.7z"/>
            </g>
          </svg>
        );
      case 'youtube':
        return (
          <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="-143 145 512 512">
            <g>
              <polygon points="78.9,450.3 162.7,401.1 78.9,351.9" />
              <path d="M113,145c-141.4,0-256,114.6-256,256s114.6,256,256,256s256-114.6,256-256S254.4,145,113,145z M241,446.8L241,446.8c0,44.1-44.1,44.1-44.1,44.1H29.1c-44.1,0-44.1-44.1-44.1-44.1v-91.5c0-44.1,44.1-44.1,44.1-44.1h167.8c44.1,0,44.1,44.1,44.1,44.1V446.8z" />
            </g>
          </svg>
        );
      case 'discord':
        return <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/>
        </svg>;
      case 'twitch':
        return <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
          <path d="M2.149 0L.537 4.119v16.836h5.731V24H10.1l3.134-3.045h4.657l6.269-6.269V0H2.149zm19.164 13.612l-3.582 3.582H12l-3.134 3.045v-3.045H4.119V2.149h17.194v11.463zm-3.582-7.343v6.262h-2.149V6.269h2.149zm-5.731 0v6.262H9.851V6.269H12z"/>
        </svg>;
      case 'custom':
        // For custom platform, just show the first letter in a circle
        return (
          <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold">
            {customPlatform ? customPlatform.charAt(0).toUpperCase() : 'C'}
          </div>
        );
      case 'whatsapp':
        return (
          <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
            <path d="M15.821,14.12124 C15.58,14.80344 14.622,15.36761 13.858,15.53266 C13.335,15.64369 12.653,15.73172 10.355,14.77943 C7.774,13.71011 4.19,9.90097 4.19,7.36621 C4.19,6.07582 4.934,4.57337 6.235,4.57337 C6.861,4.57337 6.999,4.58538 7.205,5.07952 C7.446,5.6617 8.034,7.09613 8.104,7.24317 C8.393,7.84635 7.81,8.19946 7.387,8.72462 C7.252,8.88266 7.099,9.05372 7.27,9.3478 C7.44,9.63589 8.028,10.59418 8.892,11.36341 C10.008,12.35771 10.913,12.6748 11.237,12.80984 C11.478,12.90987 11.766,12.88687 11.942,12.69881 C12.165,12.45774 12.442,12.05762 12.724,11.6635 C12.923,11.38141 13.176,11.3464 13.441,11.44643 C13.62,11.50845 15.895,12.56477 15.991,12.73382 C16.062,12.85686 16.062,13.43903 15.821,14.12124 M10.002,0 L9.997,0 L9.997,0 C4.484,0 0,4.48535 0,10 C0,12.18666 0.705,14.21526 1.904,15.86076 L0.658,19.57687 L4.501,18.3485 C6.082,19.39482 7.969,20 10.002,20 C15.515,20 20,15.51465 20,10 C20,4.48535 15.515,0 10.002,0" />
          </svg>
        );
      case 'telegram':
        return (
          <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
            <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
          </svg>
        );
      default:
        // For any other platform we don't have an icon for
        return (
          <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold">
            {platform.charAt(0).toUpperCase()}
          </div>
        );
    }
  };

  return (
    <footer className="relative bg-white dark:bg-[#0d1425] border-t border-[rgba(var(--primary),0.1)] py-8 md:py-12 overflow-hidden">
      {/* Background texture with enhanced patterns */}
      <div className="absolute inset-0 opacity-5 dark:opacity-10 overflow-hidden z-0" aria-hidden="true">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="footer-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(var(--primary), 0.3)" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect x="0" y="0" width="100%" height="100%" fill="url(#footer-grid)" />
        </svg>
      </div>
      
      {!isLoading && (
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          {/* Main footer content */}
          <div className="flex flex-col lg:flex-row justify-between gap-6 lg:gap-12">
            {/* Left side - Description and contact information */}
            <div className="w-full lg:w-1/4 mb-6 lg:mb-0">
              {/* Logo section with enhanced styling */}
              <div className="relative pb-3 mb-3">
                <Link href="/" className="flex items-center gap-2.5 group">
                  <motion.div 
                    className="relative flex items-center"
                    whileHover={{ scale: 1.02 }}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  >
                    {/* Enhanced logo glow effect */}
                    <div className="absolute -inset-1 bg-gradient-to-r from-[rgba(var(--primary),0.3)] to-[rgba(var(--accent),0.3)] rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    
                    {/* Theme-based logo */}
                    <div className="relative">
                      {mounted ? (
                        isDark ? (
                          <svg 
                            viewBox="0 0 708.07 79.81" 
                            className="h-4 w-auto"
                            aria-label="Nodesail Logo"
                          >
                            <path 
                              fill="#ffffff" 
                              d="m67.47,79.8v-41.89c0-9.11-4.64-13.59-13.91-13.59h-26.7v55.48H0V.01h54.2C80.42.01,94.17,13.92,94.17,38.06v41.73h-26.7Z"
                            />
                            <path 
                              fill="#ffffff" 
                              d="m148.03,79.8c-24.43,0-42.23-16.08-42.23-39.89S123.6,0,148.03,0h11.54c24.31,0,42.11,16.08,42.11,39.89s-17.8,39.89-42.11,39.89h-11.54Zm13.01-20.62c11.17,0,19.27-7.86,19.27-19.27s-8.1-19.4-19.27-19.4h-14.48c-11.17,0-19.4,7.86-19.4,19.4s8.1,19.27,19.4,19.27h14.48Z"
                            />
                            <path 
                              fill="#ffffff" 
                              d="m213.24,79.8V.01h45.91c24.3,0,42.1,16.08,42.1,39.9s-17.8,39.9-42.1,39.9h-45.91Zm47.38-20.62c11.17,0,19.15-7.86,19.15-19.27s-7.98-19.4-19.15-19.4h-25.9v38.67h25.9Z"
                            />
                            <polygon 
                              fill="#ffffff" 
                              points="389.63 20.5 389.63 .01 312.91 0 312.91 79.8 389.63 79.8 389.63 59.17 334.4 59.17 334.4 48.14 378.14 48.14 378.14 31.18 334.4 31.18 334.4 20.51 389.63 20.5"
                            />
                            <path 
                              fill="#ffffff" 
                              d="m401.3,79.8v-21.08h58.07c2.98,0,5.12-1.89,5.12-5.21s-2.14-5.33-5.12-5.33h-32.45c-14.9,0-25.62-9.81-25.62-24.02S412.02.01,426.92.01h60.59s0,21.07,0,21.07h-58.9c-3.04,0-5.11,1.82-5.11,5.21s2.07,5.33,5.11,5.33h33.33c14.92,0,25.55,9.85,25.55,23.96s-10.63,24.21-25.55,24.21h-60.64Z"
                            />
                            <path 
                              fill="#ffffff" 
                              d="m604.73,79.81V.02h21.48v79.79h-21.48Z"
                            />
                            <path 
                              fill="#ffffff" 
                              d="m637.86,79.81V.02h21.6v59.17h48.61v20.62h-70.22Z"
                            />
                            <polygon 
                              fill="#ffffff" 
                              points="389.63 20.5 389.63 .01 312.91 0 312.91 79.8 389.63 79.8 389.63 59.17 334.4 59.17 334.4 48.14 378.14 48.14 378.14 31.18 334.4 31.18 334.4 20.51 389.63 20.5"
                            />
                            <path 
                              fill="#ffffff" 
                              d="m401.3,79.8v-21.08h58.07c2.98,0,5.12-1.89,5.12-5.21s-2.14-5.33-5.12-5.33h-32.45c-14.9,0-25.62-9.81-25.62-24.02S412.02.01,426.92.01h60.59s0,21.07,0,21.07h-58.9c-3.04,0-5.11,1.82-5.11,5.21s2.07,5.33,5.11,5.33h33.33c14.92,0,25.55,9.85,25.55,23.96s-10.63,24.21-25.55,24.21h-60.64Z"
                            />
                            <path 
                              fill="#ffffff" 
                              d="m604.73,79.81V.02h21.48v79.79h-21.48Z"
                            />
                            <path 
                              fill="#ffffff" 
                              d="m637.86,79.81V.02h21.6v59.17h48.61v20.62h-70.22Z"
                            />
                            <polygon 
                              fill="#ffffff" 
                              points="548.97 0 548.86 .04 531.56 .04 531.56 .04 487.51 79.81 511.21 79.81 540.53 25.49 554.05 50.47 563.13 67.54 569.76 79.81 593.08 79.81 548.97 0"
                            />
                          </svg>
                        ) : (
                          <svg 
                            viewBox="0 0 708.07 79.81" 
                            className="h-4 w-auto"
                            aria-label="Nodesail Logo"
                          >
                            <path 
                              fill="#326CE5" 
                              d="m67.47,79.8v-41.89c0-9.11-4.64-13.59-13.91-13.59h-26.7v55.48H0V.01h54.2C80.42.01,94.17,13.92,94.17,38.06v41.73h-26.7Z"
                            />
                            <path 
                              fill="#326CE5" 
                              d="m148.03,79.8c-24.43,0-42.23-16.08-42.23-39.89S123.6,0,148.03,0h11.54c24.31,0,42.11,16.08,42.11,39.89s-17.8,39.89-42.11,39.89h-11.54Zm13.01-20.62c11.17,0,19.27-7.86,19.27-19.27s-8.1-19.4-19.27-19.4h-14.48c-11.17,0-19.4,7.86-19.4,19.4s8.1,19.27,19.4,19.27h14.48Z"
                            />
                            <path 
                              fill="#326CE5" 
                              d="m213.24,79.8V.01h45.91c24.3,0,42.1,16.08,42.1,39.9s-17.8,39.9-42.1,39.9h-45.91Zm47.38-20.62c11.17,0,19.15-7.86,19.15-19.27s-7.98-19.4-19.15-19.4h-25.9v38.67h25.9Z"
                            />
                            <polygon 
                              fill="#326CE5" 
                              points="389.63 20.5 389.63 .01 312.91 0 312.91 79.8 389.63 79.8 389.63 59.17 334.4 59.17 334.4 48.14 378.14 48.14 378.14 31.18 334.4 31.18 334.4 20.51 389.63 20.5"
                            />
                            <path 
                              fill="#326CE5" 
                              d="m401.3,79.8v-21.08h58.07c2.98,0,5.12-1.89,5.12-5.21s-2.14-5.33-5.12-5.33h-32.45c-14.9,0-25.62-9.81-25.62-24.02S412.02.01,426.92.01h60.59s0,21.07,0,21.07h-58.9c-3.04,0-5.11,1.82-5.11,5.21s2.07,5.33,5.11,5.33h33.33c14.92,0,25.55,9.85,25.55,23.96s-10.63,24.21-25.55,24.21h-60.64Z"
                            />
                            <path 
                              fill="#326CE5" 
                              d="m604.73,79.81V.02h21.48v79.79h-21.48Z"
                            />
                            <path 
                              fill="#326CE5" 
                              d="m637.86,79.81V.02h21.6v59.17h48.61v20.62h-70.22Z"
                            />
                            <polygon 
                              fill="#326CE5" 
                              points="548.97 0 548.86 .04 531.56 .04 531.56 .04 487.51 79.81 511.21 79.81 540.53 25.49 554.05 50.47 563.13 67.54 569.76 79.81 593.08 79.81 548.97 0"
                            />
                          </svg>
                        )
                      ) : (
                        <svg 
                          viewBox="0 0 708.07 79.81" 
                          className="h-4 w-auto"
                          aria-label="Nodesail Logo"
                        >
                          <path 
                            fill="#326CE5" 
                            d="m67.47,79.8v-41.89c0-9.11-4.64-13.59-13.91-13.59h-26.7v55.48H0V.01h54.2C80.42.01,94.17,13.92,94.17,38.06v41.73h-26.7Z"
                          />
                          <path 
                            fill="#326CE5" 
                            d="m148.03,79.8c-24.43,0-42.23-16.08-42.23-39.89S123.6,0,148.03,0h11.54c24.31,0,42.11,16.08,42.11,39.89s-17.8,39.89-42.11,39.89h-11.54Zm13.01-20.62c11.17,0,19.27-7.86,19.27-19.27s-8.1-19.4-19.27-19.4h-14.48c-11.17,0-19.4,7.86-19.4,19.4s8.1,19.27,19.4,19.27h14.48Z"
                          />
                          <path 
                            fill="#326CE5" 
                            d="m213.24,79.8V.01h45.91c24.3,0,42.1,16.08,42.1,39.9s-17.8,39.9-42.1,39.9h-45.91Zm47.38-20.62c11.17,0,19.15-7.86,19.15-19.27s-7.98-19.4-19.15-19.4h-25.9v38.67h25.9Z"
                          />
                          <polygon 
                            fill="#326CE5" 
                            points="389.63 20.5 389.63 .01 312.91 0 312.91 79.8 389.63 79.8 389.63 59.17 334.4 59.17 334.4 48.14 378.14 48.14 378.14 31.18 334.4 31.18 334.4 20.51 389.63 20.5"
                          />
                          <path 
                            fill="#326CE5" 
                            d="m401.3,79.8v-21.08h58.07c2.98,0,5.12-1.89,5.12-5.21s-2.14-5.33-5.12-5.33h-32.45c-14.9,0-25.62-9.81-25.62-24.02S412.02.01,426.92.01h60.59s0,21.07,0,21.07h-58.9c-3.04,0-5.11,1.82-5.11,5.21s2.07,5.33,5.11,5.33h33.33c14.92,0,25.55,9.85,25.55,23.96s-10.63,24.21-25.55,24.21h-60.64Z"
                          />
                          <path 
                            fill="#326CE5" 
                            d="m604.73,79.81V.02h21.48v79.79h-21.48Z"
                          />
                          <path 
                            fill="#326CE5" 
                            d="m637.86,79.81V.02h21.6v59.17h48.61v20.62h-70.22Z"
                          />
                          <polygon 
                            fill="#326CE5" 
                            points="548.97 0 548.86 .04 531.56 .04 531.56 .04 487.51 79.81 511.21 79.81 540.53 25.49 554.05 50.47 563.13 67.54 569.76 79.81 593.08 79.81 548.97 0"
                          />
                        </svg>
                      )}
                    </div>
                  </motion.div>
                </Link>
              </div>
            
              {/* Company description */}
              <p className="text-gray-600 dark:text-gray-400 mb-6 text-sm leading-relaxed">
                {footerSettings.companyDescription}
              </p>
              
              {/* Contact information with improved styling */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-blue-500 dark:text-blue-400 flex-shrink-0" />
                  <a href={`mailto:${footerSettings.contactEmail}`} className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors">
                    {footerSettings.contactEmail}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-blue-500 dark:text-blue-400 flex-shrink-0" />
                  <a href={`tel:${footerSettings.contactPhone.replace(/\s+/g, '')}`} className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors">
                    {footerSettings.contactPhone}
                  </a>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-blue-500 dark:text-blue-400 flex-shrink-0 mt-1" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">{footerSettings.contactAddress}</span>
                </div>
              </div>
            </div>
            
            {/* Right side - 4 columns of links - Updated for better mobile responsiveness */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-4 w-full lg:w-3/4">
              {/* Column 1 - Developer */}
              <div>
                <h3 className="uppercase tracking-wide text-sm font-medium mb-2 text-gray-800 dark:text-white relative">
                  <span className="relative inline-block pb-1">
                      {footerSettings.productTitle || 'Developer'}
                  </span>
                </h3>
                <ul className="space-y-2 mt-2">
                  {footerSettings.productLinks.map((link, index) => (
                    <li key={`product-${index}`}>
                      <Link 
                        href={link.url}
                        className="text-gray-600 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors text-sm"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              
              {/* Column 2 - Services */}
              <div>
                <h3 className="uppercase tracking-wide text-sm font-medium mb-2 text-gray-800 dark:text-white relative">
                  <span className="relative inline-block pb-1">
                      {footerSettings.companyTitle || 'Services'}
                  </span>
                </h3>
                <ul className="space-y-2 mt-2">
                  {footerSettings.companyLinks.map((link, index) => (
                    <li key={`company-${index}`}>
                      <Link 
                        href={link.url}
                        className="text-gray-600 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors text-sm"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              
              {/* Column 3 - Info */}
              <div>
                <h3 className="uppercase tracking-wide text-sm font-medium mb-2 text-gray-800 dark:text-white relative">
                                      <span className="relative inline-block pb-1">
                      {footerSettings.infoTitle || 'Info'}
                    </span>
                </h3>
                                  <ul className="space-y-2 mt-2">
                    {(footerSettings.infoLinks || []).map((link, index) => (
                      <li key={`info-${index}`}>
                        <Link 
                          href={link.url}
                          className="text-gray-600 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors text-sm"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                    {/* Show default links if no info links are available */}
                    {(!footerSettings.infoLinks || footerSettings.infoLinks.length === 0) && (
                      <>
                        <li>
                          <Link 
                            href="/about"
                            className="text-gray-600 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors text-sm"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            About Us
                          </Link>
                        </li>
                        <li>
                          <Link 
                            href="/contact"
                            className="text-gray-600 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors text-sm"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Contact
                          </Link>
                        </li>
                        <li>
                          <Link 
                            href="/support"
                            className="text-gray-600 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors text-sm"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Support
                          </Link>
                        </li>
                      </>
                    )}
                  </ul>
              </div>
              
              {/* Column 4 - Legal */}
              <div>
                <h3 className="uppercase tracking-wide text-sm font-medium mb-2 text-gray-800 dark:text-white relative">
                  <span className="relative inline-block pb-1">
                      {footerSettings.legalTitle || 'Legal'}
                  </span>
                </h3>
                <ul className="space-y-2 mt-2">
                  {footerSettings.legalLinks.map((link, index) => (
                    <li key={`legal-${index}`}>
                      <Link 
                        href={link.url}
                        className="text-gray-600 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors text-sm"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          
          {/* Bottom section - Social links and copyright */}
          <div className="mt-6 pt-5 pb-1 border-t border-gray-300 dark:border-gray-800 flex flex-col sm:flex-row justify-between items-center gap-4">
            {/* Social links */}
            {(footerSettings.displayOptions?.showSocialIcons ?? true) && (
              <div className="flex items-center gap-1">
                {footerSettings.socialLinks.map((social, index) => (
                  <a 
                    key={`social-${index}`}
                    href={social.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-gray-600 dark:text-gray-400 hover:text-[rgba(var(--primary),1)] transition-colors p-1.5 rounded-full hover:bg-[rgba(var(--primary),0.1)] duration-300"
                    aria-label={social.platform}
                  >
                    {getSocialIcon(social.platform, social.customPlatform)}
                  </a>
                ))}
              </div>
            )}
            
            {/* Payment Card Logos & Copyright */}
            <div className="flex items-center">
              <div className="flex items-center h-8">
                {/* Payment Card Logos */}
                <div className="flex items-center gap-1 mr-32">
                  {paymentCardLogos && paymentCardLogos.map((logo: PaymentCardLogo, index: number) => (
                    <img 
                      key={`payment-${logo.id}`}
                      src={logo.imageUrl}
                      alt={logo.name}
                      title={logo.name}
                      width={40}
                      height={28}
                      className="h-7 w-auto"
                      loading="lazy"
                      decoding="async"
                      style={{ 
                        transition: 'all 0.3s ease-in-out',
                        opacity: 0.7,
                        filter: 'var(--logo-filter)'
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.opacity = '1';
                        e.currentTarget.style.filter = 'var(--logo-hover-filter)';
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.opacity = '0.7';
                        e.currentTarget.style.filter = 'var(--logo-filter)';
                      }}
                    />
                  ))}
                </div>
                
              {(footerSettings.displayOptions?.showCopyright ?? true) && (
                  <p className="text-gray-600 dark:text-gray-400 text-sm font-medium my-auto">
                  Copyright © {new Date().getFullYear()} <span className="copyright-links" dangerouslySetInnerHTML={{ __html: footerSettings.copyrightText }} />
                </p>
              )}
              </div>
            </div>
          </div>
        </div>
      )}
    </footer>
  )
}

export default Footer 