import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import ApplicationIconManager from '@/app/dashboard/components/admin/ApplicationIconManager';
import FreeTierManager from '@/app/dashboard/components/admin/FreeTierManager';

export const metadata: Metadata = {
  title: 'Nodesail - Application Management',
  description: 'Manage applications and free tier requests',
};

export default async function ApplicationsPage() {
  const session = await getServerSession(authOptions);
  const userRole = session?.user?.role;

  if (userRole !== 'admin') {
    redirect('/dashboard');
  }

  return (
    <div className="container py-8">
      <h1 className="text-2xl font-bold mb-6">Application Management</h1>
      <p className="text-slate-300 mb-8">
        Manage application icons and free tier service requests
      </p>
      
      <div className="space-y-8">
        <ApplicationIconManager />
        <FreeTierManager />
      </div>
    </div>
  );
}
