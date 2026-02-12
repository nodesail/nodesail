import { Metadata } from 'next';
import DomainChecker from '@/components/domain/DomainChecker';
import { Globe } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Domain Checker | Nodesail',
  description: 'Search and register domain names with our interactive domain checker',
};

export default function DomainCheckerPage() {
  return (
    <div className="min-h-screen relative">
      {/* Smaller, more focused background gradient */}
      <div 
        className="absolute inset-0 w-full h-full"
        style={{ 
          backgroundColor: 'rgb(var(--bg-color))'
        }}
      />
      
      {/* Content with relative position to appear above the background */}
      <div className="relative z-10 pt-4 md:pt-6 pb-10 md:pb-12">
        <DomainChecker />
      </div>
    </div>
  );
}