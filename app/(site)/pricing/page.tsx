import { Metadata } from 'next';
import PricingHero from '@/components/pricing/PricingHero';
import PricingCalculator from '@/components/pricing/PricingCalculator';
import { CheckCircle, Server } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Pricing Calculator | Nodesail',
  description: 'Calculate your server costs with our interactive pricing calculator',
};

export default function PricingPage() {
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