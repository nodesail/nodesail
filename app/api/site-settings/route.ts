import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cache } from '@/lib/redis';

// Disable caching for this route
export const dynamic = 'force-dynamic';
export const revalidate = 0;

// Define the type for site settings
type SiteSettingsRecord = {
  id: string;
  key: string;
  value: any;
  category: string;
  createdAt: Date;
  updatedAt: Date;
};

// GET /api/site-settings - Get all site settings or specific category
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const category = url.searchParams.get('category');
    const key = url.searchParams.get('key');
    const mockStore = url.searchParams.get('mock-store');
    
    // Special route to check the mock store
    if (mockStore === 'true') {
      // Ensure the global mock store exists
      if (typeof (global as any).mockSettingsStore === 'undefined') {
        (global as any).mockSettingsStore = {};
      }
      return NextResponse.json({
        mockSettingsStore: (global as any).mockSettingsStore || {}
      });
    }
    
    // For static pages category
    if (category === 'static-pages') {
      try {
        // Try to get from database
        const dbSettings = await prisma.siteSettings.findFirst({
          where: {
            category: 'static-pages',
            key: 'static-pages'
          }
        });
        
        if (dbSettings) {
          console.log('Returning static pages from database');
          return NextResponse.json({
            settings: [dbSettings],
            source: 'database'
          });
        }
        
        // If not found in database, return empty array
        console.log('No static pages found in database');
        return NextResponse.json({
          settings: [],
          source: 'empty'
        });
      } catch (error) {
        console.error('Error fetching static pages:', error);
        return NextResponse.json(
          { error: 'Failed to fetch static pages' },
          { status: 500 }
        );
      }
    }
    
    // For partner logos category, check database
    if (category === 'partner-logos') {
      try {
        // Try to get partner logos from the database
        const dbSettings = await prisma.siteSettings.findFirst({
          where: {
            category: 'partner-logos',
            key: 'partner-logos'
          }
        });
        
        if (dbSettings) {
          console.log('Returning partner logos from database');
          return NextResponse.json({
            settings: [dbSettings],
            source: 'database'
          });
        }
      } catch (error) {
        console.error('Error trying to fetch partner logos from database:', error);
      }
      
      // If we reach here, return empty array
      console.log('No partner logos found in database');
      return NextResponse.json({
        settings: [],
        source: 'empty'
      });
    }
    
    // For all other categories, check database only
    // Build where clause based on search params
    const whereClause: any = {};
    if (category) whereClause.category = category;
    if (key) whereClause.key = key;
    
    // Try to get settings from database
    let settings: SiteSettingsRecord[] = [];
    try {
      console.log('Attempting to fetch settings from database');
      settings = await prisma.siteSettings.findMany({
        where: whereClause,
      });
      console.log(`Found ${settings.length} settings in database`);
    } catch (dbError: any) {
      console.error('Error accessing SiteSettings model:', dbError.message);
      // Return empty array if model can't be accessed
      settings = [];
    }
    
    return NextResponse.json({ settings, source: 'database' });
  } catch (error: any) {
    console.error('Error retrieving site settings:', error.message);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/site-settings - Create or update site settings
export async function POST(request: NextRequest) {
  try {
    // Get data from request body
    const data = await request.json();
    const { key, value, category } = data;
    
    // Validate required fields
    if (!key || !value || !category) {
      return NextResponse.json(
        { error: 'Missing required fields: key, value, and category are required' },
        { status: 400 }
      );
    }
    
    // Log the data being sent for debugging
    console.log('Attempting to save site settings:', { key, category });
    
    // Also update the mock store as a fallback
    if (typeof (global as any).mockSettingsStore === 'undefined') {
      (global as any).mockSettingsStore = {};
    }
    
    // Store in mock store using key as identifier
    const compositeKey = `${key}_${category}`;
    (global as any).mockSettingsStore[compositeKey] = { key, value, category };
    
    // Save only to database, not to file system
    try {
      // First try with proper casing
      console.log('Attempting database operation with prisma.siteSettings');
      const updatedSetting = await prisma.siteSettings.upsert({
        where: {
          key_category: {
            key,
            category,
          },
        },
        update: { value },
        create: { key, value, category },
      });
      
      console.log('Successfully saved to database');
      
      // Invalidate site settings cache
      await cache.del(`site-settings:${category}:${key}`);
      await cache.clearPattern('site-settings:*');
      
      return NextResponse.json({ 
        setting: updatedSetting, 
        source: 'database'
      });
    } catch (dbError: any) {
      // Log detailed error for debugging
      console.error('Database error details:', dbError.message);
      
      // Try with alternative casing
      try {
        console.log('Attempting with alternative casing (prisma.SiteSettings)');
        const updatedSetting = await (prisma as any).SiteSettings.upsert({
          where: {
            key_category: {
              key,
              category,
            },
          },
          update: { value },
          create: { key, value, category },
        });
        
        console.log('Successfully saved with alternative casing');
        
        // Invalidate site settings cache
        await cache.del(`site-settings:${category}:${key}`);
        await cache.clearPattern('site-settings:*');
        
        return NextResponse.json({ 
          setting: updatedSetting, 
          source: 'database-alt-casing'
        });
      } catch (altError: any) {
        console.error('Alternative casing error:', altError.message);
        
        // If both database operations fail, return an error
        return NextResponse.json(
          { error: 'Failed to save settings to database' },
          { status: 500 }
        );
      }
    }
  } catch (error: any) {
    console.error('General error updating site settings:', error.message);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}