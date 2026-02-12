import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import AdditionalConfigManager from '@/app/dashboard/components/admin/AdditionalConfigManager';

export const metadata: Metadata = {
  title: 'Nodesail - Additional Configurations',
  description: 'Manage additional configuration options for all server types',
};

export default async function ConfigurationsPage() {
  const session = await getServerSession(authOptions);
  const userRole = session?.user?.role;

  if (userRole !== 'admin') {
    redirect('/dashboard');
  }

  return (
    <div className="container py-8">
      <h1 className="text-2xl font-bold mb-6">Additional Configurations</h1>
      <p className="text-slate-300 mb-8">
        Manage additional configuration options for all server types
      </p>
      
      <div className="space-y-8">
        <AdditionalConfigManager />
      </div>
    </div>
  );
} 