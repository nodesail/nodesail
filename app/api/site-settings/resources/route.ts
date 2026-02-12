import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Define types for site settings
type LinkItem = {
  label: string;
  url: string;
};

type FooterValue = {
  productLinks?: LinkItem[];
  productTitle?: string;
  [key: string]: any;
};

type SiteSettingsRecord = {
  id: string;
  key: string;
  value: FooterValue;
  category: string;
  createdAt: Date;
  updatedAt: Date;
};

export async function GET() {
  try {
    // Try to get footer settings from database
    try {
      const dbSettings = await prisma.siteSettings.findFirst({
        where: {
          category: 'footer',
          key: 'footer'
        }
      });
      
      if (dbSettings && dbSettings.value) {
        const value = dbSettings.value as unknown as FooterValue;
        
        if (value.productLinks && 
            Array.isArray(value.productLinks) && 
            value.productLinks.length > 0) {
          
          return NextResponse.json({
            links: value.productLinks,
            title: value.productTitle || 'Resources',
            source: 'database'
          });
        }
      }
    } catch (error) {
      console.error('Error retrieving resource links from database:', error);
    }
    
    // If not found in database, return empty links array
    return NextResponse.json({
      links: [],
      title: 'Resources',
      source: 'none'
    });
    
  } catch (error) {
    console.error('Error retrieving resource links:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve resource links' },
      { status: 500 }
    );
  }
} 