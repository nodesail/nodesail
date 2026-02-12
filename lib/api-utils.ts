/**
 * API utility functions for server components
 */

import { prisma } from '@/lib/prisma';

type SiteSetting = {
  id: string;
  key: string;
  value: any;
  category: string;
  createdAt: string;
  updatedAt: string;
};

/**
 * Fetch site settings from the API or database
 * @param category - The category of settings to fetch
 * @returns An array of settings
 */
export async function getSiteSettings(category: string): Promise<SiteSetting[]> {
  try {
    // For server components, try to fetch directly from database first
    if (typeof window === 'undefined') {
      try {
        const settings = await prisma.siteSettings.findMany({
          where: {
            category: category
          },
          orderBy: {
            key: 'asc'
          }
        });
        
        return settings.map(setting => ({
          ...setting,
          createdAt: setting.createdAt.toISOString(),
          updatedAt: setting.updatedAt.toISOString()
        }));
      } catch (dbError) {
        console.warn('Failed to fetch from database, falling back to API:', dbError);
        // Fall through to API fetch
      }
    }
    
    // Fallback to API fetch for client-side or when database fails
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 
      process.env.NEXT_PUBLIC_APP_URL ||
      (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');
    
    const response = await fetch(`${baseUrl}/api/site-settings?category=${category}`, {
      cache: 'no-store', // Always fetch fresh data for dynamic pages
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return data.settings || [];
  } catch (error) {
    console.error(`Error fetching ${category} settings:`, error);
    return [];
  }
} 