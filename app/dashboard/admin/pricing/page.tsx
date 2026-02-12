import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import PricingManager from '@/app/dashboard/components/admin/PricingManager';
import AdditionalConfigManager from '@/app/dashboard/components/admin/AdditionalConfigManager';

export const metadata: Metadata = {
  title: 'Nodesail - Pricing Manager',
  description: 'Manage server pricing and configuration settings',
};

export default async function PricingPage() {
  const session = await getServerSession(authOptions);
  const userRole = session?.user?.role;

  if (userRole !== 'admin') {
    redirect('/dashboard');
  }

  return (
    <div className="container py-8">
      <h1 className="text-2xl font-bold mb-6">Pricing & Configuration Manager</h1>
      <p className="text-slate-300 mb-8">
        Manage server configurations, pricing plans, and add-ons
      </p>
      
      <div className="space-y-8">
        <PricingManager />
      </div>
    </div>
  );
} 