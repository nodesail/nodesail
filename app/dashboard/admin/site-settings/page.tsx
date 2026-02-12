import { Metadata } from 'next';
import SiteSettings from '../../components/admin/SiteSettings';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'Site Settings',
  description: 'Manage site appearance and content settings',
};

export default async function SiteSettingsPage() {
  const session = await getServerSession(authOptions);
  
  // Redirect if not logged in or not admin
  if (!session || !session.user || session.user.role !== 'admin') {
    redirect('/dashboard');
  }
  
  return (
    <div className="container mx-auto py-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Site Settings</h1>
        <p className="text-muted-foreground">Manage your site appearance and content settings</p>
      </div>
      
      <SiteSettings />
    </div>
  );
} 