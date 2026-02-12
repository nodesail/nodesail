import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Home } from 'lucide-react';

export default function StaticPageNotFound() {
  return (
    <div className="container max-w-4xl mx-auto px-4 py-12 min-h-[60vh] flex flex-col items-center justify-center text-center">
      <div className="mb-6 relative w-full max-w-md h-64">
        <Image
          src="/404/404.gif"
          alt="Page not found"
          fill
          priority
          style={{ objectFit: 'contain' }}
        />
      </div>
      <h1 className="text-4xl font-bold mb-4">Page Not Found</h1>
      <p className="text-muted-foreground mb-8">
        The page you are looking for does not exist or is no longer available.
      </p>
      <Link href="/">
        <Button className="bg-[rgba(var(--primary),0.9)] hover:bg-[rgba(var(--primary),1)] text-white">
          <Home className="mr-2 h-4 w-4" />
          Back to Home
        </Button>
      </Link>
    </div>
  );
} 