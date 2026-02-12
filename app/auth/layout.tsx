import { Metadata } from 'next';
import BackgroundTexture from '@/components/BackgroundTexture';

export const metadata: Metadata = {
  title: 'Authentication | Nodesail',
  description: 'Sign in or create an account to access Nodesail cloud hosting and containerization services.',
  keywords: 'login, sign in, authentication, account, cloud hosting, nodesail',
  openGraph: {
    title: 'Authentication | Nodesail',
    description: 'Sign in or create an account to access Nodesail cloud hosting and containerization services.',
    url: 'https://www.nodesail.com/auth/login',
    siteName: 'Nodesail',
    images: [
      {
        url: 'https://www.nodesail.com/icon.png',
        width: 1200,
        height: 630,
        alt: 'Nodesail Authentication',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Authentication | Nodesail',
    description: 'Sign in or create an account to access Nodesail cloud hosting and containerization services.',
    images: ['https://www.nodesail.com/icon.png'],
  },
  alternates: {
    canonical: 'https://www.nodesail.com/auth/login',
  },
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <BackgroundTexture intensity="medium" animated={false} />
      
      <main className="flex-grow relative z-10" 
        style={{ 
          backgroundColor: 'rgb(var(--bg-color))'
        }}
      >
        {children}
      </main>
    </div>
  );
} 