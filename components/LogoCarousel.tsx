"use client"

import React, { useEffect, useState, useRef } from 'react';

export type PartnerLogo = {
  id: string;
  url: string;
  name: string;
  imageUrl: string;
};

interface LogoCarouselProps {
  logos: PartnerLogo[];
}

const LogoCarousel = ({ logos }: LogoCarouselProps) => {
  const [duplicatedLogos, setDuplicatedLogos] = useState<PartnerLogo[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [durationSeconds, setDurationSeconds] = useState(40);
  
  // Duplicate once (2×) for seamless loop
  useEffect(() => {
    if (logos && logos.length > 0) {
      const repeatedLogos = [...logos, ...logos];
      setDuplicatedLogos(repeatedLogos);
    }
  }, [logos]);
  
  // Observe visibility to pause animation and compute sensible duration based on width
  useEffect(() => {
    const root = document.documentElement;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateReduced = () => setReducedMotion(mql.matches);
    updateReduced();
    mql.addEventListener('change', updateReduced);

    let resizeTimeout: any;
    const recalc = () => {
      if (!containerRef.current || !trackRef.current) return;
      // Duration scales with content width; larger tracks scroll longer
      const width = trackRef.current.scrollWidth / 2; // one set width
      // 50px/s target speed → duration = distance / speed (increased from 30px/s for faster movement)
      const targetPixelsPerSecond = 50;
      const nextDuration = Math.max(20, Math.min(80, Math.round(width / targetPixelsPerSecond)));
      setDurationSeconds(nextDuration);
    };
    recalc();

    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(recalc, 150);
    };
    window.addEventListener('resize', handleResize);

    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => setIsVisible(entry.isIntersecting));
    }, { root: null, threshold: 0.01 });
    if (containerRef.current) io.observe(containerRef.current);

    return () => {
      window.removeEventListener('resize', handleResize);
      io.disconnect();
      mql.removeEventListener('change', updateReduced);
    };
  }, [duplicatedLogos.length]);
  
  // No JS animation loop; CSS handles it. This effect only updates CSS var.
  useEffect(() => {
    if (!trackRef.current) return;
    trackRef.current.style.setProperty('--duration', `${durationSeconds}s`);
  }, [durationSeconds]);
  
  // Add CSS variable for theme-aware filtering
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
  }, []);
  
  // If no logos, return nothing
  if (!logos || logos.length === 0) {
    return null;
  }

  return (
    <div ref={containerRef} className="relative w-full overflow-hidden py-4 sm:py-6 md:py-8 my-4 sm:my-6">
      <style jsx>{`
        .logo-image:hover {
          animation: pulse-blue 2s infinite;
        }
        
        @keyframes pulse-blue {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }

        @keyframes logo-scroll {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }

        .logo-track {
          will-change: transform;
          display: inline-flex;
          white-space: nowrap;
          animation: logo-scroll var(--duration, 40s) linear infinite;
          animation-play-state: ${isVisible && !reducedMotion ? 'running' : 'paused'};
        }
        
        .carousel-container {
          position: relative;
        }
        
        /* Mobile mask with smaller fade areas */
        @media (max-width: 640px) {
          .carousel-container {
            -webkit-mask: linear-gradient(to right, 
              transparent 0%,
              rgba(0,0,0,0.1) 3%,
              rgba(0,0,0,0.3) 6%,
              rgba(0,0,0,0.5) 9%,
              rgba(0,0,0,0.7) 12%,
              rgba(0,0,0,0.9) 15%,
              black 18%,
              black 82%,
              rgba(0,0,0,0.9) 85%,
              rgba(0,0,0,0.7) 88%,
              rgba(0,0,0,0.5) 91%,
              rgba(0,0,0,0.3) 94%,
              rgba(0,0,0,0.1) 97%,
              transparent 100%
            );
            mask: linear-gradient(to right, 
              transparent 0%,
              rgba(0,0,0,0.1) 3%,
              rgba(0,0,0,0.3) 6%,
              rgba(0,0,0,0.5) 9%,
              rgba(0,0,0,0.7) 12%,
              rgba(0,0,0,0.9) 15%,
              black 18%,
              black 82%,
              rgba(0,0,0,0.9) 85%,
              rgba(0,0,0,0.7) 88%,
              rgba(0,0,0,0.5) 91%,
              rgba(0,0,0,0.3) 94%,
              rgba(0,0,0,0.1) 97%,
              transparent 100%
            );
          }
        }
        
        /* Tablet and larger screens */
        @media (min-width: 641px) {
          .carousel-container {
            -webkit-mask: linear-gradient(to right, 
              transparent 0px,
              rgba(0,0,0,0.02) 15px,
              rgba(0,0,0,0.04) 30px,
              rgba(0,0,0,0.07) 45px,
              rgba(0,0,0,0.11) 60px,
              rgba(0,0,0,0.16) 75px,
              rgba(0,0,0,0.22) 90px,
              rgba(0,0,0,0.28) 105px,
              rgba(0,0,0,0.35) 120px,
              rgba(0,0,0,0.42) 135px,
              rgba(0,0,0,0.49) 150px,
              rgba(0,0,0,0.56) 165px,
              rgba(0,0,0,0.63) 180px,
              rgba(0,0,0,0.69) 195px,
              rgba(0,0,0,0.75) 210px,
              rgba(0,0,0,0.81) 225px,
              rgba(0,0,0,0.86) 240px,
              rgba(0,0,0,0.91) 255px,
              rgba(0,0,0,0.95) 270px,
              rgba(0,0,0,0.98) 285px,
              black 300px,
              black calc(100% - 300px),
              rgba(0,0,0,0.98) calc(100% - 285px),
              rgba(0,0,0,0.95) calc(100% - 270px),
              rgba(0,0,0,0.91) calc(100% - 255px),
              rgba(0,0,0,0.86) calc(100% - 240px),
              rgba(0,0,0,0.81) calc(100% - 225px),
              rgba(0,0,0,0.75) calc(100% - 210px),
              rgba(0,0,0,0.69) calc(100% - 195px),
              rgba(0,0,0,0.63) calc(100% - 180px),
              rgba(0,0,0,0.56) calc(100% - 165px),
              rgba(0,0,0,0.49) calc(100% - 150px),
              rgba(0,0,0,0.42) calc(100% - 135px),
              rgba(0,0,0,0.35) calc(100% - 120px),
              rgba(0,0,0,0.28) calc(100% - 105px),
              rgba(0,0,0,0.22) calc(100% - 90px),
              rgba(0,0,0,0.16) calc(100% - 75px),
              rgba(0,0,0,0.11) calc(100% - 60px),
              rgba(0,0,0,0.07) calc(100% - 45px),
              rgba(0,0,0,0.04) calc(100% - 30px),
              rgba(0,0,0,0.02) calc(100% - 15px),
              transparent 100%
            );
            mask: linear-gradient(to right, 
              transparent 0px,
              rgba(0,0,0,0.02) 15px,
              rgba(0,0,0,0.04) 30px,
              rgba(0,0,0,0.07) 45px,
              rgba(0,0,0,0.11) 60px,
              rgba(0,0,0,0.16) 75px,
              rgba(0,0,0,0.22) 90px,
              rgba(0,0,0,0.28) 105px,
              rgba(0,0,0,0.35) 120px,
              rgba(0,0,0,0.42) 135px,
              rgba(0,0,0,0.49) 150px,
              rgba(0,0,0,0.56) 165px,
              rgba(0,0,0,0.63) 180px,
              rgba(0,0,0,0.69) 195px,
              rgba(0,0,0,0.75) 210px,
              rgba(0,0,0,0.81) 225px,
              rgba(0,0,0,0.86) 240px,
              rgba(0,0,0,0.91) 255px,
              rgba(0,0,0,0.95) 270px,
              rgba(0,0,0,0.98) 285px,
              black 300px,
              black calc(100% - 300px),
              rgba(0,0,0,0.98) calc(100% - 285px),
              rgba(0,0,0,0.95) calc(100% - 270px),
              rgba(0,0,0,0.91) calc(100% - 255px),
              rgba(0,0,0,0.86) calc(100% - 240px),
              rgba(0,0,0,0.81) calc(100% - 225px),
              rgba(0,0,0,0.75) calc(100% - 210px),
              rgba(0,0,0,0.69) calc(100% - 195px),
              rgba(0,0,0,0.63) calc(100% - 180px),
              rgba(0,0,0,0.56) calc(100% - 165px),
              rgba(0,0,0,0.49) calc(100% - 150px),
              rgba(0,0,0,0.42) calc(100% - 135px),
              rgba(0,0,0,0.35) calc(100% - 120px),
              rgba(0,0,0,0.28) calc(100% - 105px),
              rgba(0,0,0,0.22) calc(100% - 90px),
              rgba(0,0,0,0.16) calc(100% - 75px),
              rgba(0,0,0,0.11) calc(100% - 60px),
              rgba(0,0,0,0.07) calc(100% - 45px),
              rgba(0,0,0,0.04) calc(100% - 30px),
              rgba(0,0,0,0.02) calc(100% - 15px),
              transparent 100%
            );
          }
        }
      `}</style>
      <div className="carousel-container relative px-4 sm:px-2">
        <div
          ref={trackRef}
          className="logo-track items-center -space-x-8 sm:-space-x-12 md:-space-x-16"
          style={{ display: 'inline-flex' }}
        >
          {duplicatedLogos.map((logo, index) => (
            <a 
              key={`${logo.id}-${index}`} 
              href={logo.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center h-8 xs:h-10 sm:h-12 md:h-16 transition-opacity hover:opacity-100"
            >
              <img 
                src={logo.imageUrl} 
                alt={logo.name} 
                width={160}
                height={64}
                className="max-h-full max-w-[120px] sm:max-w-[160px] object-contain logo-image pointer-events-auto"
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
                loading="lazy"
                decoding="async"
                draggable="false"
              />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LogoCarousel;