import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { marked } from "marked";

// Import the LanguageSwitcher directly
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import LanguageContent from './LanguageContent';

// Define a type for static page
type StaticPage = {
  id: string;
  slug: string;
  title: string;
  content: string;
  contentBn?: string;
  metaTitle: string;
  metaTitleBn?: string;
  metaDescription: string;
  metaDescriptionBn?: string;
  isActive: boolean;
  isSystem: boolean;
  lastUpdated: string;
  createdAt: string;
};

// Fetch all static pages to generate metadata
async function getStaticPages() {
  try {
    // Import the required modules directly to avoid URL parsing issues
    const { prisma } = await import('@/lib/prisma');
    
    // Try to get from database
    try {
      const dbSettings = await prisma.siteSettings.findFirst({
        where: {
          category: 'static-pages',
          key: 'static-pages'
        }
      });
      
      if (dbSettings && dbSettings.value) {
        return dbSettings.value as StaticPage[];
      }
    } catch (dbError) {
      console.error('Error querying database:', dbError);
    }
    
    // Return empty array if nothing found
    return [];
  } catch (error) {
    console.error('Error fetching static pages:', error);
    return [];
  }
}

// Fetch a specific page by slug
async function getPageBySlug(slug: string) {
  const pages = await getStaticPages();
  return pages.find(page => page.slug === slug);
}

// Generate metadata for the page
export async function generateMetadata({ params }: { params: { slug: string[] } }): Promise<Metadata> {
  // Await the entire params object first as per Next.js requirements
  const resolvedParams = await params;
  const slug = resolvedParams.slug.join('/');
  const page = await getPageBySlug(slug);
  
  if (!page) {
    return {
      title: 'Page Not Found',
      description: 'The requested page could not be found.',
    };
  }
  
  return {
    title: page.metaTitle,
    description: page.metaDescription,
  };
}

export default async function StaticPage({ params }: { params: { slug: string[] } }) {
  // Await the entire params object first as per Next.js requirements
  const resolvedParams = await params;
  const slug = resolvedParams.slug.join('/');
  const page = await getPageBySlug(slug);
  
  if (!page || !page.isActive) {
    notFound();
  }
  
  // Convert markdown to HTML
  const contentHtml = marked.parse(page.content) as string;
  const contentBnHtml = page.contentBn ? (marked.parse(page.contentBn) as string) : null;
  
  return (
    <div className="container max-w-4xl mx-auto px-4 py-12 bg-background rounded-lg shadow-sm">
      {/* Only show language switcher if Bangla content is available */}
      {contentBnHtml && contentBnHtml.length > 10 && (
        <div className="flex justify-end mb-4">
          <LanguageSwitcher variant="prominent" />
        </div>
      )}
      
      <LanguageContent contentHtml={contentHtml} contentBnHtml={contentBnHtml} />
    </div>
  );
} 