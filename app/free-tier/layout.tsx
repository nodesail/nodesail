import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Free Tier Request | Your App',
  description: 'Request a free tier service',
};

export default function FreeTierLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
