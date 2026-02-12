import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import ServerLocationManager from '@/app/dashboard/components/admin/ServerLocationManager';

export const metadata: Metadata = {
  title: 'Nodesail - Server Locations',
  description: 'Manage server locations for all server types',
};

export default async function LocationsPage() {
  const session = await getServerSession(authOptions);
  const userRole = session?.user?.role;

  if (userRole !== 'admin') {
    redirect('/dashboard');
  }

  return (
    <div className="container py-8">
      <h1 className="text-2xl font-bold mb-6">Server Locations</h1>
      <p className="text-slate-300 mb-8">
        Manage server locations for virtual, dedicated, bare-metal, and storage servers
      </p>
      
      <div className="space-y-8">
        <ServerLocationManager />
      </div>
    </div>
  );
} 