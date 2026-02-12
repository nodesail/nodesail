"use client";

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import DashboardTabs from './components/DashboardTabs';

// Dashboard content component that uses useSearchParams
function DashboardContent() {
  const searchParams = useSearchParams();
  
  // No need for client-side auth check - middleware handles it server-side
  return (
    <div className="relative min-h-screen">
      {/* Background texture */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(var(--primary), 0.5) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(var(--primary), 0.5) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }}
      ></div>
      
      <div className="container px-4 py-8 mx-auto relative z-10">
        <DashboardTabs initialTab={searchParams.get('tab') || 'services'} />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DashboardContent />
    </Suspense>
  );
} 