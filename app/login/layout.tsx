import { Metadata } from 'next';
import BackgroundTexture from '@/components/BackgroundTexture';

export const metadata: Metadata = {
  title: 'Login | Nodesail',
  description: 'Sign in to your Nodesail account to manage your containerized applications.',
};

export default function LoginLayout({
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