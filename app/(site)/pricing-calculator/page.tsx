import { Metadata } from 'next';
import PricingHero from '@/components/pricing/PricingHero';
import PricingCalculator from '@/components/pricing/PricingCalculator';
import { CheckCircle, Server } from 'lucide-react';


export const metadata: Metadata = {
  title: 'Pricing Calculator - Find Your Perfect Plan | Nodesail',
  description: 'Calculate the perfect hosting plan for your needs. Compare features, pricing, and find the ideal solution for your applications.',
  keywords: 'pricing calculator, hosting costs, cloud pricing, server costs, hosting plans, cloud services',
  openGraph: {
    title: 'Pricing Calculator - Find Your Perfect Plan | Nodesail',
    description: 'Calculate the perfect hosting plan for your needs. Compare features, pricing, and find the ideal solution for your applications.',
    url: 'https://www.nodesail.com/pricing-calculator',
    siteName: 'Nodesail',
    images: [
      {
        url: 'https://www.nodesail.com/icon.png',
        width: 1200,
        height: 630,
        alt: 'Nodesail Pricing Calculator',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pricing Calculator - Find Your Perfect Plan | Nodesail',
    description: 'Calculate the perfect hosting plan for your needs. Compare features, pricing, and find the ideal solution for your applications.',
    images: ['https://www.nodesail.com/icon.png'],
  },
  alternates: {
    canonical: 'https://www.nodesail.com/pricing-calculator',
  },
};

export default function PricingCalculatorPage() {
  return (
    <div className="min-h-screen relative">
      {/* Single background for both sections */}
      <div 
        className="absolute inset-0 w-full h-full"
        style={{ 
          backgroundColor: 'rgb(var(--bg-color))'
        }}
      />
      
      {/* Content with relative position to appear above the background */}
      <div className="relative z-10">
        <PricingHero />
        <div className="container mx-auto pb-20 px-4 -mt-12">
          <PricingCalculator />
        </div>
      </div>
      

    </div>
  );
} 