import { Metadata } from 'next';
import BackgroundTexture from '@/components/BackgroundTexture';

export const metadata: Metadata = {
  title: 'Register | Nodesail',
  description: 'Create a new account on Nodesail to get started with container-based deployment solutions.',
};

export default function RegisterLayout({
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