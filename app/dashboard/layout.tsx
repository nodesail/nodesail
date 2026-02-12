import { Metadata } from 'next';
import SharedLayout from '@/components/SharedLayout';

export const metadata: Metadata = {
  title: 'Dashboard | Nodesail',
  description: 'Manage your Nodesail containers, deployments, and cloud resources from a single dashboard.',
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SharedLayout>
      {children}
    </SharedLayout>
  );
} 