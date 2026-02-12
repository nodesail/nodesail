import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Helper function to convert country code to flag emoji
const getFlagEmoji = (countryCode: string): string => {
  if (!countryCode || countryCode.length < 2) return '🌐';
  
  try {
    // Convert country code to regional indicator symbols
    const codePoints = [...countryCode.toUpperCase()]
      .map(char => 127397 + char.charCodeAt(0));
    
    return String.fromCodePoint(...codePoints);
  } catch (error) {
    console.warn('Error converting country code to flag:', error);
    return '🌐'; // Default globe emoji as fallback
  }
};

// GET endpoint to retrieve all server locations grouped by type
export async function GET(request: NextRequest) {
  try {
    // Skip database operations during build time
    if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: 'Service unavailable during build' },
        { status: 503 }
      );
    }
    
    // Fetch all active server locations from database
    const locations = await db.serverLocation.findMany({
      where: { isActive: true },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'asc' }
      ]
    });
    
    // Transform locations to match expected format for pricing calculator
    const transformedLocations = locations.map(loc => ({
      id: loc.id,
      name: loc.name,
      description: loc.description || loc.city || loc.region || '',
      city: loc.city || '',
      region: loc.region || '',
      code: loc.code || '',
      pricingType: loc.pricingType || 'free',
      pricingPeriod: loc.pricingPeriod || 'one-time',
      price: loc.price || 0,
      priceMultiplier: loc.priceMultiplier || 1,
      isActive: loc.isActive,
      isDefault: loc.isDefault,
      serverType: loc.serverType || 'virtual',
      flag: loc.flag || getFlagEmoji(loc.countryCode || loc.code || ''),
      country: loc.country || '',
      countryCode: loc.countryCode || loc.code || ''
    }));
    
    // Group locations by server type
    const groupedLocations = {
      virtual: transformedLocations.filter(loc => loc.serverType === 'virtual'),
      dedicated: transformedLocations.filter(loc => loc.serverType === 'dedicated'),
      'bare-metal': transformedLocations.filter(loc => loc.serverType === 'bare-metal'),
      storage: transformedLocations.filter(loc => loc.serverType === 'storage'),
      'object-storage': transformedLocations.filter(loc => loc.serverType === 'object-storage')
    };
    
    return NextResponse.json(groupedLocations);
  } catch (error) {
    console.error('Error handling GET request:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}